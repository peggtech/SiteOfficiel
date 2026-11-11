'use client';

import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { portfolioData } from '@/data/portfolio';
import { ProfileCard } from '@/components/ui/profile-card';
import { motionTokens } from '@/lib/motion-tokens';

const heroPhrases = ['en création digitale.', 'en solutions utiles.', 'en projets concrets.'] as const;

export function HumanHeroVisual({ isExiting = false }: { isExiting?: boolean }) {
  const { personal } = portfolioData;
  const [showProfile, setShowProfile] = useState(false);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isExiting || reduceMotion) return;

    const interval = window.setInterval(() => {
      setPhraseIndex((current) => (current + 1) % heroPhrases.length);
    }, motionTokens.rotationIntervalMs);

    return () => window.clearInterval(interval);
  }, [isExiting, reduceMotion]);

  const sequence = {
    hidden: {},
    visible: {
      transition: {
        delayChildren: reduceMotion ? 0 : motionTokens.stagger,
        staggerChildren: reduceMotion ? 0 : motionTokens.stagger,
      },
    },
  };
  const reveal = {
    hidden: reduceMotion
      ? { opacity: 0 }
      : { opacity: 0, y: motionTokens.distance.small },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduceMotion ? motionTokens.duration.fast : motionTokens.duration.normal,
        ease: motionTokens.easing.enter,
      },
    },
  };
  const visible = { opacity: 1, y: 0 };

  return (
    <section id="hero" className="relative isolate min-h-[100svh] w-full overflow-hidden bg-background text-foreground selection:bg-primary/20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,_#444_0.5px,_transparent_0.5px)] opacity-[0.12] [background-size:28px_28px]" />

      <div className="relative z-10 mx-auto flex min-h-[100svh] w-full min-w-0 max-w-[105rem] items-center px-5 pb-12 pt-28 sm:px-8 sm:pb-14 sm:pt-32 lg:px-16 lg:pt-32">
        <div className="grid w-full min-w-0 items-center gap-9 lg:grid-cols-[minmax(0,0.84fr)_minmax(0,1.16fr)] lg:gap-12 xl:gap-16">
          <motion.div
            variants={sequence}
            initial="hidden"
            animate={isExiting ? 'visible' : 'hidden'}
            className="relative z-20 min-w-0 max-w-2xl"
          >
            <motion.p variants={reveal} className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-primary sm:text-xs">
              Du besoin à la solution, ensemble
            </motion.p>

            <motion.h1 variants={reveal} className="mt-5 min-w-0 break-words text-[clamp(3rem,7.1vw,7.4rem)] font-semibold leading-[0.9] tracking-[-0.065em] text-foreground">
              Vos idées,
              <span className="mt-2 block min-h-[1.8em] font-serif-elegant font-normal italic tracking-[-0.045em] text-primary sm:min-h-[0.9em]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={heroPhrases[phraseIndex]}
                    initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: motionTokens.distance.small }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -motionTokens.distance.small }}
                    transition={{
                      duration: reduceMotion ? 0 : motionTokens.duration.normal,
                      ease: motionTokens.easing.enter,
                    }}
                    className="block break-words"
                  >
                    {heroPhrases[phraseIndex]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.h1>

            <motion.p variants={reveal} className="mt-6 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
              Vous nous racontez votre quotidien. Nous imaginons le bon outil pour le faire avancer : site, application, logiciel métier ou automatisation.
            </motion.p>

            <motion.div variants={reveal} className="mt-7 flex min-w-0 flex-wrap items-center gap-x-6 gap-y-4">
              <Link
                href="/contact"
                className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Racontez-nous votre idée
                <ArrowUpRight aria-hidden="true" className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
              <Link href="/expertises" className="group inline-flex min-h-11 items-center gap-2 border-b border-border pb-1 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                Voir nos expertises
                <ArrowRight aria-hidden="true" className="h-4 w-4 text-primary transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </motion.div>

            <motion.div variants={reveal} className="mt-9 flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2 border-t border-border/80 pt-5 font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-muted-foreground sm:text-[10px]">
              <span>Web & mobile</span>
              <span aria-hidden="true" className="text-primary">/</span>
              <span>Logiciels métier</span>
              <span aria-hidden="true" className="text-primary">/</span>
              <span>IA & automatisation</span>
            </motion.div>
          </motion.div>

          <motion.figure
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
            animate={isExiting ? { opacity: 1, scale: 1 } : reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
            transition={{ duration: reduceMotion ? motionTokens.duration.fast : motionTokens.duration.slow, ease: motionTokens.easing.enter }}
            className="group relative isolate mx-auto w-full max-w-5xl overflow-hidden border-y border-white/10 bg-neutral-950 lg:mx-0"
          >
            <div className="relative aspect-[1.2] w-full sm:aspect-[1.45] lg:aspect-[1.28] xl:aspect-[1.48]">
              <Image
                src="/gallery/FotoSC3.webp"
                alt="Groupe de participants lors d’une visite chez Microsoft"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover object-[center_58%] transition-transform duration-700 ease-out group-hover:scale-[1.015]"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-black/10" />
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px origin-left bg-primary/80 transition-transform duration-700 group-hover:scale-x-100" />

              <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-4 sm:p-6 lg:p-7">
                <figcaption className="max-w-sm">
                  <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-primary sm:text-[10px]">Rencontre autour du numérique</span>
                  <span className="mt-2 block text-sm font-medium leading-5 text-white sm:text-base">Les meilleures idées commencent par l’écoute.</span>
                </figcaption>
                <span aria-hidden="true" className="hidden border-l border-white/30 pl-3 font-mono text-[9px] uppercase tracking-[0.16em] text-white/70 sm:block">PeggTech</span>
              </div>
            </div>
          </motion.figure>
        </div>
      </div>

      {/* Badge « disponible » : conservé à l’identique. */}
      <div
        className="absolute left-0 top-1/2 z-50 hidden -translate-y-1/2 transform items-center group/container md:flex"
        onMouseEnter={() => setShowProfile(true)}
        onMouseLeave={() => setShowProfile(false)}
      >
        <div className="relative z-50">
          <motion.div
            whileHover={{ x: 10 }}
            className="cursor-pointer rounded-r-3xl border-y border-r border-zinc-200 bg-white px-4 py-10 text-[10px] font-black uppercase tracking-[0.5em] text-black shadow-2xl"
          >
            <span className="rotate-0 [writing-mode:vertical-rl]">PEGGTECH EST DISPONIBLE POUR VOS PROJETS</span>
          </motion.div>
        </div>

        <AnimatePresence>
          {showProfile && (
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="pointer-events-auto pl-4"
              style={{ width: 'max-content' }}
            >
              <ProfileCard
                name={personal.name}
                title="Solutions numériques et intelligence artificielle"
                description="PeggTech conçoit des solutions web, mobiles, logicielles, cloud et IA qui répondent à des besoins métiers concrets, de la conception à l'accompagnement."
                imageUrl={personal.avatar}
                githubUrl={personal.socialLinks.find((social) => social.platform === 'GitHub')?.url}
                linkedinUrl={personal.socialLinks.find((social) => social.platform === 'LinkedIn')?.url}
                instagramUrl={personal.socialLinks.find((social) => social.platform === 'Instagram')?.url}
                className="!max-w-4xl scale-[0.8] origin-left"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
