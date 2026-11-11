'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Code2, Layers3, Wrench } from 'lucide-react';
import { portfolioData } from '@/data/portfolio';

export function ProjectStats({ variant = 'projects' }: { isLowPowerMode?: boolean; variant?: 'projects' | 'expertises' }) {
    const reduceMotion = useReducedMotion();
    const stats = [
        { value: portfolioData.projects.length, label: variant === 'expertises' ? 'Offres de service' : 'Réalisations et offres', icon: Layers3 },
        { value: portfolioData.techStack.length, label: 'Technologies maîtrisées', icon: Code2 },
        { value: portfolioData.tools.length, label: 'Outils mobilisés', icon: Wrench },
    ];

    return (
        <section className="relative overflow-hidden bg-background py-16 sm:py-20 md:py-24">
            <div className="container-creative relative z-10 px-4 sm:px-6 md:px-8">
                <motion.header
                    initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="mb-12 max-w-3xl sm:mb-16"
                >
                    <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-primary">{variant === 'expertises' ? 'PeggTech · savoir-faire' : 'PeggTech · en chiffres'}</p>
                    <h2 className="text-balance text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl md:text-5xl">
                        {variant === 'expertises' ? <>Des compétences <span className="font-serif-elegant font-normal italic text-primary">au service de vos projets.</span></> : 'Un socle technique au service du concret.'}
                    </h2>
                    <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
                        {variant === 'expertises' ? 'Du cadrage à la mise en ligne, les bons outils et les bonnes compétences pour chaque besoin.' : 'Les solutions présentées et les technologies réellement référencées par PeggTech.'}
                    </p>
                </motion.header>

                <div className="grid border-y border-foreground/10 sm:grid-cols-3">
                    {stats.map(({ value, label, icon: Icon }, index) => (
                        <motion.div
                            key={label}
                            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-40px' }}
                            transition={{ duration: 0.45, delay: reduceMotion ? 0 : index * 0.08 }}
                            className="group flex items-center gap-5 border-b border-foreground/10 py-6 sm:border-b-0 sm:px-6 sm:py-8 sm:first:pl-0 sm:last:pr-0 sm:[&:not(:last-child)]:border-r"
                        >
                            <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-primary transition-transform duration-300 group-hover:-translate-y-1" strokeWidth={1.7} />
                            <div>
                                <p className="font-mono text-4xl font-medium tracking-[-0.06em] text-foreground sm:text-5xl">{String(value).padStart(2, '0')}</p>
                                <p className="mt-2 text-sm text-muted-foreground">{label}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
