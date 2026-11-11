'use client';

import { useEffect, useState } from 'react';

export function useFooterVisibility() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let footer: HTMLElement | null = null;
    let intersectionObserver: IntersectionObserver | null = null;
    let frame = 0;

    const updateVisibility = () => {
      if (!footer) {
        setVisible(false);
        return;
      }

      const bounds = footer.getBoundingClientRect();
      setVisible(bounds.bottom > 0 && bounds.top < window.innerHeight);
    };

    const syncFooter = () => {
      const nextFooter = document.querySelector<HTMLElement>('[data-floating-clearance-footer]');
      if (nextFooter === footer) {
        updateVisibility();
        return;
      }

      intersectionObserver?.disconnect();
      intersectionObserver = null;
      footer = nextFooter;

      if (!footer) {
        setVisible(false);
        return;
      }

      updateVisibility();

      intersectionObserver = new IntersectionObserver(updateVisibility);
      intersectionObserver.observe(footer);
    };

    const scheduleVisibilityUpdate = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateVisibility);
    };

    const mutationObserver = new MutationObserver(syncFooter);
    mutationObserver.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('scroll', scheduleVisibilityUpdate, { passive: true });
    window.addEventListener('resize', scheduleVisibilityUpdate, { passive: true });
    syncFooter();

    return () => {
      cancelAnimationFrame(frame);
      mutationObserver.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener('scroll', scheduleVisibilityUpdate);
      window.removeEventListener('resize', scheduleVisibilityUpdate);
    };
  }, []);

  return visible;
}
