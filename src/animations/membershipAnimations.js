import { gsap } from '../lib/gsap';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Signature headline reveal (same technique used throughout), then the
 * pricing cards stagger in. The featured card has a permanent CSS
 * `transform: scale(...)` to sit visually above its neighbors — so, same
 * as Programs, the entrance's inline transform is cleared once it
 * finishes, handing the property back to the stylesheet. Safe here for
 * the same reason it was safe for Programs: nothing GSAP-driven touches
 * these cards again afterward.
 *
 * @param {object} refs - section, headlineLines[], intro, cards[]
 */
export function initMembershipReveal(refs) {
  const { section, headlineLines, intro, cards } = refs;

  if (prefersReducedMotion()) {
    gsap.set([...headlineLines, intro], { opacity: 1, y: 0, yPercent: 0 });
    gsap.set(cards, { opacity: 1, clearProps: 'transform' });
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
      { opacity: 0, y: 32 },
      {
        opacity: 1,
        y: 0,
        duration: 0.65,
        stagger: 0.12,
        onComplete: () => gsap.set(cards, { clearProps: 'transform' }),
      },
      '-=0.3'
    );
}
