import { gsap } from '../lib/gsap';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Signature headline reveal, then tiles fade + scale up from 0.92 → 1,
 * staggered. Deliberately not another clip-path wipe — About, Facilities,
 * and Personal Training all used that technique; six tiles doing it at
 * once here would be visual noise rather than a welcome repetition.
 *
 * @param {object} refs - section, headlineLines[], intro, tiles[]
 */
export function initGalleryReveal(refs) {
  const { section, headlineLines, intro, tiles } = refs;

  if (prefersReducedMotion()) {
    gsap.set([...headlineLines, intro], { opacity: 1, y: 0, yPercent: 0 });
    gsap.set(tiles, { opacity: 1, clearProps: 'transform' });
    return;
  }

  gsap.timeline({
    defaults: { ease: 'power3.out' },
    scrollTrigger: { trigger: section, start: 'top 75%', once: true },
  })
    .fromTo(
      headlineLines,
      { yPercent: 100 },
      { yPercent: 0, duration: 0.8, stagger: 0.1, ease: 'power4.out' }
    )
    .fromTo(intro, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 }, '-=0.45')
    .fromTo(
      tiles,
      { opacity: 0, scale: 0.92 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.7,
        stagger: 0.08,
        // Tiles get a CSS :hover zoom on their image — hand transform back
        // to the stylesheet once the entrance settles (same fix used for
        // Programs; safe here since nothing GSAP-driven touches the tile
        // wrapper again afterward).
        onComplete: () => gsap.set(tiles, { clearProps: 'transform' }),
      },
      '-=0.3'
    );
}
