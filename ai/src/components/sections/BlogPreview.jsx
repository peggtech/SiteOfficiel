import ScrollReveal from '../ui/ScrollReveal'

const resources = [
  {
    title: 'Comprendre la facturation des modèles d’IA',
    category: 'Abonnement',
    description: 'Découvrez comment l’abonnement PeggAI donne accès aux modèles sans achat individuel de crédits de tokens.',
    href: '#pricing',
    action: 'Voir le modèle d’accès'
  },
  {
    title: 'Choisir un modèle selon son besoin',
    category: 'Modèles',
    description: 'Les modèles ont des capacités différentes. PeggAI les réunit dans une même plateforme pour faciliter leur découverte.',
    href: '#services',
    action: 'Découvrir la plateforme'
  },
  {
    title: 'Utiliser l’IA pour faire avancer ses projets',
    category: 'Usages',
    description: 'De l’apprentissage à la programmation, explorez quelques façons d’intégrer l’intelligence artificielle à votre travail.',
    href: '#work',
    action: 'Explorer les usages'
  }
]

export default function BlogPreview() {
  return (
    <section className="bg-ink-900 py-32" id="blog" aria-labelledby="blog-title">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <ScrollReveal className="flex flex-col md:flex-row justify-between items-end gap-8 mb-20">
          <div>
            <p className="font-mono text-xs text-signal uppercase tracking-widest mb-4">Ressources</p>
            <h2 id="blog-title" className="font-display text-5xl md:text-6xl font-bold tracking-tight">Mieux comprendre l’IA.</h2>
          </div>
          <a href="#services" className="font-mono text-sm text-mist-900 hover:text-white transition-colors border-b border-transparent hover:border-white pb-1 group" data-cursor="hover">
            Découvrir PeggAI <span aria-hidden="true" className="text-signal inline-block group-hover:translate-x-1 transition-transform">&rarr;</span>
          </a>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {resources.map((resource, i) => (
            <ScrollReveal key={resource.title} delay={i * 0.1}>
              <article className="block bg-ink-800 border border-white/5 p-8 h-full group transition-all duration-500 hover:border-signal/30 hover:-translate-y-2 hover:bg-ink-800/80 relative overflow-hidden">
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-signal/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative z-10 flex flex-col h-full">
                  <span className="inline-block border border-signal/30 text-signal font-mono text-xs px-3 py-1 rounded-full self-start mb-6 -ml-1">
                    {resource.category}
                  </span>
                  <h3 className="font-display text-2xl lg:text-3xl font-medium leading-[1.2] mb-4 tracking-tight group-hover:text-signal transition-colors duration-300">
                    {resource.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-mist-700 mb-8">{resource.description}</p>
                  <a href={resource.href} className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between font-mono text-xs text-signal group/link" data-cursor="hover">
                    {resource.action}
                    <span aria-hidden="true" className="transition-transform group-hover/link:translate-x-1">&rarr;</span>
                  </a>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}
