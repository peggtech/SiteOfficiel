'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Loader2, LockKeyhole } from 'lucide-react';
import { PasswordField } from '@/components/client-portal/PasswordField';

export function CreateClientAccountForm({ email }: { email: string }) {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (password.length < 6) return setError('Choisissez un mot de passe d’au moins 6 caractères.');
    if (password !== confirmation) return setError('Les deux mots de passe ne correspondent pas.');
    setBusy(true);
    try {
      const response = await fetch('/api/client-requests/create-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) throw new Error('Compte créé. Connectez-vous avec votre adresse et votre mot de passe.');
      void fetch('/api/client-portal/login-notification', { method: 'POST', cache: 'no-store', keepalive: true }).catch(() => undefined);
      router.replace('/espace-client/tableau-de-bord');
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Le compte n’a pas pu être créé.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden bg-[#050505] px-5 py-16 text-white selection:bg-[#c85716]/30 sm:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c85716]/50 to-transparent" />
      <section className="relative w-full max-w-lg border-y border-white/[0.12] bg-[#080a0b] px-6 py-8 sm:px-10 sm:py-10">
        <span className="inline-flex rounded-full border border-[#c85716]/20 bg-[#c85716]/[0.07] p-3 text-[#c85716]"><LockKeyhole className="h-5 w-5" /></span>
        <p className="mt-5 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#c85716]">Adresse confirmée</p>
        <h1 className="mt-2 font-serif-elegant text-3xl font-semibold tracking-tight">Créez votre accès.</h1>
        <p className="mt-3 text-sm text-muted-foreground">Votre compte sera associé à la demande faite avec <strong className="text-foreground">{email || 'votre adresse confirmée'}</strong>.</p>
        {email ? <form onSubmit={submit} className="mt-7 space-y-4">
          <PasswordField label="Mot de passe" value={password} onChange={setPassword} autoComplete="new-password" showStrength />
          <PasswordField label="Confirmer le mot de passe" value={confirmation} onChange={setConfirmation} autoComplete="new-password" confirmationOf={password} />
          {error && <p role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
          <button disabled={busy} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#c85716] px-5 py-3 font-bold text-[#080a0b] transition-colors hover:bg-[#df7c40] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c85716] disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{busy ? 'Création…' : 'Créer mon compte'}</button>
        </form> : <div className="mt-6 border-l-2 border-amber-300/70 bg-amber-300/[0.05] p-4 text-sm text-neutral-300">Ouvrez le lien reçu par courriel pour créer un compte. <Link className="font-bold text-[#c85716]" href="/espace-client">Recommencer</Link></div>}
      </section>
    </main>
  );
}
