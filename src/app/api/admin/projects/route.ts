import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { requireAdmin } from '@/lib/supabase/admin-auth';
import { generateProjectBriefPdf } from '@/lib/project-brief-pdf';
import { serializeProjectBrief, validateProjectForm } from '@/lib/projects/project-form-schema';

export const runtime = 'nodejs';
const clean = (value: unknown, max: number) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const statuses = new Set(['draft', 'planning', 'in_progress', 'review', 'paused']);

export async function POST(request: Request) {
  try {
    const { admin } = await requireAdmin();
    const body = await request.json();
    if (typeof body.id === 'string' && /^[0-9a-f-]{36}$/i.test(body.id)) {
      const progress = Number(body.progress);
      if (!Number.isInteger(progress) || progress < 0 || progress > 100 || !new Set(['draft', 'planning', 'in_progress', 'review', 'completed', 'paused']).has(body.status)) {
        return NextResponse.json({ error: 'Progression ou statut invalide.' }, { status: 400 });
      }
      const { error: updateError } = await admin.from('projects').update({ progress, status: body.status, updated_at: new Date().toISOString() }).eq('id', body.id);
      if (updateError) return NextResponse.json({ error: 'La progression n’a pas pu être enregistrée.' }, { status: 500 });
      return NextResponse.json({ ok: true });
    }
    const validation = validateProjectForm(body);
    if (!validation.ok) return NextResponse.json({ error: validation.error }, { status: 400 });
    const data = validation.data;
    const name = data.name;
    const reference = clean(data.reference, 40).toUpperCase();
    const description = data.description;
    const status = clean(body.status, 30);
    const targetDate = data.target_date;
    const userId = data.user_id;
    const brief = serializeProjectBrief(data);
    let serializedBrief = '';
    try { serializedBrief = JSON.stringify(brief); } catch { serializedBrief = ''; }
    const startDate = data.start_date;
    const milestoneRows = data.milestones.split('\n').map((row: string) => {
      const [titlePart, datePart] = row.split('|', 2);
      return { title: clean(titlePart, 160), due_date: clean(datePart, 10) || null };
    }).filter((row: { title: string; due_date: string | null }) => row.title.length >= 2).slice(0, 30);
    if (!statuses.has(status) || serializedBrief.length > 30000 || !serializedBrief) {
      return NextResponse.json({ error: 'Vérifiez le nom, la référence, l’état et les autres champs.' }, { status: 400 });
    }
    const finalReference = reference || `PT-${new Date().getFullYear()}-${randomUUID().slice(0, 6).toUpperCase()}`;
    const { data: clientRequest } = userId
      ? await admin.from('client_requests').select('name,email,phone,company').eq('user_id', userId).maybeSingle()
      : { data: null };
    if (userId && !clientRequest) return NextResponse.json({ error: 'Le client sélectionné ne possède pas de compte valide.' }, { status: 400 });
    let briefPdf: Buffer;
    try {
      briefPdf = await generateProjectBriefPdf({
        name, reference: finalReference, description, targetDate: targetDate || null, status,
        createdAt: new Date().toISOString(), client: clientRequest, brief,
      });
    } catch (pdfError) {
      console.error('[Admin] Project brief PDF generation failed:', pdfError instanceof Error ? pdfError.message : 'Unknown error');
      return NextResponse.json({ error: 'La fiche PDF du projet n’a pas pu être générée. Le projet n’a pas été créé.' }, { status: 500 });
    }

    const { data: project, error } = await admin.from('projects').insert({ name, reference: finalReference, description, status, project_brief: brief, progress: 0, target_date: targetDate || null }).select('id').single();
    if (error || !project) {
      console.error('[Admin] Project creation failed:', error?.message);
      return NextResponse.json({ error: error?.code === '23505' ? 'Cette référence existe déjà.' : error?.code === '42703' || error?.code === '23514' ? 'Appliquez la migration supabase/migrations/202610120001_project_brief.sql avant de créer un projet.' : 'Le projet n’a pas pu être créé.' }, { status: 500 });
    }
    if (userId) {
      const { error: membershipError } = await admin.from('project_members').insert({ project_id: project.id, user_id: userId, role: 'client' });
      if (membershipError) {
        await admin.from('projects').delete().eq('id', project.id);
        console.error('[Admin] Project membership creation failed:', membershipError.message);
        return NextResponse.json({ error: 'Le projet n’a pas pu être associé à ce client.' }, { status: 500 });
      }
    }
    if (milestoneRows.length) {
      const { error: milestoneError } = await admin.from('project_milestones').insert(milestoneRows.map((milestone: { title: string; due_date: string | null }, position: number) => ({ project_id: project.id, title: milestone.title, due_date: milestone.due_date, position, status: 'upcoming' })));
      if (milestoneError) {
        await admin.from('projects').delete().eq('id', project.id);
        console.error('[Admin] Initial project milestones failed:', milestoneError.message);
        return NextResponse.json({ error: 'Le projet n’a pas pu être créé avec ses étapes. Vérifiez les migrations de l’espace client.' }, { status: 500 });
      }
    }
    const safeReference = finalReference.replace(/[^A-Z0-9_-]/g, '-');
    const documentName = `Fiche de cadrage - ${safeReference}.pdf`;
    const storagePath = `${project.id}/${randomUUID()}-fiche-cadrage-${safeReference}.pdf`;
    const { error: uploadError } = await admin.storage.from('client-documents').upload(storagePath, briefPdf, { contentType: 'application/pdf', upsert: false });
    if (uploadError) {
      await admin.from('projects').delete().eq('id', project.id);
      console.error('[Admin] Project brief PDF upload failed:', uploadError.message);
      return NextResponse.json({ error: 'Le PDF a été généré, mais le stockage privé du projet a refusé son enregistrement. Vérifiez le bucket client-documents.' }, { status: 503 });
    }
    const { data: document, error: documentError } = await admin.from('project_documents').insert({ project_id: project.id, name: documentName, storage_path: storagePath, category: 'Cadrage' }).select('id').single();
    if (documentError || !document) {
      await admin.storage.from('client-documents').remove([storagePath]);
      await admin.from('projects').delete().eq('id', project.id);
      console.error('[Admin] Project brief PDF metadata failed:', documentError?.message ?? 'No document row returned');
      return NextResponse.json({ error: 'Le PDF a été généré mais n’a pas pu être ajouté aux documents du projet.' }, { status: 500 });
    }
    return NextResponse.json({ ok: true, id: project.id, document_id: document.id, document_name: documentName }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Votre session administrateur n’est plus valide.' }, { status: 401 });
  }
}
