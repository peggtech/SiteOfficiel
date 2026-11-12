import ScrollReveal from '../ui/ScrollReveal'

export default function StatsSection() {
  const stats = [
    { value: 'Plusieurs', label: 'modèles d’intelligence artificielle proposés' },
    { value: 'Mensuel', label: 'abonnement pour accéder à la plateforme' },
    { value: 'Sans achat', label: 'de crédits de tokens à chaque requête' }
  ]

  return (
    <section className="bg-signal py-24 md:py-32 w-full text-ink-950 relative z-10" id="stats" aria-labelledby="stats-title">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <h2 id="stats-title" className="sr-only">Les chiffres clés de PeggAI</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 md:gap-16">
          {stats.map((stat, i) => (
            <ScrollReveal key={i} delay={i * 0.1} className="flex flex-col items-start xl:items-center">
              <div className="font-display text-4xl md:text-5xl xl:text-6xl font-bold tracking-tight">
                {stat.value}
              </div>
              <p className="font-mono text-xs md:text-sm uppercase tracking-widest mt-2 md:mt-4 opacity-80 font-semibold text-wrap">
                {stat.label}
              </p>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}
