import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function getClientRequest(requestId: unknown) {
  if (typeof requestId !== 'string' || !/^[0-9a-f-]{36}$/i.test(requestId)) {
    return { error: NextResponse.json({ error: 'Conversation introuvable.' }, { status: 404 }) };
  }

  const supabase = await createClient();
  const { data: auth, error: authError } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (authError || typeof userId !== 'string') {
    return { error: NextResponse.json({ error: 'Connectez-vous pour accéder à vos messages.' }, { status: 401 }) };
  }

  const { data: request, error } = await supabase.from('client_requests')
    .select('id, status').eq('id', requestId).eq('user_id', userId).maybeSingle();
  if (error || !request) return { error: NextResponse.json({ error: 'Conversation introuvable.' }, { status: 404 }) };
  if (!['in_discussion', 'accepted'].includes(request.status)) {
    return { error: NextResponse.json({ error: 'La discussion sera disponible après l’ouverture de votre dossier par PeggTech.' }, { status: 403 }) };
  }
  return { supabase, userId, request };
}

export async function GET(request: Request) {
  try {
    const requestId = new URL(request.url).searchParams.get('request_id');
    const access = await getClientRequest(requestId);
    if ('error' in access) return access.error;
    const { data, error } = await createAdminClient().from('client_messages')
      .select('id, sender_id, sender_role, body, created_at')
      .eq('request_id', access.request.id).order('created_at', { ascending: true }).limit(150);
    if (error) {
      console.error('[Client messages] Could not load messages:', error.message);
      return NextResponse.json({ error: error.code === 'PGRST205' || error.code === '42P01'
        ? 'La messagerie n’est pas encore activée sur ce site. L’équipe PeggTech doit terminer sa configuration Supabase.'
        : 'Les messages ne peuvent pas être chargés pour le moment.' }, { status: 503 });
    }
    return NextResponse.json({ messages: data ?? [] });
  } catch {
    return NextResponse.json({ error: 'Votre session client doit être renouvelée.' }, { status: 401 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const text = typeof body.body === 'string' ? body.body.trim().slice(0, 5000) : '';
    if (text.length < 1) return NextResponse.json({ error: 'Écrivez un message avant de l’envoyer.' }, { status: 400 });
    const access = await getClientRequest(body.request_id);
    if ('error' in access) return access.error;

    const { data, error } = await createAdminClient().from('client_messages').insert({
      request_id: access.request.id,
      sender_id: access.userId,
      sender_role: 'client',
      body: text,
    }).select('id, sender_id, sender_role, body, created_at').single();
    if (error || !data) {
      console.error('[Client messages] Could not send message:', error?.message);
      return NextResponse.json({ error: error?.code === 'PGRST205' || error?.code === '42P01'
        ? 'La messagerie n’est pas encore activée sur ce site. L’équipe PeggTech doit terminer sa configuration Supabase.'
        : 'Votre message n’a pas pu être envoyé.' }, { status: 503 });
    }
    return NextResponse.json({ message: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Votre message n’a pas pu être envoyé.' }, { status: 503 });
  }
}
