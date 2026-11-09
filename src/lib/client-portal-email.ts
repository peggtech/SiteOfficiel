import 'server-only';
import { createHmac } from 'node:crypto';

type ClientPortalEmail = {
  to: string;
  subject: string;
  html: string;
  text: string;
  from?: string;
  replyTo?: string;
};

export function isClientPortalEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

export function getClientPortalSiteUrl() {
  if (process.env.NODE_ENV === 'production') return 'https://client.peggtech.com';
  return process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
}

export function hashClientEmailOtp(email: string, code: string) {
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) throw new Error('La protection du code de confirmation n’est pas configurée.');
  return createHmac('sha256', secret).update(`${email}:${code}`).digest('hex');
}

export function renderBrandedClientEmail({
  preheader,
  eyebrow,
  title,
  intro,
  content,
  buttonLabel,
  buttonUrl,
  footer,
}: {
  preheader: string;
  eyebrow: string;
  title: string;
  intro: string;
  content: string;
  buttonLabel?: string;
  buttonUrl?: string;
  footer: string;
}) {
  const logoUrl = `${getClientPortalSiteUrl()}/assets/img/peggtech-symbol.png`;
  const brand = `<table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td style="padding-right:10px"><img src="${logoUrl}" width="46" height="46" alt="" style="display:block;width:46px;height:46px;object-fit:contain;filter:hue-rotate(198deg) saturate(.88)"></td><td><table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td style="color:#181a17;font-family:Orbitron,Arial,sans-serif;font-size:19px;font-weight:700;letter-spacing:-.6px;line-height:1;text-transform:uppercase;white-space:nowrap">Pegg<span style="color:#c85716">Tech</span></td></tr><tr><td style="padding-top:4px;color:#c85716;font-family:Orbitron,Arial,sans-serif;font-size:8px;font-weight:700;letter-spacing:0;line-height:1;text-transform:uppercase;white-space:nowrap">Votre espace client</td></tr></table></td></tr></table>`;
  const button = buttonLabel && buttonUrl
    ? `<tr><td style="padding:8px 30px 28px"><a href="${buttonUrl}" style="display:inline-block;padding:13px 21px;border-radius:8px;background:#c85716;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px">${buttonLabel} &nbsp;→</a></td></tr>`
    : '';
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head><body style="margin:0;padding:0;background:#f5f5f2;font-family:Arial,Helvetica,sans-serif;color:#181a17"><div style="display:none;max-height:0;overflow:hidden;opacity:0">${preheader}</div><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f5f5f2;padding:28px 12px"><tr><td align="center"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px"><tr><td style="padding:0 0 18px">${brand}</td></tr><tr><td style="padding:29px 30px 24px;background:#fff;border:1px solid #e7e8e2;border-radius:18px"><p style="margin:0 0 11px;color:#c85716;font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase">${eyebrow}</p><h1 style="margin:0;color:#181a17;font-size:27px;line-height:1.2;letter-spacing:-.45px">${title}</h1><p style="margin:15px 0 0;color:#565a52;font-size:15px;line-height:1.7">${intro}</p><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td style="padding:20px 0 4px;color:#34372f;font-size:14px;line-height:1.75">${content}</td></tr></table>${button}</td></tr><tr><td align="center" style="padding:17px 0 0"><table role="presentation" cellspacing="0" cellpadding="0" border="0" style="background:#fff;border:1px solid #e7e8e2;border-radius:12px"><tr><td style="padding:12px 18px;color:#73766e;font-size:11px;line-height:1.6;text-align:center">${footer}<br><span style="color:#c85716">PeggTech · Votre espace client</span></td></tr></table></td></tr><tr><td align="center" style="padding:13px 8px 0;color:#9a9d94;font-size:10px">Ce message vous est adressé par PeggTech · <a href="mailto:contact@peggtech.com" style="color:#c85716;text-decoration:none">contact@peggtech.com</a></td></tr></table></td></tr></table></body></html>`;
}

export async function sendClientPortalEmail(email: ClientPortalEmail) {
  const apiKey = process.env.RESEND_API_KEY;
  const configuredSender = (email.from || process.env.RESEND_FROM_EMAIL || 'PeggTech <contact@peggtech.com>').trim();
  const senderWithoutName = configuredSender.match(/^<([^<>]+)>$/);
  const from = senderWithoutName
    ? `PeggTech <${senderWithoutName[1].trim()}>`
    : /^[^\s<>]+@[^\s<>]+$/.test(configuredSender)
      ? `PeggTech <${configuredSender}>`
      : configuredSender;
  if (!apiKey || !from) {
    throw new Error('L’envoi de courriels du portail n’est pas configuré.');
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [email.to],
      subject: email.subject,
      html: email.html,
      text: email.text,
      reply_to: email.replyTo || 'contact@peggtech.com',
    }),
    cache: 'no-store',
  });

  if (!response.ok) {
    console.error('Resend rejected a client portal email with status:', response.status);
    throw new Error('Resend n’a pas accepté le courriel.');
  }
}

export async function sendClientRequestStatusEmail({
  to, name, company, projectType, status,
}: {
  to: string;
  name: string;
  company: string;
  projectType: string;
  status: 'account_created' | 'in_discussion' | 'accepted' | 'declined' | 'email_verified';
}) {
  const statusCopy = {
    email_verified: { label: 'Demande reçue', detail: 'Votre adresse est confirmée. L’équipe PeggTech va étudier votre demande et vous tiendra informé de la suite.' },
    account_created: { label: 'Compte créé · demande en étude', detail: 'Votre compte est actif et votre demande est en cours d’étude par l’équipe PeggTech.' },
    in_discussion: { label: 'Échange en cours', detail: 'L’équipe PeggTech souhaite poursuivre la discussion avec vous. Retrouvez les échanges dans votre espace client.' },
    accepted: { label: 'Projet accepté', detail: 'Votre projet est accepté. Son dossier et son suivi sont maintenant disponibles dans votre espace client.' },
    declined: { label: 'Demande clôturée', detail: 'La demande a été clôturée. Si vous souhaitez en parler, répondez à ce courriel ou contactez notre équipe.' },
  }[status];
  const safeName = escapeEmailHtml(name);
  const safeCompany = escapeEmailHtml(company);
  const safeProjectType = escapeEmailHtml(projectType);
  const siteUrl = getClientPortalSiteUrl();
  const html = renderBrandedClientEmail({
    preheader: `Mise à jour : ${statusCopy.label}.`,
    eyebrow: 'Suivi de votre demande',
    title: statusCopy.label,
    intro: `Bonjour ${safeName}, le statut de votre demande PeggTech a été mis à jour.`,
    content: `<div style="padding:15px 17px;border:1px solid #e7e8e2;border-radius:12px;background:#fff"><p style="margin:0;color:#181a17;font-size:14px;font-weight:700">${safeCompany} · ${safeProjectType}</p><p style="margin:9px 0 0;color:#565a52;font-size:13px;line-height:1.7">${statusCopy.detail}</p></div>`,
    buttonLabel: 'Voir le suivi de ma demande',
    buttonUrl: `${siteUrl}/espace-client/tableau-de-bord`,
    footer: 'Vous recevez ce message car le statut de votre demande PeggTech a changé.',
  });
  await sendClientPortalEmail({
    to,
    subject: `Mise à jour de votre demande — ${statusCopy.label} | PeggTech`,
    html,
    text: `Bonjour ${name},\n\nLe statut de votre demande PeggTech a été mis à jour.\nStatut : ${statusCopy.label}\nProjet : ${company} · ${projectType}\n\n${statusCopy.detail}\n\nConsulter le suivi : ${siteUrl}/espace-client/tableau-de-bord\n\nPeggTech · contact@peggtech.com`,
  });
}

export function escapeEmailHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character] ?? character);
}
