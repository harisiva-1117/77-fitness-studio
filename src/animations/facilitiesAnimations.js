import { gsap } from '../lib/gsap';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Header uses the site's signature mask-line headline reveal (third
 * repetition — Hero, About, Programs, now this). Tiles reuse About's
 * clip-path wipe technique, staggered across the grid.
 *
 * Each tile has three nested layers so GSAP and CSS never fight over the
 * same `transform`: .tile-mask (clip-path wipe) > .tile-parallax (GSAP
 * owns this — entrance Ken Burns scale, then scroll parallax translateY)
 * > img (CSS owns this — :hover zoom only). Two different elements can
 * both hold a transform at once; one element cannot hold two competing
 * transform authors without the later write always winning.
 *
 * @param {object} refs - section, headlineLines[], intro, tileMasks[], tileParallax[]
 */
export function initFacilitiesReveal(refs) {
  const { section, headlineLines, intro, tileMasks, tileParallax } = refs;

  if (prefersReducedMotion()) {
    gsap.set([...headlineLines, intro], { opacity: 1, y: 0, yPercent: 0 });
    gsap.set(tileMasks, { clipPath: 'inset(0 0 0% 0)' });
    gsap.set(tileParallax, { scale: 1 });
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
      tileMasks,
      { clipPath: 'inset(0 0 100% 0)' },
      {
        clipPath: 'inset(0 0 0% 0)',
        duration: 1,
        stagger: 0.15,
        ease: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      '-=0.25'
    )
    .fromTo(
      tileParallax,
      { scale: 1.15 },
      { scale: 1, duration: 1.5, stagger: 0.15, ease: 'power2.out' },
      '<'
    );
}

/**
 * Small scroll-scrubbed drift on each tile's parallax layer — same depth
 * language as About/Hero, continuing to write to the same GSAP-owned
 * element the entrance animated (never the img the CSS :hover targets).
 */
export function initFacilitiesParallax(section, tileParallax) {
  if (prefersReducedMotion()) return () => {};

  const ctx = gsap.context(() => {
    tileParallax.forEach((el) => {
      if (!el) return;
      gsap.to(el, {
        yPercent: 6,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
      });
    });
  }, section);

  return () => ctx.revert();
}
