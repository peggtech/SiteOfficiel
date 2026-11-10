import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowRight, AudioLines, BrainCircuit, Check, Cpu, MessageSquare, Sparkles, WandSparkles } from 'lucide-react'
import MagneticButton from '../ui/MagneticButton'

const flowNodes = [
  { icon: MessageSquare, label: 'Votre demande', detail: 'Comprendre le besoin', tone: 'border-signal/30 bg-signal/10 text-signal' },
  { icon: BrainCircuit, label: 'PeggAI analyse', detail: 'Choisir le bon modèle', tone: 'border-violet-400/30 bg-violet-400/10 text-violet-300' },
  { icon: Sparkles, label: 'Réponse adaptée', detail: 'Claire, utile, immédiate', tone: 'border-cyan-300/30 bg-cyan-300/10 text-cyan-200' },
]

function FlowDemo() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.4, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-[590px]"
      aria-label="Aperçu animé du fonctionnement de PeggAI"
    >
      <div className="absolute -inset-8 rounded-[3rem] bg-signal/10 blur-3xl" />
      <div className="relative overflow-hidden rounded-[1.8rem] border border-white/10 bg-[#0a0a16]/90 p-4 shadow-[0_30px_120px_rgba(12,99,249,0.16)] backdrop-blur-xl sm:p-6">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl border border-signal/30 bg-signal/10 text-signal"><WandSparkles size={17} /></span>
            <div>
              <p className="font-display text-sm font-semibold text-white">PeggAI · Flux intelligent</p>
              <p className="mt-0.5 font-mono text-[10px] tracking-wide text-mist-900">TRAITEMENT EN COURS</p>
            </div>
          </div>
          <span className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.08] px-3 py-1.5 font-mono text-[10px] text-emerald-300"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" /> EN DIRECT</span>
        </div>

        <div className="relative py-5 sm:py-7">
          <motion.div
            className="absolute bottom-[14%] left-[2.1rem] top-[14%] w-px origin-top bg-gradient-to-b from-signal via-violet-400 to-cyan-300 sm:left-[2.3rem]"
            initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 1, duration: 1.5, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute left-[calc(2.1rem-3px)] top-[14%] h-[7px] w-[7px] rounded-full bg-white shadow-[0_0_15px_5px_rgba(12,99,249,.75)] sm:left-[calc(2.3rem-3px)]"
            animate={{ top: ['14%', '49%', '84%'], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 3.6, repeat: Infinity, repeatDelay: 0.5, ease: 'easeInOut' }}
          />

          <div className="relative space-y-3 sm:space-y-4">
            {flowNodes.map((node, index) => {
              const Icon = node.icon
              return (
                <motion.div
                  key={node.label}
                  initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.85 + index * 0.22, duration: 0.55 }}
                  className="group relative ml-2 flex items-center gap-3 rounded-2xl border border-white/[0.09] bg-white/[0.035] p-3 transition-colors duration-300 hover:border-signal/30 hover:bg-white/[0.06] sm:ml-3 sm:gap-4 sm:p-4"
                >
                  <motion.span
                    animate={{ boxShadow: [`0 0 0px rgba(12,99,249,0)`, `0 0 26px rgba(12,99,249,.2)`, `0 0 0px rgba(12,99,249,0)`] }}
                    transition={{ duration: 3, delay: index * 0.9, repeat: Infinity }}
                    className={`relative z-[1] grid h-10 w-10 shrink-0 place-items-center rounded-xl border sm:h-11 sm:w-11 ${node.tone}`}
                  ><Icon size={19} /></motion.span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-sm font-semibold text-white sm:text-base">{node.label}</p>
                    <p className="mt-0.5 text-xs text-mist-900 sm:text-sm">{node.detail}</p>
                  </div>
                  <motion.span
                    initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 1.55 + index * 0.35, type: 'spring', stiffness: 240 }}
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-emerald-300/20 bg-emerald-300/10 text-emerald-300"
                  ><Check size={14} /></motion.span>
                </motion.div>
              )
            })}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.8, duration: 0.5 }}
          className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-black/20 px-3 py-3 sm:px-4"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-violet-400/10 text-violet-300"><Cpu size={16} /></span>
            <div className="min-w-0"><p className="truncate text-xs font-medium text-mist-500">Modèle sélectionné</p><p className="truncate font-mono text-[10px] text-mist-900">Selon votre tâche</p></div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 text-signal"><AudioLines size={16} /><span className="font-mono text-[10px]">PEGGAI</span></div>
        </motion.div>
      </div>
      <motion.div
        animate={{ y: [0, -9, 0], rotate: [0, 2, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -right-3 -top-4 hidden items-center gap-2 rounded-xl border border-white/10 bg-[#10101c] px-3 py-2 text-xs text-mist-500 shadow-xl sm:flex"
      ><Sparkles size={14} className="text-signal" /> Une IA qui suit votre logique</motion.div>
    </motion.div>
  )
}

export default function Hero() {
  const containerRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start start', 'end start'] })
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0])
  const y = useTransform(scrollYProgress, [0, 1], [0, 80])

  return (
    <section ref={containerRef} className="relative isolate flex min-h-[90svh] items-center overflow-hidden bg-ink-950 pb-16 pt-28 sm:pt-32" id="hero" aria-labelledby="hero-title">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />
      <div className="pointer-events-none absolute -left-40 top-12 h-[520px] w-[520px] rounded-full bg-signal/[0.13] blur-[150px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-[420px] w-[420px] rounded-full bg-violet-600/[0.09] blur-[140px]" />
      <div className="grain pointer-events-none absolute inset-0 opacity-50" />

      <motion.div style={{ opacity, y }} className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 px-6 md:px-12 lg:grid-cols-[0.94fr_1.06fr] lg:gap-10">
        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65 }}
            className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-signal/20 bg-signal/[0.07] px-3.5 py-2 font-mono text-[10px] tracking-[0.17em] text-signal sm:text-xs"
          ><span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-50" /><span className="relative inline-flex h-2 w-2 rounded-full bg-signal" /></span> L’INTELLIGENCE ARTIFICIELLE, À VOTRE RYTHME</motion.div>

          <h1 id="hero-title" className="font-display text-[clamp(3.6rem,8vw,7rem)] font-semibold leading-[0.88] tracking-[-0.065em] text-white" data-cursor="hover">
            <motion.span className="block overflow-hidden pb-2" initial={{ opacity: 0, y: 65 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}>L’intelligence</motion.span>
            <motion.span className="block overflow-hidden pb-2 text-signal" initial={{ opacity: 0, y: 65 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}>qui avance</motion.span>
            <motion.span className="block overflow-hidden pb-2" initial={{ opacity: 0, y: 65 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.34, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}>avec vous.</motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65, duration: 0.6 }}
            className="mt-7 max-w-xl text-base leading-relaxed text-mist-900 sm:text-lg md:mt-8"
          >PeggAI réunit plusieurs modèles d’intelligence artificielle dans une expérience simple, avec un abonnement mensuel sans facturation individuelle des tokens.</motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.6 }}
            className="mt-8 flex flex-wrap items-center gap-4 sm:mt-9"
          >
            <MagneticButton className="group inline-flex items-center gap-2.5 rounded-full bg-signal px-6 py-3.5 font-display text-sm font-semibold text-white shadow-[0_0_35px_rgba(12,99,249,.22)] transition-all hover:bg-blue-500 sm:px-7 sm:text-base">
              Découvrir PeggAI <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </MagneticButton>
            <a href="#process" className="inline-flex items-center gap-2 rounded-full border border-white/10 px-5 py-3.5 font-display text-sm text-mist-500 transition-colors hover:border-white/25 hover:text-white sm:text-base" data-cursor="hover">Comprendre notre approche</a>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.15 }} className="mt-9 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[10px] tracking-wide text-mist-900 sm:mt-11 sm:text-[11px]">
            <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-signal" /> Plusieurs modèles</span>
            <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-violet-400" /> Un abonnement mensuel</span>
          </motion.div>
        </div>

        <FlowDemo />
      </motion.div>

      <motion.a href="#about" aria-label="Défiler vers la suite" animate={{ y: [0, 7, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }} className="absolute bottom-5 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-2 text-mist-900 transition-colors hover:text-white sm:flex">
        <span className="font-mono text-[9px] uppercase tracking-[0.2em]">Explorer PeggAI</span><ArrowDown size={14} />
      </motion.a>
    </section>
  )
}
