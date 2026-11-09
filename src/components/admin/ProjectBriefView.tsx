function object(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function list(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string' && Boolean(item.trim())) : [];
}

export function ProjectBriefView({ value }: { value: unknown }) {
  const brief = object(value);
  const design = object(brief.design);
  const technical = object(brief.technical);
  const financial = object(brief.financial);
  const recurring = object(financial.recurring);
  const planning = object(brief.planning);
  const sections = [
    { title: 'Cadrage', rows: [
      ['Objectifs', list(brief.goals).join(' · ')], ['Public cible', text(brief.audience)],
      ['Fonctionnalités', list(brief.features).join(' · ')], ['Pages / écrans', list(brief.pages).join(' · ')],
      ['Livrables', list(brief.deliverables).join(' · ')], ['Inclus', text(brief.scope_in)],
      ['Hors périmètre', text(brief.scope_out)], ['Critères de réussite', text(brief.success_criteria)],
      ['Références', list(brief.references).join(' · ')],
    ] },
    { title: 'Design', rows: [
      ['Style', text(design.visual_style)], ['Thème', text(design.theme)], ['Couleurs', text(design.colors)],
      ['Polices', text(design.fonts)], ['Images', text(design.imagery)], ['Accessibilité', text(design.accessibility)],
      ['À conserver', text(brief.existing_assets)],
    ] },
    { title: 'Stack et intégrations', rows: [
      ['Front-end', text(technical.frontend)], ['Back-end', text(technical.backend)],
      ['Base de données', text(technical.database)], ['Hébergement', text(technical.hosting)],
      ['Domaine', text(technical.domain)], ['E-mail professionnel', text(technical.business_email)],
      ['Intégrations', list(technical.integrations).join(' · ')], ['Contraintes', text(technical.constraints)],
      ['Langues', list(technical.languages).join(' · ')],
    ] },
    { title: 'Budget et coûts', rows: [
      ['Budget de réalisation', financial.budget_min || financial.budget_max ? `${text(financial.budget_min) || '—'} à ${text(financial.budget_max) || '—'} ${text(financial.currency)}` : 'À définir'],
      ['Facturation', text(financial.billing)], ['Prise en charge', text(recurring.payer)], ['Hébergement / mois', text(recurring.hosting)],
      ['Domaine / an', text(recurring.domain)], ['E-mail / mois', text(recurring.email)],
      ['Licences et outils / mois', text(recurring.licenses)], ['API / mois', text(recurring.api)],
      ['Maintenance / mois', text(recurring.maintenance)], ['Plafond mensuel', text(financial.monthly_limit)],
      ['Notes', text(financial.notes)],
    ] },
    { title: 'Planning et contenus', rows: [
      ['Date de début', text(planning.start_date)], ['Livraison souhaitée', text(planning.target_date)],
      ['Échéance impérative', text(planning.deadline_reason)], ['État des contenus', text(planning.content_status)],
      ['Contenus disponibles', list(planning.provided_content).join(' · ')], ['Fichiers partagés', text(planning.drive_link)],
      ['Étapes prévues', list(planning.milestones).join(' · ')],
    ] },
  ];

  if (!Object.keys(brief).length) return null;
  return <section className="border-y border-white/[0.12] py-6">
    <div className="mb-5"><p className="text-[9px] font-bold uppercase tracking-[.18em] text-[#c85716]/65">Brief projet</p><h2 className="mt-1 text-lg font-bold">Cadrage et décisions</h2><p className="mt-1 text-[10px] text-white/35">Ces informations sont réservées à l’équipe PeggTech.</p></div>
    <div className="grid gap-x-8 gap-y-6 lg:grid-cols-2">{sections.map((section) => {
      const rows = section.rows.filter(([, value]) => Boolean(value));
      if (!rows.length) return null;
      return <div key={section.title}><h3 className="border-b border-white/[0.08] pb-2 text-[10px] font-bold uppercase tracking-[.14em] text-[#e77c40]/75">{section.title}</h3><dl className="mt-3 space-y-2.5">{rows.map(([label, value]) => <div key={label} className="grid grid-cols-[115px_minmax(0,1fr)] gap-3 text-[10px] leading-5"><dt className="text-white/35">{label}</dt><dd className="whitespace-pre-wrap break-words text-white/70">{value}</dd></div>)}</dl></div>;
    })}</div>
    {text(brief.internal_notes) && <div className="mt-6 border-t border-white/[0.08] pt-4"><h3 className="text-[10px] font-bold uppercase tracking-[.14em] text-white/45">Notes internes</h3><p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-white/65">{text(brief.internal_notes)}</p></div>}
  </section>;
}
