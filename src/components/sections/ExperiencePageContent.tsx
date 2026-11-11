'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Image from "next/image";
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { Transition } from "@headlessui/react";
import {
    ChevronDown,
    Briefcase,
    GraduationCap,
    Users,
    ExternalLink,
    ArrowRight,
    Link2,
    Lightbulb,
    Boxes,
    BookOpen,
    Compass,
    Headphones,
    BrainCircuit,
    Workflow,
    Server,
    Database,
    Code2,
    Smartphone
} from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { portfolioData } from '@/data/portfolio';
import dynamic from 'next/dynamic';
import { Experience } from '@/types';

import ExperienceMarquee from './ExperienceMarquee';
import ExperienceStickyScroll from './ExperienceStickyScroll';
import { Timeline } from '@/components/ui/timeline';
import { InnovativeExperienceHero } from '@/components/sections/InnovativeExperienceHero';
import { DeferredMount } from '@/components/ui/DeferredMount';

type TabType = 'education' | 'journey';

const highlightContent = {
    education: {
        title: "Comprendre votre activité",
        highlight: "avant de choisir la technologie",
        description: "Chaque collaboration commence par l’écoute : comprendre vos utilisateurs, vos priorités et le résultat attendu."
    },
    journey: {
        title: "Lancée en 2026,",
        highlight: "PeggTech construit la suite avec vous",
        description: "Une entreprise numérique née pour transformer les idées en solutions utiles, de la première réflexion au déploiement."
    }
};

import { usePerformance } from '@/hooks/usePerformance';

import { getJourneyImages } from '@/app/actions/getJourneyImages';

const technologyBrands: Record<string, { slug: string; group: string }> = {
    'Next.js': { slug: 'nextdotjs', group: 'Framework web' },
    React: { slug: 'react', group: 'Interface web' },
    'Node.js': { slug: 'nodedotjs', group: 'Runtime JavaScript' },
    'Tailwind CSS': { slug: 'tailwindcss', group: 'Styles web' },
    Flutter: { slug: 'flutter', group: 'Applications mobiles' },
    'React Native': { slug: 'react', group: 'Applications mobiles' },
    Python: { slug: 'python', group: 'Langage' },
    FastAPI: { slug: 'fastapi', group: 'API Python' },
    PostgreSQL: { slug: 'postgresql', group: 'Base de données' },
    Linux: { slug: 'linux', group: 'Système' },
    Docker: { slug: 'docker', group: 'Conteneurs' },
    Cloudflare: { slug: 'cloudflare', group: 'Réseau & sécurité' },
    Laravel: { slug: 'laravel', group: 'Framework PHP' },
    PHP: { slug: 'php', group: 'Langage' },
    MySQL: { slug: 'mysql', group: 'Base de données' },
    Firebase: { slug: 'firebase', group: 'Services cloud' },
    Supabase: { slug: 'supabase', group: 'Services cloud' },
    'Google Cloud': { slug: 'googlecloud', group: 'Infrastructure cloud' },
    AWS: { slug: 'amazonaws', group: 'Infrastructure cloud' },
    Vercel: { slug: 'vercel', group: 'Déploiement' },
    n8n: { slug: 'n8n', group: 'Automatisation' },
    Make: { slug: 'make', group: 'Automatisation' },
    Twilio: { slug: 'twilio', group: 'Communication' },
    Stripe: { slug: 'stripe', group: 'Paiement' },
};

const practiceIcons: Record<string, typeof Lightbulb> = {
    Leadership: Users,
    Architecture: Boxes,
    Innovation: Lightbulb,
    Pédagogie: BookOpen,
    'Stratégie digitale': Compass,
    Support: Headphones,
    'API IA': BrainCircuit,
    'Modèles locaux': BrainCircuit,
    Évaluation: Compass,
    Monitoring: Workflow,
    Cloud: Server,
    Stratégie: Compass,
    Qualité: Lightbulb,
};

