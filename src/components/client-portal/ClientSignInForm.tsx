'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, FileText, FolderKanban, Loader2, LockKeyhole, MessageCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { PasswordField } from '@/components/client-portal/PasswordField';
import { motionTokens } from '@/lib/motion-tokens';

type RecoveryState = 'idle' | 'loading' | 'sent';

export function ClientSignInForm({ nextPath = '/espace-client/tableau-de-bord' }: { nextPath?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [recovery, setRecovery] = useState<RecoveryState>('idle');
  const [recoveryMessage, setRecoveryMessage] = useState('');
  const reduceMotion = useReducedMotion();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) throw new Error('Courriel ou mot de passe incorrect.');
      void fetch('/api/client-portal/login-notification', { method: 'POST', cache: 'no-store', keepalive: true }).catch(() => undefined);
      let isAdmin = false;
      try {
        const response = await fetch('/api/client-portal/session', { cache: 'no-store' });
        if (response.ok) isAdmin = (await response.json()).isAdmin === true;
      } catch {
        // Keep a successful login usable if the role lookup is temporarily unavailable.
      }
      const destination = nextPath.startsWith('/sa_pt')
        ? nextPath
        : isAdmin ? '/sa_pt' : nextPath;
      router.replace(destination);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Connexion impossible.');
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword() {
    setRecoveryMessage('');
    setError('');
    if (!email.trim()) {
      setRecoveryMessage('Saisissez votre adresse courriel ci-dessus, puis réessayez.');
      return;
    }
    setRecovery('loading');
    try {
      const response = await fetch('/api/client-portal/password-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Envoi impossible');
      setRecovery('sent');
      setRecoveryMessage('Si cette adresse est associée à un compte, un lien de réinitialisation vient de lui être envoyé.');
    } catch (cause) {
      setRecovery('idle');
      setRecoveryMessage(cause instanceof Error ? cause.message : 'Le courriel de réinitialisation n’a pas pu être envoyé. Réessayez dans quelques instants.');
    }
  }

  return (
    <main className="relative isolate flex h-svh w-full flex-col overflow-hidden bg-[#050505] text-white lg:grid lg:grid-cols-[1fr_520px] lg:flex-none xl:grid-cols-[1fr_560px]">
      <section className="relative flex shrink-0 items-center justify-between border-b border-white/[0.08] px-6 py-5 sm:px-10 lg:min-h-0 lg:flex-col lg:items-start lg:justify-between lg:border-b-0 lg:border-r lg:px-12 lg:py-12 xl:px-16">
        <div className="flex items-center gap-3">
          <Image src="/assets/img/peggtech-symbol.png" alt="PeggTech" width={44} height={44} className="h-11 w-11 object-contain" priority />
          <div><p className="font-semibold tracking-tight">PeggTech</p><p className="text-xs text-neutral-400">Espace client</p></div>
        </div>
        <motion.div initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: motionTokens.distance.medium }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? motionTokens.duration.fast : motionTokens.duration.slow, ease: motionTokens.easing.enter }} className="hidden max-w-2xl lg:block">
          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.22em] text-[#c85716]">Un espace pour vos projets</p>
          <h2 className="max-w-xl text-5xl font-semibold leading-[1.08] tracking-[-0.04em] text-white xl:text-6xl">On avance ensemble.<br /><span className="font-serif font-normal italic text-[#c85716]">Vous gardez le fil.</span></h2>
          <p className="mt-7 max-w-lg text-base leading-7 text-neutral-300/75">Retrouvez les étapes, les documents et les échanges de votre projet au même endroit. Simplement, sans perdre le contact avec l’équipe.</p>
          <div className="mt-12 grid max-w-xl grid-cols-3 border-y border-white/[0.09] py-5">
            {[
              { icon: FolderKanban, label: 'Votre projet' },
              { icon: FileText, label: 'Vos documents' },
              { icon: MessageCircle, label: 'Vos échanges' },
            ].map(({ icon: Icon, label }, index) => (
              <motion.div key={label} initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: motionTokens.distance.small }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? motionTokens.duration.fast : motionTokens.duration.normal, delay: reduceMotion ? 0 : 0.18 + index * 0.08, ease: motionTokens.easing.enter }} className="flex items-center gap-2.5 border-r border-white/[0.08] px-3 first:pl-0 last:border-0 last:pr-0">
                <Icon className="h-4 w-4 shrink-0 text-[#c85716]/80" strokeWidth={1.7} />
                <span className="text-xs text-neutral-300">{label}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
        <p className="max-w-[125px] text-right text-[10px] leading-4 text-neutral-500 lg:hidden">De l’idée à la livraison, on avance ensemble.</p>
      </section>

      <section className="flex min-h-0 flex-1 items-center justify-center overflow-hidden px-6 py-5 sm:px-10 lg:px-12 lg:py-12 xl:px-16">
        <motion.div initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: motionTokens.distance.small }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? motionTokens.duration.fast : motionTokens.duration.normal, delay: reduceMotion ? 0 : 0.12, ease: motionTokens.easing.enter }} className="w-full max-w-[390px]">
          <Link href="/espace-client" className="mb-6 inline-flex items-center gap-2 text-xs text-neutral-400 transition hover:text-[#c85716] lg:mb-9"><ArrowUpRight className="h-3.5 w-3.5 rotate-[225deg]" />Retour à l’espace client</Link>
          <div className="mb-6 lg:mb-8">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#c85716]">Connexion client</p>
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-[2.1rem]">Bienvenue chez PeggTech.</h1>
            <p className="mt-3 text-sm leading-6 text-neutral-400">Connectez-vous pour retrouver le suivi de vos projets.</p>
          </div>

          <form onSubmit={submit} className="space-y-5">
            <motion.label initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduceMotion ? motionTokens.duration.fast : motionTokens.duration.normal, delay: reduceMotion ? 0 : 0.1 }} className="block space-y-2 text-sm font-medium text-neutral-200">Adresse courriel<input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="vous@entreprise.com" className="h-12 w-full rounded-lg border border-white/[0.14] bg-white/[0.025] px-4 text-sm text-white outline-none transition placeholder:text-neutral-600 hover:border-white/25 focus:border-[#c85716]/70 focus:ring-2 focus:ring-[#c85716]/10" /></motion.label>
            <motion.div initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduceMotion ? motionTokens.duration.fast : motionTokens.duration.normal, delay: reduceMotion ? 0 : 0.16 }} className="space-y-2"><PasswordField label="Mot de passe" value={password} onChange={setPassword} autoComplete="current-password" variant="dark" /><div className="text-right"><button type="button" onClick={resetPassword} disabled={recovery === 'loading' || recovery === 'sent'} className="text-xs text-neutral-400 underline-offset-4 transition hover:text-[#c85716] hover:underline disabled:opacity-60">{recovery === 'loading' ? 'Envoi…' : recovery === 'sent' ? 'Lien envoyé' : 'Mot de passe oublié ?'}</button></div>{recoveryMessage && <p role="status" className="rounded-lg border border-[#c85716]/15 bg-[#c85716]/[0.04] px-3 py-2.5 text-xs leading-5 text-[#e4ffad]">{recoveryMessage}</p>}</motion.div>
            {error && <p role="alert" className="rounded-lg border border-red-400/20 bg-red-400/[0.05] p-3 text-sm text-red-300">{error}</p>}
            <motion.button initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduceMotion ? motionTokens.duration.fast : motionTokens.duration.normal, delay: reduceMotion ? 0 : 0.22 }} disabled={busy} className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#c85716] px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-[#df7c40] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c85716] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505] disabled:cursor-wait disabled:opacity-60">{busy ? <><Loader2 className="h-4 w-4 animate-spin" />Connexion…</> : <>Se connecter<ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></>}</motion.button>
          </form>

          <p className="mt-6 border-t border-white/[0.09] pt-5 text-sm text-neutral-400 lg:mt-8 lg:pt-6">Pas encore client ? <Link href="/espace-client" className="font-medium text-[#c85716] transition hover:text-white">Découvrir l’espace client <span aria-hidden="true">→</span></Link></p>
        </motion.div>
      </section>
    </main>
  );
}
