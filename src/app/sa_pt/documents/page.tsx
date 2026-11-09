import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, FileText, FolderKanban } from 'lucide-react';
import { requireAdmin } from '@/lib/supabase/admin-auth';

export const metadata: Metadata = { title: 'Documents clients', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function DocumentsPage() {
  const { admin } = await requireAdmin();
  const { data: documents, error } = await admin.from('project_documents')
    .select('id, name, category, uploaded_at, project:projects(id, name, reference)')
    .order('uploaded_at', { ascending: false }).limit(200);

  return <div className="space-y-7">
    <header><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#c85716]">Fichiers & livrables</p><h1 className="mt-2 text-3xl font-bold tracking-tight">Documents</h1><p className="mt-2 text-sm text-white/45">Fichiers partagés avec les clients depuis leurs projets.</p></header>
    {error ? <p className="rounded-xl border border-red-400/20 bg-red-400/[0.06] p-5 text-sm text-red-200">La liste des documents n’a pas pu être chargée.</p> : documents?.length ? <div className="overflow-hidden rounded-xl border border-white/[0.075] bg-[#101215]">
      <div className="hidden grid-cols-[minmax(0,1.4fr)_minmax(140px,.8fr)_minmax(110px,.6fr)_40px] gap-4 border-b border-white/[0.07] px-5 py-3 text-[9px] font-semibold uppercase tracking-[.12em] text-white/35 sm:grid"><span>Fichier</span><span>Projet</span><span>Partagé le</span><span/></div>
      <div className="divide-y divide-white/[0.055]">{documents.map((doc: any) => {
        const project = Array.isArray(doc.project) ? doc.project[0] : doc.project;
        return <div key={doc.id} className="grid gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1.4fr)_minmax(140px,.8fr)_minmax(110px,.6fr)_40px] sm:items-center sm:gap-4">
          <div className="flex min-w-0 items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/[0.05] text-white/60"><FileText size={15}/></span><div className="min-w-0"><p className="truncate text-xs font-semibold">{doc.name}</p><p className="mt-1 text-[10px] text-white/40">{doc.category}</p></div></div>
          <Link href={project ? `/sa_pt/projets/${project.id}` : '/sa_pt/projets'} className="inline-flex items-center gap-1.5 text-[10px] text-white/55 hover:text-[#c85716]"><FolderKanban size={12}/>{project?.name ?? 'Projet supprimé'}</Link>
          <time className="text-[10px] text-white/40">{new Date(doc.uploaded_at).toLocaleDateString('fr-FR')}</time>
          <a href={`/api/admin/documents/${doc.id}`} target="_blank" rel="noreferrer" aria-label={`Ouvrir ${doc.name}`} className="grid h-8 w-8 place-items-center rounded-lg text-white/45 hover:bg-white/5 hover:text-[#c85716]"><ArrowUpRight size={15}/></a>
        </div>;
      })}</div>
    </div> : <div className="rounded-xl border border-white/[0.08] bg-[#101215] p-10 text-center"><FileText className="mx-auto h-7 w-7 text-white/35"/><h2 className="mt-4 text-sm font-semibold">Aucun document partagé</h2><p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-white/45">Ajoutez un fichier depuis le détail d’un projet pour le rendre accessible au client associé.</p><Link href="/sa_pt/projets" className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#c85716]">Ouvrir les projets <ArrowUpRight size={13}/></Link></div>}
  </div>;
}
