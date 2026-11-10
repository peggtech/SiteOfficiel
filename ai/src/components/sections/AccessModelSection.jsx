import { motion } from 'framer-motion'
import { ArrowDownRight, Check, Coins, Sparkles } from 'lucide-react'
import ScrollReveal from '../ui/ScrollReveal'

const tokenBars = [34, 58, 43, 76, 51, 88, 62, 72, 46, 94, 67, 82]

export default function AccessModelSection() {
  return (
    <section className="relative overflow-hidden bg-ink-950 py-28 md:py-40" aria-labelledby="access-model-title">
      <div className="absolute -left-40 top-1/3 h-96 w-96 rounded-full bg-signal/10 blur-[120px] pointer-events-none" />
      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        <ScrollReveal className="max-w-3xl mb-16 md:mb-20">
          <p className="font-mono text-xs text-signal uppercase tracking-[0.25em] mb-5">Un autre modèle d’accès</p>
          <h2 id="access-model-title" className="font-display text-5xl md:text-7xl font-bold tracking-tight leading-[0.98]">
            L’IA sans <span className="text-stroke">compteur.</span>
          </h2>
          <p className="mt-7 text-mist-900 text-lg md:text-xl leading-relaxed max-w-2xl">
            PeggAI remplace l’achat répété de crédits par un abonnement mensuel donnant accès aux modèles proposés.
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 md:gap-8 items-stretch">
          <motion.article
            initial={{ opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7 }}
            className="relative min-h-[390px] overflow-hidden border border-white/10 bg-ink-900 p-7 md:p-10 flex flex-col justify-between"
          >
            <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.16) 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
            <div className="relative z-10 flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-mist-700">Facturation à l’utilisation</span>
                <h3 className="font-display text-2xl md:text-3xl font-semibold mt-3">Chaque token compte.</h3>
              </div>
              <div className="rounded-full border border-white/10 bg-ink-800 p-3 text-mist-500"><Coins size={21} /></div>
            </div>

            <div className="relative z-10 mt-10">
              <div className="flex items-end gap-2 h-28 border-b border-white/15 pb-3">
                {tokenBars.map((height, index) => (
                  <motion.span
                    key={index}
                    initial={{ height: '8%' }}
                    whileInView={{ height: `${height}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.65, delay: index * 0.045, ease: 'easeOut' }}
                    className="flex-1 rounded-t-sm bg-gradient-to-t from-mist-700/20 to-mist-500/70"
                  />
                ))}
              </div>
              <div className="flex justify-between mt-4 font-mono text-[10px] uppercase tracking-widest text-mist-700">
                <span>Requêtes</span><span>Tokens consommés</span>
              </div>
              <p className="text-mist-500 mt-7 max-w-md leading-relaxed">Selon les offres, il faut suivre son crédit et parfois en acheter davantage pour continuer.</p>
            </div>
          </motion.article>

          <motion.article
            initial={{ opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, delay: 0.12 }}
            className="relative min-h-[390px] overflow-hidden border border-signal/40 bg-[linear-gradient(145deg,rgba(12,99,249,.16),rgba(8,8,18,.96)_58%)] p-7 md:p-10 flex flex-col justify-between"
          >
            <motion.div
              aria-hidden="true"
              animate={{ rotate: 360 }}
              transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
              className="absolute -right-20 -top-24 h-72 w-72 rounded-full border border-signal/20"
            >
              <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 rounded-full bg-signal shadow-[0_0_24px_rgba(12,99,249,.9)]" />
            </motion.div>
            <div className="absolute -right-10 -top-10 h-56 w-56 rounded-full border border-dashed border-signal/20" />

            <div className="relative z-10 flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-signal">L’approche PeggAI</span>
                <h3 className="font-display text-2xl md:text-3xl font-semibold mt-3">Un mois. Plusieurs modèles.</h3>
              </div>
              <motion.div
                animate={{ scale: [1, 1.08, 1], boxShadow: ['0 0 0 rgba(12,99,249,0)', '0 0 28px rgba(12,99,249,.22)', '0 0 0 rgba(12,99,249,0)'] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="rounded-full border border-signal/40 bg-signal/10 p-3 text-signal"
              ><Sparkles size={21} /></motion.div>
            </div>

            <div className="relative z-10 mt-10">
              <div className="rounded-xl border border-white/10 bg-ink-950/70 p-5 md:p-6 backdrop-blur-sm">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mist-700">Votre accès</p>
                    <p className="font-display text-2xl md:text-3xl font-semibold mt-2">Abonnement mensuel</p>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-signal text-white"><Check size={20} strokeWidth={3} /></span>
                </div>
                <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={{ width: '0%' }}
                    whileInView={{ width: '100%' }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, delay: 0.3, ease: 'easeOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-signal to-cyan-300"
                  />
                </div>
                <div className="mt-3 flex justify-between font-mono text-[10px] uppercase tracking-widest text-mist-700">
                  <span>Période d’abonnement</span><span>Accès aux modèles</span>
                </div>
              </div>
              <div className="mt-6 flex items-center gap-3 text-signal font-mono text-xs uppercase tracking-widest">
                <ArrowDownRight size={17} /> Pas d’achat individuel de tokens
              </div>
            </div>
          </motion.article>
        </div>

        <p className="mt-7 text-xs text-mist-700 leading-relaxed max-w-4xl">
          L’abonnement ne signifie pas une puissance illimitée : la capacité réelle dépend des ressources et de la configuration de l’infrastructure.
        </p>
      </div>
    </section>
  )
}
