'use client';

import { useMemo, useState } from 'react';
import { Mail, MessageCircle, Search } from 'lucide-react';
import { MessageThread } from '@/components/client-portal/MessageThread';

type ClientConversation = {
  id: string;
  name: string;
  email: string;
  company: string;
  project_type: string;
  status: string;
  created_at: string;
  latestMessage: { body: string; sender_role: string; created_at: string } | null;
};

const dateLabel = (value: string) => new Date(value).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
const initials = (value: string) => value.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

export function AdminMessagesInbox({ requests, adminUserId, loadError }: { requests: ClientConversation[]; adminUserId: string; loadError?: string }) {
  const orderedRequests = useMemo(() => [...requests].sort((a, b) => new Date(b.latestMessage?.created_at ?? b.created_at).getTime() - new Date(a.latestMessage?.created_at ?? a.created_at).getTime()), [requests]);
  const [selectedId, setSelectedId] = useState(orderedRequests[0]?.id ?? '');
  const [query, setQuery] = useState('');
  const selected = requests.find((request) => request.id === selectedId);
  const visibleRequests = orderedRequests.filter((request) => `${request.name} ${request.company} ${request.email} ${request.project_type}`.toLowerCase().includes(query.toLowerCase()));

  return <div className="relative flex h-full min-h-0 flex-1 overflow-hidden bg-[#171713] text-white">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_0%,rgba(200,87,22,.07),transparent_42%)]" />

    <section className={`relative z-10 flex min-h-0 w-full shrink-0 flex-col border-r border-white/[0.09] bg-[#1b1a16]/85 sm:w-[330px] ${selected ? 'hidden sm:flex' : 'flex'} xl:flex`}>
      <header className="shrink-0 px-5 pb-5 pt-6 sm:px-6 sm:pt-8"><div className="flex items-end justify-between"><div><p className="text-[10px] font-medium uppercase tracking-[.16em] text-[#c85716]">PeggTech · Équipe</p><h1 className="mt-2 text-2xl font-semibold tracking-[-.03em]">Messages <span className="text-base font-normal text-white/35">{requests.length}</span></h1></div><MessageCircle size={18} className="mb-1 text-white/35"/></div>
        <label className="mt-5 flex items-center gap-2 border-b border-white/[0.16] px-1 focus-within:border-[#c85716]/65"><Search size={14} className="shrink-0 text-white/40"/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher un client" className="h-10 min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-white/35"/></label>
      </header>
      {loadError && <p role="alert" className="m-3 rounded-lg border border-amber-300/20 bg-amber-300/[0.06] px-3 py-2 text-[10px] text-amber-100">{loadError}</p>}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-4 sm:px-4">{visibleRequests.map((request) => {
        const active = selectedId === request.id;
        const latestText = request.latestMessage ? `${request.latestMessage.sender_role === 'admin' ? 'Vous' : request.name.split(' ')[0]} : ${request.latestMessage.body}` : 'Aucun message pour le moment';
        return <button type="button" key={request.id} onClick={() => setSelectedId(request.id)} aria-current={active ? 'true' : undefined} className={`flex w-full items-start gap-3 border-b border-white/[0.07] px-2 py-4 text-left transition ${active ? 'bg-white/[0.045]' : 'hover:bg-white/[0.025]'}`}>
          <div className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-full text-xs font-semibold ${active ? 'bg-[#c85716] text-[#080a0b]' : 'bg-white/[0.07] text-white/75'}`}>{initials(request.name)}<span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#080a0b] bg-emerald-400"/></div>
          <span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><span className="truncate text-sm font-semibold">{request.name}</span><time className="shrink-0 text-[10px] text-white/40">{dateLabel(request.latestMessage?.created_at ?? request.created_at)}</time></span><span className="mt-1 block truncate text-[11px] text-white/45">{request.company || request.project_type}</span><span className="mt-2 block truncate text-xs leading-4 text-white/55">{latestText}</span></span>
        </button>;
      })}{visibleRequests.length === 0 && <div className="px-4 py-12 text-center"><Search size={18} className="mx-auto text-white/25"/><p className="mt-3 text-xs font-semibold text-white/60">{requests.length ? 'Aucun résultat' : 'Aucune conversation'}</p><p className="mt-1 text-[10px] leading-5 text-white/35">{requests.length ? 'Essayez un autre nom ou une autre société.' : 'Les clients avec un compte et un dossier ouvert apparaîtront ici.'}</p></div>}</div>
    </section>

    <section className={`relative z-10 min-h-0 min-w-0 flex-1 flex-col ${selected ? 'flex' : 'hidden sm:flex'}`}>
      {selected ? <>
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-white/[0.09] px-4 py-4 sm:px-7 sm:py-5"><div className="flex min-w-0 items-center gap-3"><button type="button" onClick={() => setSelectedId('')} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white/65 hover:bg-white/[0.06] sm:hidden" aria-label="Retour aux conversations">‹</button><div className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#c85716] text-sm font-semibold text-[#080a0b]">{initials(selected.name)}<span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#080a0b] bg-emerald-400"/></div><div className="min-w-0"><h2 className="truncate text-sm font-semibold">{selected.name}</h2><p className="mt-1 truncate text-[11px] text-white/45">{selected.company || selected.project_type} · {selected.email}</p></div></div><a href={`mailto:${selected.email}`} title={`Écrire à ${selected.email}`} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white/55 transition hover:bg-white/[0.06] hover:text-[#c85716]"><Mail size={16}/></a></header>
        <div className="min-h-0 flex-1 px-3 py-3 sm:px-5 sm:py-4"><MessageThread key={selected.id} requestId={selected.id} currentUserId={adminUserId} admin viewportBounded/></div>
      </> : <div className="grid min-h-0 flex-1 place-content-center p-8 text-center"><MessageCircle size={24} className="mx-auto text-[#c85716]"/><p className="mt-5 text-base font-semibold">La conversation commence ici.</p><p className="mt-2 max-w-sm text-sm leading-6 text-white/45">Choisissez un client pour reprendre le fil de vos échanges.</p></div>}
    </section>
  </div>;
}
