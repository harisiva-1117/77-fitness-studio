import { IMAGES } from './assets';

/**
 * All Hero copy and structured content. Keeping this out of Hero.jsx means
 * copy edits never touch animation or markup code.
 */
export const HERO_CONTENT = {
  eyebrow: 'Premium performance training',
  // Each entry renders as its own mask-reveal line — see Hero.jsx.
  headlineLines: ['Discipline', 'is the difference.'],
  subheadline:
    'A private strength and performance studio for people who train like it matters — elite equipment, expert coaching, zero compromise.',
  primaryCta: { label: 'Reserve a tour', href: '#contact' },
  secondaryCta: { label: 'See membership', href: '#membership' },
  scrollHint: 'Scroll',
  stats: [
    { id: 'members', value: 500, suffix: '+', label: 'Active members' },
    { id: 'coaches', value: 12, suffix: '', label: 'Expert coaches' },
    { id: 'access', value: 24, suffix: '/7', label: 'Studio access' },
  ],
  background: IMAGES['weightroom-skyline-night'],
};
