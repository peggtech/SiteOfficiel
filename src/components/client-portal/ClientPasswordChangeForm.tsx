'use client';

import { FormEvent, useState } from 'react';
import { Check, Loader2, LockKeyhole } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { PasswordField } from '@/components/client-portal/PasswordField';

export function ClientPasswordChangeForm() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSaved(false);
    if (password.length < 6) return setError('Choisissez un mot de passe d’au moins 6 caractères.');
    if (password !== confirmation) return setError('Les deux nouveaux mots de passe ne correspondent pas.');
    if (password === currentPassword) return setError('Le nouveau mot de passe doit être différent de l’actuel.');

    setBusy(true);
    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user?.email) throw new Error('Votre session a expiré. Reconnectez-vous avant de modifier votre mot de passe.');

      const { error: verificationError } = await supabase.auth.signInWithPassword({ email: user.email, password: currentPassword });
      if (verificationError) throw new Error('Le mot de passe actuel est incorrect.');

      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw new Error('Le changement n’a pas abouti. Réessayez dans un instant.');

      setCurrentPassword('');
      setPassword('');
      setConfirmation('');
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Impossible de modifier le mot de passe.');
    } finally {
      setBusy(false);
    }
  }

  return <section className="max-w-2xl border-y border-white/[0.12] py-6">
    <div className="flex items-start gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#c85716]/20 bg-[#c85716]/[0.06] text-[#c85716]"><LockKeyhole size={17}/></span>
      <div><h2 className="text-base font-semibold">Modifier le mot de passe</h2><p className="mt-1 text-xs leading-5 text-white/50">Confirmez votre mot de passe actuel, puis choisissez-en un nouveau.</p></div>
    </div>
    <form onSubmit={submit} className="mt-6 space-y-4">
      <PasswordField label="Mot de passe actuel" value={currentPassword} onChange={setCurrentPassword} autoComplete="current-password" variant="dark"/>
      <PasswordField label="Nouveau mot de passe" value={password} onChange={setPassword} autoComplete="new-password" showStrength variant="dark"/>
      <PasswordField label="Confirmer le nouveau mot de passe" value={confirmation} onChange={setConfirmation} autoComplete="new-password" confirmationOf={password} variant="dark"/>
      {error && <p role="alert" className="border-l-2 border-red-400 bg-red-400/[0.06] px-3 py-2.5 text-xs leading-5 text-red-200">{error}</p>}
      {saved && <p role="status" className="flex items-center gap-2 border-l-2 border-[#c85716] bg-[#c85716]/[0.05] px-3 py-2.5 text-xs text-[#e4ffad]"><Check size={14}/>Votre mot de passe a été modifié.</p>}
      <button type="submit" disabled={busy} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#c85716] px-5 py-2.5 text-xs font-bold text-[#080a0b] transition hover:bg-[#d6ff86] disabled:cursor-wait disabled:opacity-60">{busy && <Loader2 size={14} className="animate-spin"/>}{busy ? 'Enregistrement…' : 'Enregistrer le nouveau mot de passe'}</button>
    </form>
  </section>;
}
