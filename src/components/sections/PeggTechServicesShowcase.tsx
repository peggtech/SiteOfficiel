'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

const services = [
  { slug: 'solutions-web-sur-mesure', title: 'Solutions web', description: 'Sites, plateformes et boutiques en ligne adaptés à vos clients et à vos opérations.', image: '/project/creativeportfoliowebsite4.webp' },
  { slug: 'applications-mobiles', title: 'Applications mobiles', description: 'Des expériences iOS et Android pensées autour des usages de vos clients et de vos équipes.', image: '/project/snbtinplatformpersiapansnbt20251.webp' },
  { slug: 'logiciels-metier', title: 'Logiciels métier', description: 'Des outils internes qui suivent vos processus et facilitent le travail quotidien.', image: '/project/terraflowplatform2.webp' },
  { slug: 'peggai', title: 'Intelligence artificielle', description: 'Des assistants et intégrations IA reliés à un besoin métier précis.', image: '/project/swarmaiblogwriter3.webp' },
  { slug: 'infrastructure-cloud-securisee', title: 'Cloud et sécurité', description: 'Déploiement, sauvegardes et supervision définis selon votre environnement.', image: '/gallery/computernetworkpracticumassistant2.webp' },
  { slug: 'automatisation-et-integrations', title: 'Automatisation', description: 'Des outils connectés et des tâches répétitives simplifiées.', image: '/project/swarmaiblogwriter2.webp' },
];

export function PeggTechServicesShowcase() {
  return <section id="peggtech-service-details" className="bg-background px-5 py-20 text-foreground sm:px-8 sm:py-28 lg:px-12">
    <div className="mx-auto max-w-7xl">
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-border/70 pb-7"><div><p className="font-mono text-[11px] font-bold uppercase tracking-[.22em] text-primary">Nos expertises</p><h2 className="mt-4 max-w-3xl text-3xl font-semibold tracking-[-.04em] sm:text-5xl">Le numérique, au travail.</h2></div><Link href="/expertises" className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:text-primary">Toutes les expertises <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"/></Link></header>
      <ol className="mt-2 grid sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-3">{services.map((service, index) => <li key={service.slug} className="border-b border-border/70 py-7 sm:py-9"><Link href={`/expertises/${service.slug}`} className="group block"><div className="relative aspect-[16/10] overflow-hidden bg-secondary/20"><Image src={service.image} alt={`Aperçu : ${service.title}`} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.035]"/><span className="absolute left-4 top-4 font-mono text-xs text-white drop-shadow">0{index + 1}</span></div><div className="mt-5 flex items-start justify-between gap-4"><div><h3 className="text-lg font-semibold tracking-tight transition-colors group-hover:text-primary">{service.title}</h3><p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">{service.description}</p></div><ArrowUpRight size={17} className="mt-1 shrink-0 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"/></div></Link></li>)}</ol>
    </div>
  </section>;
}
