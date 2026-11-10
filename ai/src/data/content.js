export const services = [
  { id: 1, number: '01', icon: 'Code2', title: 'API compatible OpenAI', desc: 'Envoyez vos requêtes à PeggAI comme à n’importe quel fournisseur IA, avec une intégration simple et familière.', tags: ['POST /v1/chat/completions', 'API Key', 'JSON'], span: 'col-span-2', action: { label: 'Consulter la documentation API', href: 'https://api.peggtech.com', external: true } },
  { id: 2, number: '02', icon: 'Cpu', title: 'FREDO-CODER 30 B', desc: 'Un modèle open-weight exécuté sur notre infrastructure pour comprendre, générer et corriger du code.', tags: ['PeggAI', '30 B', 'Code'], span: 'col-span-1', action: { label: 'Découvrir le modèle', href: '#model' } },
  { id: 3, number: '03', icon: 'KeyRound', title: 'Accès authentifié', desc: 'Chaque application utilise une clé PeggAI identifiée, hachée et protégée derrière l’API.', tags: ['PEGG_', 'Sécurité', 'Abonnement'], span: 'col-span-1', action: { label: 'Comprendre l’authentification', href: '#security' } },
  { id: 4, number: '04', icon: 'BarChart3', title: 'Suivi de consommation', desc: 'Mesurez chaque utilisation avec les endpoints, modèles, tokens, codes HTTP et métadonnées utiles.', tags: ['Usage', 'Tokens', 'Journalisation'], span: 'col-span-2', action: { label: 'Voir les métriques suivies', href: '#stats' } },
  { id: 5, number: '05', icon: 'Wrench', title: 'Outils développeur', desc: 'Une intelligence conçue pour les agents et les environnements de développement du quotidien.', tags: ['VS Code', 'Cursor', 'Kilo Code'], span: 'col-span-1', action: { label: 'Voir les intégrations développeur', href: '#integrations' } },
  { id: 6, number: '06', icon: 'Workflow', title: 'Automatisation', desc: 'Donnez à vos applications un moteur capable d’orchestrer des tâches et des workflows complexes.', tags: ['Agents', 'Workflows', 'API'], span: 'col-span-1', action: { label: 'Explorer les automatisations', href: '#automation' } },
  { id: 7, number: '07', icon: 'Network', title: 'Infrastructure maîtrisée', desc: 'Cloudflare, Caddy, Express, Prisma et PeggAI composent une chaîne sécurisée jusqu’au modèle privé.', tags: ['Cloudflare', 'Caddy', 'Express', 'Prisma'], span: 'col-span-3', action: { label: 'Voir l’architecture technique', href: '#process' } },
  { id: 8, number: '08', icon: 'ShieldCheck', title: 'Sécurité par conception', desc: 'PeggAI reste privé : seules les requêtes validées par l’API peuvent atteindre le modèle.', tags: ['HTTPS', 'Rate limiting', 'PeggAI privé'], span: 'col-span-1', action: { label: 'Découvrir la sécurité', href: '#faq' } },
]

export const caseStudies = [
  { id: 1, company: 'Application métier', industry: 'API IA', result: 'POST /v1/chat/completions', desc: 'Une application envoie une requête authentifiée à api.peggtech.com et reçoit une réponse structurée de PeggAI.', services: ['API Key', 'JSON', 'FREDO-CODER'], accentColor: 'from-signal/20 to-transparent', action: { label: 'Consulter l’API utilisée', href: 'https://api.peggtech.com', external: true } },
  { id: 2, company: 'Agent développeur', industry: 'Outils de code', result: 'Code plus vite, localement', desc: 'Kilo Code, Cursor, Claude Code ou Pegg Code peuvent utiliser PeggAI comme moteur compatible avec leurs workflows.', services: ['VS Code', 'Agents', 'Refactoring'], accentColor: 'from-ember/30 to-transparent', action: { label: 'Voir les intégrations développeur', href: '#integrations' } },
  { id: 3, company: 'Plateforme SaaS', industry: 'Intégration produit', result: 'IA intégrée au produit', desc: 'Une équipe ajoute la génération de code, l’explication et la correction d’erreurs directement dans son application.', services: ['SDK', 'Automatisation', 'Support développeur'], accentColor: 'from-signal/10 to-transparent', action: { label: 'Explorer les automatisations', href: '#automation' } },
  { id: 4, company: 'Infrastructure PeggTech', industry: 'Production', result: 'PeggAI reste privé', desc: 'Cloudflare et Caddy sécurisent l’entrée publique tandis que l’API garde le moteur FREDO-CODER 30 B derrière son réseau.', services: ['Cloudflare', 'Caddy', 'PeggAI'], accentColor: 'from-neon/20 to-transparent', action: { label: 'Voir l’architecture technique', href: '#process' } },
]

export const team = [
  { name: 'PeggTech', role: 'Écosystème principal', quote: 'PeggAI est notre service d’intelligence artificielle.', colors: ['#0C63F9', '#080812'] },
  { name: 'PeggAI API', role: 'Accès développeur', quote: 'Une API claire rend l’intelligence consommable.', colors: ['#591DF1', '#080812'] },
  { name: 'FREDO-CODER 30 B', role: 'Moteur open-weight', quote: 'Comprendre le code, c’est déjà mieux construire.', colors: ['#E873FC', '#080812'] },
  { name: 'PeggAI', role: 'Exécution privée', quote: 'Le modèle reste derrière votre infrastructure.', colors: ['#0C63F9', '#080812'] },
]

export const faqs = [
  { q: 'Qu’est-ce que PeggAI ?', a: 'PeggAI est le service d’intelligence artificielle de PeggTech, orienté vers le développement logiciel, l’automatisation et l’intégration dans des applications.' },
  { q: 'Quel modèle utilisez-vous ?', a: 'Le modèle prévu est FREDO-CODER 30 B, exécuté avec PeggAI sur notre infrastructure. Il est spécialisé dans la compréhension, la génération, la correction et le refactoring de code.' },
  { q: 'PeggAI est-il un chatbot ou une API ?', a: 'L’interface ai.peggtech.com permet d’échanger avec PeggAI, mais le produit central est l’API accessible sur api.peggtech.com, avec des endpoints compatibles avec les usages de type OpenAI.' },
  { q: 'Quels endpoints sont disponibles ?', a: 'Les endpoints commerciaux prévus comprennent POST /v1/chat/completions pour les requêtes conversationnelles et GET /v1/models pour découvrir les modèles disponibles.' },
  { q: 'Comment fonctionne une clé API PeggAI ?', a: 'Une clé au format PEGG_xxxxxxxxxxxxxxxxxxxxxxxxx authentifie votre application. Elle n’est pas stockée en clair : elle est hachée, avec un préfixe conservé pour son identification.' },
  { q: 'Quel est le prix de l’accès ?', a: 'L’offre actuellement définie est de 8 000 XOF pour 30 jours. L’accès dépend de la validité de l’abonnement, puis de l’état de la clé API.' },
  { q: 'PeggAI est-il exposé sur Internet ?', a: 'Non. Le port 11434 reste privé. Le chemin public passe par Cloudflare, Caddy et l’API PeggAI, qui contrôlent l’authentification, l’abonnement, la validation, le rate limiting et les usages.' },
  { q: 'Avec quels outils puis-je utiliser PeggAI ?', a: 'PeggAI vise les développeurs, les vibe coders, les agents de programmation et les applications compatibles avec une API IA : Kilo Code, VS Code, Cursor, Claude Code, Pegg Code et d’autres outils.' },
]
