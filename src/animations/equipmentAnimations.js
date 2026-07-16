import { gsap } from '../lib/gsap';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Two independent reveals: the banner headline/intro (triggered off the
 * section itself) and the spec grid below it (triggered separately, off
 * its own container, since it enters the viewport later during scroll).
 *
 * @param {object} refs - section, headlineLines[], intro, specsContainer, specCards[]
 */
export function initEquipmentReveal(refs) {
  const { section, headlineLines, intro, specsContainer, specCards } = refs;

  if (prefersReducedMotion()) {
    gsap.set([...headlineLines, intro], { opacity: 1, y: 0, yPercent: 0 });
    gsap.set(specCards, { opacity: 1, clearProps: 'transform' });
    return;
  }

  gsap.timeline({
    defaults: { ease: 'power3.out' },
    scrollTrigger: { trigger: section, start: 'top 70%', once: true },
  })
    .fromTo(
      headlineLines,
      { yPercent: 100 },
      { yPercent: 0, duration: 0.8, stagger: 0.1, ease: 'power4.out' }
    )
    .fromTo(intro, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 }, '-=0.45');

  gsap.timeline({
    defaults: { ease: 'power3.out' },
    scrollTrigger: { trigger: specsContainer, start: 'top 88%', once: true },
  }).fromTo(
    specCards,
    { opacity: 0, y: 24 },
    {
      opacity: 1,
      y: 0,
      duration: 0.6,
      stagger: 0.1,
      // Spec cards get a CSS :hover lift — same clearProps handoff as
      // Programs cards. Safe here because nothing GSAP-driven touches
      // these elements again afterward (no ongoing parallax on them).
      onComplete: () => gsap.set(specCards, { clearProps: 'transform' }),
    }
  );
}

/**
 * Banner background parallax — same single-element pattern as the Hero
 * (no CSS :hover competes for this element's transform, so no layering
 * needed here, unlike the Facilities tiles).
 */
export function initEquipmentParallax(section, bannerImage) {
  if (prefersReducedMotion()) return () => {};

  const ctx = gsap.context(() => {
    gsap.to(bannerImage, {
      yPercent: 14,
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: 0.6 },
    });
  }, section);

  return () => ctx.revert();
}
