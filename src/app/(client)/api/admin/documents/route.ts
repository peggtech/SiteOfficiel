import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { requireAdmin } from '@/lib/supabase/admin-auth';

export const runtime = 'nodejs';
const maxBytes = 20 * 1024 * 1024;
const allowed = new Map([
  ['application/pdf', 'pdf'], ['image/png', 'png'], ['image/jpeg', 'jpg'], ['image/webp', 'webp'],
  ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'docx'],
  ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'xlsx'],
]);

export async function POST(request: Request) {
  try {
    const { admin } = await requireAdmin();
    const form = await request.formData();
    const projectId = String(form.get('project_id') ?? '');
    const file = form.get('file');
    const category = String(form.get('category') ?? 'Document').trim().slice(0, 60) || 'Document';
    if (!/^[0-9a-f-]{36}$/i.test(projectId) || !(file instanceof File) || file.size < 1 || file.size > maxBytes) return NextResponse.json({ error: 'Fichier ou projet invalide. Taille maximale : 20 Mo.' }, { status: 400 });
    const extension = allowed.get(file.type);
    if (!extension) return NextResponse.json({ error: 'Type de fichier refusé. Utilisez PDF, PNG, JPG, WebP, DOCX ou XLSX.' }, { status: 415 });
    const { data: project } = await admin.from('projects').select('id').eq('id', projectId).maybeSingle();
    if (!project) return NextResponse.json({ error: 'Projet introuvable.' }, { status: 404 });
    const safeBase = file.name.replace(/\.[^.]+$/, '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'document';
    const path = `${projectId}/${randomUUID()}-${safeBase}.${extension}`;
    const { error: uploadError } = await admin.storage.from('client-documents').upload(path, file, { contentType: file.type, upsert: false });
    if (uploadError) { console.error('[Admin] Document upload failed:', uploadError.message); return NextResponse.json({ error: 'Le stockage privé a refusé le fichier. Vérifiez que le bucket client-documents existe.' }, { status: 503 }); }
    const { error } = await admin.from('project_documents').insert({ project_id: projectId, name: file.name.slice(0, 180), storage_path: path, category });
    if (error) {
      await admin.storage.from('client-documents').remove([path]);
      console.error('[Admin] Document metadata creation failed:', error.message);
      return NextResponse.json({ error: 'Les informations du document n’ont pas pu être enregistrées.' }, { status: 500 });
    }
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch { return NextResponse.json({ error: 'Votre session administrateur n’est plus valide.' }, { status: 401 }); }
}
