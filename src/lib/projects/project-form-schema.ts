export type ProjectFieldKind = 'text' | 'textarea' | 'select' | 'date' | 'number';

export type ProjectFieldKey =
  | 'name' | 'reference' | 'company' | 'user_id' | 'project_type' | 'summary' | 'description'
  | 'goals' | 'audience' | 'features' | 'pages' | 'deliverables' | 'scope_in' | 'scope_out' | 'success_criteria' | 'references'
  | 'existing_assets' | 'visual_style' | 'theme' | 'colors' | 'fonts' | 'imagery' | 'accessibility'
  | 'frontend' | 'backend' | 'database' | 'hosting' | 'domain' | 'business_email' | 'integrations' | 'constraints' | 'languages'
  | 'budget_min' | 'budget_max' | 'currency' | 'billing' | 'recurring_payer' | 'hosting_cost' | 'domain_cost' | 'email_cost'
  | 'licenses_cost' | 'api_cost' | 'maintenance_cost' | 'monthly_limit' | 'budget_notes'
  | 'start_date' | 'target_date' | 'deadline_reason' | 'content_status' | 'provided_content' | 'drive_link' | 'internal_notes' | 'milestones';

export type ProjectBrief = Record<ProjectFieldKey, string>;
export type ProjectFieldOption = readonly [value: string, label: string];
export type ProjectFieldDefinition = {
  key: ProjectFieldKey;
  label: string;
  kind: ProjectFieldKind;
  required?: boolean;
  maxLength?: number;
  options?: readonly ProjectFieldOption[];
  adminOnly?: boolean;
  aiAssist?: boolean;
};

const atDefine = ['à-définir', 'À définir avec PeggTech'] as const;
const projectTypeOptions = [
  ['site-vitrine', 'Site vitrine'], ['e-commerce', 'E-commerce'], ['application-web', 'Application web'],
  ['application-mobile', 'Application mobile'], ['identite-visuelle', 'Identité visuelle'], ['automatisation', 'Automatisation'],
  ['ia', 'Intelligence artificielle'], ['maintenance', 'Maintenance'], ['autre', 'Autre'],
] as const satisfies readonly ProjectFieldOption[];

