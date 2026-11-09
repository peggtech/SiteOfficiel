import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PortalCover } from '@/components/portal/PortalCover';

export function AdminWelcomePanel({ name, requestCount, activeProjectCount }: { name: string; requestCount: number | null; activeProjectCount: number | null }) {
  return <PortalCover minHeight="min(700px, calc(100svh - 7rem))" className="border-b border-white/10">
    <div className="max-w-4xl pb-8 sm:pb-12">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-[#c85716]">PeggTech · Administration</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">Bonjour {name.split(' ')[0]}.</h1>
      <p className="mt-1 font-serif-elegant text-3xl italic leading-tight text-[#c85716] sm:text-4xl">On garde le cap.</p>
      <p className="mt-4 max-w-xl text-base leading-7 text-white/75 sm:text-lg">Demandes, projets et échanges clients. Tout le suivi de l’agence, au même endroit.</p>
      <Link href="/sa_pt/demandes" className="mt-7 inline-flex items-center gap-2 border-b border-[#c85716] pb-2 text-sm font-semibold text-[#c85716] transition hover:text-white">Ouvrir les demandes <ArrowRight size={16}/></Link>
    </div>
    <div className="grid max-w-xl grid-cols-2 border-t border-white/30 pt-5 sm:pt-6">
      <div><p className="text-xs text-white/65">Demandes clients</p><p className="mt-1 text-3xl font-semibold">{requestCount ?? '—'}</p></div>
      <div className="border-l border-white/30 pl-5"><p className="text-xs text-white/65">Projets actifs</p><p className="mt-1 text-3xl font-semibold">{activeProjectCount ?? '—'}</p></div>
    </div>
  </PortalCover>;
}
