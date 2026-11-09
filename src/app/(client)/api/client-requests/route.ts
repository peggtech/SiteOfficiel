import { randomInt } from 'node:crypto';
import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { escapeEmailHtml, getClientPortalSiteUrl, hashClientEmailOtp, isClientPortalEmailConfigured, renderBrandedClientEmail, sendClientPortalEmail } from '@/lib/client-portal-email';

export const runtime = 'nodejs';
const projectTypes = new Set(['Site ou plateforme web', 'Application mobile', 'Logiciel métier', 'Intelligence artificielle', 'Automatisation', 'Conseil et infrastructure', 'Autre']);
const clean = (value: unknown, max: number) => typeof value === 'string' ? value.trim().slice(0, max) : '';

export async function POST(request: Request) {
  try {
    const contentLength = Number(request.headers.get('content-length') || 0);
    if (contentLength > 12000) return NextResponse.json({ error: 'Le formulaire est trop volumineux.' }, { status: 413 });
    const body = await request.json();
    if (clean(body.website, 200)) return NextResponse.json({ ok: true }, { status: 202 });
    const name = clean(body.name, 120);
    const company = clean(body.company, 160);
    const email = clean(body.email, 254).toLowerCase();
    const phone = clean(body.phone, 40);
    const type = clean(body.project_type, 80);
    const timeline = clean(body.timeline, 80);
    const message = clean(body.message, 5000);

    if (!body.consent || name.length < 2 || company.length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !projectTypes.has(type) || message.length < 20) {
      return NextResponse.json({ error: 'Vérifiez les champs obligatoires et réessayez.' }, { status: 400 });
    }
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY ||
      !isClientPortalEmailConfigured()) {
      return NextResponse.json({ error: 'Le formulaire est en cours de configuration. Réessayez plus tard ou contactez-nous directement.' }, { status: 503 });
    }

    const code = String(randomInt(100000, 1000000));
    const tokenHash = hashClientEmailOtp(email, code);
    const admin = createAdminClient();
    const recentCutoff = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    const { data: recentRequests, error: rateLimitError } = await admin.from('client_requests')
      .select('id').eq('email', email).gte('created_at', recentCutoff).limit(1);
    if (rateLimitError) {
      console.error('Could not check client request rate limit:', rateLimitError.message);
      return NextResponse.json({ error: 'Le formulaire est temporairement indisponible.' }, { status: 503 });
    }
    if (recentRequests?.length) {
      return NextResponse.json({ error: 'Une demande vient déjà d’être envoyée avec cette adresse. Vérifiez votre boîte courriel.' }, { status: 429 });
    }
    const { data: saved, error } = await admin.from('client_requests').insert({
      name, company, email, phone: phone || null, project_type: type, timeline: timeline || null,
      message, status: 'pending_email', confirmation_token_hash: tokenHash,
      confirmation_expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      confirmation_attempts: 0,
    }).select('id').single();
    if (error || !saved) {
      console.error('Client request could not be saved:', error?.message);
      return NextResponse.json({ error: 'Votre demande n’a pas pu être enregistrée. Réessayez dans quelques minutes.' }, { status: 500 });
    }

    const confirmationUrl = new URL('/espace-client/confirmation', getClientPortalSiteUrl());
    confirmationUrl.searchParams.set('email', email);
    const safe = [name, company, email, phone || 'Non renseigné', type, timeline || 'À définir', message].map(escapeEmailHtml);
    const labels = ['Nom', 'Organisation', 'Courriel', 'Téléphone', 'Besoin', 'Délai'];
    const details = labels.map((label, i) => '<tr><td style="padding:8px 0;color:#aba49e;width:130px">' + escapeEmailHtml(label) + '</td><td style="padding:8px 0;color:#f1eeeb;font-weight:700">' + safe[i] + '</td></tr>').join('');
    const teamEmail = renderBrandedClientEmail({
      preheader: 'Une nouvelle demande de projet a été envoyée sur PeggTech.',
      eyebrow: 'Nouvelle demande · ' + escapeEmailHtml(type),
      title: escapeEmailHtml(name) + ' souhaite échanger.',
      intro: 'Une nouvelle demande de projet vient d’arriver dans votre espace de contact.',
      content: '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse">' + details + '</table><div style="margin-top:18px;padding:18px;border:1px solid #38322f;border-radius:12px;background:#211e1c;white-space:pre-wrap">' + safe[6].replace(/\n/g, '<br>') + '</div><p style="margin:16px 0 0;color:#aba49e;font-size:12px">Référence : ' + escapeEmailHtml(saved.id) + '</p>',
      footer: 'Vous pouvez répondre directement à cette adresse : ' + safe[2] + '.',
    });
    const clientEmail = renderBrandedClientEmail({
      preheader: 'Votre code de confirmation PeggTech est ' + code + ' et expire dans 15 minutes.',
      eyebrow: 'Vérification de votre adresse',
      title: 'Votre projet commence ici.',
      intro: 'Bonjour ' + safe[0] + ', nous avons bien reçu votre demande pour ' + safe[1] + '. Confirmez votre adresse avec ce code à usage unique :',
      content: '<div style="margin:8px 0 22px;padding:22px;border:1px solid #38322f;border-radius:14px;background:#211e1c;text-align:center"><span style="display:block;color:#aba49e;font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase">Votre code de vérification</span><strong style="display:block;margin-top:8px;color:#ff7026;font-family:Arial,Helvetica,sans-serif;font-size:38px;line-height:1.2;letter-spacing:10px">' + code + '</strong><span style="display:block;margin-top:8px;color:#aba49e;font-size:12px">Valable 15 minutes · Utilisable une seule fois</span></div><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse"><tr><td style="padding:7px 0;color:#aba49e">Votre besoin</td><td style="padding:7px 0;color:#f1eeeb;font-weight:700;text-align:right">' + safe[4] + '</td></tr><tr><td style="padding:7px 0;color:#aba49e">Délai</td><td style="padding:7px 0;color:#f1eeeb;font-weight:700;text-align:right">' + safe[5] + '</td></tr></table>',
      buttonLabel: 'Saisir mon code',
      buttonUrl: confirmationUrl.toString(),
      footer: 'Si vous n’avez pas envoyé cette demande, ignorez ce message. Ne communiquez ce code à personne.',
    });
    await Promise.all([
      sendClientPortalEmail({
        to: process.env.CLIENT_REQUESTS_EMAIL || 'contact@peggtech.com', replyTo: email,
        subject: 'Nouvelle demande de projet — ' + name.replace(/[\r\n]+/g, ' '),
        html: teamEmail,
        text: 'Nouvelle demande PeggTech\n' + labels.map((label, i) => label + ' : ' + [name, company, email, phone || 'Non renseigné', type, timeline || 'À définir'][i]).join('\n') + '\n\n' + message,
      }),
      sendClientPortalEmail({
        to: email, subject: code + ' — votre code PeggTech',
        html: clientEmail,
        text: 'Bonjour ' + name + ',\n\nVotre code de confirmation PeggTech est : ' + code + '\nIl expire dans 15 minutes.\n\nSaisissez-le ici : ' + confirmationUrl.toString() + '\n\nNe communiquez ce code à personne.',
      }),
    ]);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (cause) {
    console.error('Client request submission failed:', cause instanceof Error ? cause.message : 'Unknown error');
    return NextResponse.json({ error: 'Un problème empêche l’envoi des courriels. Contactez-nous avant un nouvel envoi.' }, { status: 500 });
  }
}