export const projectFormGroups: ReadonlyArray<{ id: string; title: string; subtitle: string; fields: readonly ProjectFieldDefinition[] }> = [
  { id: 'project', title: 'Le projet', subtitle: 'Le besoin et la personne', fields: [
    { key: 'name', label: 'Comment l’appeler ?', kind: 'text', required: true, maxLength: 140 },
    { key: 'reference', label: 'Référence', kind: 'text', maxLength: 40, adminOnly: true, aiAssist: false },
    { key: 'company', label: 'Nom de l’entreprise', kind: 'text', maxLength: 180, aiAssist: false },
    { key: 'user_id', label: 'À qui appartient ce projet ?', kind: 'select', adminOnly: true, aiAssist: false },
    { key: 'project_type', label: 'De quel type de projet s’agit-il ?', kind: 'select', required: true, options: projectTypeOptions },
    { key: 'summary', label: 'Résumé du projet', kind: 'textarea', maxLength: 2000 },
    { key: 'description', label: 'Qu’est-ce qui vous amène à lancer ce projet ?', kind: 'textarea', maxLength: 3000 },
  ] },
  { id: 'outcome', title: 'Le résultat', subtitle: 'Ce qu’on veut changer', fields: [
    { key: 'goals', label: 'Objectifs — un par ligne', kind: 'textarea', maxLength: 3000 },
    { key: 'audience', label: 'Public cible', kind: 'textarea', maxLength: 2000 },
    { key: 'features', label: 'Fonctionnalités souhaitées — une par ligne', kind: 'textarea', maxLength: 4000 },
    { key: 'pages', label: 'Pages ou écrans prévus — un par ligne', kind: 'textarea', maxLength: 3000 },
    { key: 'deliverables', label: 'Livrables attendus — un par ligne', kind: 'textarea', maxLength: 3000 },
    { key: 'scope_in', label: 'Inclus dans le projet', kind: 'textarea', maxLength: 3000 },
    { key: 'scope_out', label: 'Hors périmètre', kind: 'textarea', maxLength: 3000 },
    { key: 'success_criteria', label: 'Critères de réussite', kind: 'textarea', maxLength: 2000 },
    { key: 'references', label: 'Références — une URL ou idée par ligne', kind: 'textarea', maxLength: 3000, aiAssist: false },
  ] },
  { id: 'appearance', title: 'L’apparence', subtitle: 'Le style qui vous ressemble', fields: [
    { key: 'visual_style', label: 'Style visuel souhaité', kind: 'textarea', maxLength: 2000 },
    { key: 'theme', label: 'Thème', kind: 'select', options: [['à-définir', atDefine[1]], ['dark', 'Sombre'], ['light', 'Clair'], ['both', 'Clair et sombre']] },
    { key: 'colors', label: 'Couleurs principales et couleurs à éviter', kind: 'textarea', maxLength: 1500 },
    { key: 'fonts', label: 'Polices souhaitées ou déjà utilisées', kind: 'text', maxLength: 500 },
    { key: 'imagery', label: 'Images et illustrations', kind: 'select', options: [['à-définir', atDefine[1]], ['client', 'Fournies par le client'], ['stock', 'Photographies réelles / banque d’images'], ['custom', 'Illustrations ou visuels à créer']] },
    { key: 'accessibility', label: 'Accessibilité et besoins particuliers', kind: 'textarea', maxLength: 2000 },
    { key: 'existing_assets', label: 'Éléments à conserver', kind: 'textarea', maxLength: 2000, aiAssist: false },
  ] },
  { id: 'tools', title: 'Les outils', subtitle: 'Comment le réaliser', fields: [
    { key: 'frontend', label: 'Front-end', kind: 'select', options: [['à-définir', atDefine[1]], ['nextjs', 'Next.js / React'], ['react', 'React'], ['vue', 'Vue'], ['native', 'Application native'], ['other', 'Autre préférence']] },
    { key: 'backend', label: 'Back-end', kind: 'select', options: [['à-définir', atDefine[1]], ['supabase', 'Supabase'], ['node', 'Node.js / API dédiée'], ['existing', 'API ou système existant'], ['other', 'Autre préférence']] },
    { key: 'database', label: 'Base de données', kind: 'select', options: [['à-définir', atDefine[1]], ['postgresql', 'PostgreSQL'], ['mysql', 'MySQL'], ['mongodb', 'MongoDB'], ['none', 'Aucune / à déterminer']] },
    { key: 'hosting', label: 'Hébergement', kind: 'select', options: [['à-définir', atDefine[1]], ['vercel', 'Vercel'], ['client', 'Infrastructure du client'], ['cloud', 'Autre cloud']] },
    { key: 'domain', label: 'Nom de domaine', kind: 'text', maxLength: 253, aiAssist: false },
    { key: 'business_email', label: 'E-mail professionnel', kind: 'select', options: [['à-définir', atDefine[1]], ['existing', 'Déjà configuré'], ['setup', 'À configurer'], ['no', 'Non nécessaire']], aiAssist: false },
    { key: 'integrations', label: 'Services et intégrations — un par ligne', kind: 'textarea', maxLength: 3000 },
    { key: 'constraints', label: 'Contraintes techniques ou systèmes existants', kind: 'textarea', maxLength: 3000 },
    { key: 'languages', label: 'Langues du projet — une par ligne', kind: 'textarea', maxLength: 500 },
  ] },
  { id: 'budget', title: 'Le budget', subtitle: 'Le coût dans la durée', fields: [
    { key: 'budget_min', label: 'Budget minimum', kind: 'number', aiAssist: false }, { key: 'budget_max', label: 'Budget maximum', kind: 'number', aiAssist: false },
    { key: 'currency', label: 'Devise', kind: 'select', options: [['EUR', 'EUR'], ['XOF', 'XOF'], ['USD', 'USD'], ['GBP', 'GBP'], ['CAD', 'CAD'], ['Autre', 'Autre']], aiAssist: false },
    { key: 'billing', label: 'Mode de facturation', kind: 'select', options: [['à-définir', atDefine[1]], ['forfait', 'Forfait'], ['milestones', 'Paiement par étapes'], ['daily', 'Régie / journalier']], aiAssist: false },
    { key: 'recurring_payer', label: 'Prise en charge des frais récurrents', kind: 'select', options: [['à-convenir', 'À convenir'], ['client', 'Client'], ['peggtech', 'PeggTech']], aiAssist: false },
    { key: 'hosting_cost', label: 'Hébergement / mois', kind: 'number', aiAssist: false }, { key: 'domain_cost', label: 'Domaine / an', kind: 'number', aiAssist: false },
    { key: 'email_cost', label: 'E-mail / mois', kind: 'number', aiAssist: false }, { key: 'licenses_cost', label: 'Licences et outils / mois', kind: 'number', aiAssist: false },
    { key: 'api_cost', label: 'API et services tiers / mois', kind: 'number', aiAssist: false }, { key: 'maintenance_cost', label: 'Maintenance / mois', kind: 'number', aiAssist: false },
    { key: 'monthly_limit', label: 'Plafond mensuel souhaité', kind: 'number', aiAssist: false },
    { key: 'budget_notes', label: 'Notes budgétaires', kind: 'textarea', maxLength: 2000 },
  ] },
  { id: 'schedule', title: 'Le calendrier', subtitle: 'Quand et avec quoi', fields: [
    { key: 'start_date', label: 'Date de début souhaitée', kind: 'date', aiAssist: false }, { key: 'target_date', label: 'Date de livraison souhaitée', kind: 'date', aiAssist: false },
    { key: 'deadline_reason', label: 'Date impérative : raison', kind: 'textarea', maxLength: 1500, aiAssist: false },
    { key: 'content_status', label: 'État des contenus', kind: 'select', options: [['à-définir', 'À définir'], ['ready', 'Prêts'], ['partial', 'Partiellement prêts'], ['to-produce', 'À rédiger ou produire']], aiAssist: false },
    { key: 'provided_content', label: 'Contenus et documents disponibles — un par ligne', kind: 'textarea', maxLength: 3000, aiAssist: false },
    { key: 'drive_link', label: 'Lien vers les fichiers partagés', kind: 'text', maxLength: 2000, aiAssist: false },
    { key: 'internal_notes', label: 'Notes internes (visibles par l’équipe uniquement)', kind: 'textarea', maxLength: 3000, adminOnly: true },
    { key: 'milestones', label: 'Étapes et échéances — une étape par ligne', kind: 'textarea', maxLength: 3000, aiAssist: false },
  ] },
];

