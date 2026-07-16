import { IMAGES } from './assets';

export const PERSONAL_TRAINING_CONTENT = {
  eyebrow: 'Personal training',
  headlineLines: ['Your goals.', 'Our expertise.'],
  body: "No cookie-cutter programming. Every plan starts with an assessment and adapts every week based on how you're actually responding — not a template you were handed on day one.",
  image: IMAGES['trainer-portrait-flex'],
  badge: '1-on-1 · All levels',
  // A genuinely ordered sequence — numbering earns its place here, unlike
  // About's pillars, which are parallel, not sequential.
  steps: [
    {
      id: 'assessment',
      number: '01',
      title: 'Assessment',
      copy: 'Movement screening, goals, and constraints — before a single set is programmed.',
    },
    {
      id: 'program-design',
      number: '02',
      title: 'Program Design',
      copy: 'A plan built around your schedule, your body, and your goals — not a generic split.',
    },
    {
      id: 'coached-sessions',
      number: '03',
      title: 'Coached Sessions',
      copy: 'Every rep watched, every session adjusted in real time.',
    },
    {
      id: 'progress-reviews',
      number: '04',
      title: 'Progress Reviews',
      copy: 'Programming evolves every 4 weeks based on real data, not guesswork.',
    },
  ],
};