function SkillMark({ name, compact = false }: { name: string; compact?: boolean }) {
    const [imageFailed, setImageFailed] = useState(false);
    const brand = technologyBrands[name];
    const PracticeIcon = practiceIcons[name] ?? (name.toLowerCase().includes('mobile') ? Smartphone : name.toLowerCase().includes('donnée') ? Database : Code2);

    return (
        <span className={cn("flex shrink-0 items-center justify-center border border-border/70 bg-background/80 shadow-sm", compact ? "h-6 w-6 rounded-md p-1" : "h-9 w-9 rounded-lg p-2 transition-transform duration-300 group-hover/skill:scale-110")} aria-hidden="true">
            {brand && !imageFailed ? (
                <Image
                    src={`https://cdn.simpleicons.org/${brand.slug}`}
                    alt=""
                    width={compact ? 16 : 22}
                    height={compact ? 16 : 22}
                    unoptimized
                    onError={() => setImageFailed(true)}
                    className={compact ? "h-4 w-4 object-contain" : "h-[22px] w-[22px] object-contain"}
                />
            ) : (
                <PracticeIcon className={compact ? "h-4 w-4 text-primary" : "h-[19px] w-[19px] text-primary"} strokeWidth={1.8} />
            )}
        </span>
    );
}

function ExperienceHighlightSection({ type, isLowPowerMode }: { type: TabType; isLowPowerMode: boolean }) {
    const content = highlightContent[type];

    return (
        <div className="mt-6">
            <InnovativeExperienceHero
                type={type}
                title={content.title}
                highlight={content.highlight}
                description={content.description}
            />
        </div>
    );
}

interface TabItem {
    id: TabType;
    label: string;
    description: string;
}

import MagneticEffect from '@/components/ui/MagneticEffect';

