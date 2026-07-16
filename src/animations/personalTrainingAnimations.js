import { gsap } from '../lib/gsap';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Same signature mask-line headline as Hero/About/Programs/Facilities/
 * Equipment. Image uses About's clip-path wipe. Steps stagger in as a
 * numbered list — no hover interaction on any of these elements, so none
 * of the transform-conflict fixes documented elsewhere in this project
 * are needed here.
 *
 * @param {object} refs - section, headlineLines[], body, badge, mediaMask, mediaImage, steps[]
 */
export function initPersonalTrainingReveal(refs) {
  const { section, headlineLines, body, badge, mediaMask, mediaImage, steps } = refs;

  if (prefersReducedMotion()) {
    gsap.set([...headlineLines, body, badge, ...steps], { opacity: 1, y: 0, yPercent: 0 });
    gsap.set(mediaMask, { clipPath: 'inset(0 0 0% 0)' });
    gsap.set(mediaImage, { scale: 1 });
    return;
  }

  gsap.timeline({
    defaults: { ease: 'power3.out' },
    scrollTrigger: { trigger: section, start: 'top 72%', once: true },
  })
    .fromTo(
      headlineLines,
      { yPercent: 100 },
      { yPercent: 0, duration: 0.8, stagger: 0.1, ease: 'power4.out' }
    )
    .fromTo(body, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6 }, '-=0.45')
    .fromTo(
      steps,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.55, stagger: 0.1 },
      '-=0.3'
    )
    .fromTo(
      mediaMask,
      { clipPath: 'inset(0 0 100% 0)' },
      { clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      0.1
    )
    .fromTo(mediaImage, { scale: 1.15 }, { scale: 1, duration: 1.6, ease: 'power2.out' }, 0.1)
    .fromTo(badge, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 }, '-=0.5');
}

/** Gentle scroll parallax on the portrait — same depth language as About's image. */
export function initPersonalTrainingParallax(section, mediaImage) {
  if (prefersReducedMotion()) return () => {};

  const ctx = gsap.context(() => {
    gsap.to(mediaImage, {
      yPercent: 8,
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
    });
  }, section);

  return () => ctx.revert();
}
