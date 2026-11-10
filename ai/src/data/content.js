export const services = [
  { id: 1, number: '01', icon: 'CalendarDays', title: 'Un abonnement mensuel', desc: 'Un budget plus prévisible pour accéder aux modèles proposés pendant votre période d’abonnement, sans achat individuel de tokens.', tags: ['Abonnement', 'Accès mensuel', 'Budget prévisible'], span: 'col-span-2', action: { label: 'Découvrir le fonctionnement de l’abonnement', href: '#pricing' } },
  { id: 2, number: '02', icon: 'Brain', title: 'Plusieurs modèles d’IA', desc: 'Choisissez parmi plusieurs modèles proposés sur la plateforme PeggAI, selon les options disponibles.', tags: ['Multi-modèles', 'IA'], span: 'col-span-1', action: { label: 'Découvrir les modèles', href: '#model' } },
  { id: 3, number: '03', icon: 'Server', title: 'Une plateforme accessible', desc: 'Retrouvez les modèles proposés par PeggTech dans un même environnement, accessible en ligne.', tags: ['PeggAI', 'Hébergement', 'Accès en ligne'], span: 'col-span-1', action: { label: 'Comprendre le fonctionnement', href: '#process' } },
  { id: 4, number: '04', icon: 'Code2', title: 'Programmation et création', desc: 'Obtenez de l’aide pour explorer des idées, apprendre, rédiger, analyser et avancer dans vos projets.', tags: ['Code', 'Rédaction', 'Raisonnement'], span: 'col-span-2', action: { label: 'Voir les profils concernés', href: '#work' } },
  { id: 5, number: '05', icon: 'UsersRound', title: 'Accès simultané', desc: 'La plateforme centralisée est accessible à plusieurs utilisateurs en même temps. La capacité dépend des ressources disponibles.', tags: ['Plateforme centralisée', 'Multi-utilisateurs'], span: 'col-span-1', action: { label: 'Découvrir le fonctionnement', href: '#process' } },
  { id: 6, number: '06', icon: 'GraduationCap', title: 'Pour tous les profils', desc: 'Étudiants, développeurs, entrepreneurs, professionnels, enseignants et toute personne qui souhaite utiliser l’IA.', tags: ['Apprentissage', 'Projets', 'Productivité'], span: 'col-span-1', action: { label: 'À qui s’adresse PeggAI ?', href: '#work' } },
  { id: 7, number: '07', icon: 'Lightbulb', title: 'Une vision qui évolue', desc: 'Des pistes comme PeggAI Developer, Education, Business, la voix ou une API sont des perspectives à étudier, pas des fonctions annoncées comme déjà disponibles.', tags: ['Developer', 'Education', 'Business'], span: 'col-span-3', action: { label: 'Découvrir les perspectives', href: '#blog' } },
  { id: 8, number: '08', icon: 'Gauge', title: 'Une capacité maîtrisée', desc: 'Un abonnement ne rend pas les ressources infinies. La capacité et la disponibilité dépendent des ressources et de la configuration du service.', tags: ['Ressources', 'Capacité'], span: 'col-span-1', action: { label: 'En savoir plus', href: '#faq' } },
]

export const caseStudies = [
  { id: 1, company: 'Développeurs', industry: 'Programmation', result: 'Créer et corriger du code', desc: 'PeggAI peut accompagner la compréhension d’erreurs, l’exploration de solutions et le développement de projets.', services: ['Code', 'Apprentissage', 'Projets'], accentColor: 'from-signal/20 to-transparent', action: { label: 'Découvrir PeggAI pour les développeurs', href: '#services' } },
  { id: 2, company: 'Étudiants', industry: 'Apprentissage', result: 'Apprendre et approfondir', desc: 'Les modèles peuvent aider à comprendre des notions, réviser et approfondir des sujets au fil du parcours d’apprentissage.', services: ['Explications', 'Révisions', 'Connaissances'], accentColor: 'from-ember/30 to-transparent', action: { label: 'Découvrir PeggAI pour apprendre', href: '#services' } },
  { id: 3, company: 'Entrepreneurs', industry: 'Projets', result: 'Faire avancer ses idées', desc: 'Une aide pour réfléchir à des projets, préparer des documents et explorer des pistes de travail.', services: ['Idées', 'Documents', 'Productivité'], accentColor: 'from-signal/10 to-transparent', action: { label: 'Explorer les usages', href: '#services' } },
  { id: 4, company: 'Professionnels', industry: 'Activités quotidiennes', result: 'Un assistant IA accessible', desc: 'PeggAI vise le grand public et peut accompagner les professionnels, enseignants et formateurs dans leurs activités.', services: ['Assistance', 'Formation', 'Création'], accentColor: 'from-neon/20 to-transparent', action: { label: 'Découvrir les publics de PeggAI', href: '#team' } },
]

export const team = [
  { name: 'PeggTech', role: 'Développement de PeggAI', quote: 'Une plateforme d’intelligence artificielle conçue par PeggTech.', colors: ['#0C63F9', '#080812'] },
  { name: 'Plateforme PeggAI', role: 'Accès aux modèles', quote: 'Un environnement centralisé pour utiliser les modèles proposés.', colors: ['#591DF1', '#080812'] },
  { name: 'Infrastructure PeggTech', role: 'Environnement dédié', quote: 'Un environnement géré par PeggTech rend les modèles accessibles en ligne.', colors: ['#E873FC', '#080812'] },
  { name: 'Plusieurs modèles', role: 'Choix selon les besoins', quote: 'Les modèles proposés peuvent répondre à des usages variés selon leurs caractéristiques.', colors: ['#0C63F9', '#080812'] },
]

export const faqs = [
  { q: 'Qu’est-ce que PeggAI ?', a: 'PeggAI est une plateforme d’intelligence artificielle développée par PeggTech. Elle donne accès à plusieurs modèles à travers un abonnement mensuel, sans facturation individuelle des tokens.' },
  { q: 'Qu’est-ce qu’un token ?', a: 'Un token est une unité de traitement qu’un modèle de langage utilise pour analyser ou générer du texte. Dans une offre facturée à l’utilisation, davantage de requêtes peut entraîner davantage de coûts.' },
  { q: 'Comment fonctionne l’abonnement ?', a: 'L’utilisateur choisit une formule mensuelle, souscrit, puis accède aux modèles proposés pendant sa période d’abonnement. Il n’a pas à acheter des crédits de tokens à chaque requête. Les tarifs et formules sont à confirmer auprès de PeggTech.' },
  { q: 'Quels modèles sont disponibles ?', a: 'PeggAI propose plusieurs modèles. Les noms et versions exacts des modèles actuellement disponibles sont communiqués sur la plateforme.' },
  { q: 'Plusieurs personnes peuvent-elles utiliser PeggAI ?', a: 'Oui. Plusieurs utilisateurs peuvent accéder à la plateforme simultanément. La capacité dépend des ressources disponibles et des modèles utilisés.' },
  { q: 'À qui s’adresse PeggAI ?', a: 'PeggAI vise le grand public : développeurs, étudiants, apprenants, entrepreneurs, professionnels, enseignants et formateurs peuvent y trouver des usages adaptés à leurs activités.' },
  { q: 'L’abonnement signifie-t-il une capacité illimitée ?', a: 'Non. Les ressources informatiques ont des limites physiques. La capacité, la disponibilité et la qualité de service dépendent de la puissance disponible, de la configuration, du réseau et de la charge.' },
]
