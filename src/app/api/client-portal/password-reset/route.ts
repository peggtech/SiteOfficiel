import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getClientPortalSiteUrl, renderBrandedClientEmail, sendClientPortalEmail } from '@/lib/client-portal-email';

export const runtime = 'nodejs';
const genericResponse = { ok: true };
const unavailableResponse = () => NextResponse.json(
  { error: 'Le service de récupération est temporairement indisponible. Réessayez plus tard ou contactez PeggTech.' },
  { status: 503 },
);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Saisissez une adresse courriel valide.' }, { status: 400 });
    }
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY ||
      !process.env.RESEND_API_KEY) {
      console.error('Password recovery is missing Supabase or Resend production configuration.');
      return unavailableResponse();
    }

    const origin = getClientPortalSiteUrl();
    const admin = createAdminClient();
    const { data, error } = await admin.auth.admin.generateLink({
      type: 'recovery',
      email,
    });

    // Return the same confirmation for unknown addresses so account existence is not disclosed.
    if (error) {
      const unknownAccount = error.status === 404 || error.code === 'user_not_found';
      if (!unknownAccount) {
        console.error('Password recovery link could not be generated:', { status: error.status, code: error.code, message: error.message });
        return unavailableResponse();
      }
      return NextResponse.json(genericResponse);
    }
    if (!data?.properties?.action_link || !data.properties.hashed_token) {
      console.error('Password recovery link response was missing token data.');
      return unavailableResponse();
    }

    const resetUrl = new URL('/espace-client/reinitialiser-mot-de-passe', origin);
    resetUrl.searchParams.set('token_hash', data.properties.hashed_token);
    resetUrl.searchParams.set('type', 'recovery');
    const html = renderBrandedClientEmail({
      preheader: 'Choisissez un nouveau mot de passe pour votre espace client PeggTech.',
      eyebrow: 'Sécurité de votre compte',
      title: 'Réinitialisez votre mot de passe.',
      intro: 'Nous avons reçu une demande pour modifier le mot de passe de votre espace client. Utilisez le bouton ci-dessous pour en choisir un nouveau.',
      content: '<p style="margin:0">Pour votre sécurité, ce lien est personnel et à usage unique. Si vous n’êtes pas à l’origine de cette demande, ignorez simplement ce message.</p>',
      buttonLabel: 'Choisir un nouveau mot de passe',
      buttonUrl: resetUrl.toString(),
      footer: 'Ne transférez pas ce lien et ne le partagez avec personne.',
    });
    await sendClientPortalEmail({
      to: email,
      subject: 'Réinitialisez votre mot de passe PeggTech',
      html,
      text: 'Nous avons reçu une demande de réinitialisation du mot de passe de votre espace client PeggTech. Ouvrez ce lien sécurisé pour en choisir un nouveau : ' + resetUrl.toString() + '\n\nSi vous n’avez pas demandé ce changement, ignorez ce message.',
    });

    return NextResponse.json(genericResponse);
  } catch (cause) {
    console.error('Password recovery email could not be sent:', cause instanceof Error ? cause.message : 'Unknown error');
    return unavailableResponse();
  }
}