export const projectFormFields = projectFormGroups.flatMap((group) => group.fields);
export const projectFormFieldMap = Object.fromEntries(projectFormFields.map((field) => [field.key, field])) as Record<ProjectFieldKey, ProjectFieldDefinition>;
export const projectFormKeys = projectFormFields.map((field) => field.key) as ProjectFieldKey[];
export const projectFormChoices = Object.fromEntries(projectFormFields.filter((field) => field.options).map((field) => [field.key, field.options!.map(([value]) => value)])) as Partial<Record<ProjectFieldKey, string[]>>;

export const emptyProjectBrief: ProjectBrief = {
  name: '', reference: '', company: '', user_id: '', project_type: 'site-vitrine', summary: '', description: '', goals: '', audience: '',
  features: '', pages: '', deliverables: '', scope_in: '', scope_out: '', success_criteria: '', references: '', existing_assets: '', visual_style: '',
  theme: 'à-définir', colors: '', fonts: '', imagery: 'à-définir', accessibility: '', frontend: 'à-définir', backend: 'à-définir',
  database: 'à-définir', hosting: 'à-définir', domain: '', business_email: 'à-définir', integrations: '', constraints: '', languages: 'Français',
  budget_min: '', budget_max: '', currency: 'EUR', billing: 'à-définir', recurring_payer: 'à-convenir', hosting_cost: '', domain_cost: '', email_cost: '',
  licenses_cost: '', api_cost: '', maintenance_cost: '', monthly_limit: '', budget_notes: '', start_date: '', target_date: '', deadline_reason: '',
  content_status: 'à-définir', provided_content: '', drive_link: '', internal_notes: '', milestones: 'Cadrage\nMaquettes\nDéveloppement\nTests et validation\nMise en ligne',
};

