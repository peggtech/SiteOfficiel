import { createHash } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { sendClientRequestStatusEmail } from '@/lib/client-portal-email';

export const runtime = 'nodejs';
const cleanEmail = (value: unknown) => typeof value === 'string' ? value.trim().toLowerCase() : '';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = cleanEmail(body.email);
    const password = typeof body.password === 'string' ? body.password : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 6 || password.length > 128) {
      return NextResponse.json({ error: 'Utilisez le courriel confirmé et un mot de passe de 6 caractères minimum.' }, { status: 400 });
    }

    const admin = createAdminClient();
    const cookieStore = await cookies();
    const signupToken = cookieStore.get('client_signup')?.value;
    if (!signupToken) return NextResponse.json({ error: 'Confirmez votre adresse avant de créer le compte.' }, { status: 401 });
    const signupHash = createHash('sha256').update(signupToken).digest('hex');
    const now = new Date().toISOString();
    const { data: pending, error: lookupError } = await admin.from('client_requests')
      .select('id, name, email, company, project_type, status').eq('signup_token_hash', signupHash).in('status', ['email_verified', 'accepted'])
      .is('user_id', null).gt('signup_token_expires_at', now).maybeSingle();
    if (lookupError || !pending || pending.email !== email) {
      return NextResponse.json({ error: 'Confirmez d’abord l’adresse utilisée pour votre demande.' }, { status: 400 });
    }

    const acceptedBeforeSignup = pending.status === 'accepted';
    const { data: claimed, error: claimError } = await admin.from('client_requests')
      .update({ status: 'activating' }).eq('id', pending.id).eq('status', pending.status)
      .is('user_id', null).select('id').maybeSingle();
    if (claimError || !claimed) {
      return NextResponse.json({ error: 'Cette demande est déjà liée à un compte.' }, { status: 409 });
    }

    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: pending.name },
    });
    if (createError || !created.user) {
      await admin.from('client_requests').update({ status: acceptedBeforeSignup ? 'accepted' : 'email_verified' }).eq('id', pending.id).eq('status', 'activating');
      const conflict = createError?.message.toLowerCase().includes('already') || createError?.message.toLowerCase().includes('registered');
      return NextResponse.json({ error: conflict ? 'Un compte existe déjà pour cette adresse. Connectez-vous plutôt.' : 'Le compte ne peut pas être créé pour le moment.' }, { status: conflict ? 409 : 503 });
    }

    const { error: linkError } = await admin.from('client_requests')
      .update({ status: acceptedBeforeSignup ? 'accepted' : 'account_created', user_id: created.user.id, signup_token_hash: null, signup_token_expires_at: null })
      .eq('id', pending.id).eq('status', 'activating');
    if (linkError) {
      await admin.auth.admin.deleteUser(created.user.id);
      await admin.from('client_requests').update({ status: acceptedBeforeSignup ? 'accepted' : 'email_verified' }).eq('id', pending.id).eq('status', 'activating');
      return NextResponse.json({ error: 'Le compte n’a pas pu être rattaché à la demande. Réessayez.' }, { status: 503 });
    }
    if (acceptedBeforeSignup) {
      const { data: project } = await admin.from('projects').select('id').contains('project_brief', { source_request_id: pending.id }).maybeSingle();
      if (project) {
        const { error: membershipError } = await admin.from('project_members').upsert({ project_id: project.id, user_id: created.user.id, role: 'client' }, { onConflict: 'project_id,user_id' });
        if (membershipError) console.error('[Client signup] Accepted project membership could not be linked:', membershipError.message);
      }
    }
    try {
      await sendClientRequestStatusEmail({
        to: email,
        name: pending.name,
        company: pending.company,
        projectType: pending.project_type,
        status: acceptedBeforeSignup ? 'accepted' : 'account_created',
      });
    } catch (emailError) {
      console.error('[Client signup] Account status email could not be sent:', emailError instanceof Error ? emailError.message : 'Unknown error');
    }
    const response = NextResponse.json({ ok: true });
    response.cookies.set('client_signup', '', { path: '/api/client-requests/create-account', maxAge: 0 });
    return response;
  } catch {
    return NextResponse.json({ error: 'La création du compte est indisponible pour le moment.' }, { status: 503 });
  }
}
