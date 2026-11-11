'use client';

import { motion, useReducedMotion, useScroll } from 'motion/react';

export function SiteReadingProgress() {
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();

  if (reducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[120] h-[2px] origin-left bg-primary shadow-[0_0_12px_rgba(199,255,89,.32)]"
      style={{ scaleX: scrollYProgress }}
    />
  );
}
