'use client';

import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, ChevronDown, HelpCircle, FileText, Loader2, Plus, Save, Sparkles, X } from 'lucide-react';
import { ProjectAIAssistant, PROJECT_AI_STORAGE_KEY } from '@/components/admin/ProjectAIAssistant';
import { ProjectFieldAIButton } from '@/components/admin/ProjectFieldAIButton';
import { emptyProjectBrief, projectFormFieldMap, projectFormGroups, serializeProjectBrief, validateProjectForm, type ProjectBrief, type ProjectFieldKey } from '@/lib/projects/project-form-schema';

type Client = { id: string; user_id: string | null; name: string; email: string; company: string };
const blank = emptyProjectBrief;
const steps = [...projectFormGroups.map(({ title, subtitle }) => ({ title, subtitle })), { title: 'Ensemble, on vérifie', subtitle: 'Avant de se lancer' }];
const projectTypes = projectFormFieldMap.project_type.options as readonly (readonly [string, string])[];

const field = 'mt-2 w-full rounded-lg border border-white/[0.12] bg-white/[0.025] px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#c85716]/60 focus:bg-white/[0.04] focus:ring-2 focus:ring-[#c85716]/10';
type ProjectFormMode = 'admin' | 'client';
const ProjectFormContext = createContext<{ data: ProjectBrief; update: (key: ProjectFieldKey, value: string) => void; mode: ProjectFormMode } | null>(null);

function useProjectFormContext() {
  const context = useContext(ProjectFormContext);
  if (!context) throw new Error('Le formulaire projet doit être utilisé dans son contexte.');
  return context;
}

function Label({ title, name, hint, children }: { title: string; name: ProjectFieldKey; hint?: string; children?: React.ReactNode }) {
  const { data, update, mode } = useProjectFormContext();
  const definition = projectFormFieldMap[name];
  return <div className="block text-xs font-medium leading-5 text-white/70"><span className="flex items-center justify-between gap-2"><label htmlFor={String(name)}>{title}</label><ProjectFieldAIButton field={definition} brief={data} currentValue={data[name]} mode={mode} onApply={(value) => update(name, value)}/></span>{children ?? <input id={String(name)} aria-label={title} className={field} name={name} type={definition.kind === 'number' ? 'number' : 'text'} min={definition.kind === 'number' ? 0 : undefined} step={definition.kind === 'number' ? '0.01' : undefined} inputMode={definition.kind === 'number' ? 'decimal' : undefined} value={data[name]} onChange={(event) => update(name, event.target.value)} placeholder={hint} maxLength={definition.maxLength}/>}</div>;
}

function TextArea({ title, name, hint, rows = 3 }: { title: string; name: ProjectFieldKey; hint?: string; rows?: number }) {
  const { data, update } = useProjectFormContext();
  return <Label title={title} name={name} hint={hint}><textarea id={String(name)} aria-label={title} className={field} name={name} value={data[name]} onChange={(event) => update(name, event.target.value)} placeholder={hint} rows={rows} maxLength={projectFormFieldMap[name].maxLength ?? 5000}/></Label>;
}

