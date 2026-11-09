import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { generateProjectBriefPdf } from '@/lib/project-brief-pdf';
import { serializeProjectBrief, validateProjectForm } from '@/lib/projects/project-form-schema';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: auth, error: authError } = await supabase.auth.getClaims();
    const userId = auth?.claims?.sub;
    if (authError || typeof userId !== 'string') return NextResponse.json({ error: 'Connectez-vous pour créer un projet.' }, { status: 401 });

    let body: Record<string, unknown>;
    try { body = await request.json() as Record<string, unknown>; }
    catch { return NextResponse.json({ error: 'Les informations envoyées sont invalides.' }, { status: 400 }); }
    const validation = validateProjectForm(body, { client: true });
    if (!validation.ok) return NextResponse.json({ error: validation.error }, { status: 400 });
    const data = validation.data;

    const admin = createAdminClient();
    const { data: account, error: accountError } = await admin.from('client_requests')
      .select('name,email,phone,company,status').eq('user_id', userId).maybeSingle();
    if (accountError || !account || !['in_discussion', 'accepted'].includes(account.status)) {
      return NextResponse.json({ error: 'Votre compte client ne peut pas créer de projet pour le moment.' }, { status: 403 });
    }

    const reference = `PT-${new Date().getFullYear()}-${randomUUID().slice(0, 6).toUpperCase()}`;
    const description = data.description.trim();
    const brief = serializeProjectBrief({ ...data, user_id: userId, reference, company: account.company || data.company });
    const projectBriefJson = JSON.stringify(brief);
    if (projectBriefJson.length > 30000) return NextResponse.json({ error: 'Le dossier est trop volumineux. Réduisez la taille des textes ou listes.' }, { status: 400 });
    const startDate = data.start_date || null;
    const targetDate = data.target_date || null;
    const milestones = data.milestones.split('\n').map((line) => {
      const [title, date] = line.split('|', 2);
      return { title: title.trim().slice(0, 160), due_date: date?.trim() || null };
    }).filter((row) => row.title.length >= 2).slice(0, 30);

    let pdf: Buffer;
    try {
      pdf = await generateProjectBriefPdf({ name: data.name, reference, description, targetDate, status: 'planning', createdAt: new Date().toISOString(), client: account, brief });
    } catch (error) {
      console.error('[Client projects] Brief PDF generation failed:', error instanceof Error ? error.message : 'Unknown error');
      return NextResponse.json({ error: 'La fiche de projet n’a pas pu être générée.' }, { status: 500 });
    }

    const { data: project, error: projectError } = await admin.from('projects').insert({
      name: data.name.trim(), reference, description, status: 'planning', progress: 0, target_date: targetDate, project_brief: brief,
    }).select('id').single();
    if (projectError || !project) {
      console.error('[Client projects] Project insert failed:', projectError?.message);
      return NextResponse.json({ error: 'Le projet n’a pas pu être créé. Réessayez dans un instant.' }, { status: 500 });
    }

    const rollback = async () => { await admin.from('projects').delete().eq('id', project.id); };
    const { error: membershipError } = await admin.from('project_members').insert({ project_id: project.id, user_id: userId, role: 'client' });
    if (membershipError) {
      await rollback();
      console.error('[Client projects] Membership insert failed:', membershipError.message);
      return NextResponse.json({ error: 'Le projet n’a pas pu être associé à votre compte.' }, { status: 500 });
    }
    if (milestones.length) {
      const { error: milestoneError } = await admin.from('project_milestones').insert(milestones.map((milestone, position) => ({ project_id: project.id, title: milestone.title, due_date: milestone.due_date, position, status: 'upcoming' })));
      if (milestoneError) {
        await rollback();
        console.error('[Client projects] Milestone insert failed:', milestoneError.message);
        return NextResponse.json({ error: 'Le projet n’a pas pu être créé avec ses étapes.' }, { status: 500 });
      }
    }
    const documentName = `Fiche de cadrage - ${reference}.pdf`;
    const storagePath = `${project.id}/${randomUUID()}-fiche-cadrage-${reference}.pdf`;
    const { error: uploadError } = await admin.storage.from('client-documents').upload(storagePath, pdf, { contentType: 'application/pdf', upsert: false });
    if (uploadError) {
      await rollback();
      console.error('[Client projects] Brief PDF upload failed:', uploadError.message);
      return NextResponse.json({ error: 'La fiche PDF n’a pas pu être enregistrée dans les documents du projet.' }, { status: 503 });
    }
    const { error: documentError } = await admin.from('project_documents').insert({ project_id: project.id, name: documentName, storage_path: storagePath, category: 'Cadrage' });
    if (documentError) {
      await admin.storage.from('client-documents').remove([storagePath]);
      await rollback();
      console.error('[Client projects] Brief document metadata failed:', documentError.message);
      return NextResponse.json({ error: 'La fiche PDF n’a pas pu être ajoutée aux documents du projet.' }, { status: 500 });
    }
    return NextResponse.json({ ok: true, id: project.id, reference, document_name: documentName }, { status: 201 });
  } catch (error) {
    console.error('[Client projects] Unexpected error:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Votre session client doit être renouvelée.' }, { status: 401 });
  }
}

