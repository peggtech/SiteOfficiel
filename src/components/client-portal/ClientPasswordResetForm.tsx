'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, LockKeyhole } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { PasswordField } from '@/components/client-portal/PasswordField';

export function ClientPasswordResetForm() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(true);

  useEffect(() => {
    let active = true;
    async function verifyRecoveryLink() {
      const params = new URLSearchParams(window.location.search);
      const tokenHash = params.get('token_hash');
      const type = params.get('type');
      if (!tokenHash || type !== 'recovery') {
        if (active) {
          setError('Ce lien de réinitialisation est incomplet ou expiré. Demandez un nouveau courriel.');
          setVerifying(false);
        }
        return;
      }

      try {
        const supabase = createClient();
        const { error: verifyError } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: 'recovery' });
        if (verifyError) throw verifyError;
        if (active) {
          window.history.replaceState({}, '', window.location.pathname);
          setError('');
          setVerifying(false);
        }
      } catch {
        if (active) {
          setError('Ce lien de réinitialisation est invalide ou expiré. Demandez un nouveau courriel.');
          setVerifying(false);
        }
      }
    }

    void verifyRecoveryLink();
    return () => { active = false; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (password.length < 6) return setError('Choisissez un mot de passe d’au moins 6 caractères.');
    if (password !== confirmation) return setError('Les deux mots de passe ne correspondent pas.');
    setBusy(true);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      setDone(true);
      window.setTimeout(() => {
        router.replace('/espace-client/connexion');
        router.refresh();
      }, 1800);
    } catch {
      setError('Le lien est invalide ou expiré. Demandez un nouveau courriel de réinitialisation.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden bg-[#050505] px-5 py-16 text-white selection:bg-[#c85716]/30 sm:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c85716]/50 to-transparent" />
      <section className="relative w-full max-w-lg border-y border-white/[0.12] bg-[#080a0b] px-6 py-8 sm:px-10 sm:py-10">
        <span className="inline-flex rounded-full border border-[#c85716]/20 bg-[#c85716]/[0.07] p-3 text-[#c85716]"><LockKeyhole className="h-5 w-5" /></span>
        <p className="mt-5 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#c85716]">Sécurité du compte</p>
        <h1 className="mt-2 font-serif-elegant text-3xl font-semibold tracking-tight">Choisissez un nouveau mot de passe.</h1>
        {verifying ? <div role="status" className="mt-6 flex items-center gap-3 text-sm text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin text-primary" />Vérification de votre lien sécurisé…</div> : done ? <p role="status" className="mt-5 border-l-2 border-[#c85716] bg-[#c85716]/[0.05] p-4 text-sm text-[#e4ffad]">Votre mot de passe est modifié. Redirection vers la connexion…</p> : error ? <p role="alert" className="mt-5 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">{error} <Link href="/espace-client/connexion" className="mt-2 inline-block font-bold underline">Retour à la connexion</Link></p> : <>
          <p className="mt-3 text-sm text-muted-foreground">Choisissez au moins 6 caractères. Vous pourrez ensuite vous reconnecter à votre espace client.</p>
          <form onSubmit={submit} className="mt-7 space-y-4">
            <PasswordField label="Nouveau mot de passe" value={password} onChange={setPassword} autoComplete="new-password" showStrength />
            <PasswordField label="Confirmer le mot de passe" value={confirmation} onChange={setConfirmation} autoComplete="new-password" confirmationOf={password} />
            <button disabled={busy} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#c85716] px-5 py-3 font-bold text-[#080a0b] transition-colors hover:bg-[#df7c40] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c85716] disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{busy ? 'Enregistrement…' : 'Enregistrer le nouveau mot de passe'}</button>
          </form>
        </>}
        <p className="mt-6 border-t border-white/[0.08] pt-5 text-center text-sm text-neutral-400"><Link href="/espace-client/connexion" className="font-bold text-[#c85716] transition-colors hover:text-white">Retour à la connexion</Link></p>
      </section>
    </main>
  );
}
