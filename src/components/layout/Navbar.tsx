'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent, useReducedMotion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Menu, X, Focus, Home, Layers3, MessageCircle, Briefcase, FolderKanban, BookOpenText, ChevronDown } from 'lucide-react';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';

import CardNav from '@/components/ui/CardNav';
import { AnimatedThemeToggler } from '@/components/ui/animated-theme-toggler';
import { usePreloadState } from '@/components/ui/arc-preloader-hero';
import { motionTokens } from '@/lib/motion-tokens';

function Clock() {
    const [time, setTime] = useState<string>('');
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const updateTime = () => {
            const now = new Date();
            const h = String(now.getHours()).padStart(2, '0');
            const m = String(now.getMinutes()).padStart(2, '0');
            const s = String(now.getSeconds()).padStart(2, '0');
            setTime(`${h}:${m}:${s}`);
        };

        updateTime();
        const interval = setInterval(updateTime, 1000);
        return () => clearInterval(interval);
    }, []);

    if (!mounted) return <span className="font-mono text-xl md:text-2xl font-black opacity-0">00:00:00</span>;

    return (
        <span className="font-mono text-xl md:text-2xl font-black text-gradient tracking-widest hover:tracking-[0.2em] transition-all duration-300">
            {time}
        </span>
    );
}

// Sub-links for the "About" dropdown
// Sub-links for the "About" dropdown
const useNavItems = () => {
    const t = useTranslations('navigation.menu');
    return [
        {
            label: "Découvrir",
            links: [
                { label: 'Expertises', href: "/expertises", description: 'Nos domaines de compétence' },
                { label: t('skills'), href: "/skills", description: 'Les technologies mobilisées selon le projet' },
                { label: t('projects'), href: "/projects", description: t('projectsDesc') },
                { label: t('blog'), href: "/blog", description: t('blogDesc') },
            ]
        }
    ];
};

