import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowRight, AudioLines, BrainCircuit, Braces, Check, GitBranch, Mail, MessageSquare, Sparkles, Workflow } from 'lucide-react'
import MagneticButton from '../ui/MagneticButton'

const nodeMotion = {
  initial: { opacity: 0, y: 18, scale: 0.94 },
  animate: { opacity: 1, y: 0, scale: 1 },
}

function WorkflowNode({ icon: Icon, title, subtitle, className = '', delay = 0, accent = false }) {
  return (
    <motion.div
      {...nodeMotion}
      transition={{ delay, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`relative z-10 flex min-h-[72px] items-center gap-3 rounded-xl border px-3 py-3 shadow-lg backdrop-blur-md sm:min-h-[82px] sm:px-4 ${accent ? 'border-signal/40 bg-[#101a32]/95 shadow-signal/10' : 'border-white/10 bg-[#10101a]/95'} ${className}`}
    >
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg border ${accent ? 'border-signal/35 bg-signal/15 text-signal' : 'border-white/10 bg-white/[0.05] text-mist-500'}`}><Icon size={18} /></span>
      <span className="min-w-0 text-left">
        <span className="block truncate font-display text-xs font-semibold text-white sm:text-sm">{title}</span>
        <span className="mt-1 block truncate text-[10px] text-mist-900 sm:text-xs">{subtitle}</span>
      </span>
    </motion.div>
  )
}

function FlowMap() {
  return (
    <div className="relative mx-auto mt-12 w-full max-w-6xl px-2 sm:mt-16 lg:mt-[4.5rem]">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal/[0.09] blur-[90px]" />

      {/* Workflow connectors, with an animated signal travelling through each branch. */}
      <svg className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible md:block" viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="peggai-flow-line" x1="0" x2="1">
            <stop offset="0" stopColor="#0C63F9" stopOpacity=".25" />
            <stop offset=".5" stopColor="#0C63F9" stopOpacity=".8" />
            <stop offset="1" stopColor="#54C7FF" stopOpacity=".45" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="url(#peggai-flow-line)" strokeWidth="2">
          <path d="M125 150 C175 150 175 150 225 150" />
          <path d="M405 150 C455 150 455 150 505 150" />
          <path d="M695 150 C745 150 745 150 795 150" />
          <path d="M975 150 C1015 150 1015 83 1060 83" />
          <path d="M975 150 C1015 150 1015 217 1060 217" />
        </g>
        <motion.g animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: 2.8, repeat: Infinity, ease: 'linear' }}>
          <motion.circle r="5" fill="#fff" filter="drop-shadow(0 0 7px #0C63F9)" animate={{ cx: [125, 225, 405, 505, 695, 795, 975, 1060], cy: [150, 150, 150, 150, 150, 150, 150, 83] }} transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }} />
        </motion.g>
        <motion.circle r="4" fill="#fff" filter="drop-shadow(0 0 6px #54C7FF)" animate={{ cx: [975, 1060], cy: [150, 217], opacity: [0, 1, 0] }} transition={{ delay: 2.1, duration: 1.4, repeat: Infinity, repeatDelay: 2.8 }} />
      </svg>

      <div className="relative hidden min-h-[300px] items-center md:grid md:grid-cols-[1fr_1fr_1.15fr_1fr_1.1fr] md:grid-rows-[1fr_1fr] md:gap-x-3">
        <WorkflowNode icon={MessageSquare} title="Votre demande" subtitle="Question ou tâche" className="col-start-1 row-span-2 self-center" delay={0.4} />
        <WorkflowNode icon={Braces} title="Contexte préparé" subtitle="Les éléments utiles" className="col-start-2 row-start-1 self-end" delay={0.6} />
        <WorkflowNode icon={BrainCircuit} title="PeggAI réfléchit" subtitle="Le modèle adapté" className="col-start-3 row-span-2 self-center" delay={0.8} accent />
        <WorkflowNode icon={GitBranch} title="Réponse orientée" subtitle="Selon votre besoin" className="col-start-4 row-span-2 self-center" delay={1} />
        <WorkflowNode icon={AudioLines} title="Réponse IA" subtitle="Texte ou dialogue" className="col-start-5 row-start-1 self-end" delay={1.2} />
        <WorkflowNode icon={Mail} title="Action utile" subtitle="Prochaine étape" className="col-start-5 row-start-2 self-start" delay={1.4} />
        <motion.div animate={{ y: [0, -4, 0] }} transition={{ duration: 3, repeat: Infinity }} className="absolute right-[1%] top-[40%] rounded-md border border-signal/30 bg-signal/10 px-2 py-1 font-mono text-[9px] tracking-wider text-signal">PEGGAI</motion.div>
      </div>

      <div className="relative space-y-2.5 md:hidden">
        {[
          { icon: MessageSquare, title: 'Votre demande', subtitle: 'Question ou tâche' },
          { icon: Braces, title: 'Contexte préparé', subtitle: 'Les éléments utiles' },
          { icon: BrainCircuit, title: 'PeggAI réfléchit', subtitle: 'Le modèle adapté', accent: true },
          { icon: GitBranch, title: 'Réponse orientée', subtitle: 'Selon votre besoin' },
          { icon: AudioLines, title: 'Réponse IA', subtitle: 'Texte ou dialogue' },
        ].map((node, index) => (
          <div key={node.title} className="relative">
            {index > 0 && <motion.div initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: index * 0.2, duration: 0.35 }} className="mx-auto h-3 w-px origin-top bg-gradient-to-b from-signal/70 to-cyan-300/40" />}
            <WorkflowNode {...node} delay={0.35 + index * 0.15} accent={node.accent} />
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Hero() {
  const containerRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start start', 'end start'] })
  const opacity = useTransform(scrollYProgress, [0, 0.9], [1, 0])
  const y = useTransform(scrollYProgress, [0, 1], [0, 55])

  return (
    <section ref={containerRef} className="relative isolate min-h-[90svh] overflow-hidden bg-ink-950 pb-14 pt-28 sm:pt-32 lg:pb-16" id="hero" aria-labelledby="hero-title">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(12,99,249,0.16)_1px,transparent_1.5px)] bg-[size:19px_19px] opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_95%)]" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink-950/5 via-ink-950/20 to-ink-950" />
      <div className="pointer-events-none absolute left-1/2 top-24 h-[430px] w-[min(90vw,900px)] -translate-x-1/2 rounded-full bg-signal/[0.08] blur-[140px]" />
      <div className="grain pointer-events-none absolute inset-0 opacity-30" />

      <motion.div style={{ opacity, y }} className="relative z-10 mx-auto w-full max-w-7xl px-5 text-center sm:px-8 md:px-12">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-signal/25 bg-signal/[0.08] px-3.5 py-2 font-mono text-[10px] tracking-[0.16em] text-signal sm:text-xs">
          <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-50" /><span className="relative inline-flex h-2 w-2 rounded-full bg-signal" /></span> PEGGAI · L’IA QUI SUIT VOTRE FLUX
        </motion.div>

        <h1 id="hero-title" className="mx-auto max-w-5xl font-display text-[clamp(2.8rem,7.5vw,6.7rem)] font-semibold leading-[0.91] tracking-[-0.06em] text-white" data-cursor="hover">
          <motion.span className="block" initial={{ opacity: 0, y: 38 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12, duration: 0.65 }}>Construisez avec l’IA.</motion.span>
          <motion.span className="block text-signal" initial={{ opacity: 0, y: 38 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24, duration: 0.65 }}>Suivez chaque étape.</motion.span>
        </h1>

        <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.48, duration: 0.6 }} className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-mist-500 sm:mt-6 sm:text-base md:text-lg">
          PeggAI vous donne accès à plusieurs modèles et rend leur utilisation simple, fluide et lisible, dans une seule expérience.
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.62, duration: 0.6 }} className="mt-6 flex flex-wrap justify-center gap-3 sm:mt-7">
          <MagneticButton className="group inline-flex items-center gap-2.5 rounded-full bg-signal px-6 py-3 font-mono text-xs font-medium uppercase tracking-wider text-white shadow-[0_0_30px_rgba(12,99,249,.24)] transition-all hover:bg-blue-500 sm:px-7 sm:py-3.5 sm:text-sm">
            Découvrir PeggAI <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
          </MagneticButton>
          <a href="#process" className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.05] px-6 py-3 font-mono text-xs uppercase tracking-wider text-mist-500 transition-colors hover:border-signal/40 hover:bg-signal/10 hover:text-white sm:px-7 sm:py-3.5 sm:text-sm" data-cursor="hover">Comprendre notre approche</a>
        </motion.div>

        <FlowMap />
      </motion.div>

      <motion.a href="#about" aria-label="Défiler vers la suite" animate={{ y: [0, 6, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }} className="absolute bottom-4 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-2 text-mist-900 transition-colors hover:text-white sm:flex">
        <span className="font-mono text-[9px] uppercase tracking-[0.2em]">Explorer PeggAI</span><ArrowDown size={13} />
      </motion.a>
    </section>
  )
}
