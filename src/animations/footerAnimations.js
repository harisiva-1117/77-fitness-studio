import { gsap } from '../lib/gsap';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The footer is a closing credits moment, not another feature section —
 * it gets one quiet fade/rise, not the signature headline mask-reveal
 * used everywhere else. Repeating that treatment an eighth time here
 * would read as habit, not intention.
 *
 * @param {object} refs - section, groups[] (brand block + each column + bottom bar)
 */
export function initFooterReveal(refs) {
  const { section, groups } = refs;

  if (prefersReducedMotion()) {
    gsap.set(groups, { opacity: 1, y: 0 });
    return;
  }

  gsap.fromTo(
    groups,
    { opacity: 0, y: 20 },
    {
      opacity: 1,
      y: 0,
      duration: 0.6,
      stagger: 0.08,
      ease: 'power3.out',
      scrollTrigger: { trigger: section, start: 'top 92%', once: true },
    }
  );
}
