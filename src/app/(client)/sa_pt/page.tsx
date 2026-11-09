import Link from 'next/link';
import { ArrowRight, Briefcase, FileText, MessageSquare, Plus, UsersRound } from 'lucide-react';
import { requireAdmin } from '@/lib/supabase/admin-auth';
import { AdminWelcomePanel } from '@/components/admin/AdminWelcomePanel';

export const dynamic = 'force-dynamic';

const dateLabel = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
const requestStatus: Record<string, string> = {
  pending_email: 'E-mail à confirmer', email_verified: 'À examiner', activating: 'Compte en création',
  account_created: 'Compte créé', in_discussion: 'En discussion', accepted: 'Acceptée', declined: 'Clôturée',
};
const projectStatus: Record<string, string> = {
  planning: 'Planification', in_progress: 'En cours', review: 'En validation', completed: 'Terminé', paused: 'En pause',
};

export default async function AdminDashboardPage() {
  const { admin, name } = await requireAdmin();
  const [requestsResult, requestCountResult, projectsResult, activeProjectCountResult, documentsResult, updatesResult] = await Promise.all([
    admin.from('client_requests').select('id, name, company, email, project_type, status, created_at').order('created_at', { ascending: false }).limit(6),
    admin.from('client_requests').select('id', { count: 'exact', head: true }),
    admin.from('projects').select('id, name, reference, status, progress, target_date').order('updated_at', { ascending: false }).limit(6),
    admin.from('projects').select('id', { count: 'exact', head: true }).in('status', ['planning', 'in_progress', 'review']),
    admin.from('project_documents').select('id', { count: 'exact', head: true }),
    admin.from('project_updates').select('id, title, created_at, project:projects(name)').order('created_at', { ascending: false }).limit(5),
  ]);
  const requests = requestsResult.data ?? [];
  const projects = projectsResult.data ?? [];
  const requestError = requestsResult.error;
  const projectError = projectsResult.error;
  const documentsError = documentsResult.error;
  const stats = [
    { label: 'Demandes reçues', value: requestCountResult.error ? '—' : requestCountResult.count ?? 0, detail: requestCountResult.error ? 'Chargement impossible' : 'Toutes périodes', href: '/sa_pt/demandes', icon: UsersRound },
    { label: 'Projets actifs', value: activeProjectCountResult.error ? '—' : activeProjectCountResult.count ?? 0, detail: activeProjectCountResult.error ? 'Chargement impossible' : 'Planification, en cours, validation', href: '/sa_pt/projets', icon: Briefcase },
    { label: 'Documents clients', value: documentsError ? '—' : documentsResult.count ?? 0, detail: documentsError ? 'Chargement impossible' : 'Fichiers partagés', href: '/sa_pt/documents', icon: FileText },
  ];

  return <div className="space-y-8">
    <AdminWelcomePanel name={name} requestCount={requestCountResult.error ? null : requestCountResult.count} activeProjectCount={activeProjectCountResult.error ? null : activeProjectCountResult.count}/>
    <div className="flex justify-end"><Link href="/sa_pt/projets?create=1" className="inline-flex items-center gap-2 rounded-lg bg-[#c85716] px-3.5 py-2.5 text-xs font-bold text-black transition hover:bg-[#c85716]"><Plus size={14}/>Nouveau projet</Link></div>

    <section className="grid border-b border-white/[0.12] pb-7 sm:grid-cols-3">{stats.map(({ label, value, detail, href, icon: Icon }, index) => <Link href={href} key={label} className={`group flex items-start justify-between gap-3 py-4 transition-colors hover:text-[#c85716] sm:py-2 ${index ? 'sm:border-l sm:border-white/[0.12] sm:pl-6' : ''}`}><div><p className="text-xs text-white/50">{label}</p><p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p><p className="mt-1 text-[10px] text-white/35">{detail}</p></div><Icon size={17} className="mt-1 text-white/35 transition-colors group-hover:text-[#c85716]"/></Link>)}</section>

    <section className="grid gap-6 xl:grid-cols-2">
      <div>
        <div className="flex items-center justify-between border-b border-white/[0.12] pb-4"><div><h2 className="text-lg font-semibold">Demandes récentes</h2><p className="mt-1 text-[11px] text-white/40">Les 6 derniers dossiers reçus</p></div><Link href="/sa_pt/demandes" className="text-xs font-semibold text-[#c85716] hover:text-[#c85716]">Toutes les demandes</Link></div>
        {requestError ? <p className="py-5 text-sm text-red-200">Les demandes n’ont pas pu être chargées.</p> : requests.length ? <div className="divide-y divide-white/[0.08]">{requests.map((request) => <Link key={request.id} href="/sa_pt/demandes" className="flex items-center gap-3 py-4 transition hover:bg-white/[0.025]"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/[0.06] text-[11px] font-semibold text-white/70">{request.name.split(/\s+/).slice(0, 2).map((part: string) => part[0]).join('').toUpperCase()}</span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold">{request.name}</span><span className="mt-1 block truncate text-[10px] text-white/40">{request.company || request.email} · {request.project_type}</span></span><span className="hidden shrink-0 text-right sm:block"><span className="block text-[10px] text-white/55">{requestStatus[request.status] ?? request.status}</span><time className="mt-1 block text-[9px] text-white/35">{dateLabel.format(new Date(request.created_at))}</time></span></Link>)}</div> : <p className="py-8 text-xs text-white/45">Aucune demande reçue.</p>}
      </div>

      <div>
        <div className="flex items-center justify-between border-b border-white/[0.12] pb-4"><div><h2 className="text-lg font-semibold">Projets récemment modifiés</h2><p className="mt-1 text-[11px] text-white/40">État et avancement</p></div><Link href="/sa_pt/projets" className="text-xs font-semibold text-[#c85716] hover:text-[#c85716]">Tous les projets</Link></div>
        {projectError ? <p className="py-5 text-sm text-red-200">Les projets n’ont pas pu être chargés.</p> : projects.length ? <div className="divide-y divide-white/[0.08]">{projects.map((project) => <Link key={project.id} href={`/sa_pt/projets/${project.id}`} className="block py-4 transition hover:bg-white/[0.025]"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate text-xs font-semibold">{project.name}</p><p className="mt-1 text-[10px] text-white/40">{project.reference} · {projectStatus[project.status] ?? project.status}</p></div><span className="text-xs font-semibold text-white/70">{project.progress}%</span></div><div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.08]"><div className="h-full rounded-full bg-[#c85716]" style={{ width: `${project.progress}%` }}/></div>{project.target_date && <p className="mt-2 text-[10px] text-white/35">Échéance : {new Date(project.target_date).toLocaleDateString('fr-FR')}</p>}</Link>)}</div> : <p className="py-8 text-xs text-white/45">Aucun projet créé.</p>}
      </div>
    </section>

    <section className="border-t border-white/[0.12] pt-6">
      <div className="flex items-center justify-between border-b border-white/[0.12] pb-4"><div><h2 className="text-lg font-semibold">Dernières mises à jour publiées</h2><p className="mt-1 text-[11px] text-white/40">Notes visibles dans l’espace client</p></div><MessageSquare size={16} className="text-white/40"/></div>
      {updatesResult.error ? <p className="py-5 text-sm text-red-200">Les mises à jour n’ont pas pu être chargées.</p> : updatesResult.data?.length ? <div className="divide-y divide-white/[0.08]">{updatesResult.data.map((update: any) => { const project = Array.isArray(update.project) ? update.project[0] : update.project; return <div key={update.id} className="flex flex-wrap items-center justify-between gap-2 py-3.5"><div className="min-w-0"><p className="truncate text-xs font-medium">{update.title}</p><p className="mt-1 text-[10px] text-white/40">{project?.name ?? 'Projet'} </p></div><time className="text-[10px] text-white/35">{new Date(update.created_at).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })}</time></div> })}</div> : <p className="py-5 text-xs text-white/45">Aucune mise à jour publiée.</p>}
    </section>
  </div>;
}
