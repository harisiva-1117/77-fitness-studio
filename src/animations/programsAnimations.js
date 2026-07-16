import { gsap } from '../lib/gsap';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * One-time scroll-triggered reveal: headline (same mask-line technique as
 * Hero/About), intro copy, nav arrows, then the carousel cards stagger in.
 *
 * @param {object} refs - section, headlineLines[], intro, navControls, cards[]
 */
export function initProgramsReveal(refs) {
  const { section, headlineLines, intro, navControls, cards } = refs;

  if (prefersReducedMotion()) {
    gsap.set([...headlineLines, intro, navControls], { opacity: 1, y: 0, yPercent: 0 });
    // Cards get hover-lift via CSS transform — leave no inline transform
    // behind (even at y:0) or it would permanently outrank the CSS rule.
    gsap.set(cards, { opacity: 1, clearProps: 'transform' });
    return;
  }

  gsap.timeline({
    defaults: { ease: 'power3.out' },
    scrollTrigger: { trigger: section, start: 'top 78%', once: true },
  })
    .fromTo(
      headlineLines,
      { yPercent: 100 },
      { yPercent: 0, duration: 0.8, stagger: 0.1, ease: 'power4.out' }
    )
    .fromTo(intro, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 }, '-=0.45')
    .fromTo(navControls, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5 }, '-=0.4')
    .fromTo(
      cards,
      { opacity: 0, y: 32 },
      {
        opacity: 1,
        y: 0,
        duration: 0.65,
        stagger: 0.12,
        // Cards get their own CSS :hover lift (translateY) — an inline
        // transform left behind by GSAP would always outrank that rule,
        // so hand the property back to the stylesheet once the intro ends.
        onComplete: () => gsap.set(cards, { clearProps: 'transform' }),
      },
      '-=0.3'
    );
}
