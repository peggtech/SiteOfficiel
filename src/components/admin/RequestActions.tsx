'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Loader2, MessageCircle, X } from 'lucide-react';

const options = [
  { value: 'email_verified', label: 'À examiner' },
  { value: 'in_discussion', label: 'Échange en cours' },
  { value: 'accepted', label: 'Accepter' },
  { value: 'declined', label: 'Clôturer' },
];

export function RequestActions({ id, status }: { id: string; status: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  async function update(nextStatus: string) {
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/admin/requests', { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, status: nextStatus }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'La modification a échoué.');
      router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Une erreur est survenue.'); }
    finally { setBusy(false); }
  }

  return <div className="flex flex-col items-start gap-2 sm:items-end"><div className="flex flex-wrap gap-2">{options.filter((item) => item.value !== status || item.value === 'accepted').map(({ value, label }) => <button key={value} disabled={busy} onClick={() => update(value)} className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-[10px] font-bold transition disabled:opacity-40 ${value==='accepted'?'border-[#c85716]/25 bg-[#c85716]/[0.08] text-[#e77c40] hover:bg-[#c85716]/15':value==='declined'?'border-white/[0.08] bg-white/[0.025] text-white/45 hover:text-white':'border-white/[0.08] bg-white/[0.025] text-white/65 hover:border-[#c85716]/30 hover:text-[#c85716]'}`}>{busy?<Loader2 size={12} className="animate-spin"/>:value==='accepted'?<Check size={12}/>:value==='declined'?<X size={12}/>:<MessageCircle size={12}/>} {value === 'accepted' && status === 'accepted' ? 'Créer / vérifier le projet' : label}</button>)}</div>{error&&<p role="alert" className="text-[10px] text-red-300">{error}</p>}</div>;
}
