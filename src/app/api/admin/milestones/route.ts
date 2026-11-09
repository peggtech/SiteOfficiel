import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/supabase/admin-auth';

export const runtime = 'nodejs';
const clean = (value: unknown, max: number) => typeof value === 'string' ? value.trim().slice(0, max) : '';
export async function POST(request: Request) {
  try {
    const { admin } = await requireAdmin();
    const body = await request.json();
    const projectId = clean(body.project_id, 36); const title = clean(body.title, 160); const date = clean(body.due_date, 10);
    if (!/^[0-9a-f-]{36}$/i.test(projectId) || title.length < 2 || (date && !/^\d{4}-\d{2}-\d{2}$/.test(date))) return NextResponse.json({ error: 'Renseignez une étape valide.' }, { status: 400 });
    const { count } = await admin.from('project_milestones').select('id', { count: 'exact', head: true }).eq('project_id', projectId);
    const { error } = await admin.from('project_milestones').insert({ project_id: projectId, title, due_date: date || null, position: count ?? 0 });
    if (error) { console.error('[Admin] Milestone creation failed:', error.message); return NextResponse.json({ error: 'L’étape n’a pas pu être ajoutée.' }, { status: 500 }); }
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch { return NextResponse.json({ error: 'Votre session administrateur n’est plus valide.' }, { status: 401 }); }
}