export type ProjectValidationResult = { ok: true; data: ProjectBrief } | { ok: false; error: string };

export function isValidProjectDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function validateProjectForm(input: unknown, options: { client?: boolean } = {}): ProjectValidationResult {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { ok: false, error: 'Les informations du projet sont invalides.' };
  const source = input as Record<string, unknown>;
  const data = { ...emptyProjectBrief };
  for (const field of projectFormFields) {
    if (options.client && field.adminOnly) continue;
    const raw = source[field.key];
    if (raw === undefined) continue;
    if (typeof raw !== 'string') return { ok: false, error: `Le champ « ${field.label} » est invalide.` };
    const value = raw.trim();
    if (field.maxLength && value.length > field.maxLength) return { ok: false, error: `Le champ « ${field.label} » dépasse la longueur autorisée.` };
    if (field.options && value && !field.options.some(([option]) => option === value)) return { ok: false, error: `Choisissez une option valide pour « ${field.label} ».` };
    data[field.key] = value;
    if (field.required && !value) return { ok: false, error: `Le champ « ${field.label} » est obligatoire.` };
  }
  if (data.name.length < 2) return { ok: false, error: 'Le nom du projet doit contenir au moins 2 caractères.' };
  if (data.project_type && projectFormChoices.project_type && !projectFormChoices.project_type.includes(data.project_type)) return { ok: false, error: 'Choisissez un type de projet valide.' };
  const amounts = projectFormFields.filter((field) => field.kind === 'number').map((field) => data[field.key]).filter(Boolean);
  if (amounts.some((amount) => !/^\d{1,12}(\.\d{1,2})?$/.test(amount))) return { ok: false, error: 'Les montants doivent être positifs et comporter au plus deux décimales.' };
  if (data.budget_min && data.budget_max && Number(data.budget_min) > Number(data.budget_max)) return { ok: false, error: 'Le budget minimum ne peut pas dépasser le budget maximum.' };
  for (const key of ['start_date', 'target_date'] as const) if (data[key] && !isValidProjectDate(data[key])) return { ok: false, error: `La date « ${projectFormFieldMap[key].label} » est invalide.` };
  if (data.reference && !/^[A-Z0-9][A-Z0-9_-]{1,39}$/i.test(data.reference)) return { ok: false, error: 'La référence doit contenir entre 2 et 40 lettres, chiffres, tirets ou soulignements.' };
  if (!options.client && data.user_id && !/^[0-9a-f-]{36}$/i.test(data.user_id)) return { ok: false, error: 'Le client sélectionné est invalide.' };
  if (data.milestones.split('\n').some((line) => {
    const date = line.split('|', 2)[1]?.trim();
    return Boolean(date && !isValidProjectDate(date));
  })) return { ok: false, error: 'Les dates d’étape doivent suivre le format AAAA-MM-JJ.' };
  return { ok: true, data };
}

const listFields = new Set<ProjectFieldKey>(['goals', 'features', 'pages', 'deliverables', 'references', 'integrations', 'languages', 'provided_content', 'milestones']);
const lines = (value: string) => value.split('\n').map((line) => line.trim()).filter(Boolean);

