import { IMAGES } from './assets';

export const PROGRAMS_CONTENT = {
  eyebrow: 'Training programs',
  headlineLines: ['Built around', 'how you train.'],
  intro:
    'Every program is coached, programmed, and periodized — not a class you show up to and hope for the best.',
  items: [
    {
      id: 'strength-power',
      title: 'Strength & Power',
      meta: '60 min · Barbell-based',
      copy: 'Progressive overload built around the big lifts — squat, bench, deadlift, press — coached for technique first, numbers second.',
      image: IMAGES['gym-floor-squat-rack'],
    },
    {
      id: 'conditioning',
      title: 'Conditioning',
      meta: '45 min · High intensity',
      copy: 'Interval-based work on the cardio deck, designed to build engine and burn fat without burning you out.',
      image: IMAGES['cardio-deck-skyline'],
    },
    {
      id: 'small-group',
      title: 'Small Group Training',
      meta: '50 min · Max 8 per session',
      copy: 'Coached sessions in groups small enough that your form still gets corrected and your effort still gets noticed.',
      image: IMAGES['gym-floor-training-session'],
      // Source photo is a candid phone shot, not a graded render like the
      // rest of the set — the README's asset map flagged this treatment
      // need up front.
      treatment: 'duotone',
    },
  ],
};
