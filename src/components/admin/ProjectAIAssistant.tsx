'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowRight, Check, Loader2, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { ProjectFieldAIButton } from '@/components/admin/ProjectFieldAIButton';
import { projectFormFieldMap, projectFormFields, projectFormGroups, type ProjectFieldKey } from '@/lib/projects/project-form-schema';

type ChatMessage = { role: 'user' | 'assistant'; content: string };
type ClientChoice = { id: string; label: string };
type GuidedBatch = { title: string; keys: ProjectFieldKey[] };
type SavedConversation = { messages: ChatMessage[]; pending: Record<string, string> | null; attention: string[]; ready?: boolean; step?: number };

export const PROJECT_AI_STORAGE_KEY = 'peggtech-project-intake-ai-v1';
const fieldNames = Object.fromEntries(projectFormFields.map((field) => [field.key, field.label]));
const optionNames = Object.fromEntries(projectFormFields.filter((field) => field.options).map((field) => [field.key, Object.fromEntries(field.options!.map(([value, label]) => [value, label]))]));
const fieldGroups = projectFormGroups.map((group) => ({ title: `${group.id === 'project' ? '01' : group.id === 'outcome' ? '02' : group.id === 'appearance' ? '03' : group.id === 'tools' ? '04' : group.id === 'budget' ? '05' : '06'} · ${group.title}`, keys: group.fields.map((field) => field.key) }));
const guidedBatchKeys: ProjectFieldKey[][] = [
  ['summary', 'description', 'audience'], ['name', 'company', 'project_type'],
  ['goals', 'features', 'pages'], ['deliverables', 'scope_in', 'scope_out'], ['success_criteria', 'references', 'existing_assets'],
  ['visual_style', 'theme', 'colors'], ['fonts', 'imagery', 'accessibility'],
  ['frontend', 'backend', 'database'], ['hosting', 'domain', 'business_email'], ['integrations', 'constraints', 'languages'],
  ['budget_min', 'budget_max', 'currency'], ['billing', 'recurring_payer', 'budget_notes'],
  ['hosting_cost', 'domain_cost', 'email_cost'], ['licenses_cost', 'api_cost', 'maintenance_cost'],
  ['monthly_limit', 'start_date', 'target_date'], ['deadline_reason', 'content_status', 'provided_content'], ['drive_link', 'milestones'],
];
const makeGuidedBatches = (mode: 'admin' | 'client'): GuidedBatch[] => guidedBatchKeys.map((keys) => keys.filter((key) => {
  const field = projectFormFieldMap[key];
  return field.aiAssist !== false && (mode !== 'client' || !field.adminOnly);
}).slice(0, 3)).filter((keys) => keys.length > 0).map((keys) => ({
  title: fieldGroups.find((group) => group.keys.includes(keys[0]))?.title ?? 'Projet', keys,
}));
const selectOptions = Object.fromEntries(projectFormFields.filter((field) => field.options).map((field) => [field.key, field.options!.map(([value, label]) => [value, label] as [string, string])]));
const multilineFields = new Set(projectFormFields.filter((field) => field.kind === 'textarea').map((field) => field.key));
const numericFields = new Set(projectFormFields.filter((field) => field.kind === 'number').map((field) => field.key));
const dateFields = new Set(projectFormFields.filter((field) => field.kind === 'date').map((field) => field.key));