export function deserializeProjectBrief(
  value: unknown,
  project: { name?: string; reference?: string; description?: string; target_date?: string | null } = {},
): ProjectBrief {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
  const design = source.design && typeof source.design === 'object' ? source.design as Record<string, unknown> : {};
  const technical = source.technical && typeof source.technical === 'object' ? source.technical as Record<string, unknown> : {};
  const financial = source.financial && typeof source.financial === 'object' ? source.financial as Record<string, unknown> : {};
  const recurring = financial.recurring && typeof financial.recurring === 'object' ? financial.recurring as Record<string, unknown> : {};
  const planning = source.planning && typeof source.planning === 'object' ? source.planning as Record<string, unknown> : {};
  const nested: Partial<Record<ProjectFieldKey, unknown>> = {
    visual_style: design.visual_style, theme: design.theme, colors: design.colors, fonts: design.fonts, imagery: design.imagery, accessibility: design.accessibility,
    frontend: technical.frontend, backend: technical.backend, database: technical.database, hosting: technical.hosting, domain: technical.domain,
    business_email: technical.business_email, integrations: technical.integrations, constraints: technical.constraints, languages: technical.languages,
    budget_min: financial.budget_min, budget_max: financial.budget_max, currency: financial.currency, billing: financial.billing,
    recurring_payer: recurring.payer, hosting_cost: recurring.hosting, domain_cost: recurring.domain, email_cost: recurring.email,
    licenses_cost: recurring.licenses, api_cost: recurring.api, maintenance_cost: recurring.maintenance, monthly_limit: financial.monthly_limit, budget_notes: financial.notes,
    start_date: planning.start_date, target_date: planning.target_date, deadline_reason: planning.deadline_reason, content_status: planning.content_status,
    provided_content: planning.provided_content, drive_link: planning.drive_link, milestones: planning.milestones,
    internal_notes: source.internal_notes,
  };
  const result = { ...emptyProjectBrief };
  for (const key of projectFormKeys) {
    const raw = nested[key] !== undefined ? nested[key] : source[key];
    if (typeof raw === 'string' || typeof raw === 'number') result[key] = String(raw);
    else if (Array.isArray(raw)) result[key] = raw.map((item) => typeof item === 'string' ? item : '').filter(Boolean).join('\n');
  }
  result.name = project.name ?? (typeof source.name === 'string' ? source.name : '');
  result.reference = project.reference ?? (typeof source.reference === 'string' ? source.reference : '');
  result.description = project.description ?? result.description;
  result.target_date = project.target_date ?? result.target_date;
  return result;
}

export function serializeProjectBrief(data: ProjectBrief) {
  const values = Object.fromEntries(projectFormKeys.map((key) => [key, listFields.has(key) ? lines(data[key]) : data[key]]));
  const { name: _name, reference: _reference, user_id: _userId, visual_style, theme, colors, fonts, imagery, accessibility, frontend, backend, database, hosting, domain, business_email, integrations, constraints, languages, budget_min, budget_max, currency, billing, recurring_payer, hosting_cost, domain_cost, email_cost, licenses_cost, api_cost, maintenance_cost, monthly_limit, budget_notes, start_date, target_date, deadline_reason, content_status, provided_content, drive_link, milestones, internal_notes, ...project } = values as ProjectBrief & Record<string, string | string[]>;
  return {
    ...project,
    design: { visual_style, theme, colors, fonts, imagery, accessibility },
    technical: { frontend, backend, database, hosting, domain, business_email, integrations, constraints, languages },
    financial: { budget_min, budget_max, currency, billing, recurring: { payer: recurring_payer, hosting: hosting_cost, domain: domain_cost, email: email_cost, licenses: licenses_cost, api: api_cost, maintenance: maintenance_cost }, monthly_limit, notes: budget_notes },
    planning: { start_date, target_date, deadline_reason, content_status, provided_content, drive_link, milestones },
    internal_notes,
  };
}
