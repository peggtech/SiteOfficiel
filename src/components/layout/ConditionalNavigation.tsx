'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Navbar, Footer } from '@/components/layout';
import { BackToTop } from '@/components/ui/BackToTop';
import { SiteReadingProgress } from '@/components/layout/SiteReadingProgress';

export function ConditionalNavigation({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [mounted, setMounted] = useState(false);

    const segments = pathname?.split('/').filter(Boolean) || [];
    const projectsIndex = segments.indexOf('projects');
    const isProjectDetail = projectsIndex !== -1 && segments.length > projectsIndex + 1;
    const blogIndex = segments.indexOf('blog');
    const isBlogDetail = blogIndex !== -1 && segments.length > blogIndex + 1;
    const isAdminArea = segments[0] === 'sa_pt';
    const showSiteProgress = !isAdminArea;

    useEffect(() => {
        setMounted(true);
    }, []);

    // Default to true for SSR to match the most common initial state,
    // but only actually render the conditional logic once mounted to avoid mismatches.
    const useFullLayout = !(isProjectDetail || isBlogDetail || isAdminArea || segments[0] === 'connexion-administration');

    if (!mounted) {
        return <>{children}</>;
    }

    return (
        <div
            className={useFullLayout ? "relative min-h-screen flex flex-col" : "contents"}
        >
            {showSiteProgress && <SiteReadingProgress />}
            {useFullLayout && <Navbar />}
            <div className={useFullLayout ? "flex-1 relative" : "contents"}>
                {children}
            </div>
            {useFullLayout && <Footer />}
            {useFullLayout && <BackToTop />}
        </div>
    );
}
