import { gsap } from '../lib/gsap';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function playMobileMenuOpen(overlayEl) {
  const links = overlayEl.querySelectorAll('.mobile-menu__link');
  const cta = overlayEl.querySelector('.mobile-menu__cta');
  const tl = gsap.timeline();

  if (prefersReducedMotion()) {
    tl.set(overlayEl, { autoAlpha: 1 });
    return tl;
  }

  tl.set(overlayEl, { autoAlpha: 1 })
    .fromTo(
      overlayEl,
      { clipPath: 'inset(0 0 100% 0)' },
      { clipPath: 'inset(0 0 0% 0)', duration: 0.6, ease: 'power3.inOut' }
    )
    .fromTo(
      links,
      { y: 40, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, ease: 'power3.out' },
      '-=0.25'
    )
    .fromTo(cta, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 }, '-=0.2');

  return tl;
}

export function playMobileMenuClose(overlayEl) {
  const tl = gsap.timeline();

  if (prefersReducedMotion()) {
    tl.set(overlayEl, { autoAlpha: 0 });
    return tl;
  }

  tl.to(overlayEl, {
    clipPath: 'inset(0 0 100% 0)',
    duration: 0.45,
    ease: 'power3.inOut',
  }).set(overlayEl, { autoAlpha: 0 });

  return tl;
}
