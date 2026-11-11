import type { PortfolioData as CanonicalPortfolioData } from "@/types";

export type { PortfolioData } from "@/types";

interface LegacyPortfolioData {
  personal: {
    name: string;
    title: string;
    subtitle: string;
    bio: string;
    avatar: string;
    location: string;
    email: string;
    phone: string;
    resumeUrl: string;
    website: string;
    languages: Array<{ name: string; level: string }>;
    socialLinks: Array<{ platform: string; url: string; icon: string; username: string }>;
  };
  projects: Array<{
    id: string;
    slug: string;
    title: string;
    description: string;
    longDescription: string;
    techStack: Array<string>;
    tools: Array<string>;
    status: string;
    repoUrl: string;
    demoUrl: string;
    startDate: string;
    role: string;
    customTimeline: string;
    team: string;
    highlights: Array<string>;
    category: string;
    features: Array<{
      title: string;
      items: Array<string>;
    }>;
    installation: Array<{
      title: string;
      code: string;
      type: string;
    }>;
    challengesAndSolutions: Array<{
      problem: string;
      solution: string;
    }>;
  }>;
  experiences: Array<{
    id: string;
    company: string;
    position: string;
    description: string;
    responsibilities: Array<string>;
    skills: Array<string>;
    startDate: string;
    isOngoing: boolean;
    location: string;
    type: string;
    externalLink?: string;
    logo?: string;
    logoBg?: string;
  }>;
  education: Array<{
    id: string;
    institution: string;
    degree: string;
    major: string;
    startDate: string;
    isOngoing: boolean;
    endDate?: string;
    activities: Array<string>;
    achievements: Array<string>;
  }>;
  achievements: Array<{
    id: string;
    title: string;
    issuer: string;
    date: string;
    credentialId?: string;
    credentialUrl?: string;
    type?: string;
    tags: Array<string>;
    category: string;
    image?: string;
  }>;
  techStack: Array<{
    name: string;
    icon: string;
    category: string;
  }>;
  hardSkills: Array<{
    name: string;
    level: string;
    category: string;
    description: string;
  }>;
  softSkills: Array<{
    name: string;
    description: string;
  }>;
  tools: Array<{
    name: string;
    icon: string;
    category: string;
  }>;
  faqs: Array<{
    question: string;
    answer: string;
  }>;
  blogs: Array<{
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    content: string;
    image: string;
    date: string;
    category: string;
    tags: Array<string>;
    author: {
      name: string;
      avatar: string;
    };
    readTime: string;
  }>;
  gallery: Array<{
    id: string;
    title: string;
    description: string;
    date: string;
    type: string;
    url: string;
    thumbnail: string;
    category: string;
  }>;
}

