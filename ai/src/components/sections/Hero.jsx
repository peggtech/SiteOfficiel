import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowRight, AudioLines, BrainCircuit, Braces, GitBranch, Mail, MessageSquare } from 'lucide-react'
import MagneticButton from '../ui/MagneticButton'

function WorkflowNode({ icon: Icon, title, subtitle, x, y, delay = 0, accent = false, main = false }) {
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay, duration: 0.45 }}
      className="absolute z-10 flex w-[150px] flex-col items-center text-center"
      style={{ left: `${x}%`, top: `${y}%`, translate: '-50% -50%' }}
    >
      <div className={`relative flex items-center justify-center border shadow-md ${main ? 'h-[64px] w-[190px] gap-3 rounded-lg px-4' : 'h-[58px] w-[58px] rounded-lg'} ${accent ? 'border-signal/35 bg-[#101a32] text-signal shadow-signal/10' : 'border-white/10 bg-[#14141e] text-mist-500'}`}>
        <span className="absolute -left-[5px] top-1/2 h-2 w-2 -translate-y-1/2 rounded-full border border-ink-950 bg-mist-900" />
        <Icon size={main ? 21 : 25} strokeWidth={1.8} />
        {main && <span className="text-left"><span className="block whitespace-nowrap font-display text-sm font-semibold text-white">{title}</span><span className="mt-1 block whitespace-nowrap text-[10px] text-mist-900">{subtitle}</span></span>}
        <span className="absolute -right-[5px] top-1/2 h-2 w-2 -translate-y-1/2 rounded-full border border-ink-950 bg-mist-900" />
      </div>
      {!main && <div className="mt-2 w-full"><div className="whitespace-nowrap font-display text-xs font-semibold text-white">{title}</div><div className="mt-0.5 whitespace-nowrap text-[10px] text-mist-900">{subtitle}</div></div>}
    </motion.div>
  )
}

function FlowMap() {
  return (
    <div className="relative mx-auto mt-12 w-full max-w-6xl px-2 sm:mt-16 lg:mt-[4.5rem]">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal/[0.09] blur-[90px]" />

      {/* Workflow editor inspired map: real ports, readable labels and aligned curved paths. */}
      <div className="relative hidden aspect-[1000/360] md:block">
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1000 360" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="peggai-flow-line" x1="0" x2="1">
            <stop offset="0" stopColor="#0C63F9" stopOpacity=".35" />
            <stop offset=".5" stopColor="#0C63F9" stopOpacity=".95" />
            <stop offset="1" stopColor="#54C7FF" stopOpacity=".65" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="url(#peggai-flow-line)" strokeWidth="2">
          <path d="M112 180 C174 180 176 58 236 58" />
          <path d="M306 58 C346 58 345 180 380 180" />
          <path d="M580 180 C615 180 640 180 676 180" />
          <path d="M744 180 C810 180 804 78 866 78" />
          <path d="M744 180 C810 180 804 282 866 282" />
        </g>
        <motion.circle r="4" fill="#fff" filter="drop-shadow(0 0 6px #0C63F9)" animate={{ cx: [112, 174, 236, 306, 346, 380, 580, 615, 676], cy: [180, 180, 58, 58, 58, 180, 180, 180, 180], opacity: [0, 1, 1, 1, 1, 1, 1, 1, 0] }} transition={{ duration: 4.5, repeat: Infinity, repeatDelay: 0.5, ease: 'easeInOut' }} />
        <motion.circle r="4" fill="#fff" filter="drop-shadow(0 0 6px #54C7FF)" animate={{ cx: [744, 810, 866], cy: [180, 180, 282], opacity: [0, 1, 0] }} transition={{ delay: 2.7, duration: 1.7, repeat: Infinity, repeatDelay: 3.3, ease: 'easeInOut' }} />
      </svg>

      <WorkflowNode icon={MessageSquare} title="Votre demande" subtitle="Question ou tâche" x={8} y={50} delay={0.4} />
      <WorkflowNode icon={Braces} title="Contexte préparé" subtitle="Les éléments utiles" x={27} y={16} delay={0.6} />
      <WorkflowNode icon={BrainCircuit} title="PeggAI réfléchit" subtitle="Le modèle adapté" x={48} y={50} delay={0.8} accent main />
      <WorkflowNode icon={GitBranch} title="Urgent ?" subtitle="Orienter la réponse" x={71} y={50} delay={1} />
      <WorkflowNode icon={AudioLines} title="Réponse IA" subtitle="Texte ou dialogue" x={90} y={22} delay={1.2} />
      <WorkflowNode icon={Mail} title="Action utile" subtitle="Prochaine étape" x={90} y={78} delay={1.4} />
      </div>

      <div className="relative space-y-2.5 md:hidden">
        {[
          { icon: MessageSquare, title: 'Votre demande', subtitle: 'Question ou tâche' },
          { icon: Braces, title: 'Contexte préparé', subtitle: 'Les éléments utiles' },
          { icon: BrainCircuit, title: 'PeggAI réfléchit', subtitle: 'Le modèle adapté', accent: true },
          { icon: GitBranch, title: 'Urgent ?', subtitle: 'Orienter la réponse' },
          { icon: AudioLines, title: 'Réponse IA', subtitle: 'Texte ou dialogue' },
        ].map((node, index) => (
          <div key={node.title} className="relative">
            {index > 0 && <motion.div initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: index * 0.2, duration: 0.35 }} className="mx-auto h-3 w-px origin-top bg-gradient-to-b from-signal/70 to-cyan-300/40" />}
            <div className="mx-auto flex w-fit min-w-[260px] items-center gap-3 rounded-lg border border-white/10 bg-[#14141e] p-3 text-left">
              <span className={`grid h-10 w-10 place-items-center rounded-md border ${node.accent ? 'border-signal/35 bg-signal/10 text-signal' : 'border-white/10 text-mist-500'}`}><node.icon size={19} /></span>
              <span><span className="block font-display text-sm font-semibold text-white">{node.title}</span><span className="mt-0.5 block text-xs text-mist-900">{node.subtitle}</span></span>
            </div>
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
          <MagneticButton href="#services" className="group inline-flex items-center gap-2.5 rounded-full bg-signal px-6 py-3 font-mono text-xs font-medium uppercase tracking-wider text-white shadow-[0_0_30px_rgba(12,99,249,.24)] transition-all hover:bg-blue-500 sm:px-7 sm:py-3.5 sm:text-sm">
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
