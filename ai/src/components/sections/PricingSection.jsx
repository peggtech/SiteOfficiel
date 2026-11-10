import { Check } from 'lucide-react'
import MagneticButton from '../ui/MagneticButton'
import ScrollReveal from '../ui/ScrollReveal'

export default function PricingSection() {
  const plans = [
    {
      name: 'Accès PeggAI',
      price: '8 000 XOF',
      desc: 'Accès au service pendant 30 jours',
      features: ['API PeggAI sécurisée', 'FREDO-CODER 30 B', 'Clé au format PEGG_', 'Compatibilité type OpenAI', 'Journalisation des usages'],
      timeline: '30 jours',
      btnText: 'Activer l’accès',
      btnClass: 'bg-signal text-white hover:shadow-[0_0_20px_rgba(12,99,249,0.3)]',
      borderClass: 'border-white/10'
    },
    {
      name: 'Intégration produit',
      price: 'API',
      desc: 'Pour les applications et agents',
      features: ['POST /v1/chat/completions', 'GET /v1/models', 'Validation d’abonnement', 'Suivi des tokens', 'Rate limiting', 'Support intégration'],
      timeline: 'Selon usage',
      btnText: 'Utiliser l’API',
      btnClass: 'bg-signal text-white hover:shadow-[0_0_20px_rgba(12,99,249,0.3)]',
      borderClass: 'border-signal/50',
      popular: true
    },
    {
      name: 'Écosystème PeggTech',
      price: 'Sur mesure',
      desc: 'Pour les intégrations avancées',
      features: ['Architecture Cloudflare + Caddy', 'API Express + Prisma', 'PeggAI privé', 'Observabilité des usages', 'Agents de développement', 'Accompagnement infrastructure'],
      timeline: 'Selon architecture',
      btnText: 'Parler intégration',
      btnClass: 'border border-neon text-neon hover:bg-neon hover:text-ink-950',
      borderClass: 'border-neon/30'
    }
  ]

  return (
    <section className="bg-ink-950 py-32" id="pricing" aria-labelledby="pricing-title">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <ScrollReveal className="text-center mb-20 md:mb-24">
          <p className="font-mono text-xs text-signal uppercase tracking-widest mb-4">Accès au service</p>
          <h2 id="pricing-title" className="font-display text-5xl md:text-6xl font-bold tracking-tight mb-6">Une IA accessible.<br/>Une API maîtrisée.</h2>
          <p className="text-mist-900 max-w-lg mx-auto">L’offre actuellement définie est de 8 000 XOF pour 30 jours. L’accès dépend de l’abonnement actif et de la validité de votre clé API.</p>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          {plans.map((plan, i) => (
            <ScrollReveal key={plan.name} delay={i * 0.1}>
              <div 
                className={`relative bg-ink-900 border ${plan.borderClass} p-8 md:p-10 rounded-sm flex flex-col h-full group transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)] ${plan.popular ? 'scale-100 md:scale-105 z-10 shadow-2xl' : 'z-0'}`}
                data-cursor="hover"
              >
                {plan.popular && (
                  <div className="absolute top-0 right-8 -translate-y-1/2">
                    <span className="bg-signal/10 text-signal border border-signal/30 font-mono text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-full">
                      Le plus populaire
                    </span>
                  </div>
                )}
                
                <h3 className="font-display text-2xl font-semibold mb-2">{plan.name}</h3>
                <div className="font-display text-5xl font-bold mb-4">{plan.price}</div>
                <p className="font-mono text-xs text-mist-700 mb-8 pb-8 border-b border-white/5">{plan.desc}</p>
                
                <ul className="flex flex-col gap-4 mb-10 flex-grow">
                  {plan.features.map(feat => (
                    <li key={feat} className="flex items-start gap-3">
                      <Check className="text-signal mt-1 shrink-0" size={16} strokeWidth={3} />
                      <span className="text-sm text-mist-500">{feat}</span>
                    </li>
                  ))}
                  <li className="flex items-start gap-3 mt-4 pt-4 border-t border-white/5 border-dashed">
                    <span className="text-signal mt-1 shrink-0 font-mono text-[10px]">&rarr;</span>
                    <span className="text-xs font-mono text-mist-700">Calendrier : {plan.timeline}</span>
                  </li>
                </ul>

                <MagneticButton className={`w-full py-4 rounded-full font-display font-medium text-lg transition-all ${plan.btnClass}`}>
                  {plan.btnText}
                </MagneticButton>
                
                <p className="font-mono text-[10px] text-mist-900 text-center mt-6">
                  Aucun frais caché. Annulation à tout moment.
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}