// Keep a stable data contract for every page and shared component.
export const portfolioData: CanonicalPortfolioData = {
  personal: {
    name: "PeggTech",
    title: "Solutions numériques sur mesure",
    subtitle: "Innover. Développer. Performer.",
    bio: "PeggTech conçoit, développe, déploie, héberge et sécurise des solutions numériques capables d'accompagner les organisations de bout en bout.",
    avatar: "/logo.svg",
    location: "Afrique de l'Ouest et à distance",
    email: "contact@peggtech.com",
    phone: "+242 06 129 5450",
    resumeUrl: "/contact",
    website: "https://peggtech.com",
    languages: [
      { name: "Français", level: "Fluent" },
      { name: "Anglais", level: "Professional" },
    ],
    socialLinks: [
      { platform: "LinkedIn", url: "https://www.linkedin.com/company/peggtech", icon: "linkedin", username: "PeggTech" },
      { platform: "GitHub", url: "https://github.com/peggtech", icon: "github", username: "PeggTech" },
      { platform: "Instagram", url: "https://instagram.com/peggtech", icon: "instagram", username: "@peggtech" },
      { platform: "Facebook", url: "https://www.facebook.com/pegg.tech/", icon: "facebook", username: "PeggTech" },
      { platform: "WhatsApp", url: "https://wa.me/242061295450", icon: "whatsapp", username: "+242 06 129 5450" },
    ],
  },
  projects: [
    {
      id: "service-web",
      slug: "solutions-web-sur-mesure",
      title: "Solutions web sur mesure",
      description: "Sites vitrines, plateformes institutionnelles, e-commerce et applications web modernes.",
      longDescription: "Nous transformons vos objectifs métier en expériences web rapides, accessibles et conçues pour évoluer.",
      techStack: ["Next.js", "React", "Node.js", "Tailwind CSS"],
      tools: ["Vercel", "Cloudflare", "Stripe"],
      status: "completed",
      repoUrl: "",
      demoUrl: "",
      startDate: "2026-01-01",
      role: "PeggTech Studio",
      customTimeline: "Conception à maintenance",
      team: "PeggTech",
      highlights: ["Performance", "SEO", "Design responsive"],
      category: "Web & logiciel",
      features: [],
      installation: [],
      challengesAndSolutions: [],
    },
    {
      id: "service-mobile",
      slug: "applications-mobiles",
      title: "Applications mobiles",
      description: "Applications Android, iOS et hybrides pour rester proche de vos utilisateurs.",
      longDescription: "De l'idée à la publication sur les stores, PeggTech construit des applications mobiles fiables et maintenables.",
      techStack: ["Flutter", "React Native", "Firebase"],
      tools: ["Firebase", "GitHub Actions"],
      status: "completed",
      repoUrl: "",
      demoUrl: "",
      startDate: "2026-01-01",
      role: "PeggTech Mobile",
      customTimeline: "Prototype à publication",
      team: "PeggTech",
      highlights: ["Android", "iOS", "Notifications"],
      category: "Mobile",
      features: [],
      installation: [],
      challengesAndSolutions: [],
    },
    {
      id: "service-business",
      slug: "logiciels-metier",
      title: "Logiciels métier",
      description: "CRM, ERP, outils internes et automatisation adaptés à vos processus.",
      longDescription: "Quand les outils existants ne répondent pas à votre réalité, nous construisons le logiciel qui correspond à votre organisation.",
      techStack: ["Next.js", "Laravel", "Python", "PostgreSQL"],
      tools: ["Docker", "Prisma", "Supabase"],
      status: "ongoing",
      repoUrl: "",
      demoUrl: "",
      startDate: "2026-01-01",
      role: "Conseil et développement",
      customTimeline: "Audit, conception, évolution",
      team: "PeggTech",
      highlights: ["Workflows métier", "Tableaux de bord", "Rôles et permissions"],
      category: "Logiciels métier",
      features: [],
      installation: [],
      challengesAndSolutions: [],
    },
    {
      id: "peggai",
      slug: "peggai",
      title: "PeggAI",
      description: "La plateforme IA de l'écosystème PeggTech pour les applications, développeurs et agents.",
      longDescription: "PeggAI expose une couche IA propriétaire avec authentification, contrôle d'utilisation, modèles et API compatibles avec les applications modernes.",
      techStack: ["Python", "FastAPI", "PostgreSQL"],
      tools: ["Docker", "GPU", "Linux"],
      status: "ongoing",
      repoUrl: "",
      demoUrl: "",
      startDate: "2026-01-01",
      role: "Produit technologique PeggTech",
      customTimeline: "Recherche et industrialisation",
      team: "PeggTech AI Lab",
      highlights: ["POST /v1/chat/completions", "Modèles locaux", "API et abonnements"],
      category: "Intelligence artificielle",
      features: [],
      installation: [],
      challengesAndSolutions: [],
    },
    {
      id: "service-infrastructure",
      slug: "infrastructure-cloud-securisee",
      title: "Infrastructure cloud sécurisée",
      description: "Hébergement cloud, déploiement, monitoring, sauvegardes et sécurité.",
      longDescription: "Nous couvrons le cycle complet : développer, déployer, héberger, surveiller et faire évoluer.",
      techStack: ["Linux", "Docker", "Caddy", "Cloudflare"],
      tools: ["AWS", "Google Cloud", "GitHub Actions"],
      status: "completed",
      repoUrl: "",
      demoUrl: "",
      startDate: "2026-01-01",
      role: "Architecture et opérations",
      customTimeline: "Mise en production continue",
      team: "PeggTech Infrastructure",
      highlights: ["SSL", "Backups", "Monitoring"],
      category: "Infrastructure",
      features: [],
      installation: [],
      challengesAndSolutions: [],
    },
    {
      id: "service-automation",
      slug: "automatisation-et-integrations",
      title: "Automatisation et intégrations",
      description: "Workflows connectés avec n8n, Make et vos outils métiers.",
      longDescription: "Nous supprimons les tâches répétitives et connectons vos systèmes pour améliorer la productivité.",
      techStack: ["Node.js", "Python", "n8n", "Make"],
      tools: ["Stripe", "Twilio", "Supabase"],
      status: "completed",
      repoUrl: "",
      demoUrl: "",
      startDate: "2026-01-01",
      role: "Architecture d'écosystèmes numériques",
      customTimeline: "Diagnostic à optimisation",
      team: "PeggTech Automation",
      highlights: ["Workflows", "APIs", "Productivité"],
      category: "Automatisation",
      features: [],
      installation: [],
      challengesAndSolutions: [],
    },
  ],
  experiences: [
    { id: "prof-7", company: "PeggTech", position: "Direction technologique", description: "Pilotage de la vision produit, des architectures et des solutions livrées aux clients.", responsibilities: ["Stratégie", "Architecture", "Qualité"], skills: ["Leadership", "Architecture", "Innovation"], startDate: "2026-01-01", isOngoing: true, location: "Afrique", type: "self-employed", externalLink: "https://peggtech.com" },
    { id: "prof-3", company: "PeggTech Digital Studio", position: "Développement de solutions numériques", description: "Conception de plateformes web, applications mobiles et logiciels métier.", responsibilities: ["Conception", "Développement", "Déploiement"], skills: ["Next.js", "Flutter", "Python"], startDate: "2026-01-01", isOngoing: true, location: "Remote", type: "self-employed", externalLink: "https://peggtech.com" },
    { id: "prof-6", company: "PeggAI Lab", position: "Ingénierie IA et données", description: "Construction de services IA exploitables par des applications, développeurs et agents.", responsibilities: ["API IA", "Modèles locaux", "Évaluation"], skills: ["FastAPI", "PostgreSQL"], startDate: "2026-01-01", isOngoing: true, location: "Remote", type: "self-employed", externalLink: "https://peggtech.com" },
    { id: "lead-2", company: "PeggTech Infrastructure", position: "Infrastructure et sécurité", description: "Déploiement, hébergement et protection des systèmes numériques.", responsibilities: ["Docker", "Cloud", "Monitoring"], skills: ["Linux", "Docker", "Cloudflare"], startDate: "2026-01-01", isOngoing: true, location: "Remote", type: "self-employed", externalLink: "https://peggtech.com" },
    { id: "prof-8", company: "PeggTech Academy", position: "Formation et accompagnement", description: "Transmission des outils numériques et accompagnement des équipes dans leur transformation.", responsibilities: ["Formation", "Conseil", "Support"], skills: ["Pédagogie", "Stratégie digitale", "Support"], startDate: "2026-01-01", isOngoing: true, location: "Afrique", type: "self-employed", externalLink: "https://peggtech.com" },
  ],
  education: [{ id: "peggtech-method", institution: "PeggTech Academy", degree: "Transformation numérique", major: "Technologie, logiciel et IA", startDate: "2026-01-01", isOngoing: true, activities: ["Innovation produit", "Veille technologique"], achievements: ["Innover. Développer. Performer."], }],
  achievements: [
    { id: "achievement-1", title: "Écosystème PeggTech", issuer: "PeggTech", date: "2026-01-01", category: "recognition", tags: ["Innovation", "Numérique"], type: "Milestone" },
    { id: "achievement-2", title: "PeggAI API", issuer: "PeggTech AI Lab", date: "2026-01-01", category: "publication", tags: ["IA", "API"], type: "Produit" },
    { id: "achievement-3", title: "Solutions numériques sur mesure", issuer: "PeggTech Studio", date: "2026-01-01", category: "award", tags: ["Web", "Mobile", "Logiciel"], type: "Expertise" },
  ],
  techStack: [
    { name: "React", icon: "react", category: "framework" }, { name: "Next.js", icon: "nextdotjs", category: "framework" }, { name: "Laravel", icon: "laravel", category: "framework" }, { name: "Flutter", icon: "flutter", category: "framework" }, { name: "Node.js", icon: "nodedotjs", category: "tool" }, { name: "Python", icon: "python", category: "language" }, { name: "PHP", icon: "php", category: "language" }, { name: "Tailwind CSS", icon: "tailwindcss", category: "library" }, { name: "MySQL", icon: "mysql", category: "database" }, { name: "PostgreSQL", icon: "postgresql", category: "database" }, { name: "Firebase", icon: "firebase", category: "cloud" }, { name: "Supabase", icon: "supabase", category: "cloud" },
  ],
  hardSkills: [
    { name: "Développement web", level: "expert", category: "frontend", description: "Applications web rapides, accessibles et maintenables." },
    { name: "Logiciels métier", level: "advanced", category: "backend", description: "CRM, ERP, APIs et processus internes." },
    { name: "Intelligence artificielle", level: "advanced", category: "ai", description: "API IA, modèles locaux, agents et RAG." },
    { name: "Infrastructure", level: "advanced", category: "devops", description: "Docker, cloud, sécurité, sauvegardes et monitoring." },
  ],
  softSkills: [
    { name: "Écoute", description: "Comprendre le besoin avant de choisir la technologie." },
    { name: "Innovation", description: "Explorer de nouvelles façons de résoudre les problèmes." },
    { name: "Qualité", description: "Livrer des solutions fiables et durables." },
    { name: "Accompagnement", description: "Rester présent après la mise en production." },
    { name: "Performance", description: "Mesurer et améliorer la valeur créée." },
    { name: "Sécurité", description: "Protéger les données et les systèmes dès la conception." },
  ],
  tools: [
    { name: "Vercel", icon: "vercel", category: "devops" }, { name: "Netlify", icon: "netlify", category: "devops" }, { name: "AWS", icon: "amazonaws", category: "devops" }, { name: "Google Cloud", icon: "googlecloud", category: "devops" }, { name: "Cloudinary", icon: "cloudinary", category: "other" }, { name: "Stripe", icon: "stripe", category: "other" }, { name: "Flutterwave", icon: "flutterwave", category: "other" }, { name: "Twilio", icon: "twilio", category: "communication" }, { name: "n8n", icon: "n8n", category: "productivity" }, { name: "Docker", icon: "docker", category: "devops" },
  ],
  faqs: [
    { question: "Que construit PeggTech ?", answer: "Des sites, applications, logiciels métier, automatisations, infrastructures et services IA sur mesure." },
    { question: "PeggAI est-il différent de PeggTech ?", answer: "Oui. PeggTech est l'entreprise technologique; PeggAI est son produit et service d'intelligence artificielle." },
    { question: "PeggTech accompagne-t-il après la livraison ?", answer: "Oui. Maintenance, sécurité, hébergement, formation et évolution font partie de l'accompagnement." },
  ],
  blogs: [
    { id: "blog-1", slug: "concevoir-solutions-numeriques-durables", title: "Avant de développer, clarifier le besoin", excerpt: "Quelques questions concrètes pour éviter de construire un outil qui ne résout pas le bon problème.", content: `Une demande de site, d’application ou de logiciel commence souvent par une idée de solution. Avant de choisir la technologie, il est plus utile de préciser ce qui doit changer dans le travail quotidien.\n\n## Partir d’une situation précise\n\nQui rencontre le problème ? À quel moment ? Comment le contourne-t-on aujourd’hui ? Une réponse concrète à ces questions aide à distinguer le besoin de la première idée de produit.\n\n## Définir un premier résultat\n\nIl n’est pas nécessaire de tout construire d’un coup. Choisir une action importante, un groupe d’utilisateurs et un résultat observable permet de cadrer une première version. Les autres besoins peuvent être notés pour une étape suivante.\n\n## Prévoir la vie après la mise en ligne\n\nHébergement, accès, sauvegardes, mises à jour et personne responsable doivent être abordés dès le cadrage. Ce sont des choix de conception : les ignorer rend souvent la suite plus difficile.\n\n## Un cadrage utile tient sur une page\n\nRésumer le problème, les utilisateurs, le périmètre de la première version et les questions ouvertes donne un point d’accord à toute l’équipe. Le document n’a pas besoin d’être long ; il doit aider à prendre les prochaines décisions.`, image: "/project/creativeportfoliowebsite4.webp", date: "2026-10-25", category: "software-development", tags: ["Cadrage", "Produit"], author: { name: "PeggTech", avatar: "/logo.svg" }, readTime: "4 min" },
    { id: "blog-2", slug: "peggai-ia-proprietaire", title: "Où l’IA aide vraiment une équipe", excerpt: "Choisir une tâche vérifiable, protéger les données et garder une personne responsable des décisions.", content: `Une intégration d’intelligence artificielle n’est utile que si elle simplifie une tâche identifiable. Le point de départ n’est donc pas le modèle : c’est le travail que l’équipe souhaite améliorer.\n\n## Choisir une tâche bien délimitée\n\nRésumer des documents, classer des demandes ou aider à retrouver une information sont des exemples de tâches qu’on peut évaluer. Une consigne vague comme « automatiser le service » ne donne ni périmètre ni critère de réussite.\n\n## Décider quelles données peuvent être utilisées\n\nAvant tout envoi à un modèle, il faut savoir quelles informations quittent l’application, où elles sont traitées et quelles données doivent rester privées. Le fournisseur, la configuration et les règles de conservation font partie du choix technique.\n\n## Prévoir les erreurs et le contrôle humain\n\nUn modèle peut répondre de façon inexacte ou incomplète. Il faut prévoir un moyen de vérifier le résultat, de signaler les cas incertains et de reprendre la main. Pour une décision importante, l’IA peut assister une personne sans se substituer à elle.\n\n## Mesurer avant d’élargir\n\nUn petit essai sur des exemples représentatifs permet de comparer la qualité, le temps gagné, le coût et les erreurs. Si le résultat n’est pas utile dans ces conditions, ajouter davantage d’automatisation ne le rendra pas meilleur.`, image: "/project/swarmaiblogwriter3.webp", date: "2026-10-25", category: "applied-ai", tags: ["IA", "Données", "Évaluation"], author: { name: "PeggTech", avatar: "/logo.svg" }, readTime: "5 min" },
    { id: "blog-3", slug: "du-code-a-l-ecosysteme", title: "Un produit ne s’arrête pas à la mise en ligne", excerpt: "Les accès, les sauvegardes et le suivi font partie du produit dès sa conception.", content: `La mise en ligne est une étape visible, mais elle ne clôt pas le travail. Une équipe doit pouvoir comprendre qui administre le service, comment le récupérer après une panne et comment le faire évoluer.\n\n## Clarifier les accès\n\nLes comptes d’administration doivent appartenir à l’organisation qui utilise le produit. Les rôles, les personnes responsables et la procédure de départ d’un membre d’équipe doivent être définis avant la livraison.\n\n## Prévoir une restauration, pas seulement une sauvegarde\n\nUne copie de données est utile si l’équipe sait où elle se trouve et comment la restaurer. Il est préférable de convenir d’une fréquence, d’une durée de conservation et d’un test de restauration adapté à l’activité.\n\n## Rendre les changements compréhensibles\n\nUn minimum de documentation sur le déploiement, les services externes et les incidents aide une autre personne à reprendre le travail. Les décisions techniques importantes méritent quelques lignes accessibles, pas seulement des notes dans le code.\n\n## Se mettre d’accord sur la suite\n\nMaintenance, mises à jour et nouvelles fonctionnalités peuvent faire l’objet d’un accompagnement défini séparément. Le plus important est de savoir qui contacter, ce qui est couvert et comment signaler un problème.`, image: "/project/terraflowplatform2.webp", date: "2026-10-25", category: "infrastructure", tags: ["Mise en ligne", "Maintenance"], author: { name: "PeggTech", avatar: "/logo.svg" }, readTime: "4 min" },
  ],
  gallery: [
    { id: "gallery-1", title: "PeggTech Studio", description: "Conception de produits numériques.", date: "2026-01-01", type: "image", url: "/gallery/Foto Utama.webp", thumbnail: "/gallery/Foto Utama.webp", category: "studio" },
    { id: "gallery-2", title: "Infrastructure", description: "Des systèmes conçus pour performer.", date: "2026-01-01", type: "image", url: "/gallery/computernetworkpracticumassistant2.webp", thumbnail: "/gallery/computernetworkpracticumassistant2.webp", category: "infrastructure" },
    { id: "gallery-3", title: "Recherche IA", description: "Transformer la recherche en produit.", date: "2026-01-01", type: "image", url: "/gallery/researchassistant1.webp", thumbnail: "/gallery/researchassistant1.webp", category: "ia" },
    { id: "gallery-4", title: "Accompagnement", description: "Les équipes au centre de la transformation.", date: "2026-01-01", type: "image", url: "/gallery/dataentryassistant1.webp", thumbnail: "/gallery/dataentryassistant1.webp", category: "accompagnement" },
  ],
};
