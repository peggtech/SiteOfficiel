'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Briefcase, ChevronLeft, Cpu, FileText, LayoutDashboard, LogOut, Menu, MessageCircle, PanelLeftClose, PanelLeftOpen, Settings2, ShieldCheck, UsersRound, X } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { motionTokens } from '@/lib/motion-tokens';

const links = [
  { href: '/sa_pt', label: 'Vue d’ensemble', icon: LayoutDashboard },
  { href: '/sa_pt/demandes', label: 'Demandes', icon: UsersRound },
  { href: '/sa_pt/projets', label: 'Projets', icon: Briefcase },
  { href: '/sa_pt/documents', label: 'Documents', icon: FileText },
  { href: '/sa_pt/messages', label: 'Messages', icon: MessageCircle },
  { href: '/sa_pt/ia', label: 'Consommation IA', icon: Cpu },
];

export function AdminShell({ children, name, email }: { children: React.ReactNode; name: string; email: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  async function signOut() {
    await createClient().auth.signOut();
    router.replace('/connexion-administration');
    router.refresh();
  }

  const currentSection = links.find((item) => item.href === pathname)?.label
    ?? (pathname.startsWith('/sa_pt/parametres') ? 'Paramètres' : pathname.startsWith('/sa_pt/projets/') ? 'Détail du projet' : 'Administration');

  const sidebar = (mobile = false) => <aside id={mobile ? 'admin-mobile-sidebar' : undefined} className={`flex h-full flex-col border-r border-white/[0.07] bg-[#080a0b] text-white ${collapsed && !mobile ? 'w-[84px]' : 'w-[264px]'}`}>
    <div className="flex h-[76px] items-center gap-3 border-b border-white/[0.07] px-5">
      <Image src="/assets/img/peggtech-symbol.png" alt="PeggTech" width={40} height={40} priority className="h-10 w-10 shrink-0 rounded-xl shadow-[0_0_30px_rgba(200,87,22,.12)]" />
      {(!collapsed || mobile) && <div className="min-w-0"><p className="font-extrabold tracking-tight">PeggTech</p><p className="mt-0.5 text-[10px] font-bold uppercase tracking-[.2em] text-white/35">Administration</p></div>}
      {mobile && <button autoFocus className="ml-auto rounded-lg p-2 text-white/60 hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c85716]" onClick={() => setMobileOpen(false)} aria-label="Fermer le menu"><X size={18} /></button>}
    </div>
    <div className="px-3 pt-7">
      {(!collapsed || mobile) && <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-white/30">Gestion</p>}
      <nav className="space-y-1">{links.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || (href !== '/sa_pt' && pathname.startsWith(href));
        return <Link key={href} href={href} onClick={() => setMobileOpen(false)} title={collapsed && !mobile ? label : undefined} aria-current={active ? 'page' : undefined} className={`group relative flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c85716] ${active ? 'bg-[#c85716] text-[#101010] shadow-[0_8px_24px_rgba(200,87,22,.12)]' : 'text-white/55 hover:bg-white/[0.055] hover:text-white'}`}><Icon size={18} strokeWidth={active ? 2.4 : 1.8} />{(!collapsed || mobile) && <span>{label}</span>}{active && (!collapsed || mobile) && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-black/60" />}</Link>;
      })}</nav>
    </div>
    <div className="mt-8 px-3">{(!collapsed || mobile) && <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-white/30">Compte</p>}<Link href="/sa_pt/parametres" title={collapsed && !mobile ? 'Paramètres' : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold transition-colors ${pathname.startsWith('/sa_pt/parametres') ? 'bg-white/[0.08] text-white' : 'text-white/50 hover:bg-white/[0.055] hover:text-white'}`}><Settings2 size={18} />{(!collapsed || mobile) && 'Paramètres'}</Link></div>
    <div className="mt-auto p-3"><div className={`rounded-2xl border border-white/[0.08] bg-white/[0.035] p-3 ${collapsed && !mobile ? 'flex justify-center' : ''}`}><div className="flex items-center gap-3"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#c85716]/30 bg-[#c85716]/10 text-xs font-black text-[#c85716]">{name.slice(0, 1).toUpperCase()}</div>{(!collapsed || mobile) && <div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-white">{name}</p><p className="truncate text-[10px] text-white/40">{email}</p></div>}{(!collapsed || mobile) && <button onClick={signOut} className="rounded-lg p-2 text-white/35 hover:bg-white/10 hover:text-white" title="Se déconnecter" aria-label="Se déconnecter"><LogOut size={15} /></button>}</div>{(!collapsed || mobile) && <div className="mt-3 flex items-center gap-2 border-t border-white/[0.07] pt-3 text-[10px] text-white/40"><ShieldCheck size={13} className="text-emerald-400" /> Session sécurisée</div>}</div></div>
    {!mobile && <button onClick={() => setCollapsed(!collapsed)} className="absolute bottom-[7.9rem] left-[calc(264px-14px)] z-20 grid h-7 w-7 place-items-center rounded-full border border-white/10 bg-[#17191c] text-white/60 transition-all hover:text-white" style={{ left: collapsed ? 70 : 250 }} title={collapsed ? 'Développer le menu' : 'Réduire le menu'} aria-label={collapsed ? 'Développer le menu' : 'Réduire le menu'}><ChevronLeft size={15} className={collapsed ? 'rotate-180' : ''} /></button>}
  </aside>;

  return <div className="h-[100dvh] overflow-hidden bg-[radial-gradient(ellipse_at_20%_0%,rgba(200,87,22,0.05),transparent_42%),linear-gradient(135deg,#080a0b_0%,#101112_55%,#080a0b_100%)] text-white selection:bg-[#c85716]/30">
    <div className="relative flex h-full overflow-hidden">
      <div className={`hidden shrink-0 overflow-hidden transition-[width] duration-300 ease-in-out lg:block ${sidebarVisible ? (collapsed ? 'w-[84px]' : 'w-[264px]') : 'w-0'}`}>{sidebar()}</div>
      <AnimatePresence initial={false}>{mobileOpen && <><motion.button aria-label="Fermer le menu" className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: motionTokens.duration.fast }} onClick={() => setMobileOpen(false)} /><motion.div role="dialog" aria-modal="true" aria-label="Navigation administration" onKeyDown={(event) => {
        if (event.key === 'Escape') setMobileOpen(false);
        if (event.key === 'Tab') {
          const focusable = event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
        }
      }} className="fixed inset-y-0 left-0 z-[90] outline-none lg:hidden" initial={reduceMotion ? { opacity: 0 } : { x: -280 }} animate={reduceMotion ? { opacity: 1 } : { x: 0 }} exit={reduceMotion ? { opacity: 0 } : { x: -280 }} transition={{ duration: reduceMotion ? motionTokens.duration.fast : motionTokens.duration.normal, ease: motionTokens.easing.enter }}>{sidebar(true)}</motion.div></>}</AnimatePresence>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="z-40 flex h-[76px] shrink-0 items-center justify-between border-b border-white/[0.07] bg-[#080a0b]/90 px-4 backdrop-blur-xl sm:px-7 lg:px-10">
          <div className="flex min-w-0 items-center gap-3"><button onClick={() => setMobileOpen(true)} className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-white/70 transition hover:border-[#c85716]/30 hover:text-[#c85716] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c85716] lg:hidden" aria-label="Ouvrir le menu" aria-expanded={mobileOpen} aria-controls="admin-mobile-sidebar"><Menu size={18} /></button><button onClick={() => setSidebarVisible((visible) => !visible)} className="hidden rounded-lg p-2 text-white/55 transition hover:bg-white/[0.06] hover:text-[#c85716] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c85716] lg:grid" aria-label={sidebarVisible ? 'Masquer la barre latérale' : 'Afficher la barre latérale'} aria-expanded={sidebarVisible} title={sidebarVisible ? 'Masquer la barre latérale' : 'Afficher la barre latérale'}>{sidebarVisible ? <PanelLeftClose size={18}/> : <PanelLeftOpen size={18}/>}</button><div className="hidden items-center gap-2 text-xs text-white/35 sm:flex">PeggTech <span aria-hidden="true" className="text-[#c85716]/50">/</span> <span className="text-white/80">{currentSection}</span></div><div className="flex min-w-0 items-center gap-2 sm:hidden"><Image src="/assets/img/peggtech-symbol.png" alt="PeggTech" width={30} height={30} className="h-[30px] w-[30px] rounded-lg"/><div><p className="text-xs font-bold text-white">PeggTech</p><p className="text-[10px] text-white/40">Administration</p></div></div></div><div className="flex shrink-0 items-center gap-2"><div className="hidden max-w-52 truncate text-right text-[11px] text-white/45 sm:block">{email}</div><div className="grid h-9 w-9 place-items-center rounded-full border border-[#c85716]/20 bg-[#c85716]/[0.08] text-xs font-bold text-[#c85716]" title={name}>{name.slice(0, 1).toUpperCase()}</div></div>
        </header>
        <main className={`admin-workspace relative mx-auto min-h-0 w-full flex-1 px-4 sm:px-7 lg:px-10 ${pathname === '/sa_pt/messages' ? 'flex flex-col overflow-hidden py-0 sm:py-0' : 'max-w-[1580px] overflow-y-auto overscroll-contain pb-8 pt-7 sm:pt-9'}`}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={pathname} initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: motionTokens.distance.small }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -motionTokens.distance.small }} transition={{ duration: reduceMotion ? motionTokens.duration.fast : motionTokens.duration.normal, ease: motionTokens.easing.enter }} className={pathname === '/sa_pt/messages' ? 'flex h-full min-h-0 flex-col' : undefined}>{children}</motion.div>
          </AnimatePresence>
        </main>
        <footer className="relative flex shrink-0 items-center justify-between border-t border-white/[0.06] px-5 py-3 text-[10px] text-white/30 sm:px-10"><span>PeggTech · Administration</span><span>Accès réservé</span></footer>
      </div>
    </div>
  </div>;
}
