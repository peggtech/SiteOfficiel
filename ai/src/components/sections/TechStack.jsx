import { motion } from 'framer-motion'
import ScrollReveal from '../ui/ScrollReveal'

export default function TechStack() {
  const stack = [
    { cat: 'Plateforme', items: ['Modèles proposés', 'Environnement géré'] },
    { cat: 'Infrastructure', items: ['Infrastructure PeggTech', 'Accès en ligne'] },
    { cat: 'Accès', items: ['Abonnement mensuel', 'Sans facturation au token'] },
    { cat: 'Utilisateurs', items: ['Accès simultané', 'Plateforme centralisée'] },
    { cat: 'Usages', items: ['Programmation', 'Rédaction', 'Apprentissage', 'Productivité'] }
  ]

  return (
    <section className="bg-ink-900 py-32 border-t border-b border-white/5" id="integrations" aria-labelledby="tech-stack-title">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <ScrollReveal className="mb-20">
          <h2 id="tech-stack-title" className="font-display text-4xl md:text-5xl font-bold tracking-tight">La stack PeggAI.</h2>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-12 md:gap-8">
          {stack.map((category, i) => (
            <div key={category.cat} className="flex flex-col">
              <h3 className="font-mono text-xs text-signal uppercase tracking-widest mb-6 border-b border-white/5 pb-4">
                {category.cat}
              </h3>
              <div className="flex flex-wrap gap-2">
                {category.items.map((tech) => (
                  <motion.div
                    key={tech}
                    whileHover={{ scale: 1.05, backgroundColor: '#0C63F9', color: '#ffffff', borderColor: '#0C63F9' }}
                    className="font-mono text-xs md:text-sm px-4 py-2 rounded-full border border-white/10 text-mist-500 cursor-default transition-colors"
                  >
                    {tech}
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
