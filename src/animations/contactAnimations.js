import { gsap } from '../lib/gsap';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Signature headline reveal + About's clip-path image wipe, plus a
 * staggered reveal of the form fields. No hover-transform on any of
 * these elements, so no transform-conflict handling is needed here.
 *
 * @param {object} refs - section, headlineLines[], body, mediaMask, mediaImage, infoItems[], formFields[]
 */
export function initContactReveal(refs) {
  const { section, headlineLines, body, mediaMask, mediaImage, infoItems, formFields } = refs;

  if (prefersReducedMotion()) {
    gsap.set([...headlineLines, body, ...infoItems, ...formFields], {
      opacity: 1,
      y: 0,
      yPercent: 0,
    });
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
      infoItems,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.08 },
      '-=0.3'
    )
    .fromTo(
      mediaMask,
      { clipPath: 'inset(0 0 100% 0)' },
      { clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      0.15
    )
    .fromTo(mediaImage, { scale: 1.15 }, { scale: 1, duration: 1.6, ease: 'power2.out' }, 0.15)
    .fromTo(
      formFields,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.07 },
      '-=0.6'
    );
}
