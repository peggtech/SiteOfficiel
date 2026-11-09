import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return NextResponse.json({ error: 'Connexion requise.' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });

    const admin = createAdminClient();
    const { data: membership, error: membershipError } = await admin
      .from('admin_users')
      .select('user_id, role')
      .eq('user_id', user.id)
      .maybeSingle();

    if (membershipError) {
      console.error('Could not determine signed-in account destination:', membershipError.message);
      return NextResponse.json({ error: 'Vérification du compte indisponible.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
    }

    return NextResponse.json(
      { isAdmin: membership?.role === 'admin' },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (cause) {
    console.error('Could not determine signed-in account destination:', cause instanceof Error ? cause.message : 'Unknown error');
    return NextResponse.json({ error: 'Vérification du compte indisponible.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
