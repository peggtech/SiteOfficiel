import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { requireAdmin } from '@/lib/supabase/admin-auth';
import { generateProjectBriefPdf } from '@/lib/project-brief-pdf';
import { emptyProjectBrief, serializeProjectBrief } from '@/lib/projects/project-form-schema';
import { sendClientRequestStatusEmail } from '@/lib/client-portal-email';

export const runtime = 'nodejs';
const statuses = new Set(['email_verified', 'in_discussion', 'accepted', 'declined']);

async function ensureAcceptedProject(admin: Awaited<ReturnType<typeof requireAdmin>>['admin'], requestRecord: {
  id: string; user_id: string | null; name: string; email: string; phone: string | null; company: string; project_type: string; timeline: string | null; message: string;
}) {
  const { data: existing, error: lookupError } = await admin.from('projects').select('id')
    .contains('project_brief', { source_request_id: requestRecord.id }).maybeSingle();
  if (lookupError) throw new Error(`Le projet lié à cette demande n’a pas pu être recherché : ${lookupError.message}`);
  if (existing) {
    if (requestRecord.user_id) {
      const { error } = await admin.from('project_members').upsert({ project_id: existing.id, user_id: requestRecord.user_id, role: 'client' }, { onConflict: 'project_id,user_id' });
      if (error) throw new Error(`Le projet existe, mais son accès client n’a pas pu être activé : ${error.message}`);
    }
    return existing.id as string;
  }

  const projectType = ({
    'Site ou plateforme web': 'site-vitrine', 'Application mobile': 'application-mobile', 'Logiciel métier': 'autre',
    'Intelligence artificielle': 'ia', Automatisation: 'automatisation', 'Conseil et infrastructure': 'autre', Autre: 'autre',
  } as Record<string, string>)[requestRecord.project_type] ?? 'autre';
  const projectName = `${requestRecord.company || requestRecord.name} · ${requestRecord.project_type}`.slice(0, 140);
  const briefData = {
    ...emptyProjectBrief,
    name: projectName,
    company: requestRecord.company,
    project_type: projectType,
    summary: requestRecord.message.slice(0, 2000),
    description: requestRecord.message.slice(0, 3000),
    budget_notes: requestRecord.timeline ? `Délai souhaité indiqué dans la demande : ${requestRecord.timeline}` : '',
  };
  const reference = `PT-${new Date().getFullYear()}-${randomUUID().slice(0, 6).toUpperCase()}`;
  const brief = { ...serializeProjectBrief({ ...briefData, reference }), source_request_id: requestRecord.id };
  const createdAt = new Date().toISOString();
  let pdf: Buffer;
  try {
    pdf = await generateProjectBriefPdf({ name: projectName, reference, description: requestRecord.message, targetDate: null, status: 'planning', createdAt, client: requestRecord, brief });
  } catch (error) {
    console.error('[Admin] Accepted request brief PDF failed:', error instanceof Error ? error.message : 'Unknown error');
    throw new Error('La fiche de projet n’a pas pu être générée. La demande n’a pas été acceptée.');
  }

  const { data: project, error: projectError } = await admin.from('projects').insert({
    name: projectName, reference, description: requestRecord.message.slice(0, 3000), status: 'planning', progress: 0, project_brief: brief,
  }).select('id').single();
  if (projectError || !project) {
    console.error('[Admin] Accepted request project creation failed:', projectError?.message);
    throw new Error('Le vrai projet n’a pas pu être créé. Vérifiez la migration du dossier projet dans Supabase.');
  }

  const storagePath = `${project.id}/${randomUUID()}-fiche-cadrage-${reference}.pdf`;
  const rollback = async () => {
    await admin.storage.from('client-documents').remove([storagePath]);
    await admin.from('projects').delete().eq('id', project.id);
  };
  if (requestRecord.user_id) {
    const { error } = await admin.from('project_members').insert({ project_id: project.id, user_id: requestRecord.user_id, role: 'client' });
    if (error) { await rollback(); throw new Error('Le projet a été préparé, mais il n’a pas pu être rattaché au compte client.'); }
  }
  const milestones = briefData.milestones.split('\n').map((title, position) => ({ project_id: project.id, title: title.trim(), position, status: 'upcoming' })).filter((item) => item.title.length >= 2);
  if (milestones.length) {
    const { error } = await admin.from('project_milestones').insert(milestones);
    if (error) { await rollback(); throw new Error('Les étapes de départ n’ont pas pu être ajoutées au projet.'); }
  }
  const { error: uploadError } = await admin.storage.from('client-documents').upload(storagePath, pdf, { contentType: 'application/pdf', upsert: false });
  if (uploadError) { await rollback(); throw new Error('La fiche de cadrage n’a pas pu être ajoutée aux documents du projet.'); }
  const { error: documentError } = await admin.from('project_documents').insert({ project_id: project.id, name: `Fiche de cadrage - ${reference}.pdf`, storage_path: storagePath, category: 'Cadrage' });
  if (documentError) { await rollback(); throw new Error('Le projet existe, mais sa fiche PDF n’a pas pu être enregistrée.'); }
  return project.id as string;
}

export async function PATCH(request: Request) {
  try {
    const { admin } = await requireAdmin();
    const body = await request.json();
    if (typeof body.id !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.id) || !statuses.has(body.status)) {
      return NextResponse.json({ error: 'Demande ou statut invalide.' }, { status: 400 });
    }
    const { data: requestRecord, error: requestError } = await admin.from('client_requests')
      .select('id,user_id,name,email,phone,company,project_type,timeline,message,status').eq('id', body.id).maybeSingle();
    if (requestError || !requestRecord) return NextResponse.json({ error: 'Cette demande n’existe plus ou ne peut pas être chargée.' }, { status: 404 });
    if (body.status === 'accepted') {
      try { await ensureAcceptedProject(admin, requestRecord); }
      catch (error) {
        console.error('[Admin] Accepted request setup failed:', error instanceof Error ? error.message : 'Unknown error');
        return NextResponse.json({ error: error instanceof Error ? error.message : 'Le projet accepté n’a pas pu être créé.' }, { status: 503 });
      }
    }
    const { error } = await admin.from('client_requests').update({ status: body.status, updated_at: new Date().toISOString() }).eq('id', body.id);
    if (error) {
      console.error('[Admin] Request update failed:', error.message);
      return NextResponse.json({ error: 'Le statut n’a pas pu être enregistré.' }, { status: 500 });
    }
    let notificationSent = false;
    if (requestRecord.status !== body.status) {
      try {
        await sendClientRequestStatusEmail({
          to: requestRecord.email,
          name: requestRecord.name,
          company: requestRecord.company,
          projectType: requestRecord.project_type,
          status: body.status,
        });
        notificationSent = true;
      } catch (emailError) {
        console.error('[Admin] Request status email could not be sent:', emailError instanceof Error ? emailError.message : 'Unknown error');
      }
    }
    return NextResponse.json({ ok: true, notificationSent });
  } catch {
    return NextResponse.json({ error: 'Votre session administrateur n’est plus valide.' }, { status: 401 });
  }
}
