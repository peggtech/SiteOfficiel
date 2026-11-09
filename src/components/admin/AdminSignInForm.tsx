'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Loader2, LockKeyhole } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export function AdminSignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) throw new Error('Adresse courriel ou mot de passe incorrect.');
      const response = await fetch('/api/admin/session', { cache: 'no-store' });
      const session = response.ok ? await response.json() : null;
      if (session?.isAdmin !== true) {
        await supabase.auth.signOut();
        throw new Error('Ce compte ne dispose pas des droits d’administration.');
      }
      router.replace('/sa_pt');
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Connexion impossible.');
    } finally {
      setBusy(false);
    }
  }

  return <main className="relative flex min-h-svh items-center justify-center overflow-hidden bg-[#080a0b] px-5 py-12 text-white">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(200,87,22,.10),transparent_42%)]" />
    <section className="relative w-full max-w-md border border-white/[0.09] bg-[#101215] p-7 shadow-2xl sm:p-10">
      <div className="flex items-center gap-3"><img src="/assets/img/peggtech-symbol.png" alt="" width="42" height="42" className="h-[42px] w-[42px] object-contain"/><div><p className="font-bold tracking-tight">PeggTech</p><p className="mt-0.5 text-[10px] font-bold uppercase tracking-[.2em] text-white/40">Administration</p></div></div>
      <div className="mt-9"><span className="inline-grid h-10 w-10 place-items-center border border-[#c85716]/20 bg-[#c85716]/[0.07] text-[#c85716]"><LockKeyhole size={17}/></span><p className="mt-5 text-[10px] font-bold uppercase tracking-[.2em] text-[#c85716]">Accès sécurisé</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Connexion administrateur</h1><p className="mt-3 text-sm leading-6 text-white/50">Connectez-vous avec votre compte d’administration PeggTech.</p></div>
      <form onSubmit={submit} className="mt-7 space-y-5">
        <label className="block space-y-2 text-xs font-semibold text-white/75">Adresse courriel<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} className="h-12 w-full border border-white/[0.12] bg-white/[0.025] px-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#c85716]/70 focus:ring-2 focus:ring-[#c85716]/10"/></label>
        <label className="block space-y-2 text-xs font-semibold text-white/75">Mot de passe<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="h-12 w-full border border-white/[0.12] bg-white/[0.025] px-4 text-sm text-white outline-none transition focus:border-[#c85716]/70 focus:ring-2 focus:ring-[#c85716]/10"/></label>
        {error && <p role="alert" className="border-l-2 border-red-400 bg-red-400/[0.06] px-3 py-2.5 text-xs leading-5 text-red-200">{error}</p>}
        <button disabled={busy} className="inline-flex min-h-12 w-full items-center justify-center gap-2 bg-[#c85716] px-5 py-3 text-sm font-bold text-[#080a0b] transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60">{busy ? <><Loader2 size={16} className="animate-spin"/>Connexion…</> : <>Se connecter<ArrowUpRight size={16}/></>}</button>
      </form>
      <a href="mailto:contact@peggtech.com" className="mt-6 inline-flex items-center gap-1.5 text-xs text-white/40 transition hover:text-[#c85716]">Besoin d’aide ? Contactez PeggTech</a>
    </section>
  </main>;
}
