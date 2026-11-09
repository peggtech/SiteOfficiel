import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ClientDashboard } from '@/components/client-portal/ClientDashboard';

export const metadata: Metadata = { title: 'Mon espace client', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

type ClientProject = {
  id: string; name: string; reference: string; description: string; status: string; progress: number; target_date: string | null; project_brief: unknown;
  project_milestones: { id: string; title: string; description: string; status: string; due_date: string | null; position: number }[];
  project_documents: { id: string; name: string; category: string; uploaded_at: string }[];
  project_updates: { id: string; title: string; body: string; created_at: string }[];
};

export default async function ClientDashboardPage({ searchParams }: { searchParams: Promise<{ panel?: string; project?: string }> }) {
  let supabase;
  try {
    supabase = await createClient();
  } catch {
    redirect('/espace-client/connexion');
  }
  const { data: auth, error: authError } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (authError || !auth || typeof userId !== 'string') redirect('/espace-client/connexion');

  const [{ data: requests, error: requestsError }, { data: memberships, error: projectsError }] = await Promise.all([
    supabase.from('client_requests').select('id, name, company, project_type, status, created_at, message').eq('user_id', userId).order('created_at', { ascending: false }),
    supabase.from('project_members').select('project:projects(id, name, reference, description, status, progress, target_date, project_brief, project_milestones(id, title, description, status, due_date, position), project_documents(id, name, category, uploaded_at), project_updates(id, title, body, created_at))').eq('user_id', userId),
  ]);
  if (requestsError) console.error('[Client portal] Could not load requests:', requestsError.message);
  if (projectsError) console.error('[Client portal] Could not load projects:', projectsError.message);
  const projects = (memberships ?? []).flatMap((membership: { project: ClientProject | ClientProject[] | null }) =>
    Array.isArray(membership.project) ? membership.project : membership.project ? [membership.project] : []);
  const metadata = auth.claims.user_metadata;
  const userName = metadata && typeof metadata === 'object' && 'full_name' in metadata && typeof metadata.full_name === 'string'
    ? metadata.full_name : (requests?.[0]?.name ?? 'Client');
  const userEmail = typeof auth.claims.email === 'string' ? auth.claims.email : undefined;

  const { panel, project } = await searchParams;
  return <ClientDashboard userId={userId} userName={userName} userEmail={userEmail} requests={requests ?? []} projects={projects} requestsFailed={Boolean(requestsError)} projectsFailed={Boolean(projectsError)} initialView={panel} initialProjectId={project}/>;
}
