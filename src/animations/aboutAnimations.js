import { gsap } from '../lib/gsap';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * One-time scroll-triggered reveal for the About section. Reuses the same
 * headline mask-line technique as the Hero — a deliberate repeat, not a
 * new motion vocabulary, so the two reveals read as the same site.
 *
 * @param {object} refs - section, headlineLines[], body, pillars[], mediaMask, mediaImage, caption
 */
export function initAboutReveal(refs) {
  const { section, headlineLines, body, pillars, mediaMask, mediaImage, caption } = refs;

  if (prefersReducedMotion()) {
    gsap.set([...headlineLines, body, ...pillars, caption], { opacity: 1, y: 0, yPercent: 0 });
    gsap.set(mediaMask, { clipPath: 'inset(0 0 0% 0)' });
    gsap.set(mediaImage, { scale: 1 });
    return;
  }

  const tl = gsap.timeline({
    defaults: { ease: 'power3.out' },
    scrollTrigger: { trigger: section, start: 'top 75%', once: true },
  });

  tl.fromTo(
    headlineLines,
    { yPercent: 100 },
    { yPercent: 0, duration: 0.8, stagger: 0.1, ease: 'power4.out' }
  )
    .fromTo(body, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6 }, '-=0.4')
    .fromTo(pillars, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.55, stagger: 0.1 }, '-=0.3')
    .fromTo(
      mediaMask,
      { clipPath: 'inset(0 0 100% 0)' },
      { clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      0.1
    )
    .fromTo(mediaImage, { scale: 1.15 }, { scale: 1, duration: 1.6, ease: 'power2.out' }, 0.1)
    .fromTo(caption, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 }, '-=0.6');
}

/**
 * Gentle scroll-scrubbed drift on the About image — same depth language as
 * the Hero's background parallax, at a smaller scale appropriate for a
 * section that isn't full-viewport.
 */
export function initAboutParallax(section, mediaImage) {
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