export function Navbar() {
    const t = useTranslations('navigation');
    const navItems = useNavItems();
    const { resolvedTheme } = useTheme();
    const pathname = usePathname();
    const { scrollY } = useScroll();

    const [isVisible, setIsVisible] = useState(true);
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isAboutExpanded, setIsAboutExpanded] = useState(false);
    const [lastScrollY, setLastScrollY] = useState(0);
    const [mounted, setMounted] = useState(false);
    const reduceMotion = useReducedMotion();
    const menuCloseRef = useRef<HTMLButtonElement>(null);
    const menuTriggerRef = useRef<HTMLButtonElement>(null);
    
    // Consume preload state directly from context
    const { isPreloading: isPreloadActive } = usePreloadState();

    const isDark = resolvedTheme === 'dark';
    const isAboutPage = ['/a-propos', '/experience', '/expertises', '/projects', '/blog', '/skills', '/gallery', '/resume'].some((route) => pathname === route || pathname.startsWith(route + '/'));

    useEffect(() => {
        setMounted(true);
    }, []);

    // Keep the page still while the drawer is open and return focus to its trigger.
    useEffect(() => {
        if (!isMenuOpen) return;
        const previousOverflow = document.body.style.overflow;
        const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        document.body.style.overflow = 'hidden';
        const focusFrame = requestAnimationFrame(() => menuCloseRef.current?.focus());
        return () => {
            cancelAnimationFrame(focusFrame);
            document.body.style.overflow = previousOverflow;
            previousFocus?.focus();
        };
    }, [isMenuOpen]);

    // Close menu on route change
    useEffect(() => {
        setIsMenuOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (isMenuOpen) {
            const hasActiveSubpage = ['/expertises', '/projects', '/blog'].some((href) => pathname === href || pathname.startsWith(`${href}/`));
            setIsAboutExpanded(hasActiveSubpage);
        }
    }, [isMenuOpen, pathname]);

    useMotionValueEvent(scrollY, 'change', (latest) => {
        if (isMenuOpen) return; // Don't hide navbar when menu is open

        const direction = latest > lastScrollY ? 'down' : 'up';
        setIsScrolled(latest > 50);

        if (direction === 'down' && latest > 100) {
            setIsVisible(false);
        } else {
            setIsVisible(true);
        }

        setLastScrollY(latest);
    });

    const toggleMenu = useCallback(() => {
        setIsMenuOpen((prev) => !prev);
    }, []);

    const closeMenu = useCallback(() => {
        setIsMenuOpen(false);
    }, []);

    const handleHomeClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>) => {
        if (pathname === '/') {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        closeMenu();
    }, [pathname, closeMenu]);

    // Animation variants
    const navVariants = {
        visible: { y: 0, opacity: 1 },
        hidden: { y: -100, opacity: 0 }
    };

    const mobileMenuLinks = [
        { label: t('home'), href: '/', icon: Home },
        { label: 'À propos', href: '/a-propos', icon: Briefcase },
        { label: t('contact'), href: '/contact', icon: MessageCircle },
    ];
    const aboutSubLinks = navItems.flatMap((category) => category.links)
        .filter((link) => link.href !== '/a-propos')
        .map((link) => ({
            ...link,
            icon: link.href === '/expertises' ? Layers3 : link.href === '/projects' ? FolderKanban : BookOpenText,
        }));
    const aboutSubpageActive = aboutSubLinks.some((link) => pathname === link.href || pathname.startsWith(`${link.href}/`));

    return (
        <>
            <motion.nav
                variants={navVariants}
                initial="hidden"
                animate={!isPreloadActive && (isVisible || isMenuOpen) ? 'visible' : 'hidden'}
                transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
                className="fixed top-0 left-0 right-0 z-[100]"
            >
                <div className="max-w-[1600px] mx-auto px-3 sm:px-6 md:px-12 lg:px-24 py-3 md:py-6">
                    <motion.div
                        className={cn(
                            'flex items-center justify-between transition-all duration-500 rounded-full',
                            isScrolled ? 'glass-strong px-3 sm:px-6 py-3' : 'py-2'
                        )}
                        layout
                    >
                        {/* Make the Clock a Link to Home */}
                        <Link href="/" className="relative group flex min-w-0 items-center gap-2 sm:gap-3" onClick={handleHomeClick}>
                            <Image src="/logo.svg" alt="PeggTech" width={40} height={40} className="h-10 w-10 object-contain transition-transform duration-300 group-hover:scale-110" priority />
                            <span className="hidden min-[380px]:block"><Clock /></span>
                        </Link>

                        {/* Desktop Navigation with CardNav */}
                        <div className="hidden lg:flex items-center gap-6">
                            {/* HOME */}
                            <Link
                                href="/"
                                onClick={handleHomeClick}
                                className={cn(
                                    'relative px-5 py-2 text-sm font-bold transition-all duration-300 rounded-full group',
                                    pathname === '/' ? 'bg-[#c7ff59] text-[#080a0b] shadow-[0_0_22px_rgba(199,255,89,.16)]' : 'text-muted-foreground hover:text-foreground'
                                )}
                            >
                                <span className="relative z-10">{t('home')}</span>
                            </Link>

            <Link
                href="/a-propos"
                className={cn(
                    'relative px-5 py-2 text-sm font-bold transition-all duration-300 rounded-full group',
                    isAboutPage ? 'bg-[#c7ff59] text-[#080a0b] shadow-[0_0_22px_rgba(199,255,89,.16)]' : 'text-muted-foreground hover:text-foreground'
                )}
            >
                <span className="relative z-10">À propos</span>
            </Link>

                            <CardNav
                                items={navItems}
                                theme={isDark ? 'dark' : 'light'}
                                pathname={pathname}
                            />

                            {/* CONTACT (Direct Link) */}
                            <Link
                                href="/contact"
                                className={cn(
                                    'relative px-5 py-2 text-sm font-bold transition-all duration-300 rounded-full group',
                                    pathname === '/contact' ? 'bg-[#c7ff59] text-[#080a0b] shadow-[0_0_22px_rgba(199,255,89,.16)]' : 'text-muted-foreground hover:text-foreground'
                                )}
                            >
                                <span className="relative z-10">{t('contact')}</span>
                            </Link>
                        </div>

                        {/* Controls */}
                        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 md:gap-3">
                            <motion.button
                                ref={menuTriggerRef}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="p-2 md:p-2.5 rounded-full bg-muted/80 hover:bg-muted transition-colors"
                                aria-label="Mode concentration"
                            >
                                <Link href="https://arfazrllworkspace.vercel.app/" target="_blank" rel="noopener noreferrer">
                                    <Focus className="w-4 h-4" />
                                </Link>
                            </motion.button>

                            <span className="px-2 py-1 text-xs font-bold text-muted-foreground" lang="fr" aria-label="Langue du site : français">FR</span>

                            {mounted && (
                                <AnimatedThemeToggler />
                            )}

                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={toggleMenu}
                                className="p-2 md:p-2.5 rounded-full bg-muted/80 hover:bg-muted transition-colors lg:hidden"
                                aria-label={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
                                aria-expanded={isMenuOpen}
                                aria-controls="site-mobile-menu"
                            >
                                <AnimatePresence mode="wait" initial={false}>
                                    <motion.div
                                        key={isMenuOpen ? 'close' : 'menu'}
                                        initial={{ rotate: -90, opacity: 0 }}
                                        animate={{ rotate: 0, opacity: 1 }}
                                        exit={{ rotate: 90, opacity: 0 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                                    </motion.div>
                                </AnimatePresence>
                            </motion.button>
                        </div>
                    </motion.div>
                </div>
            </motion.nav >

            {/* Mobile navigation drawer */}
            <AnimatePresence initial={false}>
                {isMenuOpen && (
                    <motion.div
                        key="mobile-menu"
                        id="site-mobile-menu"
                        className="fixed inset-0 z-[120] lg:hidden"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: motionTokens.duration.fast }}
                    >
                        <button
                            type="button"
                            className="absolute inset-0 bg-black/65"
                            onClick={closeMenu}
                            aria-label="Fermer le menu"
                        />
                        <motion.aside
                            role="dialog"
                            aria-modal="true"
                            aria-label="Menu PeggTech"
                            tabIndex={-1}
                            onKeyDown={(event) => {
                                if (event.key === 'Escape') {
                                    event.preventDefault();
                                    closeMenu();
                                    return;
                                }
                                if (event.key === 'Tab') {
                                    const focusable = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'));
                                    const first = focusable[0];
                                    const last = focusable[focusable.length - 1];
                                    if (!first || !last) return;
                                    if (event.shiftKey && document.activeElement === first) {
                                        event.preventDefault();
                                        last.focus();
                                    } else if (!event.shiftKey && document.activeElement === last) {
                                        event.preventDefault();
                                        first.focus();
                                    }
                                }
                            }}
                            initial={reduceMotion ? { opacity: 0 } : { x: '-100%' }}
                            animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
                            exit={reduceMotion ? { opacity: 0 } : { x: '-100%' }}
                            transition={{ duration: reduceMotion ? motionTokens.duration.fast : motionTokens.duration.normal, ease: motionTokens.easing.enter }}
                            className="relative flex h-full w-[min(88vw,360px)] flex-col border-r border-white/10 bg-[#090a09] text-white shadow-[20px_0_60px_rgba(0,0,0,.38)]"
                        >
                            <header className="flex items-center justify-between border-b border-white/[0.09] px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))]">
                                <Link href="/" onClick={handleHomeClick} className="flex min-h-11 items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c7ff59]">
                                    <Image src="/logo.svg" alt="" aria-hidden="true" width={36} height={36} className="h-9 w-9 object-contain" />
                                    <span className="text-[15px] font-semibold tracking-tight">PeggTech</span>
                                </Link>
                                <button
                                    ref={menuCloseRef}
                                    type="button"
                                    onClick={closeMenu}
                                    className="grid h-11 w-11 place-items-center rounded-full text-white/60 transition-colors hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c7ff59]"
                                    aria-label="Fermer le menu"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </header>

                            <nav aria-label="Navigation principale" className="flex-1 overflow-y-auto px-3 py-5">
                                <ul className="space-y-1">
                                    {mobileMenuLinks.slice(0, 2).map(({ label, href, icon: Icon }) => {
                                        const active = pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));
                                        return (
                                            <li key={href}>
                                                <Link
                                                    href={href}
                                                    onClick={href === '/' ? handleHomeClick : closeMenu}
                                                    aria-current={active ? 'page' : undefined}
                                                    className={cn(
                                                        'group relative flex min-h-12 items-center gap-3.5 rounded-lg px-3.5 text-[15px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#c7ff59]',
                                                        active ? 'bg-[#c7ff59]/[0.09] font-semibold text-white' : 'font-medium text-white/65 hover:bg-white/[0.045] hover:text-white'
                                                    )}
                                                >
                                                    {active && <span aria-hidden="true" className="absolute left-0 top-3 h-6 w-[3px] rounded-r-full bg-[#c7ff59]" />}
                                                    <Icon aria-hidden="true" className={cn('h-[18px] w-[18px] shrink-0 transition-colors', active ? 'text-[#c7ff59]' : 'text-white/45 group-hover:text-[#c7ff59]')} />
                                                    <span>{label}</span>
                                                </Link>
                                            </li>
                                        );
                                    })}
                                    <li>
                                        <details
                                            open={isAboutExpanded}
                                            onToggle={(event) => setIsAboutExpanded(event.currentTarget.open)}
                                        >
                                            <summary
                                                aria-controls="mobile-about-subpages"
                                                className={cn(
                                                    'group relative flex min-h-12 cursor-pointer list-none items-center gap-3.5 rounded-lg px-3.5 text-[15px] transition-colors [&::-webkit-details-marker]:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#c7ff59]',
                                                    aboutSubpageActive ? 'bg-[#c7ff59]/[0.09] font-semibold text-white' : 'font-medium text-white/65 hover:bg-white/[0.045] hover:text-white'
                                                )}
                                            >
                                                {aboutSubpageActive && <span aria-hidden="true" className="absolute left-0 top-3 h-6 w-[3px] rounded-r-full bg-[#c7ff59]" />}
                                                <Layers3 aria-hidden="true" className={cn('h-[18px] w-[18px] shrink-0 transition-colors', aboutSubpageActive ? 'text-[#c7ff59]' : 'text-white/45 group-hover:text-[#c7ff59]')} />
                                                <span className="flex-1">{navItems[0]?.label ?? 'À propos'}</span>
                                                <ChevronDown aria-hidden="true" className={cn('h-4 w-4 shrink-0 text-white/40 transition-transform', isAboutExpanded && 'rotate-180')} />
                                            </summary>
                                            <ul id="mobile-about-subpages" className="ml-[22px] mt-1 space-y-1 border-l border-white/[0.12] py-1 pl-3">
                                                {aboutSubLinks.map(({ label, href, icon: Icon }) => {
                                                    const active = pathname === href || pathname.startsWith(`${href}/`);
                                                    return (
                                                        <li key={href}>
                                                            <Link
                                                                href={href}
                                                                onClick={closeMenu}
                                                                aria-current={active ? 'page' : undefined}
                                                                className={cn(
                                                                    'flex min-h-11 items-center gap-3 rounded-md px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#c7ff59]',
                                                                    active ? 'font-semibold text-[#c7ff59]' : 'font-medium text-white/55 hover:bg-white/[0.04] hover:text-white'
                                                                )}
                                                            >
                                                                <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                                                                <span>{label}</span>
                                                            </Link>
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        </details>
                                    </li>
                                    {mobileMenuLinks.slice(2).map(({ label, href, icon: Icon }) => {
                                        const active = pathname === href || pathname.startsWith(`${href}/`);
                                        return (
                                            <li key={href}>
                                                <Link
                                                    href={href}
                                                    onClick={closeMenu}
                                                    aria-current={active ? 'page' : undefined}
                                                    className={cn(
                                                        'group relative flex min-h-12 items-center gap-3.5 rounded-lg px-3.5 text-[15px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#c7ff59]',
                                                        active ? 'bg-[#c7ff59]/[0.09] font-semibold text-white' : 'font-medium text-white/65 hover:bg-white/[0.045] hover:text-white'
                                                    )}
                                                >
                                                    {active && <span aria-hidden="true" className="absolute left-0 top-3 h-6 w-[3px] rounded-r-full bg-[#c7ff59]" />}
                                                    <Icon aria-hidden="true" className={cn('h-[18px] w-[18px] shrink-0 transition-colors', active ? 'text-[#c7ff59]' : 'text-white/45 group-hover:text-[#c7ff59]')} />
                                                    <span>{label}</span>
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </nav>

                            <footer className="space-y-3 border-t border-white/[0.09] px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                                <div className="flex items-center justify-between px-1 pt-1">
                                    <span className="text-xs text-white/35">Solutions numériques</span>
                                    {mounted && <AnimatedThemeToggler className="grid h-10 w-10 place-items-center rounded-full text-white/55 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c7ff59]" />}
                                </div>
                            </footer>
                        </motion.aside>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
