import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return NextResponse.json({ isAdmin: false }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
    const admin = createAdminClient();
    const { data: membership, error: membershipError } = await admin.from('admin_users').select('role').eq('user_id', user.id).maybeSingle();
    if (membershipError) return NextResponse.json({ error: 'Vérification du compte indisponible.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
    return NextResponse.json({ isAdmin: membership?.role === 'admin' }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Vérification du compte indisponible.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
