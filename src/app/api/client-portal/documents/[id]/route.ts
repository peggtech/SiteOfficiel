import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'Document introuvable.' }, { status: 404 });

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return NextResponse.json({ error: 'Le portail n’est pas encore configuré.' }, { status: 503 });
  }

  const { data: auth } = await supabase.auth.getClaims();
  if (typeof auth?.claims?.sub !== 'string') return NextResponse.redirect(new URL('/espace-client/connexion', _request.url));

  const { data: document } = await supabase.from('project_documents')
    .select('storage_path').eq('id', id).maybeSingle();
  if (!document?.storage_path) return NextResponse.json({ error: 'Document introuvable.' }, { status: 404 });

  const { data, error } = await supabase.storage.from('client-documents').createSignedUrl(document.storage_path, 60, { download: true });
  if (error || !data?.signedUrl) return NextResponse.json({ error: 'Le document n’est pas disponible.' }, { status: 503 });
  return NextResponse.redirect(data.signedUrl, { headers: { 'Cache-Control': 'private, no-store' } });
}
