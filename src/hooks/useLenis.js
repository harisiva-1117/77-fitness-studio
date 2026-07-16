import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '../lib/gsap';

// Module-level so any component can trigger a scroll without prop-drilling
// the instance. Set by the single useLenis() call that lives in App.jsx.
let lenisInstance = null;

/**
 * Initializes Lenis once at the app root and syncs it to GSAP's ticker so
 * ScrollTrigger stays perfectly in step with the smoothed scroll position.
 * Skips entirely under prefers-reduced-motion, falling back to native
 * scrolling.
 */
export function useLenis() {
  const lenisRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenisInstance = lenis;
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisInstance = null;
    };
  }, []);

  return lenisRef;
}

/**
 * Scrolls to a target (selector string, element, or pixel offset) using the
 * active Lenis instance. Falls back to native scrollIntoView if Lenis isn't
 * running (reduced-motion users, or called before useLenis has mounted).
 */
export function scrollToTarget(target, options = {}) {
  if (lenisInstance) {
    lenisInstance.scrollTo(target, { offset: -80, duration: 1.2, ...options });
    return;
  }

  if (typeof target === 'string') {
    document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
  } else if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: 'smooth' });
  }
}
