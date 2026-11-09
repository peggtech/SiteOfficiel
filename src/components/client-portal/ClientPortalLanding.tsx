'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check, CheckCircle2, ChevronDown, Clock3, FolderLock, LayoutDashboard, Mail, MessageCircle, ShieldCheck, X } from 'lucide-react';
import { PortalCover } from '@/components/portal/PortalCover';
import { motionTokens } from '@/lib/motion-tokens';

const projectTypes = ['Site ou plateforme web', 'Application mobile', 'Logiciel métier', 'Intelligence artificielle', 'Automatisation', 'Conseil et infrastructure', 'Autre'];

export function ClientPortalLanding() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [state, setState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');
  const reduceMotion = useReducedMotion();

  async function submitRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setState('sending');
    setError('');
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());

    try {
      const response = await fetch('/api/client-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'La demande n’a pas pu être envoyée.');
      setState('success');
      formElement.reset();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Une erreur est survenue.');
      setState('error');
    }
  }

  const openForm = () => {
    setState('idle');
    setError('');
    setIsFormOpen(true);
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#171717] text-white shadow-lg shadow-black/10">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link href="/" aria-label="PeggTech, votre espace client" className="flex items-center">
            <Image src="/assets/img/peggtech-client-brand.png" alt="PeggTech · Votre espace client" width={211} height={70} priority className="h-[54px] w-[163px] object-contain sm:h-[60px] sm:w-[181px]" />
          </Link>
          <nav aria-label="Navigation de l’espace client" className="flex items-center gap-5 text-sm font-medium sm:gap-8">
            <Link href="/" className="hidden text-white/70 transition hover:text-white sm:block">Accueil du site</Link>
            <a href="#fonctionnement" className="hidden text-white/70 transition hover:text-white md:block">Fonctionnement</a>
            <Link href="/espace-client/connexion" className="rounded-full bg-[#c85716] px-4 py-2.5 font-bold text-white transition hover:bg-[#ad4810] sm:px-5">Connexion</Link>
          </nav>
        </div>
      </header>
      <main className="min-h-screen overflow-hidden bg-background text-foreground">
        <PortalCover minHeight="min(780px, calc(100svh - 5rem))" className="border-b border-border">
          <motion.div initial={reduceMotion ? false : { opacity: 0, y: motionTokens.distance.medium }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : motionTokens.duration.slow, ease: motionTokens.easing.enter }} className="max-w-4xl pb-8 sm:pb-12">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-primary"><FolderLock className="h-4 w-4"/>Un espace dédié à vos projets</p>
            <h1 className="mt-5 text-balance text-5xl font-black leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">Votre projet avance. <span className="text-primary">Vous gardez le fil.</span></h1>
            <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-white/80 sm:text-xl">L’espace client PeggTech rassemble au même endroit les étapes, les décisions, les échanges et les documents de votre projet numérique.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={openForm} className="group inline-flex min-h-13 items-center justify-center gap-3 bg-primary px-7 py-4 font-bold text-primary-foreground transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"><span>Décrire mon projet</span><ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1"/></button>
              <Link href="/espace-client/connexion" className="inline-flex min-h-13 items-center justify-center gap-2 border border-white/35 bg-black/15 px-7 py-4 font-semibold text-white backdrop-blur transition-colors hover:bg-white/10">Je suis déjà client</Link>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/75"><span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary"/>Accès personnel</span><span className="inline-flex items-center gap-2"><FolderLock className="h-4 w-4 text-primary"/>Documents protégés</span><span className="inline-flex items-center gap-2"><Clock3 className="h-4 w-4 text-primary"/>Étapes à jour</span></div>
            <a href="#fonctionnement" className="mt-9 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/65 transition-colors hover:text-white">Découvrir <ChevronDown className="h-4 w-4"/></a>
          </motion.div>
        </PortalCover>

        <section id="fonctionnement" className="scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Un suivi clair, du début à la livraison</p>
              <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">Qu’est-ce que l’espace client ?</h2>
              <p className="mt-5 leading-relaxed text-muted-foreground">C’est votre point de repère privé pendant la réalisation. Vous savez où en est le projet, ce qui attend votre validation et où retrouver les éléments partagés par l’équipe.</p>
            </div>
            <div className="mt-12 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { icon: LayoutDashboard, title: 'Avancement visible', text: 'Consultez le statut, la progression et les prochaines échéances.' },
                { icon: CheckCircle2, title: 'Étapes partagées', text: 'Suivez les jalons, les validations attendues et ce qui est déjà terminé.' },
                { icon: FolderLock, title: 'Documents réunis', text: 'Retrouvez les briefs, maquettes, livrables et fichiers du projet.' },
                { icon: MessageCircle, title: 'Échanges centralisés', text: 'Gardez les décisions et les nouvelles importantes à portée de main.' },
              ].map(({ icon: Icon, title, text }, index) => (
                <motion.article key={title} initial={reduceMotion ? false : { opacity: 0, y: motionTokens.distance.medium }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: reduceMotion ? 0 : motionTokens.duration.normal, ease: motionTokens.easing.enter, delay: reduceMotion ? 0 : index * 0.07 }} className="border-t border-border pt-5">
                  <span className="font-mono text-xs text-primary">0{index + 1}</span>
                  <h3 className="mt-4 text-lg font-bold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-border bg-muted/25 px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
          <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Simple et accompagné</p>
              <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">De votre première idée à votre espace dédié.</h2>
              <p className="mt-5 leading-relaxed text-muted-foreground">Chaque projet commence par un échange. Nous clarifions votre besoin, définissons les prochaines étapes et vous ouvrons un accès personnel lorsque le projet est lancé.</p>
              <button type="button" onClick={openForm} className="group mt-7 inline-flex min-h-12 items-center gap-3 rounded-full bg-foreground px-6 py-3 font-bold text-background transition-transform hover:-translate-y-0.5">Parler de mon projet <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></button>
            </div>
            <div className="grid gap-7 sm:grid-cols-3">
              {[
                { n: '01', title: 'Vous décrivez', text: 'Quelques informations sur votre activité et votre idée.' },
                { n: '02', title: 'Nous échangeons', text: 'PeggTech vous répond et précise le besoin avec vous.' },
                { n: '03', title: 'Vous suivez', text: 'Une fois le projet lancé, votre espace dédié prend le relais.' },
              ].map((step) => <div key={step.n} className="border-t border-border pt-5"><span className="font-mono text-sm text-primary">{step.n}</span><h3 className="mt-5 font-bold">{step.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p></div>)}
            </div>
          </div>
        </section>

        <section className="px-5 py-16 sm:px-8 lg:px-12">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 border-y border-border py-8 sm:flex-row sm:items-center sm:py-10">
            <div><h2 className="text-2xl font-black sm:text-3xl">Déjà client PeggTech ?</h2><p className="mt-2 text-muted-foreground">Connectez-vous pour accéder à vos projets et à leurs documents.</p></div>
            <Link href="/espace-client/connexion" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full border border-border px-6 py-3 font-bold transition-colors hover:border-primary/50 hover:text-primary">Accéder à mon espace <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-[#171717] px-5 py-7 text-white sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 text-sm sm:flex-row sm:items-center">
          <Image src="/assets/img/peggtech-client-brand.png" alt="PeggTech · Votre espace client" width={211} height={70} className="h-[46px] w-[139px] object-contain" />
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-white/60">
            <Link href="/" className="transition hover:text-white">Accueil</Link>
            <Link href="/sa_pt" className="transition hover:text-white">Administration</Link>
            <a href="mailto:contact@peggtech.com" className="transition hover:text-white">Nous contacter</a>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {isFormOpen && <motion.div className="fixed inset-0 z-[200] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: motionTokens.duration.fast }} onMouseDown={(event) => { if (event.target === event.currentTarget) setIsFormOpen(false); }}>
          <motion.div role="dialog" aria-modal="true" aria-labelledby="client-request-title" initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: motionTokens.distance.medium }} animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }} exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: motionTokens.distance.medium }} transition={{ duration: reduceMotion ? motionTokens.duration.fast : motionTokens.duration.normal, ease: motionTokens.easing.enter }} className="relative max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-t-[2rem] border border-border bg-background p-5 shadow-2xl sm:rounded-[2rem] sm:p-8">
            <button type="button" aria-label="Fermer le formulaire" onClick={() => setIsFormOpen(false)} className="absolute right-4 top-4 rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"><X className="h-5 w-5" /></button>
            {state === 'success' ? <div className="py-12 text-center"><span className="mx-auto inline-flex rounded-full border border-[#c85716]/20 bg-[#c85716]/[0.07] p-4 text-[#c85716]"><Check className="h-7 w-7" /></span><h2 className="mt-5 text-2xl font-black">Demande bien reçue</h2><p className="mx-auto mt-3 max-w-md leading-relaxed text-muted-foreground">Un courriel vient de vous être envoyé avec le récapitulatif et un lien sécurisé pour confirmer votre adresse.</p><button type="button" onClick={() => setIsFormOpen(false)} className="mt-7 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground">Terminer</button></div> : <>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Premier échange</p>
              <h2 id="client-request-title" className="mt-2 text-3xl font-black tracking-tight">Parlons de votre projet.</h2>
              <p className="mt-2 pr-8 text-sm leading-relaxed text-muted-foreground">Ces informations nous aident à comprendre votre besoin. Vous recevrez ensuite un récapitulatif par courriel pour confirmer votre adresse.</p>
              <form onSubmit={submitRequest} className="mt-7 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-1.5 text-sm font-semibold">Nom complet<input name="name" autoComplete="name" required maxLength={120} className="w-full rounded-xl border border-border bg-card px-4 py-3 font-normal outline-none transition focus:border-primary" placeholder="Votre nom" /></label>
                  <label className="space-y-1.5 text-sm font-semibold">Organisation<input name="company" autoComplete="organization" required maxLength={160} className="w-full rounded-xl border border-border bg-card px-4 py-3 font-normal outline-none transition focus:border-primary" placeholder="Votre entreprise" /></label>
                  <label className="space-y-1.5 text-sm font-semibold">Courriel professionnel<input name="email" type="email" autoComplete="email" required maxLength={254} className="w-full rounded-xl border border-border bg-card px-4 py-3 font-normal outline-none transition focus:border-primary" placeholder="vous@entreprise.com" /></label>
                  <label className="space-y-1.5 text-sm font-semibold">Téléphone <span className="font-normal text-muted-foreground">(facultatif)</span><input name="phone" type="tel" autoComplete="tel" maxLength={40} className="w-full rounded-xl border border-border bg-card px-4 py-3 font-normal outline-none transition focus:border-primary" placeholder="+33…" /></label>
                  <label className="space-y-1.5 text-sm font-semibold">Type de besoin<select name="project_type" required defaultValue="" className="w-full rounded-xl border border-border bg-card px-4 py-3 font-normal outline-none transition focus:border-primary"><option value="" disabled>Choisir une option</option>{projectTypes.map((item) => <option key={item}>{item}</option>)}</select></label>
                  <label className="space-y-1.5 text-sm font-semibold">Délai souhaité<select name="timeline" defaultValue="À définir" className="w-full rounded-xl border border-border bg-card px-4 py-3 font-normal outline-none transition focus:border-primary"><option>À définir</option><option>Moins d’un mois</option><option>1 à 3 mois</option><option>3 à 6 mois</option><option>Plus de 6 mois</option></select></label>
                </div>
                <label className="block space-y-1.5 text-sm font-semibold">Décrivez votre besoin<textarea name="message" required minLength={20} maxLength={5000} rows={4} className="w-full resize-y rounded-xl border border-border bg-card px-4 py-3 font-normal leading-relaxed outline-none transition focus:border-primary" placeholder="Quel problème souhaitez-vous résoudre ? Qui utilisera la solution ?" /></label>
                <label className="hidden" aria-hidden="true">Ne pas remplir<input name="website" tabIndex={-1} autoComplete="off" /></label>
                <label className="flex items-start gap-3 text-xs leading-relaxed text-muted-foreground"><input name="consent" type="checkbox" required className="mt-0.5 accent-primary" /><span>J’accepte que PeggTech utilise ces informations pour répondre à ma demande. Elles ne seront pas affichées publiquement.</span></label>
                {state === 'error' && <p role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</p>}
                <button disabled={state === 'sending'} type="submit" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"><Mail className="h-4 w-4" />{state === 'sending' ? 'Envoi en cours…' : 'Envoyer ma demande'}</button>
                <p className="text-center text-xs text-muted-foreground">Après confirmation de votre courriel, vous pourrez créer votre compte client.</p>
              </form>
            </>}
          </motion.div>
        </motion.div>}
      </AnimatePresence>
    </>
  );
}
