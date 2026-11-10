import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import ScrollReveal from '../ui/ScrollReveal'

export default function ProcessTimeline() {
  const containerRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end end"]
  })

  // We draw the vertical line from top to bottom
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1])

  const steps = [
    { title: "1. Choisissez votre abonnement", tagline: "Un budget mensuel prévisible", desc: "L’utilisateur souscrit à une formule mensuelle pour accéder à la plateforme PeggAI pendant sa période d’abonnement.", duration: "Abonnement" },
    { title: "2. Accédez à PeggAI", tagline: "Une plateforme centralisée", desc: "Depuis ai.peggtech.com, les utilisateurs retrouvent les modèles proposés par PeggTech dans un même environnement.", duration: "Accès" },
    { title: "3. Choisissez un modèle", tagline: "Plusieurs modèles selon les besoins", desc: "Les modèles disponibles peuvent répondre à des usages variés : programmation, rédaction, raisonnement, apprentissage et productivité.", duration: "Choix" },
    { title: "4. Utilisez l’intelligence artificielle", tagline: "Apprenez, créez et avancez", desc: "Développeurs, étudiants, entrepreneurs, professionnels et enseignants peuvent solliciter les modèles pour leurs activités et leurs projets.", duration: "Utilisation" },
    { title: "5. PeggAI traite la demande", tagline: "Ollama exécute les modèles", desc: "Les modèles sont hébergés sur le VPS de PeggTech et exécutés avec Ollama. Plusieurs utilisateurs peuvent accéder au service simultanément.", duration: "Traitement" },
    { title: "6. Continuez pendant l’abonnement", tagline: "Sans achat individuel de tokens", desc: "L’accès aux modèles proposés ne repose pas sur l’achat répété de crédits de tokens. La capacité réelle dépend des ressources disponibles sur l’infrastructure.", duration: "Accès mensuel" }
  ]

  const StepItem = ({ step, index }) => {
    const { ref, inView } = useInView({ threshold: 0.5 })
    
    return (
      <div ref={ref} className="min-h-screen flex items-center relative py-32" id={`process-step-${index}`}>
        {/* Animated Dot indicator */}
        <div className="absolute left-0 w-8 h-8 -translate-x-1/2 flex items-center justify-center z-10 group cursor-pointer" onClick={() => window.scrollTo({top: document.getElementById(`process-step-${index}`).offsetTop, behavior: 'smooth'})}>
          <motion.div 
            className="w-4 h-4 rounded-full border-2 transition-colors duration-500"
            animate={{ 
              borderColor: inView ? '#0C63F9' : 'rgba(255,255,255,0.2)',
              backgroundColor: inView ? '#0C63F9' : '#080812'
            }}
          />
          <span className="absolute left-8 font-mono text-xs opacity-0 group-hover:opacity-100 transition-opacity text-mist-900">Défiler</span>
        </div>

        <motion.div
          initial={{ x: 60, opacity: 0 }}
          whileInView={{ x: 0, opacity: 1 }}
          viewport={{ margin: '-20%' }}
          transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="pl-16 md:pl-24 relative w-full max-w-2xl"
        >
          {/* Faded Background Number */}
          <div className="absolute -top-12 md:-top-20 left-12 md:left-16 font-display text-[8rem] md:text-[12rem] text-white/5 font-bold leading-none select-none pointer-events-none">
            0{index + 1}
          </div>

          <div className="relative z-10">
            <span className="inline-block border border-white/10 text-mist-900 bg-ink-950 font-mono text-xs px-3 py-1 rounded-full mb-6">
              {step.duration}
            </span>
            <h3 className={`font-display text-4xl md:text-5xl lg:text-6xl font-semibold mb-4 tracking-tight transition-colors duration-500 ${inView ? 'text-white' : 'text-mist-500'}`}>
              {step.title}
            </h3>
            <p className={`font-body text-xl md:text-2xl mb-6 transition-colors duration-500 ${inView ? 'text-signal' : 'text-mist-700'}`}>
              "{step.tagline}"
            </p>
            <p className="text-mist-900 text-base md:text-lg leading-relaxed max-w-lg">
              {step.desc}
            </p>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <section ref={containerRef} className="bg-ink-900 relative" id="process" aria-labelledby="process-title">
      <div className="max-w-7xl mx-auto px-6 md:px-12 pt-32 pb-16">
        <ScrollReveal>
          <p className="font-mono text-xs text-signal uppercase tracking-widest mb-4">Processus</p>
          <h2 id="process-title" className="font-display text-5xl md:text-7xl font-bold tracking-tight">Une requête. Une réponse. Un service.</h2>
        </ScrollReveal>
      </div>

      <div className="max-w-4xl mx-auto px-6 md:px-12 relative w-full flex">
        
        {/* Vertical Timeline container - sticky */}
        <div className="w-px bg-white/5 absolute top-0 bottom-0 left-6 md:left-12 opacity-50"></div>
        
        {/* The active animated line */}
        <div className="sticky top-0 h-screen w-px left-6 md:left-12 flex-shrink-0 z-0">
          <motion.div 
            className="absolute top-0 w-[3px] -ml-[1px] bg-gradient-to-b from-signal/10 via-signal to-signal/10 origin-top shadow-[0_0_15px_rgba(12,99,249,0.5)]"
            style={{ scaleY, height: "100vh" }}
          />
        </div>

        {/* Steps contents */}
        <div className="flex-1 pb-32">
          {steps.map((step, index) => (
            <StepItem key={index} step={step} index={index} />
          ))}
        </div>

      </div>
    </section>
  )
}
