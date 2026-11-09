import type { Metadata } from 'next';
import { Activity, Bot, Cpu, Gauge, MessageCircle, MessagesSquare, Sparkles } from 'lucide-react';
import { AIUsageRefreshButton } from '@/components/admin/AIUsageRefreshButton';
import { aiModels } from '@/lib/ai-models';
import { requireAdmin } from '@/lib/supabase/admin-auth';

export const metadata: Metadata = { title: 'Consommation IA', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

type UsageRow = {
  surface: string;
  requests: number;
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
  model: string | null;
  limit_requests: number | null;
  remaining_requests: number | null;
  limit_tokens: number | null;
  remaining_tokens: number | null;
  reset_requests: string | null;
  reset_tokens: string | null;
  last_request_at: string | null;
};

const number = (value: number | null | undefined) => new Intl.NumberFormat('fr-FR').format(Number(value ?? 0));
const time = (value: string | null) => value ? new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Lagos' }).format(new Date(value)) : 'Aucun appel enregistré';

export default async function AdminAIUsagePage() {
  const { admin } = await requireAdmin();
  const { data, error } = await admin.from('ai_usage_monthly_summary').select('*');
  const rows = (data ?? []) as UsageRow[];
  const surfaces = [
    { id: 'website_chatbot', title: 'Chatbot du site', description: 'Réponses aux visiteurs du site PeggTech.', model: aiModels.websiteChatbot, keyConfigured: Boolean(process.env.GROQ_CHATBOT_API_KEY), icon: MessagesSquare },
    { id: 'whatsapp_chatbot', title: 'Chatbot WhatsApp', description: 'PeggAI répond aux messages WhatsApp des clients PeggTech.', model: aiModels.websiteChatbot, keyConfigured: Boolean(process.env.GROQ_CHATBOT_API_KEY && process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID && process.env.WHATSAPP_VERIFY_TOKEN && process.env.WHATSAPP_APP_SECRET), icon: MessageCircle },
    { id: 'admin_agent', title: 'Agent admin', description: 'Cadrage et assistance IA dans le panel administration.', model: aiModels.adminAgent, keyConfigured: Boolean(process.env.GROQ_ADMIN_AGENT_API_KEY), icon: Bot },
    { id: 'client_agent', title: 'Agent client', description: 'Cadrage guidé et assistance IA dans l’espace client.', model: aiModels.clientAgent, keyConfigured: Boolean(process.env.GROQ_CLIENT_AGENT_API_KEY), icon: Sparkles },
  ];

  return <div className="mx-auto max-w-6xl space-y-7">
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#c85716]">Suivi des modèles</p>
      <h1 className="mt-2 text-3xl font-black tracking-tight">Consommation IA</h1>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-white/45">Suivi actualisé automatiquement. Le quota restant correspond aux tokens par minute renvoyés par Groq au dernier appel, pas à un solde mensuel de crédits.</p></div>
      <AIUsageRefreshButton/>
    </header>

    {error && <div role="alert" className="rounded-xl border border-amber-300/20 bg-amber-300/[0.05] p-4 text-xs leading-5 text-amber-100/80">Le suivi n’est pas encore disponible dans Supabase. Exécute la migration <code>supabase/migrations/202610140001_ai_usage_tracking.sql</code>, puis recharge cette page.</div>}

    <section className="grid gap-4 xl:grid-cols-2 2xl:grid-cols-4" aria-label="Usage des assistants IA">
      {surfaces.map(({ id, title, description, model, keyConfigured, icon: Icon }) => {
        const row = rows.find((item) => item.surface === id);
        return <article key={id} className="rounded-2xl border border-white/[0.08] bg-[#101215] p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl border border-[#c85716]/15 bg-[#c85716]/[0.06] text-[#c85716]"><Icon size={18}/></span><div><h2 className="text-sm font-bold">{title}</h2><p className="mt-1 text-[10px] text-white/40">{model}</p></div></div><span className={`mt-1 h-2 w-2 rounded-full ${keyConfigured ? 'bg-[#c85716]' : 'bg-amber-300'}`} title={keyConfigured ? 'Clé dédiée configurée' : 'Clé dédiée manquante'}/></div>
          <p className="mt-4 min-h-10 text-[11px] leading-5 text-white/45">{description}</p>
          <div className="mt-4 grid grid-cols-2 gap-3 border-y border-white/[0.07] py-4">
            <div><p className="text-[9px] font-bold uppercase tracking-[.14em] text-white/30">Tokens ce mois</p><p className="mt-1 text-xl font-semibold">{number(row?.total_tokens)}</p></div>
            <div><p className="text-[9px] font-bold uppercase tracking-[.14em] text-white/30">Appels ce mois</p><p className="mt-1 text-xl font-semibold">{number(row?.requests)}</p></div>
            <div><p className="text-[9px] font-bold uppercase tracking-[.14em] text-white/30">Entrée</p><p className="mt-1 text-xs font-semibold">{number(row?.input_tokens)} tokens</p></div>
            <div><p className="text-[9px] font-bold uppercase tracking-[.14em] text-white/30">Sortie</p><p className="mt-1 text-xs font-semibold">{number(row?.output_tokens)} tokens</p></div>
          </div>
          <div className="mt-4 rounded-xl border border-[#c85716]/15 bg-[#c85716]/[0.035] p-3.5">
            <div className="flex items-center justify-between gap-2"><p className="flex items-center gap-1.5 text-[10px] font-bold text-white/75"><Gauge size={13} className="text-[#c85716]"/>Tokens restants par minute</p><span className="rounded-full border border-white/[0.08] px-2 py-0.5 text-[8px] font-semibold uppercase tracking-wide text-white/40">TPM · Groq</span></div>
            {row?.remaining_tokens == null ? <p className="mt-3 text-sm font-semibold text-white/45">En attente du premier appel</p> : <>
              <p className="mt-2 text-xl font-bold tabular-nums text-[#c85716]">{number(row.remaining_tokens)} <span className="text-[11px] font-medium text-white/45">sur {number(row.limit_tokens)} tokens/min</span></p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.08]"><div className="h-full rounded-full bg-[#c85716] transition-[width] duration-500" style={{ width: `${row.limit_tokens && row.limit_tokens > 0 ? Math.min(100, Math.max(0, row.remaining_tokens / row.limit_tokens * 100)) : 0}%` }}/></div>
              <p className="mt-2 text-[9px] text-white/40">Reçu à {time(row.last_request_at)} · renouvellement annoncé dans {row.reset_tokens ?? 'inconnu'}</p>
            </>}
            <p className="mt-2 border-t border-white/[0.07] pt-2 text-[9px] text-white/40">{row?.remaining_requests == null ? 'Requêtes restantes/jour : en attente du premier appel' : `${number(row.remaining_requests)} / ${number(row.limit_requests)} requêtes restantes aujourd’hui`}</p>
          </div>
          <p className="mt-4 flex items-center gap-1.5 text-[9px] text-white/30"><Activity size={11}/>Dernier appel : {time(row?.last_request_at ?? null)}</p>
        </article>;
      })}
    </section>

    <aside className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 text-[10px] leading-5 text-white/45"><Cpu size={15} className="mt-0.5 shrink-0 text-[#c85716]"/><p><strong className="text-white/65">À propos du quota restant :</strong> Groq renvoie les limites et le solde de requêtes par jour et de tokens par minute dans la réponse. La limite minute peut être partagée par le projet ou l’organisation Groq; ce n’est pas un solde mensuel individuel par clé. La consommation mensuelle ci-dessus est calculée séparément par PeggTech à partir des réponses de chaque surface.</p></aside>
  </div>;
}
