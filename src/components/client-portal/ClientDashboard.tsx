'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowDownToLine, ArrowRight, Briefcase, CalendarDays, Check, Circle, FileText, LayoutDashboard, MessageCircle, FolderOpen, Pencil, Plus, Search, ChevronDown, Menu, LockKeyhole } from 'lucide-react';
import { ClientSignOutButton } from '@/components/client-portal/ClientSignOutButton';
import { MessageThread } from '@/components/client-portal/MessageThread';
import { ProjectForm } from '@/components/admin/ProjectForm';
import { ClientPasswordChangeForm } from '@/components/client-portal/ClientPasswordChangeForm';
import { deserializeProjectBrief } from '@/lib/projects/project-form-schema';
import { motionTokens } from '@/lib/motion-tokens';

type Milestone = { id: string; title: string; description?: string; status: string; due_date: string | null; position: number };
type ProjectDocument = { id: string; name: string; category: string; uploaded_at: string };
type ProjectUpdate = { id: string; title: string; body: string; created_at: string };
type ClientProject = {
  id: string; name: string; reference: string; description: string; status: string; progress: number; target_date: string | null;
  project_milestones: Milestone[]; project_documents: ProjectDocument[]; project_updates: ProjectUpdate[]; project_brief: unknown;
};
type ClientRequest = { id: string; company: string; project_type: string; status: string; created_at: string; message: string };
type View = 'overview' | 'projects' | 'new-project' | 'edit-project' | 'messages' | 'documents' | 'security';

const requestStatus: Record<string, string> = {
  pending_email: 'Confirmation de l’adresse en attente', email_verified: 'Demande reçue', activating: 'Compte en création',
  account_created: 'Demande en cours d’étude', in_discussion: 'Échange en cours', accepted: 'Projet accepté', declined: 'Demande clôturée',
};
const projectStatus: Record<string, string> = { planning: 'Planification', in_progress: 'En cours', review: 'En validation', completed: 'Terminé', paused: 'En pause' };
const formatDate = (date: string) => new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const navigation: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Accueil', icon: LayoutDashboard },
  { id: 'projects', label: 'Mes projets', icon: Briefcase },
  { id: 'messages', label: 'Messages', icon: MessageCircle },
  { id: 'documents', label: 'Documents', icon: FolderOpen },
  { id: 'security', label: 'Sécurité', icon: LockKeyhole },
];