function Select({ title, name, options }: { title: string; name: ProjectFieldKey; options?: Array<[string, string]> | string[] }) {
  const { data, update, mode } = useProjectFormContext();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = `project-select-${String(name)}`;
  const sourceOptions = name === 'user_id' ? options ?? [] : projectFormFieldMap[name].options ?? options ?? [];
  const items = sourceOptions.map((option) => Array.isArray(option) ? { value: option[0], label: option[1] } : { value: option, label: option });
  const selectedIndex = Math.max(0, items.findIndex((item) => item.value === data[name]));
  const selected = items[selectedIndex];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  useEffect(() => {
    if (open) listRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>(`[data-option-index="${activeIndex}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  function choose(index: number) {
    const item = items[index];
    if (!item) return;
    update(name, item.value);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function onTriggerKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex(selectedIndex);
      setOpen(true);
    }
  }

  function onListKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      setActiveIndex(event.key === 'Home' ? 0 : items.length - 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      choose(activeIndex);
    } else if (event.key === 'Escape' || event.key === 'Tab') {
      setOpen(false);
      triggerRef.current?.focus();
    } else if (event.key.length === 1 && /[\p{L}\p{N} ]/u.test(event.key)) {
      const start = activeIndex + 1;
      const match = [...items.slice(start), ...items.slice(0, start)].findIndex((item) => item.label.toLocaleLowerCase().startsWith(event.key.toLocaleLowerCase()));
      if (match >= 0) setActiveIndex((start + match) % items.length);
    }
  }

  return <div className="block text-xs font-medium leading-5 text-white/70"><span className="flex items-center justify-between gap-2"><label id={`${listId}-label`} htmlFor={String(name)}>{title}</label><ProjectFieldAIButton field={projectFormFieldMap[name]} brief={data} currentValue={data[name]} mode={mode} onApply={(value) => update(name, value)}/></span><div ref={rootRef} className={`relative mt-2 ${open ? 'z-30' : ''}`}><input type="hidden" name={name} value={data[name]}/><button ref={triggerRef} id={String(name)} type="button" aria-label={title} aria-haspopup="listbox" aria-expanded={open} aria-controls={listId} aria-labelledby={`${listId}-label`} onKeyDown={onTriggerKeyDown} onClick={() => { setActiveIndex(selectedIndex); setOpen((value) => !value); }} className={`${field} mt-0 flex items-center justify-between gap-3 text-left hover:border-white/20 focus-visible:border-[#c85716]/70`}><span className="truncate">{selected?.label ?? 'Choisir une option'}</span><ChevronDown size={15} className={`shrink-0 text-white/45 transition-transform duration-200 ${open ? 'rotate-180 text-[#c85716]' : ''}`}/></button>{open && <div ref={listRef} id={listId} role="listbox" aria-labelledby={`${listId}-label`} aria-activedescendant={`${listId}-option-${activeIndex}`} tabIndex={0} onKeyDown={onListKeyDown} className="absolute left-0 right-0 top-[calc(100%+8px)] max-h-64 overflow-y-auto rounded-xl border border-white/[0.12] bg-[#151718] p-1.5 shadow-[0_18px_50px_rgba(0,0,0,.55)] outline-none animate-select-pop">{items.map((item, index) => <div id={`${listId}-option-${index}`} data-option-index={index} role="option" aria-selected={item.value === data[name]} key={item.value} onPointerMove={() => setActiveIndex(index)} onClick={() => choose(index)} className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-xs transition-colors duration-150 ${index === activeIndex ? 'bg-[#c85716]/15 text-white' : 'text-white/70 hover:bg-white/[0.05] hover:text-white'}`}><span>{item.label}</span>{item.value === data[name] && <Check size={14} className="shrink-0 text-[#c85716]"/>}</div>)}</div>}</div></div>;
}

export function ProjectForm({ clients = [], mode = 'admin', userId, userCompany = '', projectId, initialData, onComplete }: { clients?: Client[]; mode?: ProjectFormMode; userId?: string; userCompany?: string; projectId?: string; initialData?: Partial<ProjectBrief>; onComplete?: () => void }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<ProjectBrief>(blank);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiApplied, setAiApplied] = useState(false);
  const [aiAttention, setAiAttention] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [savedAt, setSavedAt] = useState('');
  const [storageReady, setStorageReady] = useState(false);
  const contextValue = useMemo(() => ({ data, mode, update: (key: ProjectFieldKey, value: string) => setData((current) => {
    if (key === 'user_id') {
      const client = clients.find((item) => item.user_id === value);
      return { ...current, user_id: value, company: client?.company || current.company };
    }
    return { ...current, [key]: value };
  }) }), [data, clients, mode]);
  const storageKey = mode === 'client' ? `peggtech-client-project-${projectId ? `edit-${projectId}` : 'intake'}-${userId ?? 'account'}` : 'peggtech-project-intake-draft-v2';
  const aiStorageKey = `${PROJECT_AI_STORAGE_KEY}-${mode}-${mode === 'client' ? userId ?? 'account' : 'admin'}`;
  const aiAppliedKey = `${aiStorageKey}-applied`;
  const aiAttentionKey = `${aiStorageKey}-attention`;
  const lines = (value: string) => value.split('\n').map((item) => item.trim()).filter(Boolean);
  const update = contextValue.update;

  useEffect(() => {
    const startingData = { ...blank, ...initialData };
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const draft = JSON.parse(raw) as Partial<ProjectBrief>;
        setData({ ...startingData, ...draft });
      } else if (mode === 'client' && userCompany && !projectId) setData({ ...startingData, company: userCompany });
      else setData(startingData);
    } catch {
      window.localStorage.removeItem(storageKey);
      setData(startingData);
    }
    setStorageReady(true);
  }, [mode, storageKey, userCompany, projectId, initialData]);

  useEffect(() => {
    setAiApplied(window.localStorage.getItem(aiAppliedKey) === 'true');
    try {
      const savedAttention = window.localStorage.getItem(aiAttentionKey);
      if (savedAttention) {
        const parsed = JSON.parse(savedAttention);
        if (Array.isArray(parsed)) setAiAttention(parsed.filter((item): item is string => typeof item === 'string'));
      }
    } catch { window.localStorage.removeItem(aiAttentionKey); }
  }, [aiAppliedKey, aiAttentionKey]);

  useEffect(() => {
    if (!storageReady) return;
    const timer = window.setTimeout(() => {
      window.localStorage.setItem(storageKey, JSON.stringify(data));
      setSavedAt(new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }));
    }, 450);
    return () => window.clearTimeout(timer);
  }, [data, storageKey, storageReady]);

  const projectReference = useMemo(() => data.reference || 'Générée automatiquement à la création', [data.reference]);
  const clientOptions: Array<[string, string]> = [['', 'Projet interne / aucun client'], ...clients.filter((client) => client.user_id).map((client) => [client.user_id!, `${client.name} · ${client.company || client.email}`] as [string, string])];

  async function submit(saveDraft: boolean) {
    setError('');
    setSuccess('');
    if (mode === 'client' && saveDraft) {
      setSuccess('Votre brouillon est sauvegardé sur cet appareil. Vous pourrez reprendre ce projet ici.');
      return;
    }
    const validation = validateProjectForm(data, { client: mode === 'client' });
    if (!validation.ok) { setError(validation.error); return; }
    setBusy(true);
    const payload = {
      ...data,
      user_id: mode === 'client' ? userId : data.user_id,
      status: saveDraft ? 'draft' : 'planning',
      project_brief: serializeProjectBrief(data),
    };
    try {
      const endpoint = mode === 'client' ? '/api/client-portal/projects' : '/api/admin/projects';
      const response = await fetch(endpoint, { method: mode === 'client' && projectId ? 'PATCH' : 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(projectId ? { ...payload, id: projectId } : payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Le projet n’a pas été créé.');
      window.localStorage.removeItem(storageKey);
      window.localStorage.removeItem(aiStorageKey);
      window.localStorage.removeItem(aiAppliedKey);
      window.localStorage.removeItem(aiAttentionKey);
      if (mode === 'client') {
        setSuccess(projectId ? 'Les modifications de votre projet sont enregistrées.' : 'Votre projet a été créé. Il est maintenant disponible dans votre espace client.');
        onComplete?.();
        router.refresh();
      } else {
        router.replace(`/sa_pt/projets/${result.id}`);
        router.refresh();
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Une erreur est survenue.');
    } finally {
      setBusy(false);
    }
  }

  function applyAIBrief(proposal: Record<string, string>, attention: string[]) {
    const known = Object.fromEntries(Object.entries(proposal).filter(([key, value]) => Object.hasOwn(blank, key) && typeof value === 'string')) as Partial<ProjectBrief>;
    setData((current) => ({ ...current, ...known }));
    setAiAttention(attention);
    window.localStorage.setItem(aiAttentionKey, JSON.stringify(attention));
    setAiApplied(true);
    window.localStorage.setItem(aiAppliedKey, 'true');
    setStep(0);
  }

  return <ProjectFormContext.Provider value={contextValue}><form onSubmit={(event) => event.preventDefault()} className="relative">
    <header className="relative border-y border-white/[0.09] py-7 sm:py-10"><div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#c85716] via-[#c85716] to-transparent"/><div className="flex items-start justify-between gap-5 pl-5 sm:pl-8"><div className="max-w-3xl"><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#c85716]">{mode === 'client' ? projectId ? 'Votre dossier projet · PeggTech' : 'Votre projet · PeggTech' : 'Un nouveau projet · PeggTech'}</p><h2 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight tracking-[-.04em] text-white sm:text-4xl">{mode === 'client' ? projectId ? 'Compléter ou modifier le projet.' : 'Construire votre projet.' : 'Construire le bon projet, dès le départ.'}</h2><p className="mt-3 max-w-xl text-sm leading-6 text-white/55">{projectId ? 'Tous les éléments du cadrage peuvent être ajustés. Les changements seront visibles dans votre espace client.' : 'Parlons d’abord de ce que vous voulez accomplir. Le reste, on le précisera ensemble.'}</p></div><div className="flex shrink-0 items-center gap-2"><button type="button" onClick={() => setAiOpen(true)} className="inline-flex items-center gap-2 rounded-full border border-[#c85716]/40 bg-[#c85716]/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:border-[#c85716]/70 hover:bg-[#c85716]/20"><Sparkles size={14} className="text-[#c85716]"/>{aiApplied ? 'Compléter avec l’IA' : 'Construire avec l’IA'}</button><button type="button" onClick={() => mode === 'client' ? onComplete?.() : router.push('/sa_pt/projets')} aria-label="Fermer" className="rounded-full p-2 text-white/45 transition hover:bg-white/5 hover:text-white"><X size={18}/></button></div></div></header>

    {aiApplied && aiAttention.length > 0 && <aside className="my-5 flex items-start justify-between gap-4 border-l-2 border-amber-300/70 bg-amber-300/[0.05] px-4 py-3"><div><p className="text-xs font-semibold text-amber-100">Points encore à confirmer</p><ul className="mt-1 space-y-1 text-xs leading-5 text-amber-100/65">{aiAttention.map((item, index) => <li key={`${index}-${item}`}>· {item}</li>)}</ul></div><button type="button" onClick={() => { setAiAttention([]); window.localStorage.removeItem(aiAttentionKey); }} className="shrink-0 text-[10px] font-semibold text-amber-100/60 underline underline-offset-2 hover:text-amber-50">Marquer comme vérifié</button></aside>}

    <div className="grid min-h-[580px] lg:grid-cols-[220px_minmax(0,1fr)]">
      <nav aria-label="Étapes de création du projet" className="flex gap-1 overflow-x-auto border-b border-white/[0.08] py-3 lg:flex-col lg:overflow-visible lg:border-b-0 lg:border-r lg:py-8 lg:pr-6">{steps.map((item, index) => <button type="button" key={item.title} onClick={() => setStep(index)} aria-current={index === step ? 'step' : undefined} className={`group flex shrink-0 items-center gap-3 border-b-2 px-2 py-2 text-left transition sm:px-3 lg:w-full lg:border-b-0 lg:border-l-2 lg:py-3 ${index === step ? 'border-[#c85716] text-white lg:bg-white/[0.025]' : 'border-transparent text-white/40 hover:text-white/75'}`}><span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-semibold ${index < step ? 'bg-[#c85716]/15 text-[#c85716]' : index === step ? 'bg-[#c85716] text-white' : 'bg-white/[0.06] text-white/50'}`}>{index < step ? <Check size={13}/> : `0${index + 1}`}</span><span className="hidden min-w-0 lg:block"><span className="block text-xs font-semibold">{item.title}</span><span className="mt-1 block truncate text-[10px] text-white/35">{item.subtitle}</span></span><span className="text-[10px] font-semibold sm:text-xs lg:hidden">{item.title}</span></button>)}</nav>

      <div className="flex min-w-0 flex-col lg:pl-10">
        <div className="min-h-[410px] flex-1 py-7 sm:py-9">
          <div className="mb-7 border-b border-white/[0.08] pb-5"><p className="text-[10px] font-medium text-[#c85716]">Étape {step + 1} <span className="text-white/30">/ {steps.length}</span></p><h3 className="mt-2 text-2xl font-semibold tracking-[-.025em]">{steps[step].title}</h3><p className="mt-1 text-sm text-white/45">{steps[step].subtitle}. Répondez simplement, même si certains points restent à définir.</p></div>

          {step === 0 && <div className="grid gap-5 md:grid-cols-2"><Label title="Comment l’appeler ? *" name="name" hint="Ex. Le nouveau site de Maison Kora"/>{mode === 'admin' && <Select title="À qui appartient ce projet ?" name="user_id" options={clientOptions}/>}<Select title="De quel type de projet s’agit-il ?" name="project_type"/><Label title="Nom de l’entreprise" name="company" hint={mode === 'client' ? 'Le nom de votre entreprise' : 'Ajouté automatiquement si un client est choisi'}/><div className="md:col-span-2"><TextArea title="Résumé du projet" name="summary" hint="En une ou deux phrases, quelle solution souhaitez-vous construire ?" rows={2}/></div><div className="md:col-span-2"><TextArea title="Qu’est-ce qui vous amène à lancer ce projet ?" name="description" hint="Quelques mots sur l’activité, la situation actuelle et ce qui doit évoluer…" rows={4}/></div><p className="flex items-start gap-2 text-xs leading-5 text-white/45 md:col-span-2"><HelpCircle size={14} className="mt-0.5 shrink-0 text-[#c85716]"/>{mode === 'client' ? 'Votre projet apparaîtra dans votre espace client après sa création.' : 'La référence sera créée automatiquement. Le client pourra suivre le projet dès qu’il sera publié.'}</p></div>}

          {step === 1 && <div className="grid gap-4 md:grid-cols-2"><TextArea title="Objectifs — un par ligne" name="goals" hint={'Réduire le temps de traitement\nAugmenter les demandes de contact'}/><TextArea title="Public cible" name="audience" hint="Profils utilisateurs, besoins, pays…"/><TextArea title="Fonctionnalités souhaitées — une par ligne" name="features" hint={'Connexion client\nPaiement en ligne\nTableau de bord'}/><TextArea title="Pages ou écrans prévus — un par ligne" name="pages" hint={'Accueil\nServices\nEspace client'}/><TextArea title="Livrables attendus — un par ligne" name="deliverables" hint={'Site publié\nCode source\nDocumentation'}/><TextArea title="Inclus dans le projet" name="scope_in" hint="Prestations et travaux prévus…"/><TextArea title="Hors périmètre" name="scope_out" hint="Ce qui n’est pas compris dans cette phase…"/><TextArea title="Critères de réussite" name="success_criteria" hint="Comment valider que le projet répond au besoin ?"/><TextArea title="Références — une URL ou idée par ligne" name="references" hint="Sites appréciés et ce qui vous plaît…"/></div>}

          {step === 2 && <div className="grid gap-4 md:grid-cols-2"><TextArea title="Style visuel souhaité" name="visual_style" hint="Premium, sobre, éditorial, technologique…"/><Select title="Thème" name="theme"/><Label title="Couleurs principales et couleurs à éviter" name="colors" hint="Ex. bleu nuit #0B1530, cyan ; éviter le rouge"/><Label title="Polices souhaitées ou déjà utilisées" name="fonts" hint="Ex. Inter, Manrope ; ou à proposer"/><Select title="Images et illustrations" name="imagery"/><TextArea title="Accessibilité et besoins particuliers" name="accessibility" hint="Contraste, tailles, navigation clavier…"/><TextArea title="Éléments à conserver" name="existing_assets" hint="Charte, contenus, logo ou composants existants…"/></div>}

          {step === 3 && <div className="grid gap-4 md:grid-cols-2"><Select title="Front-end" name="frontend"/><Select title="Back-end" name="backend"/><Select title="Base de données" name="database"/><Select title="Hébergement" name="hosting"/><Label title="Nom de domaine" name="domain" hint="Ex. entreprise.com · existant ou à acheter"/><Select title="E-mail professionnel" name="business_email"/><TextArea title="Services et intégrations — un par ligne" name="integrations" hint={'Paiement Stripe\nCRM\nAnalytics\nCartographie'}/><TextArea title="Contraintes techniques ou systèmes existants" name="constraints" hint="API, appareils, navigateurs, sécurité, hébergement…"/><TextArea title="Langues du projet — une par ligne" name="languages" hint="Français, anglais…"/><p className="flex items-start gap-2 text-[10px] leading-5 text-white/50 md:col-span-2"><HelpCircle size={13} className="mt-0.5 shrink-0"/>Ne saisissez aucun mot de passe, jeton ou clé secrète ici. Les accès seront partagés par un canal sécurisé pendant le projet.</p></div>}

          {step === 4 && <div className="space-y-6"><div><p className="text-[10px] font-bold uppercase tracking-[.15em] text-[#c85716]/60">Budget de réalisation</p><div className="mt-2 grid gap-4 md:grid-cols-3"><Label title="Budget minimum" name="budget_min" hint="Ex. 1500"/><Label title="Budget maximum" name="budget_max" hint="Ex. 3000"/><Select title="Devise" name="currency"/><Select title="Mode de facturation" name="billing"/></div></div><div><p className="text-[10px] font-bold uppercase tracking-[.15em] text-[#c85716]/60">Coûts récurrents estimés · par mois, sauf indication contraire</p><div className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><Label title="Hébergement / mois" name="hosting_cost" hint="Montant ou à estimer"/><Label title="Domaine / an" name="domain_cost" hint="Montant ou à estimer"/><Label title="E-mail / mois" name="email_cost" hint="Montant ou à estimer"/><Label title="Licences et outils / mois" name="licenses_cost" hint="Montant ou à estimer"/><Label title="API et services tiers / mois" name="api_cost" hint="Montant ou à estimer"/><Label title="Maintenance / mois" name="maintenance_cost" hint="Montant ou à estimer"/><Label title="Plafond mensuel souhaité" name="monthly_limit" hint="Montant maximal en usage courant"/><Select title="Prise en charge des frais récurrents" name="recurring_payer"/></div></div><TextArea title="Notes budgétaires" name="budget_notes" hint="Hypothèses, prise en charge des abonnements, taxes à confirmer…"/><p className="flex items-start gap-2 text-[10px] leading-5 text-white/40"><HelpCircle size={13} className="mt-0.5 shrink-0 text-[#c85716]"/>Les coûts sont des repères à confirmer dans le devis. Les abonnements et consommations des services tiers peuvent varier.</p></div>}

          {step === 5 && <div className="grid gap-4 md:grid-cols-2"><Label title="Date de début souhaitée" name="start_date"><input id="start_date" aria-label="Date de début souhaitée" className={field} name="start_date" type="date" value={data.start_date} onChange={(event) => update('start_date', event.target.value)}/></Label><Label title="Date de livraison souhaitée" name="target_date"><input id="target_date" aria-label="Date de livraison souhaitée" className={field} name="target_date" type="date" value={data.target_date} onChange={(event) => update('target_date', event.target.value)}/></Label><TextArea title="Date impérative : raison" name="deadline_reason" hint="Événement, lancement, campagne…"/><Select title="État des contenus" name="content_status"/><TextArea title="Contenus et documents disponibles — un par ligne" name="provided_content" hint={'Textes de présentation\nLogo et charte\nCatalogue produits'}/><Label title="Lien vers les fichiers partagés" name="drive_link" hint="Lien Drive, Dropbox ou autre espace autorisé"/><TextArea title="Étapes et échéances — une étape par ligne, format : Étape | AAAA-MM-JJ" name="milestones" hint={'Cadrage | 2026-11-10\nMaquettes | 2026-11-20\nDéveloppement\nMise en ligne | 2027-01-15'} rows={5}/>{mode === 'admin' && <TextArea title="Notes internes (visibles par l’équipe uniquement)" name="internal_notes" hint="Informations de coordination qui ne seront pas montrées au client…"/>}<p className="flex items-start gap-2 text-[10px] leading-5 text-white/50 md:col-span-2"><FileText size={13} className="mt-0.5 shrink-0"/>Les fichiers du projet se partagent après création depuis la fiche projet. Ils restent privés et réservés aux membres autorisés.</p></div>}

          {step === 6 && <div className="space-y-6"><div className="border-y border-white/[0.1] py-5"><p className="text-[10px] font-medium uppercase tracking-[.16em] text-[#c85716]">Le projet en quelques mots</p><h4 className="mt-2 text-2xl font-semibold tracking-tight">{data.name || 'Un nom reste à choisir'}</h4><p className="mt-2 text-xs text-white/45">{projectTypes.find(([id]) => id === data.project_type)?.[1]} · {data.company || 'Projet interne'} · {projectReference}</p>{data.summary && <p className="mt-3 text-sm font-medium leading-6 text-white/75">{data.summary}</p>}{data.description && <p className="mt-2 max-w-2xl text-sm leading-6 text-white/55">{data.description}</p>}</div><div className="grid gap-x-10 sm:grid-cols-2"><Review title="Le besoin" lines={[data.audience && `Public : ${data.audience}`, data.goals && `Objectifs : ${lines(data.goals).join(' · ')}`, data.features && `Fonctionnalités : ${lines(data.features).join(' · ')}`, data.pages && `Pages et écrans : ${lines(data.pages).join(' · ')}`, data.deliverables && `Livrables : ${lines(data.deliverables).join(' · ')}`, data.scope_in && `Inclus : ${data.scope_in}`, data.scope_out && `Hors périmètre : ${data.scope_out}`, data.success_criteria && `Réussite : ${data.success_criteria}`, data.references && `Références : ${lines(data.references).join(' · ')}`, data.existing_assets && `Éléments existants : ${data.existing_assets}`]}/><Review title="L’apparence" lines={[data.visual_style && `Style : ${data.visual_style}`, `Thème : ${data.theme}`, data.colors && `Couleurs : ${data.colors}`, data.fonts && `Polices : ${data.fonts}`, `Images : ${data.imagery}`, data.accessibility && `Accessibilité : ${data.accessibility}`]}/><Review title="Les outils" lines={[`Front-end : ${data.frontend}`, `Back-end : ${data.backend}`, `Base de données : ${data.database}`, `Hébergement : ${data.hosting}`, data.domain && `Domaine : ${data.domain}`, `E-mail professionnel : ${data.business_email}`, data.integrations && `Intégrations : ${lines(data.integrations).join(' · ')}`, data.constraints && `Contraintes : ${data.constraints}`, `Langues : ${lines(data.languages).join(' · ')}`]}/><Review title="Le budget" lines={[data.budget_min || data.budget_max ? `Réalisation : ${data.budget_min || '—'} à ${data.budget_max || '—'} ${data.currency}` : 'Budget : à définir', `Facturation : ${data.billing}`, `Prise en charge : ${data.recurring_payer}`, `Frais réguliers (${data.currency}) : hébergement ${data.hosting_cost || '—'} · domaine ${data.domain_cost || '—'} · e-mail ${data.email_cost || '—'} · outils ${data.licenses_cost || '—'} · API ${data.api_cost || '—'} · suivi ${data.maintenance_cost || '—'}`, `Plafond mensuel : ${data.monthly_limit || 'À définir'} ${data.currency}`, data.budget_notes && `Notes : ${data.budget_notes}`]}/><Review title="Le calendrier et les contenus" lines={[`Début : ${data.start_date || 'À définir'}`, `Livraison : ${data.target_date || 'À définir'}`, data.deadline_reason && `Échéance : ${data.deadline_reason}`, `État des contenus : ${data.content_status}`, data.provided_content && `Fichiers prêts : ${lines(data.provided_content).join(' · ')}`, data.drive_link && `Lien : ${data.drive_link}`, `Étapes : ${lines(data.milestones).join(' · ') || 'À définir'}`, data.internal_notes && `Notes internes : ${data.internal_notes}`]}/></div><p className="max-w-3xl text-xs leading-5 text-white/45">Relisez les informations ci-dessus et revenez aux étapes concernées pour corriger un détail. Le devis, les frais de services, les dates et les choix techniques restent à confirmer avec le client.</p></div>}
        </div>

        {error && <p role="alert" className="mb-3 border-l-2 border-red-400 bg-red-400/[0.06] px-4 py-3 text-sm text-red-200">{error}</p>}{success && <p role="status" className="mb-3 border-l-2 border-emerald-400 bg-emerald-400/[0.06] px-4 py-3 text-sm text-emerald-100">{success}</p>}
        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.09] py-5"><p className="flex items-center gap-2 text-[10px] text-white/35"><Save size={13}/>{savedAt ? `Enregistré sur cet appareil à ${savedAt}` : 'Vos réponses sont enregistrées automatiquement sur cet appareil'}</p><div className="flex flex-wrap items-center gap-2">{step > 0 && <button type="button" onClick={() => setStep(step - 1)} className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-white/55 transition hover:text-white"><ArrowLeft size={14}/>Précédent</button>}{storageReady && !aiApplied && <button type="button" onClick={() => void submit(true)} disabled={busy || (mode === 'admin' && data.name.trim().length < 2)} className="inline-flex items-center gap-1.5 border-b border-white/25 px-3 py-2.5 text-xs font-semibold text-white/65 transition hover:text-white disabled:opacity-40"><Save size={14}/>{mode === 'client' ? 'Garder mon brouillon' : 'Garder en brouillon'}</button>}{step < steps.length - 1 ? <button type="button" onClick={() => setStep(step + 1)} className="inline-flex items-center gap-2 rounded-full bg-[#c85716] px-5 py-3 text-xs font-bold text-[#080a0b] transition hover:bg-[#b0e334]">Continuer<ArrowRight size={14}/></button> : <button type="button" onClick={() => void submit(false)} disabled={!storageReady || busy || data.name.trim().length < 2} className="inline-flex items-center gap-2 rounded-full bg-[#c85716] px-5 py-3 text-xs font-bold text-[#080a0b] transition hover:bg-[#b0e334] disabled:opacity-50">{busy ? <Loader2 size={14} className="animate-spin"/> : projectId ? <Save size={14}/> : <Plus size={14}/>} {projectId ? 'Enregistrer les modifications' : mode === 'client' ? 'Créer mon projet' : aiApplied ? 'Valider et enregistrer le projet' : 'Créer le projet'}</button>}</div></footer>
      </div>
    </div>
  </form><ProjectAIAssistant open={aiOpen} onClose={() => setAiOpen(false)} onApply={applyAIBrief} currentBrief={data} clients={mode === 'admin' ? clients.filter((client) => client.user_id).map((client) => ({ id: client.user_id!, label: `${client.name}${client.company ? ` · ${client.company}` : ''} · ${client.email}` })) : []} storageKey={aiStorageKey} mode={mode} userId={userId}/></ProjectFormContext.Provider>;
}

function Review({ title, lines }: { title: string; lines: Array<string | false> }) {
  const visible = lines.filter((line): line is string => Boolean(line));
  return <section className="border-t border-white/[0.1] py-4"><h5 className="text-xs font-semibold text-[#c85716]">{title}</h5>{visible.length ? <ul className="mt-3 space-y-2">{visible.map((line) => <li key={line} className="text-xs leading-5 text-white/60">{line}</li>)}</ul> : <p className="mt-2 text-xs text-white/35">On le définira ensemble</p>}</section>;
}
