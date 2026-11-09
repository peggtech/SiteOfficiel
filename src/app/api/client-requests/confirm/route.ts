import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { hashClientEmailOtp } from '@/lib/client-portal-email';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const code = typeof body.code === 'string' ? body.code.trim() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{6}$/.test(code)) {
      return NextResponse.json({ error: 'Saisissez l’adresse e-mail de votre demande et le code à 6 chiffres.' }, { status: 400 });
    }

    const admin = createAdminClient();
    const now = new Date().toISOString();
    const { data: pending, error: lookupError } = await admin.from('client_requests')
      .select('id, email, confirmation_token_hash, confirmation_attempts')
      .eq('email', email).eq('status', 'pending_email')
      .gt('confirmation_expires_at', now).lt('confirmation_attempts', 5)
      .order('created_at', { ascending: false }).limit(1).maybeSingle();
    if (lookupError || !pending || !pending.confirmation_token_hash) {
      return NextResponse.json({ error: 'Code invalide ou expiré. Vérifiez le code reçu ou envoyez une nouvelle demande.' }, { status: 400 });
    }

    const expected = Buffer.from(pending.confirmation_token_hash, 'hex');
    const received = Buffer.from(hashClientEmailOtp(email, code), 'hex');
    const valid = expected.length === received.length && timingSafeEqual(expected, received);
    if (!valid) {
      await admin.from('client_requests').update({ confirmation_attempts: pending.confirmation_attempts + 1 })
        .eq('id', pending.id).eq('confirmation_attempts', pending.confirmation_attempts)
        .eq('status', 'pending_email');
      return NextResponse.json({ error: 'Ce code ne correspond pas. Vérifiez votre e-mail et réessayez.' }, { status: 400 });
    }

    const signupToken = randomBytes(32).toString('base64url');
    const signupHash = createHash('sha256').update(signupToken).digest('hex');
    const { data, error } = await admin.from('client_requests')
      .update({
        status: 'email_verified',
        email_verified_at: now,
        confirmation_token_hash: null,
        confirmation_expires_at: null,
        confirmation_attempts: 0,
        signup_token_hash: signupHash,
        signup_token_expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      })
      .eq('id', pending.id).eq('status', 'pending_email')
      .eq('confirmation_token_hash', pending.confirmation_token_hash)
      .select('email').maybeSingle();
    if (error || !data) {
      return NextResponse.json({ error: 'Ce code a déjà été utilisé. Connectez-vous ou envoyez une nouvelle demande.' }, { status: 409 });
    }

    const response = NextResponse.json({ ok: true, email: data.email });
    response.cookies.set('client_signup', signupToken, {
      httpOnly: true, secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax', path: '/api/client-requests/create-account', maxAge: 15 * 60,
    });
    return response;
  } catch {
    return NextResponse.json({ error: 'La confirmation est indisponible pour le moment.' }, { status: 503 });
  }
}
