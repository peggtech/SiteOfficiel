import 'server-only';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function requireAdmin() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (error || typeof userId !== 'string') redirect('/espace-client/connexion?next=/sa_pt');

  const admin = createAdminClient();
  const { data: membership, error: membershipError } = await admin
    .from('admin_users').select('user_id, role').eq('user_id', userId).maybeSingle();
  if (membershipError || !membership || membership.role !== 'admin') redirect('/espace-client/connexion?next=/sa_pt');

  const claims = data?.claims as Record<string, unknown>;
  const userMetadata = claims.user_metadata && typeof claims.user_metadata === 'object'
    ? claims.user_metadata as Record<string, unknown> : {};
  return {
    admin,
    userId,
    role: membership.role,
    email: typeof claims.email === 'string' ? claims.email : 'Administrateur',
    name: typeof userMetadata.full_name === 'string' ? userMetadata.full_name : 'Administrateur PeggTech',
  };
}
