import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Database, KeyRound, ShieldCheck, UserRound, UsersRound } from 'lucide-react';
import { requireAdmin } from '@/lib/supabase/admin-auth';

export const metadata: Metadata = { title: 'Paramètres admin', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const { admin, email, userId } = await requireAdmin();
  const { count: admins } = await admin.from('admin_users').select('user_id', { count: 'exact', head: true });
  const services = [
    { name: 'Supabase', detail: 'Comptes, données clients et stockage privé', ok: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SECRET_KEY) },
    { name: 'Resend', detail: 'Notifications e-mail · PeggTech <no-reply@peggtech.com>', ok: Boolean(process.env.RESEND_API_KEY) },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#c85716]">Configuration privée</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Paramètres</h1>
        <p className="mt-2 text-sm text-white/45">Accès, environnement et sécurité de la console.</p>
      </header>
      <section className="rounded-2xl border border-white/[0.075] bg-[#101215] p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#c85716]/10 text-[#c85716]"><UserRound size={17} /></span>
          <div><h2 className="text-sm font-bold">Compte administrateur</h2><p className="mt-1 text-[10px] text-white/40">Session authentifiée avec Supabase</p></div>
        </div>
        <div className="mt-5 grid gap-4 border-t border-white/[0.06] pt-5 sm:grid-cols-2">
          <div><p className="text-[9px] font-bold uppercase tracking-[.16em] text-white/30">Compte</p><p className="mt-2 text-xs font-semibold">{userId.slice(0, 8)}…</p></div>
          <div><p className="text-[9px] font-bold uppercase tracking-[.16em] text-white/30">Adresse</p><p className="mt-2 text-xs font-semibold">{email}</p></div>
          <div><p className="text-[9px] font-bold uppercase tracking-[.16em] text-white/30">Rôle</p><p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300"><ShieldCheck size={13} />Administrateur</p></div>
          <div><p className="text-[9px] font-bold uppercase tracking-[.16em] text-white/30">Administrateurs autorisés</p><p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold"><UsersRound size={13} />{admins ?? 0} compte(s)</p></div>
        </div>
      </section>
      <section className="rounded-2xl border border-white/[0.075] bg-[#101215] p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#c85716]/10 text-[#c85716]"><Database size={17} /></span>
          <div><h2 className="text-sm font-bold">Configuration des services</h2><p className="mt-1 text-[10px] text-white/40">Variables présentes sur le serveur</p></div>
        </div>
        <div className="mt-5 space-y-3 border-t border-white/[0.06] pt-5">
          {services.map((item) => (
            <div key={item.name} className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
              <div><p className="text-xs font-bold">{item.name}</p><p className="mt-1 text-[10px] text-white/40">{item.detail}</p></div>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-bold ${item.ok ? 'bg-emerald-400/10 text-emerald-200' : 'bg-amber-400/10 text-amber-200'}`}><span className={`h-1.5 w-1.5 rounded-full ${item.ok ? 'bg-emerald-300' : 'bg-amber-300'}`} />{item.ok ? 'Variables présentes' : 'Variables manquantes'}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-2xl border border-amber-300/15 bg-amber-300/[0.035] p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <KeyRound className="mt-0.5 text-amber-200" size={18} />
          <div>
            <h2 className="text-sm font-bold">Ajouter un administrateur</h2>
            <p className="mt-2 max-w-2xl text-xs leading-6 text-white/55">Un compte ne peut pas s’accorder le rôle lui-même. Dans le SQL Editor Supabase, exécutez la requête décrite dans le guide d’installation du projet en remplaçant l’adresse par celle du compte autorisé.</p>
            <Link href="https://supabase.com/dashboard" target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-[11px] font-bold text-[#c85716]">Ouvrir Supabase <ArrowUpRight size={13} /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
