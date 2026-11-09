import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/supabase/admin-auth';

export const runtime = 'nodejs';
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { admin } = await requireAdmin();
    const { id } = await params;
    if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'Document introuvable.' }, { status: 404 });
    const { data: document } = await admin.from('project_documents').select('storage_path').eq('id', id).maybeSingle();
    if (!document?.storage_path) return NextResponse.json({ error: 'Document introuvable.' }, { status: 404 });
    const { data, error } = await admin.storage.from('client-documents').createSignedUrl(document.storage_path, 60, { download: true });
    if (error || !data?.signedUrl) return NextResponse.json({ error: 'Le document n’est pas disponible.' }, { status: 503 });
    return NextResponse.redirect(data.signedUrl, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch {
    return NextResponse.redirect(new URL('/espace-client/connexion?next=/sa_pt/documents', _request.url));
  }
}
