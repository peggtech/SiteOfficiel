import { motion } from 'framer-motion'
import { BookOpen, BriefcaseBusiness, Code2, GraduationCap, Lightbulb, Users } from 'lucide-react'
import ScrollReveal from '../ui/ScrollReveal'

const audiences = [
  { icon: Code2, number: '01', title: 'Développer', subtitle: 'Pour les développeurs', detail: 'Comprendre une erreur, explorer une solution et faire avancer ses projets logiciels.', accent: 'from-signal/25' },
  { icon: GraduationCap, number: '02', title: 'Apprendre', subtitle: 'Pour les étudiants', detail: 'Clarifier une notion, réviser et approfondir ses connaissances à son rythme.', accent: 'from-violet-500/25' },
  { icon: Lightbulb, number: '03', title: 'Entreprendre', subtitle: 'Pour les porteurs de projet', detail: 'Structurer une idée, préparer des documents et réfléchir aux prochaines étapes.', accent: 'from-cyan-400/20' },
  { icon: BriefcaseBusiness, number: '04', title: 'Travailler', subtitle: 'Pour les professionnels', detail: 'S’appuyer sur l’IA pour organiser ses tâches et soutenir ses activités quotidiennes.', accent: 'from-blue-400/20' },
  { icon: BookOpen, number: '05', title: 'Transmettre', subtitle: 'Pour les enseignants', detail: 'Préparer des supports et rendre des sujets plus faciles à expliquer.', accent: 'from-indigo-400/25' },
  { icon: Users, number: '06', title: 'Imaginer', subtitle: 'Pour tout le monde', detail: 'Découvrir les modèles d’IA et trouver de nouvelles façons d’apprendre et de créer.', accent: 'from-sky-300/20' },
]

export default function AudienceSection() {
  return (
    <section className="relative overflow-hidden bg-ink-900 py-28 md:py-40" aria-labelledby="audience-title">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <ScrollReveal className="mb-14 md:mb-20 flex flex-col md:flex-row md:items-end justify-between gap-7">
          <div className="max-w-3xl">
            <p className="font-mono text-xs text-signal uppercase tracking-[0.25em] mb-5">Une plateforme ouverte à tous</p>
            <h2 id="audience-title" className="font-display text-5xl md:text-7xl font-bold tracking-tight leading-[0.98]">À chacun son <span className="text-stroke">élan.</span></h2>
          </div>
          <p className="max-w-sm text-mist-900 text-base md:text-lg leading-relaxed">PeggAI accompagne des projets différents, avec plusieurs modèles d’intelligence artificielle accessibles au même endroit.</p>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
          {audiences.map(({ icon: Icon, number, title, subtitle, detail, accent }, index) => (
            <motion.article
              key={number}
              initial={{ opacity: 0, y: 28, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.55, delay: index * 0.07 }}
              whileHover={{ y: -5 }}
              className="group relative min-h-[270px] overflow-hidden border border-white/5 bg-ink-950 p-7 md:p-8 transition-colors duration-300 hover:border-signal/35"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${accent} to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100`} />
              <div className="relative z-10 flex h-full flex-col">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-mist-700">{number} / 06</span>
                  <motion.div
                    whileHover={{ rotate: -8, scale: 1.08 }}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-ink-800 text-signal"
                  ><Icon size={20} strokeWidth={1.6} /></motion.div>
                </div>
                <div className="mt-auto pt-10">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-mist-700">{subtitle}</p>
                  <h3 className="mt-2 font-display text-3xl md:text-4xl font-semibold tracking-tight group-hover:text-signal transition-colors">{title}</h3>
                  <p className="mt-3 max-w-sm text-sm leading-relaxed text-mist-900">{detail}</p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, scaleX: 0.8 }}
          whileInView={{ opacity: 1, scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-6 flex items-center justify-between border border-white/5 bg-white/[0.02] px-5 py-4 md:px-7"
        >
          <span className="font-mono text-[10px] md:text-xs uppercase tracking-[0.16em] text-mist-700">Une seule plateforme</span>
          <motion.div animate={{ x: [0, 8, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }} className="h-px flex-1 mx-4 md:mx-8 bg-gradient-to-r from-signal/10 via-signal/70 to-signal/10" />
          <span className="font-mono text-[10px] md:text-xs uppercase tracking-[0.16em] text-signal">Des usages variés</span>
        </motion.div>
      </div>
    </section>
  )
}
