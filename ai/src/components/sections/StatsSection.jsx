import AnimatedCounter from '../ui/AnimatedCounter'
import ScrollReveal from '../ui/ScrollReveal'

export default function StatsSection() {
  const stats = [
    { display: '+', label: 'modèles d’intelligence artificielle proposés' },
    { num: 1, label: 'abonnement mensuel', suffix: '' },
    { num: 0, label: 'facturation individuelle des tokens', suffix: '' },
    { display: '+', label: 'utilisateurs simultanés' },
    { num: 5, label: 'profils d’utilisateurs cités', suffix: '' },
    { num: 1, label: 'plateforme développée par PeggTech', suffix: '' }
  ]

  return (
    <section className="bg-signal py-24 md:py-32 w-full text-ink-950 relative z-10" id="stats" aria-labelledby="stats-title">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <h2 id="stats-title" className="sr-only">Les chiffres clés de PeggAI</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-12 md:gap-y-20 whitespace-nowrap">
          {stats.map((stat, i) => (
            <ScrollReveal key={i} delay={i * 0.1} className="flex flex-col items-start xl:items-center">
              <div className="font-display text-6xl md:text-8xl font-bold tracking-tighter tabular-nums">
                {stat.display ?? (
                  <AnimatedCounter
                    end={stat.num}
                    prefix={stat.prefix}
                    suffix={stat.suffix}
                    decimals={stat.decimals}
                  />
                )}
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