export function ProjectAIAssistant({
  open,
  onClose,
  onApply,
  currentBrief,
  clients,
  storageKey = PROJECT_AI_STORAGE_KEY,
  mode = 'admin',
  userId,
}: {
  open: boolean;
  onClose: () => void;
  onApply: (proposal: Record<string, string>, attention: string[]) => void;
  currentBrief: Record<string, string>;
  clients: ClientChoice[];
  storageKey?: string;
  mode?: 'admin' | 'client';
  userId?: string;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState<Record<string, string> | null>(null);
  const [attention, setAttention] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const busyRef = useRef(false);
  const messagesRef = useRef(messages);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (!saved) return;
      const parsed = JSON.parse(saved) as Partial<SavedConversation>;
      const savedMessages = Array.isArray(parsed.messages) ? parsed.messages.filter((message): message is ChatMessage => Boolean(message && ['user', 'assistant'].includes(message.role) && typeof message.content === 'string')) : [];
      setMessages(savedMessages);
      if (parsed.pending && typeof parsed.pending === 'object' && !Array.isArray(parsed.pending)) setPending(parsed.pending as Record<string, string>);
      if (Array.isArray(parsed.attention)) setAttention(parsed.attention.filter((item): item is string => typeof item === 'string'));
      if (typeof parsed.ready === 'boolean') setReady(parsed.ready);
      if (typeof parsed.step === 'number' && Number.isInteger(parsed.step)) setStep(Math.max(0, parsed.step));
      else setStep(Math.max(0, savedMessages.filter((message) => message.role === 'assistant').length - 1));
    } catch {
      window.localStorage.removeItem(storageKey);
    }
  }, [storageKey]);

  useEffect(() => { messagesRef.current = messages; }, [messages]);
  useEffect(() => {
    try { window.localStorage.setItem(storageKey, JSON.stringify({ messages, pending, attention, ready, step } satisfies SavedConversation)); } catch { /* Keep the conversation available for this session if storage is full. */ }
  }, [messages, pending, attention, ready, step, storageKey]);
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape' && !loading) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, loading, onClose]);
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }); }, [messages, pending, open]);

  if (!open) return null;

  async function sendContent(content: string, conversation: ChatMessage[]) {
    if (!content || busyRef.current) return;
    busyRef.current = true;
    const nextMessages = [...conversation, { role: 'user' as const, content }];
    const savedMessages = nextMessages.slice(-80);
    setMessages(savedMessages);
    setDraft('');
    setError('');
    setLoading(true);
    const batches = makeGuidedBatches(mode);
    const answeringAnAskedQuestion = conversation.some((message) => message.role === 'assistant');
    const requestedStep = answeringAnAskedQuestion ? Math.min(step + 1, batches.length) : step;
    const answerFields = answeringAnAskedQuestion ? batches[Math.min(step, batches.length - 1)]?.keys ?? [] : [];
    const focusFields = batches[requestedStep]?.keys ?? [];
    const baseBrief = { ...currentBrief, ...Object.fromEntries(Object.entries(pending ?? {}).map(([key, value]) => [key, value || currentBrief[key] || ''])) };
    if (conversation.length === 0 && !pending) {
      const untouchedDefaults: Record<string, string> = {
        project_type: 'site-vitrine', theme: 'à-définir', imagery: 'à-définir', frontend: 'à-définir', backend: 'à-définir',
        database: 'à-définir', hosting: 'à-définir', business_email: 'à-définir', currency: 'EUR', billing: 'à-définir',
        recurring_payer: 'à-convenir', content_status: 'à-définir', languages: 'Français',
        milestones: 'Cadrage\nMaquettes\nDéveloppement\nTests et validation\nMise en ligne',
      };
      for (const [key, value] of Object.entries(untouchedDefaults)) if (baseBrief[key] === value) baseBrief[key] = '';
    }
    try {
      const response = await fetch('/api/admin/projects/assistant', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages.slice(-40), currentBrief: baseBrief, clients, mode, userId, stepNumber: requestedStep + 1, stepCount: batches.length, answerFields, focusFields }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'L’assistant ne peut pas répondre pour le moment.');
      const answer = typeof result.reply === 'string' ? result.reply : '';
      setMessages([...savedMessages, { role: 'assistant' as const, content: answer }].slice(-80));
      const suggestion = result.proposal && typeof result.proposal === 'object' && !Array.isArray(result.proposal)
        ? Object.fromEntries(Object.entries(result.proposal).flatMap(([key, value]) => typeof value === 'string'
          ? [[key, value || baseBrief[key] || '']]
          : []))
        : {};
      setPending((current) => ({ ...(current ?? {}), ...suggestion }));
      setReady(result.ready === true);
      setStep(requestedStep);
      setAttention(Array.isArray(result.attention) ? result.attention.filter((item: unknown): item is string => typeof item === 'string') : []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Une erreur réseau est survenue. Vous pouvez réessayer.');
    } finally {
      busyRef.current = false;
      setLoading(false);
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  }

  function send(event?: FormEvent) {
    event?.preventDefault();
    const conversation = messagesRef.current;
    const batch = makeGuidedBatches(mode)[Math.min(step, makeGuidedBatches(mode).length - 1)];
    const answers = conversation.some((message) => message.role === 'assistant') && batch
      ? batch.keys.flatMap((key) => {
        const value = pending?.[key] ?? currentBrief[key] ?? '';
        return value.trim() && !['à-définir', 'à-convenir'].includes(value.trim().toLowerCase()) ? [`${fieldNames[key]} : ${value.trim()}`] : [];
      })
      : [];
    const content = [draft.trim(), answers.length ? `Réponses dans le formulaire :\n${answers.join('\n')}` : ''].filter(Boolean).join('\n\n');
    void sendContent(content, conversation);
  }

  function retry() {
    if (loading) return;
    const conversation = messagesRef.current;
    const last = conversation.at(-1);
    if (!last || last.role !== 'user') return;
    setMessages(conversation.slice(0, -1));
    void sendContent(last.content, conversation.slice(0, -1));
  }

  function apply() {
    if (!pending || loading) return;
    onApply(pending, attention);
    setPending(null);
    setAttention([]);
    setReady(false);
    setStep(0);
    onClose();
  }

  function restart() {
    if (loading) return;
    setMessages([]);
    setPending(null);
    setAttention([]);
    setReady(false);
    setStep(0);
    setError('');
    setDraft('');
    window.localStorage.removeItem(storageKey);
    inputRef.current?.focus();
  }

  const clientOptions: Array<[string, string]> = [['', 'Projet interne / à associer'], ...clients.map((client) => [client.id, client.label] as [string, string])];
  const visibleFieldGroups = fieldGroups.map((group) => ({ ...group, keys: group.keys.filter((key) => mode !== 'client' || !projectFormFieldMap[key as ProjectFieldKey].adminOnly) }));
  const guidedBatches = makeGuidedBatches(mode);
  const activeBatch = guidedBatches[Math.min(step, guidedBatches.length - 1)];
  const hasBatchAnswer = activeBatch?.keys.some((key) => {
    const value = (pending?.[key] ?? currentBrief[key] ?? '').trim();
    return Boolean(value && !['à-définir', 'à-convenir'].includes(value.toLowerCase()));
  }) ?? false;

  function updateField(key: string, value: string) {
    setPending((current) => ({ ...(current ?? {}), [key]: value }));
  }

  function renderField(key: ProjectFieldKey) {
    const value = pending?.[key] ?? currentBrief[key] ?? '';
    const cleanValue = ['à-définir', 'à-convenir'].includes(value.trim().toLowerCase()) ? '' : value;
    const options = key === 'user_id' ? clientOptions : selectOptions[key];
    const label = fieldNames[key] ?? key;
    const fieldDefinition = projectFormFieldMap[key];
    const common = 'mt-1 w-full rounded-md border border-white/[0.12] bg-[#151718] px-2.5 py-2.5 text-xs text-white outline-none transition focus:border-[#c85716]/60';
    const inputId = `guided-project-field-${key}`;
    const currentBriefForAI = { ...currentBrief, ...(pending ?? {}) };
    return <div key={key} className={`min-w-0 text-[10px] font-medium leading-4 text-white/65 ${multilineFields.has(key) ? 'sm:col-span-2' : ''}`}><div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1"><label htmlFor={inputId}>{label}</label><ProjectFieldAIButton field={fieldDefinition} brief={currentBriefForAI} currentValue={value} mode={mode} inline onApply={(nextValue) => updateField(key, nextValue)}/></div>{options ? <select id={inputId} value={cleanValue} onChange={(event) => updateField(key, event.target.value)} className={common}><option value="">À préciser</option>{!options.some(([option]) => option === cleanValue) && cleanValue && <option value={cleanValue}>{optionNames[key]?.[cleanValue] ?? cleanValue}</option>}{options.map(([option, title]) => <option key={option} value={option}>{title}</option>)}</select> : multilineFields.has(key) ? <textarea id={inputId} value={cleanValue} onChange={(event) => updateField(key, event.target.value)} rows={key === 'milestones' || key === 'description' ? 3 : 2} maxLength={fieldDefinition.maxLength} className={`${common} resize-y`} placeholder="À préciser"/> : <input id={inputId} type={dateFields.has(key) ? 'date' : numericFields.has(key) ? 'number' : 'text'} min={numericFields.has(key) ? 0 : undefined} step={numericFields.has(key) ? '0.01' : undefined} value={cleanValue} onChange={(event) => updateField(key, event.target.value)} maxLength={fieldDefinition.maxLength} className={common} placeholder="À préciser"/>}</div>;
  }

  return <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget && !loading) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="project-ai-title" className="flex h-[min(820px,100dvh)] w-full max-w-3xl flex-col overflow-hidden border border-white/[0.12] bg-[#111410] text-white shadow-[0_28px_100px_rgba(0,0,0,.65)] animate-select-pop sm:h-[min(820px,92dvh)] sm:rounded-2xl">
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-white/[0.1] px-4 py-4 sm:px-6"><div className="flex min-w-0 items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#c85716]/15 text-[#c85716]"><Sparkles size={18}/></span><div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#c85716]">PeggTech · Cadrage guidé</p><h2 id="project-ai-title" className="mt-1 truncate text-base font-semibold">Construisons votre projet ensemble</h2></div></div><div className="flex shrink-0 items-center gap-1"><button type="button" onClick={restart} disabled={loading || !messages.length} className="grid h-9 w-9 place-items-center rounded-full text-white/45 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-25" aria-label="Recommencer la conversation" title="Recommencer"><RotateCcw size={15}/></button><button type="button" onClick={onClose} disabled={loading} className="grid h-9 w-9 place-items-center rounded-full text-white/55 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-40" aria-label="Fermer"><X size={17}/></button></div></header>

      <div ref={listRef} className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6" aria-live="polite">
        {!messages.length && <div className="max-w-xl py-2"><p className="text-lg font-medium leading-7">Bonjour. Racontez-moi votre idée comme elle vous vient.</p><p className="mt-2 text-sm leading-6 text-white/55">Je vais avancer avec vous, étape par étape, et garder un brouillon modifiable sous mes réponses. Rien ne sera transféré au formulaire sans votre accord.</p><p className="mt-4 text-xs text-white/35">Par exemple : « J’aimerais un site pour présenter mon activité et permettre aux clients de prendre rendez-vous. »</p></div>}
        {messages.map((message, index) => <article key={`${index}-${message.role}`} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[88%] whitespace-pre-wrap text-sm leading-6 sm:max-w-[78%] ${message.role === 'user' ? 'rounded-2xl rounded-br-sm bg-[#c85716] px-4 py-3 text-[#080a0b]' : 'max-w-[92%] border-l-2 border-[#c85716]/70 pl-4 text-white/85 sm:max-w-[82%]'}`}>{message.role === 'assistant' && <p className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold text-[#c85716]"><Sparkles size={12}/>PeggTech</p>}{message.content}</div></article>)}
        {loading && <div className="flex items-center gap-2 text-xs text-white/45"><Loader2 size={14} className="animate-spin text-[#c85716]"/>Je prépare la suite…</div>}
        {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 border-l-2 border-red-400 px-3 py-2 text-xs leading-5 text-red-200"><span className="flex items-start gap-2"><AlertCircle size={14} className="mt-0.5 shrink-0"/>{error}</span>{messages.at(-1)?.role === 'user' && <button type="button" onClick={retry} className="shrink-0 font-semibold text-white underline underline-offset-2">Réessayer</button>}</div>}
        {pending && <section className="border-t border-white/[0.1] pt-4">
          <div className="flex flex-wrap items-end justify-between gap-2"><div><h3 className="text-sm font-semibold">{ready ? 'Récapitulatif du projet' : 'Cadrons le projet étape par étape'}</h3><p className="mt-1 text-xs leading-5 text-white/45">{ready ? 'Vérifiez et modifiez chaque champ avant de l’appliquer.' : 'Répondez à ces quelques champs. Ils resteront modifiables jusqu’à la fin.'}</p></div><span className={`text-[10px] font-medium ${ready ? 'text-emerald-300' : 'text-[#c85716]'}`}>{ready ? 'Prêt à vérifier' : `Étape ${Math.min(step + 1, guidedBatches.length)} sur ${guidedBatches.length}`}</span></div>
          {ready ? <>
            {attention.length > 0 && <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-amber-100/80"><AlertCircle size={14} className="mt-0.5 shrink-0 text-amber-300"/><span>À confirmer : {attention.join(' · ')}</span></p>}
            {visibleFieldGroups.map((group) => <fieldset key={group.title} className="mt-5 border-t border-white/[0.1] pt-3"><legend className="px-1 text-[10px] font-semibold uppercase tracking-[.12em] text-[#c85716]">{group.title}</legend><div className="mt-2 grid gap-x-4 gap-y-3 sm:grid-cols-2">{group.keys.map((key) => renderField(key))}</div></fieldset>)}
            <button type="button" onClick={apply} disabled={loading} className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#c85716] px-4 py-2.5 text-xs font-bold text-[#080a0b] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-35"><Check size={14}/>Appliquer au formulaire<ArrowRight size={14}/></button>
          </> : activeBatch && <div className="mt-4 border-t border-white/[0.08] pt-4"><p className="text-[10px] font-semibold uppercase tracking-[.12em] text-[#c85716]">{activeBatch.title}</p><p className="mt-1 text-[11px] text-white/45">Répondez aux champs demandés, puis passez à la suite. Vous pourrez tout revoir à la fin.</p><div className="mt-3 grid gap-x-4 gap-y-3 sm:grid-cols-2">{activeBatch.keys.map((key) => renderField(key))}</div><button type="button" onClick={() => send()} disabled={loading || (!hasBatchAnswer && !draft.trim())} className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#c85716] px-4 py-2.5 text-xs font-bold text-[#080a0b] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40">Enregistrer les réponses et continuer{loading ? <Loader2 size={14} className="animate-spin"/> : <ArrowRight size={14}/>}</button></div>}
        </section>}
      </div>

      <form onSubmit={(event) => void send(event)} className="shrink-0 border-t border-white/[0.1] p-3 sm:p-5"><div className="flex items-end gap-3 border-b border-white/[0.2] pb-2 focus-within:border-[#c85716]"><textarea ref={inputRef} value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void send(); } }} rows={2} maxLength={4000} placeholder={messages.some((message) => message.role === 'assistant') ? 'Ajoutez une précision, ou répondez aux champs ci-dessus…' : 'Racontez votre projet avec vos mots…'} aria-label="Message à l’assistant projet" className="max-h-32 min-h-12 flex-1 resize-y bg-transparent px-2 py-2 text-sm leading-5 text-white outline-none placeholder:text-white/35"/><button type="submit" disabled={loading || (!draft.trim() && !hasBatchAnswer)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#c85716] text-[#080a0b] transition hover:brightness-110 disabled:opacity-35" aria-label="Envoyer les réponses" title="Envoyer les réponses">{loading ? <Loader2 size={16} className="animate-spin"/> : <Send size={15}/>}</button></div><p className="mt-2 px-2 text-[10px] text-white/35">Entrée pour envoyer · Maj + Entrée pour une nouvelle ligne · Évitez les mots de passe et clés secrètes. La conversation est conservée sur cet appareil.</p></form>
    </section>
  </div>;
}
