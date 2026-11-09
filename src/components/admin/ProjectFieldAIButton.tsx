'use client';

import { useState } from 'react';
import { AlertCircle, Loader2, Sparkles, X } from 'lucide-react';
import type { ProjectFieldDefinition } from '@/lib/projects/project-form-schema';

export function ProjectFieldAIButton({
  field, brief, currentValue, mode, onApply, inline = false,
}: {
  field: ProjectFieldDefinition;
  brief: Record<string, string>;
  currentValue: string;
  mode: 'admin' | 'client';
  onApply: (value: string) => void;
  inline?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [filled, setFilled] = useState(false);
  const [reply, setReply] = useState('');
  const [clarification, setClarification] = useState('');
  const [error, setError] = useState('');

  async function generate(intent: 'generate' | 'improve', detail = '') {
    setLoading(true);
    setError('');
    setFilled(false);
    try {
      const response = await fetch('/api/projects/field-assistant', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ field: field.key, brief, currentValue, intent, clarification: detail, mode }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'L’assistance IA est momentanément indisponible.');
      const nextSuggestion = typeof result.suggestion === 'string' ? result.suggestion : null;
      if (nextSuggestion !== null) {
        onApply(nextSuggestion);
        setFilled(true);
        setReply('La proposition a été ajoutée au champ. Vous pouvez encore la modifier directement dans le formulaire.');
      } else {
        setReply(typeof result.reply === 'string' ? result.reply : '');
      }
      setClarification('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'La proposition n’a pas pu être générée.');
    } finally { setLoading(false); }
  }

  if (field.aiAssist === false || (mode === 'client' && field.adminOnly)) return null;
  const inputClass = 'mt-2 w-full rounded-md border border-white/[0.14] bg-[#151718] px-3 py-2.5 text-xs text-white outline-none focus:border-[#c85716]/60';

  return <span className={`relative ${inline ? `min-w-0 ${open ? 'block basis-full' : 'inline-flex'}` : 'z-10 inline-flex shrink-0 items-center'}`}>
    <button type="button" onClick={() => { setOpen((value) => !value); setReply(''); setFilled(false); setError(''); }} aria-expanded={open} aria-haspopup="dialog" aria-label={`Générer ou améliorer « ${field.label} » avec l’IA`} title="Générer ou améliorer avec l’IA" className="inline-flex min-h-7 items-center gap-1.5 rounded-md border border-[#c85716]/25 bg-[#c85716]/[0.07] px-2 py-1 text-[10px] font-bold text-[#c85716] transition hover:border-[#c85716]/55 hover:bg-[#c85716]/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c85716]/60"><Sparkles size={12}/><span>Générer avec l’IA</span></button>
    {open && <div className={`${inline ? 'mt-2 w-full' : 'absolute right-0 top-[calc(100%+8px)] w-[min(360px,calc(100vw-40px))]'} z-40 rounded-xl border border-[#c85716]/25 bg-[#0b0d0e] p-4 text-left shadow-[0_20px_70px_rgba(0,0,0,.55)]`} role="dialog" aria-label={`Assistance IA : ${field.label}`}>
      <div className="flex items-start justify-between gap-3"><div><p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[.13em] text-[#c85716]"><Sparkles size={12}/>Assistance PeggTech</p><p className="mt-1 text-xs font-semibold text-white">{field.label}</p></div><button type="button" onClick={() => setOpen(false)} aria-label="Fermer" className="text-white/45 hover:text-white"><X size={15}/></button></div>
      {reply && <p className="mt-3 whitespace-pre-wrap text-xs leading-5 text-white/65">{reply}</p>}
      <div className="mt-3">{error && <p role="alert" className="mb-2 flex items-start gap-1.5 text-[10px] leading-4 text-red-200"><AlertCircle size={12} className="mt-0.5 shrink-0"/>{error}</p>}{reply && !filled && !loading && <label className="block text-[10px] text-white/50">Ajoutez le détail manquant<textarea value={clarification} onChange={(event) => setClarification(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void generate('generate', clarification.trim()); } }} rows={2} maxLength={1000} className={`${inputClass} resize-y`}/></label>}<div className="mt-3 flex items-center justify-between gap-3"><span className="text-[9px] leading-4 text-white/35">La valeur est insérée dans le champ et reste modifiable.</span><button type="button" onClick={() => { if (filled) setOpen(false); else void generate(currentValue.trim() ? 'improve' : 'generate', clarification.trim()); }} disabled={loading} className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#c85716] px-3 py-2 text-[10px] font-bold text-[#080a0b] disabled:opacity-50">{loading ? <Loader2 size={12} className="animate-spin"/> : <Sparkles size={12}/>} {filled ? 'Terminé' : reply ? 'Réessayer' : 'Générer'}</button></div></div>
    </div>}
  </span>;
}
