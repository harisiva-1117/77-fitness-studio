import gsap from 'gsap';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Smoothly tweens the *displayed* percentage toward the real, hook-reported
 * progress value. Real network progress arrives in uneven jumps (0 → 34 →
 * 100 as images resolve); this keeps the on-screen counter feeling like a
 * continuous, intentional count rather than a jumpy raw readout.
 */
export function tweenDisplayedProgress(proxy, target, onUpdate) {
  gsap.to(proxy, {
    value: target,
    duration: prefersReducedMotion() ? 0.01 : 0.6,
    ease: 'power2.out',
    onUpdate: () => onUpdate(proxy.value),
    overwrite: true,
  });
}

/**
 * The loader's exit choreography: numeral/label dissolve, progress bar
 * collapses, then the two background panels split apart to reveal the
 * hero underneath. Panels are two full-height <div>s stacked with
 * `overflow: hidden` on the root — see PremiumLoader.jsx markup.
 *
 * @param {object} refs - DOM refs: numeral, sublabel, barFill, barTrack, panelTop, panelBottom
 * @param {() => void} onComplete - called once the timeline fully resolves
 */
export function buildLoaderExitTimeline(refs, { onExitStart, onComplete } = {}) {
  const { numeral, sublabel, barTrack, panelTop, panelBottom } = refs;
  const fireExitStart = () => onExitStart?.();

  const tl = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    onComplete,
  });

  if (prefersReducedMotion()) {
    tl.to([numeral, sublabel, barTrack], { opacity: 0, duration: 0.2 })
      .call(fireExitStart)
      .to([panelTop, panelBottom], { opacity: 0, duration: 0.2 }, '<');
    return tl;
  }

  tl.to([numeral, sublabel], {
    opacity: 0,
    y: -16,
    duration: 0.45,
    stagger: 0.05,
  })
    .to(
      barTrack,
      {
        opacity: 0,
        scaleX: 0.6,
        duration: 0.4,
      },
      '<'
    )
    // Hero's entrance starts exactly here — while the panels are still
    // sliding away — so the two reveals read as one continuous motion.
    .call(fireExitStart)
    .to(
      panelTop,
      {
        yPercent: -100,
        duration: 1.1,
        ease: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      '+=0.05'
    )
    .to(
      panelBottom,
      {
        yPercent: 100,
        duration: 1.1,
        ease: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      '<'
    );

  return tl;
}

/**
 * Entrance for the numeral/label/bar on first mount — a quick, understated
 * reveal so the loader doesn't feel like it's popping in.
 */
export function buildLoaderEntranceTimeline(refs) {
  const { numeral, sublabel, barTrack } = refs;
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  if (prefersReducedMotion()) {
    tl.set([numeral, sublabel, barTrack], { opacity: 1 });
    return tl;
  }

  tl.fromTo(numeral, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7 })
    .fromTo(
      sublabel,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.6 },
      '-=0.4'
    )
    .fromTo(
      barTrack,
      { opacity: 0, scaleX: 0.85 },
      { opacity: 1, scaleX: 1, duration: 0.6 },
      '-=0.35'
    );

  return tl;
}