function ExperienceTabSlider({ isLowPowerMode }: { isLowPowerMode: boolean }) {
    const contentRef = useRef<HTMLDivElement>(null);
    const [activeTab, setActiveTab] = useState<number>(1);
    const tabs: TabItem[] = [
        { id: 'education', label: 'Notre méthode', description: 'Nous clarifions le besoin, définissons une réponse adaptée, puis avançons avec vous jusqu’à la mise en ligne et au-delà.' },
        { id: 'journey', label: 'Notre histoire', description: 'Lancée en 2026, PeggTech accompagne les organisations de la première idée jusqu’au déploiement et à l’évolution de leurs solutions numériques.' },
    ];

    const heightFix = () => {
        if (contentRef.current && contentRef.current.parentElement)
            contentRef.current.parentElement.style.height = `${contentRef.current.clientHeight}px`;
    };

    useEffect(() => {
        heightFix();
    }, [activeTab]);

    return (
        <div className="mb-12">
            {/* Testimonial-style Header with Hemisphere */}
            <div className="mx-auto mb-8 w-full max-w-5xl px-8 text-center sm:mb-10 sm:px-12">
                {/* Orb with Hemisphere Background */}
                <div className="relative h-28 sm:h-36">
                    <div className="pointer-events-none absolute top-0 left-1/2 h-[400px] w-[400px] -translate-x-1/2 before:absolute before:inset-0 before:-z-10 before:rounded-full before:bg-gradient-to-b before:from-lime-500/25 before:via-lime-500/5 before:via-25% before:to-lime-500/0 before:to-75% sm:h-[560px] sm:w-[560px]">
                        <div className="h-24 [mask-image:_linear-gradient(0deg,transparent,theme(colors.white)_20%,theme(colors.white))] sm:h-32">
                            {tabs.map((tab, index) => (
                                <Transition
                                    as="div"
                                    key={index}
                                    show={activeTab === index}
                                    className="absolute inset-0 -z-10 h-full flex items-center justify-center"
                                    enter="transition ease-out duration-700 order-first"
                                    enterFrom="opacity-0 -rotate-[60deg]"
                                    enterTo="opacity-100 rotate-0"
                                    leave="transition ease-out duration-700"
                                    leaveFrom="opacity-100 rotate-0"
                                    leaveTo="opacity-0 rotate-[60deg]"
                                >
                                    <div className="relative top-8 sm:top-11 w-12 h-12 rounded-full bg-gradient-to-br from-lime-300 to-lime-500 shadow-lg shadow-lime-500/30" />
                                </Transition>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Description Text */}
                <div className="mb-6 transition-all delay-300 duration-150 ease-in-out sm:mb-9 min-h-[100px]">
                    <div className="relative flex flex-col" ref={contentRef}>
                        {tabs.map((tab, index) => (
                            <Transition
                                key={index}
                                show={activeTab === index}
                                enter="transition ease-out duration-300 delay-150 relative"
                                enterFrom="opacity-0 blur-sm translate-y-4"
                                enterTo="opacity-100 blur-0 translate-y-0"
                                leave="transition ease-in duration-150 absolute top-0 left-0 w-full"
                                leaveFrom="opacity-100 blur-0 translate-y-0"
                                leaveTo="opacity-0 blur-sm -translate-y-4"
                                beforeEnter={() => heightFix()}
                            >
                                <div className="px-4 text-xl font-bold text-foreground sm:px-0 sm:text-2xl lg:text-3xl">
                                    &ldquo;{tab.description}&rdquo;
                                </div>
                            </Transition>
                        ))}
                    </div>
                </div>

                {/* Tab Buttons - Horizontal Scroll on Mobile, Centered on Tablet+ */}
                <div className="flex flex-nowrap sm:flex-wrap justify-start sm:justify-center gap-2 overflow-x-auto py-4 hide-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
                    {tabs.map((tab, index) => (
                        <MagneticEffect key={index}>
                            <button
                                className={`group m-1.5 inline-flex justify-center items-center gap-2.5 rounded-full px-5 py-2.5 text-sm whitespace-nowrap shadow-sm transition-all duration-300 ease-out focus-visible:ring focus-visible:ring-lime-300 focus-visible:outline-none sm:px-6 sm:py-3 sm:text-base hover:-translate-y-1 hover:shadow-lg ${activeTab === index
                                    ? "bg-lime-500 text-white shadow-lime-500/25"
                                    : "bg-white dark:bg-neutral-800/80 backdrop-blur-sm text-lime-900 dark:text-lime-100 hover:bg-lime-50 dark:hover:bg-neutral-700/80 border border-transparent dark:border-white/5"
                                    }`}
                                onClick={() => {
                                    setActiveTab(index);
                                }}
                            >
                                {tab.id === 'education' && <GraduationCap className="w-5 h-5 transition-transform group-hover:scale-110" />}
                                {tab.id === 'journey' && <Briefcase className="w-5 h-5 transition-transform group-hover:scale-110" />}
                                <span className="font-medium">{tab.label}</span>
                            </button>
                        </MagneticEffect>
                    ))}
                </div>
            </div>

            {/* Tab Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <AnimatePresence mode="wait">
                    {/* Education Tab */}
                    {activeTab === 0 && (
                        <motion.div
                            key="education"
                            initial={{ opacity: 0, y: isLowPowerMode ? 0 : 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: isLowPowerMode ? 0 : -20 }}
                            transition={{ duration: 0.4 }}
                        >
                            <ExperienceStickyScroll />
                            <div className="pb-[clamp(24px,5vh,56px)]" />
                            <ExperienceHighlightSection type="education" isLowPowerMode={isLowPowerMode} />
                        </motion.div>
                    )}

                    {/* Journey Tab */}
                    {activeTab === 1 && (
                        <motion.div
                            key="journey"
                            initial={{ opacity: 0, y: isLowPowerMode ? 0 : 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: isLowPowerMode ? 0 : -20 }}
                            transition={{ duration: 0.4 }}
                        >
                            <motion.section
                                initial={{ opacity: 0, y: isLowPowerMode ? 0 : 24 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.55, ease: 'easeOut' }}
                                className="mb-10 overflow-hidden rounded-3xl border border-lime-400/20 bg-gradient-to-br from-neutral-950 via-neutral-950 to-[#11130d] p-7 shadow-[0_24px_80px_-48px_rgba(199,255,89,0.12)] sm:p-10"
                            >
                                <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                                    <div className="max-w-3xl">
                                        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-lime-300">Notre histoire · PeggTech</p>
                                        <h2 className="mb-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Une aventure lancée en 2026.</h2>
                                        <p className="text-base leading-7 text-neutral-300 sm:text-lg">
                                            Fondée par C. Karl KOUMBA et lancée en 2026, PeggTech est née d’une idée simple : créer des solutions numériques qui répondent à de vrais besoins. Depuis le cadrage du projet jusqu’à sa mise en ligne, l’équipe réunit conseil, conception et ingénierie pour aider les organisations à concrétiser leurs idées.
                                        </p>
                                        <p className="mt-4 text-sm leading-6 text-neutral-400 sm:text-base">
                                            Cette ambition s’exprime aujourd’hui dans le développement web et mobile, les logiciels métier, l’intelligence artificielle, l’automatisation et l’infrastructure cloud — avec un accompagnement qui se poursuit après le lancement.
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-4 border-t border-white/10 pt-6 md:flex-col md:border-l md:border-t-0 md:pl-8 md:pt-0">
                                        <span className="text-5xl font-semibold tracking-tighter text-white sm:text-6xl">2026</span>
                                        <span className="max-w-28 text-xs uppercase leading-5 tracking-[0.16em] text-lime-200/75">Lancement de PeggTech</span>
                                    </div>
                                </div>
                            </motion.section>
                            <ExperienceTimeline isLowPowerMode={isLowPowerMode} />
                            <div className="pb-[clamp(24px,5vh,56px)]" />
                            <ExperienceHighlightSection type="journey" isLowPowerMode={isLowPowerMode} />
                        </motion.div>
                    )}

                </AnimatePresence>
            </div>
        </div>
    );
}


import { SmoothScrollHero } from '@/components/sections/SmoothScrollHero';

export default function ExperiencePage() {
    const t = useTranslations('experience');
    const { isLowPowerMode } = usePerformance();

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="bg-background text-foreground relative"
        >
            {/* Smooth Scroll Hero Section */}
            <SmoothScrollHero />

            <DeferredMount>
                {/* 1. PeggTech ecosystem and technology partners */}
                <motion.div
                    initial={{ opacity: 0, y: isLowPowerMode ? 0 : 60 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
                    className="relative z-10 -mt-8 mb-10 w-full overflow-hidden pt-10 md:-mt-12"
                >
                    <ExperienceMarquee />
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: isLowPowerMode ? 0 : 60 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }}
                    className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10"
                >
                    {/* 2. Tab Slider Section (Testimonial-style UI) */}
                    <ExperienceTabSlider isLowPowerMode={isLowPowerMode} />
                </motion.div>
            </DeferredMount>
        </motion.div>
    );
}

const slugify = (text: string) => {
    return text
        .split('(')[0]
        .toLowerCase()
        .replace(/[^\w]/g, '');
};

const LinkPreviewCard = ({ url, title, id, logo }: { url: string; title?: string; id: string; logo?: string }) => {
    const domain = useMemo(() => {
        try {
            return new URL(url).hostname;
        } catch {
            return 'external-link.com';
        }
    }, [url]);

    return (
        <motion.a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            layoutId={`${id}-link-card-${url}`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="group relative flex flex-col justify-center p-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl h-24 md:h-32 w-full overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-primary/30"
        >
            <div className="flex items-center gap-4 relative z-10 w-full">
                <div className="flex-1 flex flex-col overflow-hidden">
                    <div className="flex items-center gap-2 mb-1 overflow-hidden">
                        <div className="p-1 rounded bg-primary/10 text-primary shrink-0">
                            <Link2 className="w-2.5 h-2.5" />
                        </div>
                        <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest truncate">{domain}</span>
                    </div>
                    <h4 className="text-xs font-bold text-neutral-900 dark:text-white line-clamp-1 leading-tight mb-0.5">
                        {title || "Ressource PeggTech"}
                    </h4>
                    <p className="text-[9px] text-neutral-500 line-clamp-2 leading-relaxed opacity-80">
                        Consulter la ressource et les informations disponibles sur {domain}.
                    </p>
                </div>
                {logo && (
                    <div className="shrink-0 w-12 h-12 md:w-16 md:h-16 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 overflow-hidden relative shadow-sm">
                        <Image src={logo} alt="Logo" fill className="object-contain" unoptimized loading="lazy" />
                    </div>
                )}
            </div>

            {/* Hover Overlay - LinkedIn Style */}
            <div className="absolute inset-0 bg-black/5 dark:bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
                <div className="w-10 h-10 rounded-full bg-black/80 dark:bg-white/90 flex items-center justify-center backdrop-blur-sm transform scale-90 group-hover:scale-100 transition-transform duration-300">
                    <ExternalLink className="w-5 h-5 text-white dark:text-black" />
                </div>
            </div>

            {/* Subtle background decoration */}
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors" />
        </motion.a>
    );
};

function TimelineGallery({ images, id, title, externalLink, logo }: { images: string[]; id: string; title?: string; externalLink?: string | string[]; logo?: string }) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [failedImages, setFailedImages] = useState<Set<number>>(new Set());
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const handleImageError = (index: number) => {
        setFailedImages(prev => new Set(prev).add(index));
    };

    const [verifiedImages, setVerifiedImages] = useState<string[]>([]);

    useEffect(() => {
        const checkImages = async () => {
            if (images.length > 0) {
                setVerifiedImages(images);
                return;
            }

            if (!title) {
                setVerifiedImages([]);
                return;
            }



            const baseSlug = slugify(title);

            try {
                const results = await getJourneyImages(baseSlug);
                setVerifiedImages(results);
            } catch (error) {
                console.error("Failed to verify images", error);
                setVerifiedImages([]);
            }
        };

        checkImages();
    }, [images, title]);

    const allImages = verifiedImages.map((src, i) => ({ src, index: i, type: 'image' as const }));
    const validImages = allImages.filter(img => !failedImages.has(img.index));

    const externalLinksArray = Array.isArray(externalLink) ? externalLink : (externalLink ? [externalLink] : []);

    const galleryItems = [
        ...validImages,
        ...externalLinksArray.map((link, idx) => ({ type: 'link' as const, src: link, index: validImages.length + idx }))
    ];

    const visibleItems = isExpanded ? galleryItems.slice(0, 4) : galleryItems.slice(0, 2);

    if (galleryItems.length === 0) return null;

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <AnimatePresence mode="popLayout">
                    {visibleItems.map((item) => (
                        item.type === 'image' ? (
                            <motion.div
                                key={`${id}-gallery-${item.index}`}
                                layoutId={`${id}-gallery-${item.index}`}
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.2 }}
                                onClick={() => setSelectedImage(item.src)}
                                className="relative h-24 md:h-32 w-full group rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 bg-neutral-100 dark:bg-neutral-800 cursor-zoom-in"
                            >
                                <Image
                                    src={item.src}
                                    alt={`Ressource visuelle PeggTech ${item.index}`}
                                    fill
                                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                                    unoptimized
                                    loading="lazy"
                                    onError={() => handleImageError(item.index)}
                                />
                            </motion.div>
                        ) : (
                            <LinkPreviewCard
                                key={`${id}-link-preview-${item.index}`}
                                url={item.src}
                                title={title}
                                id={id}
                                logo={logo}
                            />
                        )
                    ))}
                </AnimatePresence>
            </div>
            {galleryItems.length > 2 && (
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-primary transition-colors uppercase tracking-widest pl-1"
                >
                    {isExpanded ? (
                        <>Réduire <ChevronDown className="w-3 h-3 rotate-180" /></>
                    ) : (
                        <>+{galleryItems.length - 2} ressources <ChevronDown className="w-3 h-3" /></>
                    )}
                </button>
            )}

            {/* Lightbox Overlay */}
            {isMounted && createPortal(
                <AnimatePresence>
                    {selectedImage && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedImage(null)}
                            className="fixed inset-0 z-[9999] flex items-center justify-center cursor-zoom-out"
                        >
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="absolute inset-0 bg-black/80 backdrop-blur-md"
                            />
                            <motion.img
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.9, opacity: 0 }}
                                src={selectedImage}
                                alt="Aperçu agrandi"
                                className="relative max-w-[90vw] max-h-[85vh] w-auto h-auto object-contain rounded-2xl shadow-2xl ring-1 ring-white/10"
                                onClick={(e) => e.stopPropagation()}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body
            )}
        </div>
    );
}

