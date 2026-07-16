import { gsap } from '../lib/gsap';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Signature headline reveal, then quote cards fade + rise, staggered.
 * Cards have no CSS :hover transform in this section (a deliberate pause
 * from the lift/zoom pattern used elsewhere) — so there's no transform
 * handoff to manage here at all.
 *
 * @param {object} refs - section, headlineLines[], intro, cards[]
 */
export function initTestimonialsReveal(refs) {
  const { section, headlineLines, intro, cards } = refs;

  if (prefersReducedMotion()) {
    gsap.set([...headlineLines, intro, ...cards], { opacity: 1, y: 0, yPercent: 0 });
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
      cards,
      { opacity: 0, y: 28 },
      { opacity: 1, y: 0, duration: 0.6, stagger: 0.12 },
      '-=0.3'
    );
}
