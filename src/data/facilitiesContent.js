import { IMAGES } from './assets';

export const FACILITIES_CONTENT = {
  eyebrow: 'The facility',
  headlineLines: ['Every space', 'earns its place.'],
  intro: '12,000 sq ft, purpose-built across two floors — nothing here is filler.',
  zones: [
    {
      id: 'weight-floor',
      label: 'Free Weight Floor',
      copy: 'Power racks, platforms, and enough plates that you never wait for weight.',
      image: IMAGES['weightroom-skyline-night'],
      featured: true,
    },
    {
      id: 'reception',
      label: 'Reception & Lounge',
      copy: 'Check in, recover, and reset between sessions.',
      image: IMAGES['reception-lobby'],
    },
    {
      id: 'cardio-deck',
      label: 'Cardio Deck',
      copy: 'A full skyline view while you put in the work.',
      image: IMAGES['cardio-deck-skyline'],
    },
  ],
};