export async function PATCH(request: Request) {
  let supabase: Awaited<ReturnType<typeof createClient>> | undefined;
  let admin: ReturnType<typeof createAdminClient> | undefined;
  try {
    supabase = await createClient();
    const { data: auth, error: authError } = await supabase.auth.getClaims();
    const userId = auth?.claims?.sub;
    if (authError || typeof userId !== 'string') return NextResponse.json({ error: 'Connectez-vous pour modifier ce projet.' }, { status: 401 });
    let body: Record<string, unknown>;
    try { body = await request.json() as Record<string, unknown>; }
    catch { return NextResponse.json({ error: 'Les informations envoyées sont invalides.' }, { status: 400 }); }
    const projectId = typeof body.id === 'string' && /^[0-9a-f-]{36}$/i.test(body.id) ? body.id : '';
    if (!projectId) return NextResponse.json({ error: 'Le projet à modifier est invalide.' }, { status: 400 });
    const validation = validateProjectForm(body, { client: true });
    if (!validation.ok) return NextResponse.json({ error: validation.error }, { status: 400 });
    const data = validation.data;
    admin = createAdminClient();
    const { data: account, error: accountError } = await admin.from('client_requests')
      .select('name,email,phone,company,status').eq('user_id', userId).maybeSingle();
    if (accountError || !account || !['in_discussion', 'accepted'].includes(account.status)) {
      return NextResponse.json({ error: 'Votre compte client ne peut pas modifier ce projet pour le moment.' }, { status: 403 });
    }
    const { data: membership, error: membershipError } = await admin.from('project_members')
      .select('project_id').eq('project_id', projectId).eq('user_id', userId).eq('role', 'client').maybeSingle();
    if (membershipError || !membership) return NextResponse.json({ error: 'Ce projet n’est pas associé à votre compte.' }, { status: 404 });
    const { data: project, error: projectError } = await admin.from('projects')
      .select('id,reference,status,project_brief').eq('id', projectId).maybeSingle();
    if (projectError || !project || project.status === 'draft') return NextResponse.json({ error: 'Ce projet ne peut pas être modifié.' }, { status: 404 });
    if (project.status === 'completed') return NextResponse.json({ error: 'Un projet terminé ne peut plus être modifié depuis cet espace.' }, { status: 409 });

    const sourceBrief = project.project_brief && typeof project.project_brief === 'object' && !Array.isArray(project.project_brief)
      ? project.project_brief as Record<string, unknown> : {};
    const reference = project.reference as string;
    const brief = { ...serializeProjectBrief({ ...data, user_id: userId, reference }), ...(typeof sourceBrief.source_request_id === 'string' ? { source_request_id: sourceBrief.source_request_id } : {}) };
    if (JSON.stringify(brief).length > 30000) return NextResponse.json({ error: 'Le dossier est trop volumineux. Réduisez la taille des textes ou listes.' }, { status: 400 });
    const { data: oldMilestones, error: milestonesReadError } = await admin.from('project_milestones')
      .select('title,description,status,due_date,position').eq('project_id', projectId).order('position', { ascending: true });
    if (milestonesReadError) return NextResponse.json({ error: 'Les étapes de ce projet ne peuvent pas être chargées.' }, { status: 500 });
    const milestoneRows = data.milestones.split('\n').map((line) => {
      const [title, date] = line.split('|', 2);
      const normalizedTitle = title.trim().toLocaleLowerCase();
      const previous = oldMilestones?.find((milestone) => milestone.title.trim().toLocaleLowerCase() === normalizedTitle);
      return { project_id: projectId, title: title.trim().slice(0, 160), description: previous?.description ?? null, due_date: date?.trim() || null, position: 0, status: previous?.status ?? 'upcoming' };
    }).filter((row) => row.title.length >= 2).slice(0, 30).map((row, position) => ({ ...row, position }));
    let pdf: Buffer;
    try {
      pdf = await generateProjectBriefPdf({ name: data.name, reference, description: data.description, targetDate: data.target_date || null, status: project.status, createdAt: new Date().toISOString(), client: account, brief });
    } catch (error) {
      console.error('[Client projects] Updated brief PDF generation failed:', error instanceof Error ? error.message : 'Unknown error');
      return NextResponse.json({ error: 'La nouvelle fiche PDF n’a pas pu être générée. Aucun changement n’a été enregistré.' }, { status: 500 });
    }
    const storagePath = `${projectId}/${randomUUID()}-fiche-cadrage-${reference}-maj.pdf`;
    const { error: uploadError } = await admin.storage.from('client-documents').upload(storagePath, pdf, { contentType: 'application/pdf', upsert: false });
    if (uploadError) return NextResponse.json({ error: 'La fiche PDF mise à jour n’a pas pu être enregistrée.' }, { status: 503 });
    const { data: document, error: documentError } = await admin.from('project_documents').insert({ project_id: projectId, name: `Fiche de cadrage mise à jour - ${reference}.pdf`, storage_path: storagePath, category: 'Cadrage' }).select('id').single();
    if (documentError || !document) {
      await admin.storage.from('client-documents').remove([storagePath]);
      return NextResponse.json({ error: 'La nouvelle fiche n’a pas pu être ajoutée aux documents. Aucun changement n’a été enregistré.' }, { status: 500 });
    }

    const { error: deleteMilestonesError } = await admin.from('project_milestones').delete().eq('project_id', projectId);
    if (deleteMilestonesError) {
      await admin.from('project_documents').delete().eq('id', document.id);
      await admin.storage.from('client-documents').remove([storagePath]);
      return NextResponse.json({ error: 'Les étapes existantes n’ont pas pu être remplacées.' }, { status: 500 });
    }
    if (milestoneRows.length) {
      const { error: insertMilestonesError } = await admin.from('project_milestones').insert(milestoneRows);
      if (insertMilestonesError) {
        if (oldMilestones?.length) await admin.from('project_milestones').insert(oldMilestones.map((row) => ({ ...row, project_id: projectId })));
        await admin.from('project_documents').delete().eq('id', document.id);
        await admin.storage.from('client-documents').remove([storagePath]);
        return NextResponse.json({ error: 'Les étapes modifiées n’ont pas pu être enregistrées.' }, { status: 500 });
      }
    }
    const { error: updateError } = await admin.from('projects').update({
      name: data.name.trim(), description: data.description.trim(), target_date: data.target_date || null,
      project_brief: brief, updated_at: new Date().toISOString(),
    }).eq('id', projectId);
    if (updateError) {
      await admin.from('project_milestones').delete().eq('project_id', projectId);
      if (oldMilestones?.length) await admin.from('project_milestones').insert(oldMilestones.map((row) => ({ ...row, project_id: projectId })));
      await admin.from('project_documents').delete().eq('id', document.id);
      await admin.storage.from('client-documents').remove([storagePath]);
      console.error('[Client projects] Project brief update failed:', updateError.message);
      return NextResponse.json({ error: 'Le projet n’a pas pu être mis à jour.' }, { status: 500 });
    }
    return NextResponse.json({ ok: true, id: projectId, document_name: `Fiche de cadrage mise à jour - ${reference}.pdf` });
  } catch (error) {
    console.error('[Client projects] Project update failed:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Votre session client doit être renouvelée.' }, { status: 401 });
  }
}
