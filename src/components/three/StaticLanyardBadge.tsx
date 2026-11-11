'use client';

import Image from 'next/image';

/** Lightweight, always-visible rendering of PeggTech's actual contact badge. */
export function StaticLanyardBadge() {
    return (
        <div className="flex h-full w-full items-center justify-center">
            <div className="flex flex-col items-center">
                <div aria-hidden="true" className="h-7 w-px bg-gradient-to-b from-foreground/20 via-foreground/65 to-foreground/40" />
                <div aria-hidden="true" className="-mt-px mb-1 h-3 w-6 rounded-full border border-foreground/45 bg-background/80 shadow-sm" />
                <div className="relative w-[52vw] max-w-[12.5rem] overflow-hidden rounded-[1.25rem] border border-foreground/25 bg-[#080a06] shadow-[0_18px_60px_rgba(0,0,0,0.4)] md:w-56 md:max-w-none">
                    <div className="aspect-[1875/3200] overflow-hidden rounded-[inherit]">
                        <Image
                            src="/lanyard/peggtech-contact.svg"
                            alt="Badge de contact PeggTech"
                            width={3750}
                            height={4219}
                            unoptimized
                            draggable={false}
                            className="pointer-events-none absolute left-0 top-0 block h-auto w-[200%] max-w-none select-none"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
