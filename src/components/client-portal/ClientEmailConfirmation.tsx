'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Loader2 } from 'lucide-react';

export function ClientEmailConfirmation({ initialEmail }: { initialEmail: string }) {
  const [status, setStatus] = useState<'ready' | 'loading' | 'success'>('ready');
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');

  async function confirm() {
    if (!email || !/^\d{6}$/.test(code)) {
      setMessage('Saisissez l’adresse de votre demande et le code à 6 chiffres reçu par e-mail.');
      return;
    }
    setMessage('');
    setStatus('loading');
    try {
      const response = await fetch('/api/client-requests/confirm', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setEmail(result.email);
      setStatus('success');
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Impossible de confirmer ce lien.');
      setStatus('ready');
    }
  }

  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden bg-[#050505] px-5 py-16 text-white selection:bg-[#c85716]/30 sm:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c85716]/50 to-transparent" />
      <section className="relative w-full max-w-xl border-y border-white/[0.12] bg-[#080a0b] p-7 text-center sm:p-10">
        {status === 'ready' && <><CheckCircle2 className="mx-auto h-11 w-11 text-primary" /><h1 className="mt-5 text-2xl font-black">Confirmez votre adresse</h1><p className="mt-3 text-muted-foreground">Saisissez le code à usage unique envoyé après votre demande PeggTech. Il expire dans 15 minutes.</p><div className="mx-auto mt-7 max-w-sm space-y-4 text-left"><label className="block text-sm font-semibold" htmlFor="client-email">Adresse e-mail</label><input id="client-email" type="email" autoComplete="email" value={email} onChange={(event) => { setEmail(event.target.value); setMessage(''); }} className="min-h-12 w-full rounded-xl border border-border bg-background px-4" placeholder="vous@exemple.com"/><label className="block text-sm font-semibold" htmlFor="client-otp">Code à 6 chiffres</label><input id="client-otp" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(event) => { setCode(event.target.value.replace(/\D/g, '').slice(0, 6)); setMessage(''); }} className="min-h-14 w-full rounded-xl border border-border bg-background px-4 text-center font-mono text-2xl font-bold tracking-[0.45em]" placeholder="000000" aria-label="Code de confirmation à 6 chiffres"/>{message && <p role="alert" className="text-sm text-destructive">{message}</p>}</div><button type="button" onClick={confirm} disabled={!email || code.length !== 6} className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50">Vérifier le code</button></>}
        {status === 'loading' && <><Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" /><h1 className="mt-5 text-2xl font-black">Confirmation en cours…</h1></>}
        {status === 'success' && <><CheckCircle2 className="mx-auto h-11 w-11 text-[#c85716]" /><h1 className="mt-5 font-serif-elegant text-2xl font-semibold">Adresse confirmée</h1><p className="mt-3 text-neutral-400">Votre demande est maintenant liée à <strong className="text-white">{email}</strong>. Vous pouvez créer votre compte client.</p><Link href={'/espace-client/creer-compte?email=' + encodeURIComponent(email)} className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-[#c85716] px-6 py-3 font-bold text-[#080a0b] transition-colors hover:bg-[#df7c40] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c85716]">Créer mon compte</Link></>}
      </section>
    </main>
  );
}
