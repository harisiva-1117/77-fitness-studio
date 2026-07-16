import { gsap, ScrollTrigger } from '../lib/gsap';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function animateStatCounts(statValueEls) {
  statValueEls.forEach((el) => {
    if (!el) return;
    const target = Number(el.dataset.target);
    const proxy = { value: 0 };
    gsap.to(proxy, {
      value: target,
      duration: 1.4,
      ease: 'power2.out',
      onUpdate: () => {
        el.textContent = Math.round(proxy.value);
      },
    });
  });
}

/**
 * The Hero's opening sequence: eyebrow, then each headline line rising out
 * of its mask, then subheadline, CTAs, stat cards (with their numbers
 * counting up), then the scroll indicator. Triggered by PremiumLoader's
 * `onExitStart` — see App.jsx — so it plays in step with the loader's
 * panel-split rather than after it.
 *
 * @param {object} refs - eyebrow, headlineLines[], subheadline, ctaGroup,
 *   statCards[], statValues[], scrollIndicator
 */
export function playHeroEntrance(refs) {
  const {
    eyebrow,
    headlineLines,
    subheadline,
    ctaGroup,
    statCards,
    statValues,
    scrollIndicator,
  } = refs;

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  if (prefersReducedMotion()) {
    gsap.set([eyebrow, ...headlineLines, subheadline, ctaGroup, ...statCards, scrollIndicator], {
      opacity: 1,
      y: 0,
      yPercent: 0,
    });
    animateStatCounts(statValues);
    return tl;
  }

  tl.fromTo(eyebrow, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 })
    .fromTo(
      headlineLines,
      { yPercent: 100 },
      { yPercent: 0, duration: 0.9, stagger: 0.12, ease: 'power4.out' },
      '-=0.25'
    )
    .fromTo(subheadline, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7 }, '-=0.5')
    .fromTo(ctaGroup, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6 }, '-=0.45')
    .fromTo(
      statCards,
      { opacity: 0, y: 24 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.1,
        onStart: () => animateStatCounts(statValues),
      },
      '-=0.35'
    )
    .fromTo(scrollIndicator, { opacity: 0 }, { opacity: 1, duration: 0.5 }, '-=0.2');

  return tl;
}

/**
 * Scroll-scrubbed parallax: the background image drifts slower than the
 * page (classic depth cue) and the foreground content eases up and fades
 * as the Hero scrolls out of view. Returns a cleanup function.
 */
export function initHeroScrollEffects({ section, bg, content, scrollIndicator }) {
  if (prefersReducedMotion()) return () => {};

  const ctx = gsap.context(() => {
    gsap.to(bg, {
      yPercent: 16,
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: 0.6 },
    });

    gsap.to(content, {
      yPercent: -10,
      opacity: 0.25,
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: 0.6 },
    });

    gsap.to(scrollIndicator, {
      opacity: 0,
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top top', end: '25% top', scrub: true },
    });
  }, section);

  return () => ctx.revert();
}

/**
 * Cursor-driven parallax on the floating stat cards — each card drifts a
 * different amount toward the pointer for a subtle layered-depth feel.
 * Skipped on touch devices (no meaningful pointer) and reduced motion.
 */
export function initHeroPointerParallax(container, cards) {
  if (!container || prefersReducedMotion()) return () => {};
  if (typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches) return () => {};

  const setters = cards.filter(Boolean).map((el, i) => ({
    x: gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' }),
    y: gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' }),
    depth: (i + 1) * 5,
  }));

  const handleMove = (e) => {
    const rect = container.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    setters.forEach(({ x, y, depth }) => {
      x(relX * depth);
      y(relY * depth);
    });
  };

  container.addEventListener('pointermove', handleMove);
  return () => container.removeEventListener('pointermove', handleMove);
}

// Re-exported so a future ScrollTrigger.refresh() call (e.g. after fonts
// load and reflow section heights) has a single place to import it from.
export { ScrollTrigger };
