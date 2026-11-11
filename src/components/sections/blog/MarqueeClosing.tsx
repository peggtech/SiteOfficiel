'use client';

import { motion } from 'framer-motion';
import { ArrowUpRight, Mail } from 'lucide-react';
import { LiquidOcean } from '@/components/ui/liquid-ocean';
import Link from 'next/link';
import { cn } from '@/lib/utils';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';

import { usePerformance } from '@/hooks/usePerformance';

export const MarqueeClosing = ({
    isLowPowerMode: parentLowPowerMode,
    brand = 'blog',
}: {
    isLowPowerMode?: boolean;
    brand?: 'blog' | 'peggtech';
}) => {
    const { theme, systemTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const [newsletterEmail, setNewsletterEmail] = useState('');
    const [newsletterState, setNewsletterState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
    const [newsletterMessage, setNewsletterMessage] = useState('');
    const { isMobile } = usePerformance();

    // Use isMobile to strictly limit CSS fallback to mobile devices only.
    // Desktop (even in low power mode) should try to render the effect as per user request.
    const showOcean = !isMobile;

    useEffect(() => {
        setMounted(true);
    }, []);

    const currentTheme = theme === 'system' ? systemTheme : theme;
    const isDark = currentTheme === 'dark';
    const networkColor = '199,255,89';
    const copy = brand === 'peggtech'
        ? {
            title: 'La lettre PeggTech',
            description: 'Inscrivez-vous pour recevoir nos conseils, nos analyses et les nouveautés numériques de PeggTech directement par e-mail.',
            emailPlaceholder: 'Votre adresse e-mail',
            action: 'S’inscrire',
            contact: 'Nous contacter',
            projects: 'Voir nos expertises',
        }
        : {
            title: 'Ready to Build?',
            description: "I'm always open to discussing product design work or partnership opportunities. Let's create something extraordinary together.",
            emailPlaceholder: 'Enter your email for updates...',
            action: 'Join',
            contact: 'Contact Me',
            projects: 'Voir les projets',
        };

    const handleNewsletterSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        setNewsletterState('sending');
        setNewsletterMessage('');

        try {
            const response = await fetch('/api/newsletter', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: newsletterEmail, website: formData.get('website') }),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || 'Inscription impossible pour le moment.');
            setNewsletterState('success');
            setNewsletterMessage(result.alreadySubscribed
                ? 'Cette adresse est déjà inscrite à la lettre PeggTech.'
                : 'Merci, votre inscription est confirmée. Un message de bienvenue arrive dans votre boîte mail.');
            setNewsletterEmail('');
        } catch (error) {
            setNewsletterState('error');
            setNewsletterMessage(error instanceof Error ? error.message : 'Une erreur est survenue. Réessayez dans un instant.');
        }
    };

    // Ocean Colors
    const oceanConfig = isDark ? {
        // Dark Mode: Deep Black Ocean with Cyan Accents
        bg: 0x000000,
        grid: 0x222222, // Increased visibility from 0x050505
        accent: 0xc7ff59,
        opacity: 0.4
    } : {
        // Light Mode: White Ocean for seamless blending
        bg: 0xffffff,
        grid: 0x9ca3af, // Darker grid for light mode (gray-400)
        accent: 0xc7ff59,
        opacity: 0.4 // Lowered from 0.6 to make wireframe lines much sharper and visible
    };

    if (!mounted) return null; // Prevent hydration mismatch

    return (
        // Added pb-32 to account for the overlay footer and position text lower
        <div className={cn(
            "relative w-full min-h-screen flex flex-col items-center justify-end overflow-hidden pb-32 md:pb-36 transition-colors duration-500",
            isDark ? "bg-black text-white" : "bg-background text-foreground"
        )}>

            {/* Background Ocean - Full Immersive */}
            <div className="absolute inset-0 z-0">
                {!showOcean ? (
                    <div className={cn("absolute inset-0 overflow-hidden transition-opacity duration-1000", isDark ? "bg-black" : "bg-white")}>
                        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: `radial-gradient(circle at 50% 120%, ${isDark ? '#c7ff59' : '#c7ff59'}, transparent)` }} />
                        <div
                            aria-hidden="true"
                            className="mobile-ocean-network absolute -inset-[12%] opacity-50"
                            style={{
                                backgroundImage: `linear-gradient(rgba(${networkColor}, .22) 1px, transparent 1px), linear-gradient(90deg, rgba(${networkColor}, .22) 1px, transparent 1px), linear-gradient(30deg, transparent 49.6%, rgba(${networkColor}, .18) 50%, transparent 50.4%), linear-gradient(150deg, transparent 49.6%, rgba(${networkColor}, .18) 50%, transparent 50.4%)`,
                                backgroundSize: '68px 52px, 68px 52px, 136px 104px, 136px 104px',
                                maskImage: 'linear-gradient(to bottom, transparent 0%, #000 18%, #000 82%, transparent 100%)',
                            }}
                        />
                    </div>
                ) : (
                    <LiquidOcean
                        key={isDark ? 'dark' : 'light'}
                        backgroundColor={oceanConfig.bg}
                        gridColor={oceanConfig.grid}
                        accentColor={oceanConfig.accent}
                        oceanSize={60}
                        oceanFragments={40}
                        waveAmplitude={isDark ? 0.8 : 0.5} // Calmer waves in light mode
                        waveSpeed={0.015}
                        showBoats={true}
                        boatCount={6}
                        boatSpread={20}
                        showWireframe={true}
                        showGrid={true}
                        oceanOpacity={oceanConfig.opacity}
                        isLowPowerMode={false}
                    />
                )}

                {/* Top Fade Only - Seamless Integration */}
                {/* Top Fade - Gradient Bridge from Page Background to Ocean */}
                <div className={cn(
                    "absolute top-0 left-0 w-full h-48 bg-gradient-to-b to-transparent pointer-events-none z-10",
                    isDark ? "from-black via-black/80" : "from-background via-background/80"
                )} />
            </div>

            {/* Main Content - Centered */}
            <div className="relative z-10 flex-1 flex flex-col items-center justify-center container px-6 py-20 text-center space-y-12">

                <motion.div
                    initial={!showOcean ? { opacity: 0 } : { opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: !showOcean ? 0.5 : 1, ease: [0.22, 1, 0.36, 1] }}
                    viewport={{ once: true }}
                    className="flex flex-col items-center gap-8 max-w-4xl mx-auto"
                >
                    <h2 className={cn(
                        "text-6xl md:text-8xl font-black tracking-tighter drop-shadow-2xl pb-4 leading-tight",
                        isDark ? "text-transparent bg-clip-text bg-gradient-to-b from-white to-white/60" : "text-foreground"
                    )}>
                        {copy.title}
                    </h2>

                    <p className={cn(
                        "text-xl md:text-2xl font-light leading-relaxed max-w-2xl drop-shadow-md pb-2",
                        isDark ? "text-white/70" : "text-muted-foreground font-medium"
                    )}>
                        {copy.description}
                    </p>

                    {/* Newsletter signup */}
                    <div className="w-full max-w-md mx-auto flex flex-col gap-6">
                        {brand === 'peggtech' ? (
                        <form onSubmit={handleNewsletterSubmit} className={cn(
                            "relative group flex items-center p-1.5 rounded-full border-2 transition-all duration-300",
                            isDark
                                ? "bg-white/5 border-white/10 backdrop-blur-md hover:border-lime-500/50 hover:shadow-[0_0_30px_rgba(199,255,89,0.1)]"
                                : "bg-card border-foreground/15 hover:border-lime-500/50 hover:shadow-[0_0_40px_rgba(199,255,89,0.15)] shadow-xl"
                        )}>
                            <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
                                <label htmlFor="newsletter-website">Laissez ce champ vide</label>
                                <input id="newsletter-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                            </div>
                            <div className={`pl-4 ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                                <Mail className="w-5 h-5" />
                            </div>
                            <input
                                type="email"
                                required
                                autoComplete="email"
                                value={newsletterEmail}
                                onChange={(event) => {
                                    setNewsletterEmail(event.target.value);
                                    setNewsletterMessage('');
                                    if (newsletterState !== 'idle') setNewsletterState('idle');
                                }}
                                placeholder={copy.emailPlaceholder}
                                aria-label="Votre adresse e-mail pour la newsletter PeggTech"
                                className={cn(
                                    "w-full bg-transparent border-none focus:ring-0 px-4 py-2 outline-none text-sm font-medium",
                                    isDark ? "text-white placeholder:text-white/40" : "text-foreground placeholder:text-muted-foreground"
                                )}
                            />
                            <button type="submit" disabled={newsletterState === 'sending'} className={cn(
                                "px-6 py-2.5 rounded-full text-sm font-black uppercase tracking-[0.15em] transition-all duration-500 hover:scale-105 active:scale-95 disabled:cursor-wait disabled:opacity-60 disabled:hover:scale-100",
                                isDark
                                    ? "bg-lime-500 text-black hover:bg-lime-400 hover:shadow-[0_0_20px_rgba(6,182,212,0.4)]"
                                    : "bg-foreground text-background hover:bg-primary shadow-xl shadow-primary/20"
                            )}>
                                {newsletterState === 'sending' ? 'Envoi…' : copy.action}
                            </button>
                        </form>
                        ) : (
                            <div className={cn(
                                "relative group flex items-center p-1.5 rounded-full border-2 transition-all duration-300",
                                isDark ? "bg-white/5 border-white/10 backdrop-blur-md" : "bg-card border-foreground/15 shadow-xl"
                            )}>
                                <div className={`pl-4 ${isDark ? 'text-gray-300' : 'text-gray-500'}`}><Mail className="w-5 h-5" /></div>
                                <input type="email" placeholder={copy.emailPlaceholder} className={cn("w-full bg-transparent border-none focus:ring-0 px-4 py-2 outline-none text-sm font-medium", isDark ? "text-white placeholder:text-white/40" : "text-foreground placeholder:text-muted-foreground")} />
                                <button type="button" className={cn("px-6 py-2.5 rounded-full text-sm font-black uppercase tracking-[0.15em]", isDark ? "bg-lime-500 text-black" : "bg-foreground text-background")}>{copy.action}</button>
                            </div>
                        )}

                        {brand === 'peggtech' && <p className={cn('text-xs leading-relaxed', isDark ? 'text-white/55' : 'text-foreground/60')}>
                            En cliquant sur « S’inscrire », vous acceptez de recevoir les nouvelles de PeggTech par e-mail.
                        </p>}

                        {brand === 'peggtech' && newsletterMessage && (
                            <p role={newsletterState === 'error' ? 'alert' : 'status'} className={cn('text-sm', newsletterState === 'error' ? (isDark ? 'text-red-300' : 'text-red-700') : (isDark ? 'text-white/75' : 'text-foreground/75'))}>
                                {newsletterMessage}
                            </p>
                        )}

                        {/* Secondary Navigation Links */}
                        {brand !== 'peggtech' && <div className="flex items-center justify-center gap-6 text-sm font-medium tracking-wide">
                            <Link href="/contact" className={cn(
                                "flex items-center gap-2 transition-colors",
                                isDark ? "text-white/50 hover:text-lime-400" : "text-muted-foreground hover:text-primary"
                            )}>
                                <span>{copy.contact}</span>
                                <ArrowUpRight className="w-3 h-3" />
                            </Link>
                            <Link href="/projects" className={cn(
                                "flex items-center gap-2 transition-colors",
                                isDark ? "text-white/50 hover:text-lime-400" : "text-muted-foreground hover:text-primary"
                            )}>
                                <span>{copy.projects}</span>
                                <ArrowUpRight className="w-3 h-3" />
                            </Link>
                        </div>}

                    </div>
                </motion.div>
            </div>
        </div >
    );
};

// Social Pill Component - Minimalist Glass
const SocialPill = ({ href, icon, label, isDark }: { href: string; icon: React.ReactNode; label: string; isDark: boolean }) => {
    return (
        <Link
            href={href}
            target="_blank"
            className={`
                group relative flex items-center gap-3 px-8 py-4 
                rounded-full backdrop-blur-md 
                transition-all duration-300 transform hover:-translate-y-1
                ${isDark
                    ? 'bg-white/5 hover:bg-white/10 border border-white/10 hover:border-lime-500/50 hover:shadow-[0_0_30px_rgba(199,255,89,0.15)]'
                    : 'bg-white/80 hover:bg-white border border-gray-900/20 hover:border-lime-600 hover:shadow-[0_0_30px_rgba(199,255,89,0.1)]'
                }
            `}
        >
            <span className={`transition-colors ${isDark ? 'text-gray-300 group-hover:text-lime-400' : 'text-gray-800 group-hover:text-lime-600'}`}>
                {icon}
            </span>
            <span className={`font-semibold tracking-wide ${isDark ? 'text-gray-200 group-hover:text-white' : 'text-gray-900 group-hover:text-black'}`}>
                {label}
            </span>
            <ArrowUpRight className={`w-4 h-4 opacity-0 group-hover:opacity-100 transition-all transform -translate-x-2 group-hover:translate-x-0 ${isDark ? 'text-gray-500 group-hover:text-lime-400' : 'text-gray-500 group-hover:text-lime-600'}`} />
        </Link>
    );
};
