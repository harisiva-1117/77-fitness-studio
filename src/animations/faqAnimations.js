import { gsap } from '../lib/gsap';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Signature headline reveal + item stagger. The accordion's open/close
 * itself is handled entirely in CSS (a `grid-template-rows: 0fr → 1fr`
 * transition — see FAQ.css) rather than GSAP, since that's a case CSS
 * already handles smoothly without measuring scrollHeight in JS.
 *
 * @param {object} refs - section, headlineLines[], intro, items[]
 */
export function initFaqReveal(refs) {
  const { section, headlineLines, intro, items } = refs;

  if (prefersReducedMotion()) {
    gsap.set([...headlineLines, intro, ...items], { opacity: 1, y: 0, yPercent: 0 });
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
      items,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.08 },
      '-=0.3'
    );
}
