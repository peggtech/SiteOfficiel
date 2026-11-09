import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/supabase/admin-auth';

export const runtime = 'nodejs';
const clean = (value: unknown, max: number) => typeof value === 'string' ? value.trim().slice(0, max) : '';
export async function POST(request: Request) {
  try {
    const { admin } = await requireAdmin();
    const body = await request.json();
    const projectId = clean(body.project_id, 36); const title = clean(body.title, 160); const text = clean(body.body, 5000);
    if (!/^[0-9a-f-]{36}$/i.test(projectId) || title.length < 2 || text.length < 2) return NextResponse.json({ error: 'Complétez le titre et le contenu.' }, { status: 400 });
    const { error } = await admin.from('project_updates').insert({ project_id: projectId, title, body: text });
    if (error) { console.error('[Admin] Update creation failed:', error.message); return NextResponse.json({ error: 'La mise à jour n’a pas pu être publiée.' }, { status: 500 }); }
    await admin.from('projects').update({ updated_at: new Date().toISOString() }).eq('id', projectId);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch { return NextResponse.json({ error: 'Votre session administrateur n’est plus valide.' }, { status: 401 }); }
}
