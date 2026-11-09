import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/supabase/admin-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { admin } = await requireAdmin();
    const requestId = new URL(request.url).searchParams.get('request_id');
    if (!requestId || !/^[0-9a-f-]{36}$/i.test(requestId)) {
      return NextResponse.json({ error: 'Conversation introuvable.' }, { status: 404 });
    }
    const { data, error } = await admin.from('client_messages')
      .select('id, sender_id, sender_role, body, created_at')
      .eq('request_id', requestId).order('created_at', { ascending: true }).limit(150);
    if (error) {
      console.error('[Admin messages] Could not load messages:', error.message);
      return NextResponse.json({ error: error.code === 'PGRST205' || error.code === '42P01'
        ? 'La messagerie doit être activée dans Supabase. Exécutez supabase/migrations/202610110002_client_messages.sql.'
        : 'Les messages ne peuvent pas être chargés.' }, { status: 503 });
    }
    return NextResponse.json({ messages: data ?? [] });
  } catch {
    return NextResponse.json({ error: 'Votre session administrateur n’est plus valide.' }, { status: 401 });
  }
}

export async function POST(request: Request) {
  try {
    const { admin, userId } = await requireAdmin();
    const body = await request.json();
    const requestId = typeof body.request_id === 'string' ? body.request_id : '';
    const text = typeof body.body === 'string' ? body.body.trim().slice(0, 5000) : '';
    if (!/^[0-9a-f-]{36}$/i.test(requestId) || !text) {
      return NextResponse.json({ error: 'Conversation ou message invalide.' }, { status: 400 });
    }
    const { data: clientRequest, error: lookupError } = await admin.from('client_requests')
      .select('id, user_id, status').eq('id', requestId).maybeSingle();
    if (lookupError || !clientRequest?.user_id || !['account_created', 'in_discussion', 'accepted'].includes(clientRequest.status)) {
      return NextResponse.json({ error: 'Ce client ne dispose pas encore d’un accès de messagerie.' }, { status: 404 });
    }

    const { data: message, error } = await admin.from('client_messages').insert({
      request_id: requestId, sender_id: userId, sender_role: 'admin', body: text,
    }).select('id, sender_id, sender_role, body, created_at').single();
    if (error || !message) {
      console.error('[Admin messages] Could not send message:', error?.message);
      return NextResponse.json({ error: error?.code === 'PGRST205' || error?.code === '42P01'
        ? 'La messagerie doit être activée dans Supabase. Exécutez supabase/migrations/202610110002_client_messages.sql.'
        : 'Votre message n’a pas pu être envoyé.' }, { status: 503 });
    }
    if (clientRequest.status === 'account_created') {
      const { error: statusError } = await admin.from('client_requests')
        .update({ status: 'in_discussion', updated_at: new Date().toISOString() }).eq('id', requestId);
      if (statusError) console.error('[Admin messages] Conversation status update failed:', statusError.message);
    }
    return NextResponse.json({ message }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Votre session administrateur n’est plus valide.' }, { status: 401 });
  }
}
