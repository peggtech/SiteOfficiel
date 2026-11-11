'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check, ShieldCheck } from 'lucide-react';

type LegalPageProps = { kind: 'privacy' | 'terms' };

const content = {
  privacy: {
    eyebrow: 'PeggTech · Vie privée',
    title: 'Votre confiance mérite de la clarté.',
    intro: 'Cette page explique simplement quelles informations PeggTech reçoit, pourquoi nous les utilisons et les choix qui restent toujours entre vos mains.',
    updated: 'Mise à jour : 21 octobre 2026',
    sections: [
      ['Les informations que nous recevons', 'Quand vous nous écrivez, demandez un accompagnement ou créez un espace client, nous recevons les informations que vous choisissez de nous transmettre : nom, adresse e-mail, coordonnées professionnelles et description de votre projet. Les données techniques nécessaires au fonctionnement du site peuvent aussi être enregistrées de façon limitée.'],
      ['Pourquoi nous les utilisons', 'Nous utilisons ces informations pour répondre à vos demandes, préparer un projet, sécuriser votre espace client, vous envoyer les messages attendus et améliorer la fiabilité de nos services. Nous ne vendons pas vos données et nous ne les transformons pas en profil public.'],
      ['Conservation et accès', 'Les informations sont conservées pendant la durée utile à la relation, à la réalisation d’un projet ou aux obligations légales. L’accès est limité aux personnes et prestataires qui en ont réellement besoin pour faire fonctionner PeggTech.'],
      ['Vos choix', 'Vous pouvez demander l’accès, la correction ou la suppression de vos informations, ou vous opposer à un usage qui n’est pas nécessaire au service. Écrivez-nous à contact@peggtech.com et nous vous répondrons avec une explication compréhensible.'],
    ],
  },
  terms: {
    eyebrow: 'PeggTech · Conditions de service',
    title: 'Travaillons avec des règles simples.',
    intro: 'Ces conditions décrivent la manière dont PeggTech accompagne ses clients, depuis le premier échange jusqu’à la livraison d’une solution numérique.',
    updated: 'Mise à jour : 21 octobre 2026',
    sections: [
      ['Notre engagement', 'PeggTech conçoit des solutions web, mobiles, logicielles, cloud et IA sur la base d’un besoin compris ensemble. Nous vous indiquons clairement ce qui est prévu, ce qui dépend de vos validations et ce qui peut évoluer en cours de projet.'],
      ['Votre collaboration', 'Vous fournissez des informations exactes, les accès nécessaires et des retours dans un délai raisonnable. Vous restez responsable des contenus, marques et données que vous nous confiez et vous vous assurez d’avoir le droit de les utiliser.'],
      ['Périmètre et livraison', 'Le périmètre, les étapes, les livrables et les conditions financières sont précisés dans le devis ou la proposition acceptée. Une demande qui change sensiblement le périmètre peut faire l’objet d’un ajustement annoncé avant réalisation.'],
      ['Données et confidentialité', 'Chaque partie protège les informations confidentielles reçues dans le cadre du projet. Les règles de confidentialité et de protection des données applicables au projet sont précisées avec vous lorsque la nature de la mission le nécessite.'],
      ['Nous contacter', 'Une question sur un projet ou sur ces conditions ? Écrivez à contact@peggtech.com. PeggTech privilégie toujours une résolution directe, documentée et respectueuse.'],
    ],
  },
} as const;

export function LegalPage({ kind }: LegalPageProps) {
  const page = content[kind];
  return (
    <main className="relative overflow-hidden bg-background text-foreground">
      <div className="pointer-events-none absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.06)_1px,transparent_1px)] [background-size:72px_72px]" />
      <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-28 sm:px-10 lg:px-16">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7 }} className="grid gap-16 lg:grid-cols-[.8fr_1.2fr]">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <Link href="/" className="mb-16 inline-flex items-center gap-3 text-sm font-semibold tracking-tight"><Image src="/logo.svg" alt="PeggTech" width={38} height={38} /><span>PeggTech</span></Link>
            <p className="mb-5 font-mono text-xs uppercase tracking-[.24em] text-primary">{page.eyebrow}</p>
            <h1 className="max-w-xl text-5xl font-semibold leading-[.96] tracking-[-.06em] sm:text-7xl">{page.title}</h1>
            <p className="mt-8 max-w-md text-base leading-7 text-muted-foreground">{page.intro}</p>
            <p className="mt-8 font-mono text-xs uppercase tracking-[.16em] text-muted-foreground/70">{page.updated}</p>
            <div className="mt-12 flex items-center gap-3 text-sm text-primary"><ShieldCheck className="h-4 w-4" /> Une relation lisible, du premier échange à la livraison</div>
          </aside>
          <div className="relative">
            <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: .8, delay: .2 }} className="mb-12 h-px origin-left bg-primary/60" />
            {page.sections.map(([heading, body], index) => (
              <motion.section key={heading} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: .55, delay: index * .04 }} className="border-b border-border/70 py-10 first:pt-0">
                <div className="flex gap-5"><span className="font-mono text-xs text-primary">0{index + 1}</span><div><h2 className="text-2xl font-medium tracking-tight">{heading}</h2><p className="mt-4 max-w-2xl text-[1.02rem] leading-8 text-muted-foreground">{body}</p></div></div>
              </motion.section>
            ))}
            <div className="mt-12 flex flex-wrap items-center gap-5 text-sm"><Link href="/contact" className="inline-flex items-center gap-2 border-b border-primary pb-2 text-primary">Parler à PeggTech <ArrowUpRight className="h-4 w-4" /></Link><Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground"><Check className="h-4 w-4" /> Retour à l’accueil</Link></div>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
