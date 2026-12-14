import { IMAGES } from './assets';

/**
 * About section content. Pillar icons are referenced by key, not imported
 * here — keeps this file framework-agnostic; About.jsx maps key -> icon.
 */
import { BRAND } from './siteConfig';

export const ABOUT_CONTENT = {
  eyebrow: 'About the gym',
  headlineLines: ["Excellence isn't", 'an accident.'],
  body: `${BRAND.name} was built for people who take training seriously — not as a trend, but as a discipline. Every detail, from equipment selection to gym design, exists to remove friction between you and your best work.`,
  pillars: [
    {
      id: 'equipment',
      icon: 'equipment',
      label: 'Elite equipment',
      copy: "Commercial-grade machines and free weights, maintained to a standard most gyms don't bother with.",
    },
    {
      id: 'coaching',
      icon: 'coaching',
      label: 'Expert coaching',
      copy: 'Certified trainers who program around your goals, not a generic template.',
    },
    {
      id: 'design',
      icon: 'design',
      label: 'Considered design',
      copy: 'Every corner of the gym is built to feel as good as your workout.',
    },
  ],
  image: IMAGES['reception-lobby'],
  imageCaption: `Gym reception — ${BRAND.name}`,
};
