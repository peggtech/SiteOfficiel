import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/supabase/admin-auth';
import { AdminMessagesInbox } from '@/components/admin/AdminMessagesInbox';

export const metadata: Metadata = { title: 'Messages clients', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function AdminMessagesPage() {
  const { admin, userId } = await requireAdmin();
  const { data, error } = await admin.from('client_requests')
    .select('id, name, email, company, project_type, status, created_at')
    .in('status', ['account_created', 'in_discussion', 'accepted'])
    .not('user_id', 'is', null)
    .order('updated_at', { ascending: false });

  const requestIds = (data ?? []).map((request) => request.id);
  const { data: messages, error: messagesError } = requestIds.length
    ? await admin.from('client_messages')
      .select('request_id, body, sender_role, created_at')
      .in('request_id', requestIds)
      .order('created_at', { ascending: false })
    : { data: [], error: null };

  const latestByRequest = new Map<string, { body: string; sender_role: string; created_at: string }>();
  for (const message of messages ?? []) {
    if (!latestByRequest.has(message.request_id)) latestByRequest.set(message.request_id, message);
  }

  if (error) console.error('[Admin messages] Could not load client list:', error.message);
  return <AdminMessagesInbox requests={(data ?? []).map((request) => ({ ...request, latestMessage: latestByRequest.get(request.id) ?? null }))} adminUserId={userId} loadError={error ? 'Les dossiers clients ne peuvent pas être chargés.' : messagesError ? 'Les messages ne peuvent pas être chargés. Vérifiez que la migration de messagerie a été appliquée dans Supabase.' : undefined}/>;
}