export function ClientDashboard({
  userId, userName, userEmail, requests, projects, requestsFailed = false, projectsFailed = false, initialView = 'overview', initialProjectId = '',
}: {
  userId: string; userName: string; userEmail?: string; requests: ClientRequest[]; projects: ClientProject[];
  requestsFailed?: boolean; projectsFailed?: boolean; initialView?: string; initialProjectId?: string;
}) {
  const validViews: View[] = ['overview', 'projects', 'new-project', 'edit-project', 'messages', 'documents', 'security'];
  const resolvedView: View = validViews.includes(initialView as View) ? initialView as View : 'overview';
  const [view, setView] = useState<View>(resolvedView);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [projectsExpanded, setProjectsExpanded] = useState(['projects', 'new-project', 'edit-project'].includes(resolvedView));
  const [editingProjectId, setEditingProjectId] = useState(resolvedView === 'edit-project' ? initialProjectId : '');
  const [selectedProjectId, setSelectedProjectId] = useState(resolvedView === 'projects' ? initialProjectId : '');
  const [selectedRequestId, setSelectedRequestId] = useState('');
  const reduceMotion = useReducedMotion();
  const firstName = userName === 'Client' ? '' : userName.split(' ')[0];
  const latestRequest = requests[0];
  const conversationRequests = requests.filter((request) => ['in_discussion', 'accepted'].includes(request.status));
  const selectedRequest = conversationRequests.find((request) => request.id === selectedRequestId) ?? conversationRequests[0];
  const editingProject = projects.find((project) => project.id === editingProjectId);
  const editingProjectBrief = useMemo(() => editingProject ? deserializeProjectBrief(editingProject.project_brief, editingProject) : undefined, [editingProject]);
  const activeProjects = projects.filter((project) => ['planning', 'in_progress', 'review'].includes(project.status));
  const activeProgress = activeProjects.length ? Math.round(activeProjects.reduce((sum, project) => sum + project.progress, 0) / activeProjects.length) : null;
  const documents = useMemo(() => projects.flatMap((project) => (project.project_documents ?? []).map((document) => ({ ...document, projectName: project.name }))).sort((a, b) => +new Date(b.uploaded_at) - +new Date(a.uploaded_at)), [projects]);
  const updates = useMemo(() => projects.flatMap((project) => (project.project_updates ?? []).map((update) => ({ ...update, projectName: project.name }))).sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at)).slice(0, 5), [projects]);

  const selectedProject = projects.find((project) => project.id === selectedProjectId);
  const isProjectsSection = ['projects', 'new-project', 'edit-project'].includes(view);
  const heading = view === 'edit-project' ? 'Modifier le projet' : view === 'new-project' ? 'Créer un projet' : view === 'projects' ? selectedProject?.name ?? 'Mes projets' : navigation.find((item) => item.id === view)?.label ?? 'Accueil';
  const navigateToView = (nextView: View, projectId = '') => {
    setView(nextView);
    setSelectedProjectId(nextView === 'projects' ? projectId : '');
    setEditingProjectId(nextView === 'edit-project' ? projectId : '');
    const params = new URLSearchParams();
    if (nextView !== 'overview') params.set('panel', nextView);
    if (projectId) params.set('project', projectId);
    const query = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
  };
  const openProject = (projectId: string) => navigateToView('projects', projectId);
  const openNewProject = () => navigateToView('new-project');
  return <div className="client-workspace h-[100dvh] overflow-hidden bg-[radial-gradient(ellipse_at_90%_0%,rgba(200,87,22,0.035),transparent_36%),#080a0b] text-white selection:bg-[#c85716]/30">
    <div className="flex h-full overflow-hidden">
      <aside className={`hidden h-full min-w-0 shrink-0 flex-col overflow-hidden border-r border-[#292b2c]/80 bg-[#080a0b]/95 transition-[width,border-color] duration-300 ease-in-out lg:flex ${sidebarOpen ? 'w-[248px]' : 'w-0 border-r-transparent'}`}>
        <Link href="/" className="flex h-[72px] items-center gap-4 border-b border-[#292b2c] px-5"><Image src="/assets/img/peggtech-symbol.png" alt="PeggTech" width={48} height={48} className="h-12 w-12 shrink-0 object-contain"/><span className="min-w-0"><strong className="block text-sm font-extrabold tracking-tight">PeggTech</strong><small className="mt-1 block text-[10px] tracking-wide text-white/45">Espace client</small></span></Link>
        <nav aria-label="Navigation de l’espace client" className="min-h-0 flex-1 overflow-y-auto px-3 pt-6"><p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-white/30">Espace client</p><div className="space-y-1">{navigation.map(({ id, label, icon: Icon }) => id === 'projects' ? <div key={id}>
          <button type="button" onClick={() => { setProjectsExpanded((expanded) => !expanded); navigateToView('projects'); }} aria-expanded={projectsExpanded} aria-controls="client-project-navigation-desktop" aria-current={isProjectsSection ? 'page' : undefined} className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[13px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c85716] ${isProjectsSection ? 'bg-[#c85716] text-[#101010] shadow-[0_8px_24px_rgba(200,87,22,.12)]' : 'text-white/55 hover:bg-white/[0.055] hover:text-white'}`}><Icon size={17} className={isProjectsSection ? 'text-[#101010]' : ''}/>{label}<ChevronDown size={14} className={`ml-auto transition-transform ${projectsExpanded ? 'rotate-180' : ''}`}/></button>
          {projectsExpanded && <div id="client-project-navigation-desktop" className="ml-4 mt-1 space-y-1 border-l border-[#292b2c] pl-3">
            {projects.map((project) => <button key={project.id} type="button" onClick={() => openProject(project.id)} className={`block w-full truncate rounded-md px-3 py-2.5 text-left text-[11px] transition-colors ${selectedProjectId === project.id && view === 'projects' ? 'text-[#c85716]' : 'text-white/50 hover:bg-white/[0.035] hover:text-white'}`} title={project.name}>{project.name}</button>)}
            {!projects.length && <p className="px-3 py-2 text-[10px] text-white/35">Aucun projet pour le moment</p>}
            <button type="button" onClick={openNewProject} aria-current={view === 'new-project' ? 'page' : undefined} className={`flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-left text-[11px] font-semibold transition-colors ${view === 'new-project' ? 'text-[#c85716]' : 'text-white/65 hover:bg-white/[0.04] hover:text-[#c85716]'}`}><Plus size={14}/>Créer un projet</button>
          </div>}
        </div> : <button type="button" key={id} onClick={() => navigateToView(id)} aria-current={view === id ? 'page' : undefined} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[13px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c85716] ${view === id ? 'bg-[#c85716] text-[#101010] shadow-[0_8px_24px_rgba(200,87,22,.12)]' : 'text-white/55 hover:bg-white/[0.055] hover:text-white'}`}><Icon size={17} className={view === id ? 'text-[#101010]' : ''}/>{label}{id === 'messages' && conversationRequests.length > 0 && <span className={`ml-auto grid h-5 min-w-5 place-items-center rounded-full px-1 text-[9px] ${view === id ? 'bg-black/15 text-black' : 'bg-white/10 text-white/65'}`}>{conversationRequests.length}</span>}</button>)}</div></nav>
        <div className="mx-3 mt-auto mb-3 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-3"><p className="text-[10px] font-semibold text-white">Besoin d’aide ?</p><Link href="/contact" className="mt-1 inline-flex items-center gap-1 text-[10px] text-[#c85716] hover:text-white">Contacter PeggTech <ArrowRight size={11}/></Link></div>
        <div className="border-t border-[#292b2c] p-4"><div className="flex items-center gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#343738] bg-[#151718] text-sm font-bold text-[#dedede]">{firstName.slice(0,1).toUpperCase() || 'P'}</div><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{userName}</p>{userEmail && <p className="mt-1 truncate text-[10px] text-white/45">{userEmail}</p>}</div></div><div className="mt-3 flex items-center justify-between"><span className="text-[10px] text-white/35">Compte client</span><ClientSignOutButton/></div></div>
      </aside>

      <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="z-30 flex h-[68px] shrink-0 items-center justify-between border-b border-[#292b2c] bg-[#0b0d0e] px-4 sm:px-7 lg:px-9">
          <div className="flex min-w-0 items-center gap-3"><button type="button" onClick={() => setSidebarOpen((open) => !open)} aria-label={sidebarOpen ? 'Masquer la barre latérale' : 'Afficher la barre latérale'} aria-expanded={sidebarOpen} className="grid h-9 w-9 shrink-0 place-items-center rounded-md text-white/65 transition-colors hover:bg-white/[0.06] hover:text-[#c85716] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c85716]"><Menu size={19} strokeWidth={1.8}/></button><Link href="/" className="lg:hidden"><Image src="/assets/img/peggtech-symbol.png" alt="PeggTech" width={40} height={40} className="h-10 w-10 object-contain"/></Link><div className="min-w-0"><p className="truncate text-[10px] text-white/40">Espace client <span className="px-1 text-[#c85716]/55">/</span> <span className="text-white/65">{heading}</span></p><p className="mt-1 truncate font-serif-elegant text-sm font-semibold tracking-tight">{userName}</p></div></div>
          <div className="hidden sm:block lg:hidden"><ClientSignOutButton/></div>
        </header>
        <nav aria-label="Navigation de l’espace client" aria-hidden={!sidebarOpen} className={`shrink-0 border-b border-[#292b2c] bg-[#080a0b] px-3 py-2 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}><div className="flex gap-1 overflow-x-auto">{navigation.map(({ id, label, icon: Icon }) => id === 'projects' ? <button type="button" key={id} onClick={() => { setProjectsExpanded((expanded) => !expanded); navigateToView('projects'); }} aria-expanded={projectsExpanded} aria-controls="client-project-navigation-mobile" aria-current={isProjectsSection ? 'page' : undefined} className={`inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-[11px] font-semibold ${isProjectsSection ? 'bg-[#151718] text-[#c85716]' : 'text-white/50'}`}><Icon size={14}/>{label}<ChevronDown size={12} className={`transition-transform ${projectsExpanded ? 'rotate-180' : ''}`}/></button> : <button type="button" key={id} onClick={() => navigateToView(id)} aria-current={view === id ? 'page' : undefined} className={`inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-[11px] font-semibold ${view === id ? 'bg-[#151718] text-[#dedede]' : 'text-white/50'}`}><Icon size={14}/>{label}</button>)}</div>{projectsExpanded && <div id="client-project-navigation-mobile" className="flex gap-1 overflow-x-auto border-t border-[#292b2c] pt-2">{projects.map((project) => <button key={project.id} type="button" onClick={() => openProject(project.id)} className={`max-w-48 shrink-0 truncate rounded-md px-3 py-2 text-[10px] ${selectedProjectId === project.id && view === 'projects' ? 'text-[#c85716]' : 'text-white/55'}`}>{project.name}</button>)}{!projects.length && <span className="px-3 py-2 text-[10px] text-white/35">Aucun projet</span>}<button type="button" onClick={openNewProject} aria-current={view === 'new-project' ? 'page' : undefined} className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-2 text-[10px] font-semibold ${view === 'new-project' ? 'text-[#c85716]' : 'text-white/65'}`}><Plus size={13}/>Créer un projet</button></div>}</nav>

        <div className={`min-h-0 flex-1 overscroll-contain ${view === 'messages' ? 'flex overflow-hidden' : 'overflow-y-auto'}`}>
        <div className={`mx-auto w-full max-w-[1320px] px-4 sm:px-7 lg:px-9 ${view === 'messages' ? 'flex min-h-0 flex-1 flex-col py-3 sm:py-4' : 'space-y-7 pb-8 pt-6 sm:pt-8'}`}>
        <AnimatePresence mode="wait" initial={false}>
        <motion.div key={view} initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: motionTokens.distance.small }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -motionTokens.distance.small }} transition={{ duration: reduceMotion ? motionTokens.duration.fast : motionTokens.duration.normal, ease: motionTokens.easing.enter }} aria-live="polite" className={view === 'messages' ? 'flex min-h-0 flex-1 flex-col gap-3 sm:gap-4' : 'space-y-7'}>
          {view === 'overview' && <>
            <section className="relative border-b border-[#292b2c] py-8 sm:py-10"><span aria-hidden="true" className="absolute bottom-0 left-0 h-px w-24 bg-[#c85716]/70"/><div className="max-w-3xl"><p className="font-mono text-[10px] font-semibold uppercase tracking-[.2em] text-[#c85716]">Espace client · PeggTech</p><h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Bonjour{firstName ? `, ${firstName}` : ''}.</h1><p className="mt-1 font-serif-elegant text-3xl italic leading-tight text-[#c85716] sm:text-4xl">On avance ensemble.</p><p className="mt-3 max-w-2xl text-sm leading-6 text-[#c5c5c5]">Retrouvez ici les nouvelles de votre projet, son avancement et les documents partagés par notre équipe.</p><div className="mt-5 flex flex-wrap gap-x-6 gap-y-3"><button type="button" onClick={() => navigateToView('projects')} className="inline-flex items-center gap-2 text-sm font-semibold text-[#dedede] transition-colors hover:text-[#c85716] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c85716]">Voir mes projets <ArrowRight size={15}/></button><button type="button" onClick={() => navigateToView('messages')} disabled={!conversationRequests.length} className="inline-flex items-center gap-2 text-sm font-medium text-white/75 transition-colors hover:text-[#c85716] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c85716] disabled:cursor-not-allowed disabled:opacity-45"><MessageCircle size={14}/>{conversationRequests.length ? 'Écrire à PeggTech' : 'Messages indisponibles'}</button></div></div></section>

            <section aria-label="Résumé du compte" className="grid divide-y divide-white/[0.1] border-b border-white/[0.12] pb-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <SummaryCard label="Projets actifs" value={projectsFailed ? '—' : String(activeProjects.length)} detail={projectsFailed ? 'Données indisponibles' : 'En planification, en cours ou en validation'} icon={Briefcase}/>
              <SummaryCard label="Avancement moyen" value={projectsFailed ? '—' : activeProgress === null ? '—' : `${activeProgress}%`} detail={projectsFailed ? 'Données indisponibles' : activeProgress === null ? 'Aucun projet actif' : 'Pour les projets actifs'} icon={Check}/>
              <SummaryCard label="Documents partagés" value={projectsFailed ? '—' : String(documents.length)} detail={projectsFailed ? 'Données indisponibles' : 'Tous vos projets'} icon={FileText}/>
            </section>

            {requestsFailed && <LoadError text="Vos demandes ne peuvent pas être chargées pour le moment."/>}
            {!requestsFailed && latestRequest && <section className="border-b border-white/[0.12] pb-5">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-3"><div><p className="text-[10px] text-white/40">Demande la plus récente</p><h2 className="mt-1 text-sm font-semibold">{latestRequest.company} <span className="font-normal text-white/50">· {latestRequest.project_type}</span></h2></div><span className="text-[10px] font-medium text-white/70">{requestStatus[latestRequest.status] ?? latestRequest.status}</span></div>
              <div><p className="whitespace-pre-wrap text-xs leading-5 text-white/60">{latestRequest.message}</p><p className="mt-3 text-[10px] text-white/35">Envoyée le {formatDate(latestRequest.created_at)}</p></div>
            </section>}

            {projectsFailed ? <LoadError text="Les informations de vos projets ne peuvent pas être chargées pour le moment."/> : projects.length > 0 ? <section><div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-base font-semibold">Projets récents</h2><button type="button" onClick={() => { setProjectsExpanded(true); navigateToView('projects'); }} className="text-xs text-[#dedede] hover:text-white">Voir tous <ArrowRight size={13} className="ml-1 inline"/></button></div><div className="grid gap-4 xl:grid-cols-2">{projects.slice(0, 2).map((project) => <ProjectCard key={project.id} project={project} compact onEdit={() => { navigateToView('edit-project', project.id); }}/>)}</div></section> : <section className="border-y border-[#292b2c] py-6"><h2 className="text-sm font-semibold">Aucun projet actif</h2><p className="mt-2 text-xs leading-5 text-white/55">Lorsqu’un projet sera créé pour votre compte, son avancement et ses documents apparaîtront ici.</p></section>}

            <section className="grid gap-8 border-b border-white/[0.12] pb-6 xl:grid-cols-2 xl:gap-10">
              <div><h2 className="text-lg font-semibold">Dernières mises à jour</h2>{projectsFailed ? <p className="mt-4 text-xs text-amber-100">Ces informations sont indisponibles.</p> : updates.length ? <div className="mt-3 divide-y divide-white/[0.08]">{updates.slice(0, 4).map((update) => <article key={update.id} className="py-3 first:pt-0 last:pb-0"><div className="flex flex-wrap items-baseline justify-between gap-2"><h3 className="text-xs font-medium">{update.title}</h3><time className="text-[10px] text-white/35">{formatDate(update.created_at)}</time></div><p className="mt-1 text-[10px] text-white/45">{update.projectName}</p><p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-white/55">{update.body}</p></article>)}</div> : <p className="mt-4 text-xs text-white/45">Aucune mise à jour publiée pour le moment.</p>}</div>
              <div className="xl:border-l xl:border-white/[0.12] xl:pl-8"><div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Documents récents</h2><button type="button" onClick={() => navigateToView('documents')} className="text-xs text-white/55 hover:text-white">Tout voir <ArrowRight size={13} className="ml-1 inline"/></button></div>{projectsFailed ? <p className="mt-4 text-xs text-amber-100">Ces informations sont indisponibles.</p> : documents.length ? <div className="mt-3 divide-y divide-white/[0.08]">{documents.slice(0, 4).map((document) => <DocumentRow key={document.id} document={document}/>)}</div> : <p className="mt-4 text-xs text-white/45">Aucun document partagé pour le moment.</p>}</div>
            </section>
          </>}

          {view === 'projects' && <section className="space-y-5"><PageHeading title={selectedProject?.name ?? 'Mes projets'} description={selectedProject ? `${selectedProject.reference} · ${projectStatus[selectedProject.status] ?? selectedProject.status}` : 'État d’avancement, étapes et dates prévues.'}/>{projectsFailed ? <LoadError text="Les informations de vos projets ne peuvent pas être chargées pour le moment."/> : projects.length ? <div className="space-y-4">{(selectedProject ? [selectedProject] : projects).map((project) => <ProjectCard key={project.id} project={project} onEdit={() => { navigateToView('edit-project', project.id); }}/>)}</div> : <EmptyState title="Aucun projet" body="Lorsqu’un projet sera associé à votre compte, son suivi apparaîtra ici." icon={Briefcase}/>}</section>}

          {view === 'new-project' && <ProjectForm mode="client" userId={userId} userCompany={requests[0]?.company ?? ''} onComplete={() => navigateToView('projects')}/>}

          {view === 'edit-project' && (editingProject && editingProjectBrief ? <ProjectForm key={editingProject.id} mode="client" userId={userId} projectId={editingProject.id} initialData={editingProjectBrief} onComplete={() => navigateToView('projects')}/> : <EmptyState title="Ce projet est introuvable" body="Revenez à la liste de vos projets et réessayez." icon={Briefcase}/>)}

          {view === 'messages' && <section className="relative -mx-4 -my-3 flex min-h-0 flex-1 flex-col overflow-hidden bg-[#080a0b] sm:-mx-7 sm:-my-4 lg:-mx-9"><header className="flex shrink-0 items-center justify-between border-b border-[#292b2c] bg-[#0b0d0e] px-4 py-3 sm:px-6"><div><p className="text-[9px] font-bold uppercase tracking-[.2em] text-[#c85716]">Espace client</p><h1 className="mt-1 text-lg font-semibold">Messages <span className="text-xs font-normal text-white/40">{conversationRequests.length}</span></h1></div><MessageCircle size={17} className="text-[#dedede]"/></header><div className="relative z-10 flex min-h-0 flex-1 flex-col gap-2 p-3 sm:gap-3 sm:p-5">{conversationRequests.length > 1 && <label className="flex shrink-0 items-center gap-2 text-[10px] text-white/50"><span className="shrink-0">Dossier</span><select value={selectedRequest?.id ?? ''} onChange={(event) => setSelectedRequestId(event.target.value)} className="min-w-0 flex-1 border-b border-[#343738] bg-transparent px-2 py-2 text-xs text-white focus:border-[#c85716] focus:outline-none"><option value="">Choisir une demande</option>{conversationRequests.map((request) => <option key={request.id} value={request.id}>{request.company} · {request.project_type}</option>)}</select></label>}{selectedRequest ? <MessageThread key={selectedRequest.id} requestId={selectedRequest.id} currentUserId={userId} viewportBounded/> : <div className="grid min-h-0 flex-1 place-content-center text-center"><Search size={22} className="mx-auto text-[#c85716]"/><h2 className="mt-4 text-sm font-semibold">Aucune conversation ouverte</h2><p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-white/45">{requestsFailed ? 'Vos demandes ne peuvent pas être chargées pour le moment.' : 'La messagerie sera disponible lorsque PeggTech ouvrira les échanges sur votre demande.'}</p></div>}</div></section>}

          {view === 'documents' && <section className="space-y-5"><PageHeading title="Documents" description="Fichiers partagés avec vous pour vos projets."/>{projectsFailed ? <LoadError text="Les documents ne peuvent pas être chargés pour le moment."/> : documents.length ? <div className="divide-y divide-[#292b2c]">{documents.map((document) => <DocumentRow key={document.id} document={document}/>)}</div> : <EmptyState title="Aucun document partagé" body="Les documents ajoutés à vos projets seront listés ici." icon={FileText}/>}</section>}

          {view === 'security' && <section className="space-y-5"><PageHeading title="Sécurité du compte" description="Gérez l’accès à votre espace client PeggTech."/><ClientPasswordChangeForm/></section>}
          </motion.div>
          </AnimatePresence>

          {view !== 'messages' && <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5 text-[10px] text-white/35"><span>PeggTech · Espace client</span><Link href="/contact" className="hover:text-white">Contacter PeggTech</Link><span className="sm:hidden"><ClientSignOutButton/></span></footer>}
        </div>
        </div>
      </main>
    </div>
  </div>;
}

function SummaryCard({ label, value, detail, icon: Icon }: { label: string; value: string; detail: string; icon: typeof Briefcase }) {
  return <article className="py-4 first:pl-0 sm:pl-5"><div className="flex items-center gap-2"><Icon size={14} className="text-[#c85716]"/><p className="text-xs text-white/55">{label}</p></div><p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p><p className="mt-1 text-[10px] text-white/45">{detail}</p></article>;
}

function PageHeading({ title, description }: { title: string; description: string }) {
  return <header className="border-b border-white/[0.08] pb-5"><h1 className="text-2xl font-semibold">{title}</h1><p className="mt-2 text-sm text-white/50">{description}</p></header>;
}

function LoadError({ text }: { text: string }) {
  return <p role="alert" className="border-l-2 border-[#c85716] bg-[#151718] px-4 py-3 text-xs text-[#dedede]">{text}</p>;
}

function DocumentRow({ document }: { document: ProjectDocument & { projectName: string } }) {
  return <Link href={`/api/client-portal/documents/${document.id}`} className="flex min-w-0 items-center gap-3 border-b border-[#292b2c] py-3 last:border-0 first:pt-0 last:pb-0"><FileText size={15} className="shrink-0 text-[#dedede]"/><span className="min-w-0 flex-1"><strong className="block truncate text-xs font-medium">{document.name}</strong><small className="mt-1 block truncate text-[10px] text-white/45">{document.projectName} · {document.category} · {formatDate(document.uploaded_at)}</small></span><ArrowDownToLine size={14} className="shrink-0 text-[#dedede]"/></Link>;
}

function ProjectCard({ project, compact = false, onEdit }: { project: ClientProject; compact?: boolean; onEdit: () => void }) {
  const milestones = [...(project.project_milestones ?? [])].sort((a, b) => a.position - b.position);
  const documents = project.project_documents ?? [];
  const updates = [...(project.project_updates ?? [])].sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
  return <article className="overflow-hidden border-y border-white/[0.12]">
    <header className="border-b border-[#292b2c] py-5 sm:py-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-[10px] font-medium text-[#dedede]">{project.reference}</p><h2 className="mt-1 text-lg font-semibold">{project.name}</h2><p className="mt-2 max-w-2xl text-xs leading-5 text-white/55">{project.description || 'Aucune description disponible.'}</p></div><div className="flex items-center gap-3"><span className="text-[10px] font-medium text-[#dedede]">{projectStatus[project.status] ?? project.status}</span><button type="button" onClick={onEdit} className="inline-flex items-center gap-1.5 border-b border-[#c85716]/60 pb-1 text-[10px] font-semibold text-[#c85716] transition-colors hover:text-white"><Pencil size={11}/>Modifier le projet</button></div></div><div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-[11px] text-white/55"><span>Avancement : <strong className="text-white">{project.progress}%</strong></span>{project.target_date && <span className="inline-flex items-center gap-1.5"><CalendarDays size={12}/>Date prévue : {formatDate(project.target_date)}</span>}</div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#292b2c]"><div className="h-full rounded-full bg-[#c85716]" style={{ width: `${Math.min(100, Math.max(0, project.progress))}%` }}/></div></header>
    <div className={`grid divide-y divide-white/[0.1] ${compact ? 'lg:grid-cols-2 lg:divide-x lg:divide-y-0' : 'lg:grid-cols-3 lg:divide-x lg:divide-y-0'}`}>
      <section className="py-5 lg:pr-5"><h3 className="text-xs font-semibold">Étapes</h3>{milestones.length ? <ol className="mt-4 space-y-3">{milestones.slice(0, compact ? 4 : 20).map((step) => <li key={step.id} className="flex items-start gap-2.5"><span className={`mt-0.5 ${step.status === 'completed' ? 'text-emerald-300' : step.status === 'in_progress' ? 'text-[#c85716]' : 'text-white/30'}`}>{step.status === 'completed' ? <Check size={14}/> : <Circle size={13}/>}</span><span className="min-w-0 flex-1"><span className="block text-[11px] text-white/75">{step.title}</span>{step.description && !compact && <small className="mt-1 block text-[10px] leading-4 text-white/45">{step.description}</small>}</span>{step.due_date && <time className="shrink-0 text-[9px] text-white/40">{formatDate(step.due_date)}</time>}</li>)}</ol> : <p className="mt-3 text-[11px] text-white/45">Aucune étape publiée.</p>}</section>
      <section className="py-5 lg:px-5"><h3 className="text-xs font-semibold">Documents</h3>{documents.length ? <div className="mt-3 divide-y divide-white/[0.06]">{documents.slice(0, compact ? 4 : 20).map((document) => <DocumentRow key={document.id} document={{ ...document, projectName: project.name }}/>)}</div> : <p className="mt-3 text-[11px] text-white/40">Aucun document partagé.</p>}</section>
      {!compact && <section className="py-5 lg:pl-5"><h3 className="text-xs font-semibold">Mises à jour</h3>{updates.length ? <div className="mt-3 divide-y divide-white/[0.06]">{updates.slice(0, 8).map((update) => <article key={update.id} className="py-3 first:pt-0 last:pb-0"><div className="flex flex-wrap items-baseline justify-between gap-2"><h4 className="text-[11px] font-medium">{update.title}</h4><time className="text-[9px] text-white/35">{formatDate(update.created_at)}</time></div><p className="mt-2 whitespace-pre-wrap text-[10px] leading-5 text-white/50">{update.body}</p></article>)}</div> : <p className="mt-3 text-[11px] text-white/40">Aucune mise à jour publiée.</p>}</section>}
    </div>
  </article>;
}

function EmptyState({ title, body, icon: Icon }: { title: string; body: string; icon: typeof Briefcase }) {
  return <section className="border-y border-[#292b2c] py-8"><Icon size={20} className="text-[#c85716]"/><h2 className="mt-4 text-base font-semibold">{title}</h2><p className="mt-2 max-w-xl text-sm leading-6 text-white/55">{body}</p></section>;
}
