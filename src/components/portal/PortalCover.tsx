'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export type PortalCoverPhoto = { src: string; alt: string; position?: string };

export const portalCoverPhotos: PortalCoverPhoto[] = [
  { src: '/assets/img/person/person-f-12.webp', alt: 'Portrait d’une collaboratrice PeggTech', position: 'center 38%' },
  { src: '/assets/img/person/person-m-13.webp', alt: 'Portrait d’un collaborateur PeggTech', position: 'center 54%' },
  { src: '/assets/img/person/person-f-9.webp', alt: 'Portrait d’une experte PeggTech', position: 'center 58%' },
  { src: '/assets/img/person/person-m-11.webp', alt: 'Portrait d’un expert PeggTech', position: 'center 53%' },
];

export function PortalCover({ children, photos = portalCoverPhotos, className = '', minHeight = '420px' }: { children: ReactNode; photos?: PortalCoverPhoto[]; className?: string; minHeight?: string }) {
  const [active, setActive] = useState(0);
  const reduceMotion = useReducedMotion();
  const photo = photos[active % photos.length];

  useEffect(() => {
    if (reduceMotion || photos.length < 2) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % photos.length), 6500);
    return () => window.clearInterval(timer);
  }, [photos.length, reduceMotion]);

  if (!photo) return null;

  return <section style={{ minHeight }} className={`relative isolate flex overflow-hidden text-white ${className}`}>
    <AnimatePresence initial={false} mode="sync">
      <motion.div key={photo.src} className="absolute inset-0 -z-20" initial={reduceMotion ? false : { opacity: 0, scale: 1.035 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 1.1, ease: 'easeInOut' }}>
        <Image src={photo.src} alt={photo.alt} fill priority={active === 0} sizes="100vw" className="object-cover" style={{ objectPosition: photo.position ?? 'center' }} />
      </motion.div>
    </AnimatePresence>
    <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#07090b]/80 via-[#07090b]/40 to-[#07090b]/5" />
    <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#07090b]/70 via-transparent to-[#07090b]/15" />
    <div className="relative z-10 flex w-full flex-col justify-end px-5 pb-12 pt-16 sm:px-9 sm:pb-14 lg:px-12">{children}</div>
    {photos.length > 1 && <div className="absolute bottom-5 right-5 z-20 flex items-center gap-2 sm:bottom-7 sm:right-9 lg:right-12" aria-label="Photos de couverture">
      {photos.map((item, index) => <button key={item.src} type="button" onClick={() => setActive(index)} aria-label={`Afficher la photo ${index + 1} sur ${photos.length}`} aria-pressed={index === active} className={`h-1.5 rounded-full transition-all duration-300 ${active === index ? 'w-8 bg-white' : 'w-1.5 bg-white/45 hover:bg-white/80'}`} />)}
    </div>}
  </section>;
}