function ExperienceTimeline({ isLowPowerMode }: { isLowPowerMode: boolean }) {
    const experiences = portfolioData.experiences;
    const t = useTranslations('experience');

    const groupedExperiences = useMemo(() => {
        const groups: { [key: string]: Experience[] } = {};

        const sortedAll = [...experiences].sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());

        sortedAll.forEach(exp => {
            const year = new Date(exp.startDate).getFullYear().toString();
            if (!groups[year]) {
                groups[year] = [];
            }
            groups[year].push(exp);
        });

        return Object.keys(groups)
            .sort((a, b) => parseInt(b) - parseInt(a))
            .map(year => ({
                title: year,
                experiences: groups[year]
            }));
    }, [experiences]);

    const timelineData = groupedExperiences.map(group => ({
        title: group.title,
        content: (
            <div className="space-y-12">
                {group.experiences.map((exp) => {
                    const logoSrc = exp.logo || "";
                    const needsInvertInDarkMode = logoSrc.includes("McKinsey") || 
                                                logoSrc.includes("TelkomUniversity") || 
                                                logoSrc.includes("softagelogo") || 
                                                logoSrc.includes("dinas-pangan") ||
                                                logoSrc.includes("yotlogo") ||
                                                logoSrc.includes("youth-ranger") ||
                                                logoSrc.includes("aiesec") ||
                                                logoSrc.includes("microsot") ||
                                                logoSrc.includes("dicoding") ||
                                                logoSrc.includes("cisometric");
                    
                    const needsWhiteBgRemovalInDarkMode = logoSrc.includes("logobei") || logoSrc.includes("birulangit");
                    const needsInvertInLightMode = logoSrc.includes("flyrank") || logoSrc.includes("FlyRank");

                    let specificClasses = "";
                    if (needsInvertInDarkMode) specificClasses = "dark:invert";
                    if (needsWhiteBgRemovalInDarkMode) specificClasses = "dark:invert dark:hue-rotate-180";
                    if (needsInvertInLightMode) specificClasses = "invert dark:invert-0";

                    return (
                    <div key={exp.id} className="relative pl-8 border-l-2 border-neutral-200 dark:border-neutral-800 group/timeline">
                        <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-neutral-200 dark:bg-neutral-800 border-2 border-white dark:border-black" />

                        {/* HOVER LOGO ON THE LEFT */}
                        {exp.logo && (
                            <div className="absolute top-0 right-full mr-6 w-32 h-10 md:w-40 md:h-16 opacity-0 group-hover/timeline:opacity-100 transition-all duration-300 pointer-events-none flex items-center justify-end -translate-x-4 group-hover/timeline:translate-x-0 hidden md:flex">
                                <div className="relative w-full h-full">
                                    <Image 
                                        src={exp.logo} 
                                        alt={`${exp.company} Logo`} 
                                        fill 
                                        unoptimized
                                        className={`object-contain object-right ${specificClasses}`}
                                    />
                                </div>
                            </div>
                        )}

                        <div className="mb-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div>
                                <h3 className="text-xl font-bold text-neutral-900 dark:text-white leading-tight">
                                    {exp.position}
                                </h3>
                                <p className="text-lg font-medium text-primary">
                                    {exp.company}
                                </p>
                            </div>
                            <div className="flex flex-col sm:items-end gap-2">
                                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 bg-neutral-100 dark:bg-neutral-900 px-2 py-1 rounded w-fit">
                                    {formatDate(exp.startDate)} - {exp.endDate ? formatDate(exp.endDate) : t('present')}
                                </span>
                            </div>
                        </div>

                        <p className="text-neutral-600 dark:text-neutral-300 mb-6 leading-relaxed text-sm md:text-base text-justify">
                            {exp.description}
                        </p>

                        {exp.responsibilities && (
                            <ul className="mb-8 space-y-3">
                                {exp.responsibilities.slice(0, 3).map((resp, i) => (
                                    <li key={i} className="flex items-start gap-2.5 text-xs md:text-sm text-neutral-500 dark:text-neutral-400 text-justify">
                                        <div className="w-1.5 h-1.5 rounded-full bg-primary/40 mt-1.5 shrink-0" />
                                        <span>{resp}</span>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <div className="flex flex-wrap gap-2 mb-8">
                            {exp.skills.map((skill, i) => (
                                <span key={i} className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider pl-1 pr-3 py-1 rounded-lg bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-white transition-all duration-300 hover:-translate-y-0.5 cursor-default shadow-sm hover:shadow-md">
                                    <SkillMark name={skill} compact />
                                    {skill}
                                </span>
                            ))}
                        </div>

                        {/* Expandable Gallery Component */}
                        <TimelineGallery
                            images={exp.galleryImages || []}
                            id={exp.id}
                            title={exp.position}
                            externalLink={exp.externalLink}
                            logo={exp.logo}
                        />
                    </div>
                );
                })}
            </div>
        )
    }));

    return (
        <div className="w-full">
            <Timeline data={timelineData} />
        </div>
    );
}
