import { IMAGES } from './assets';

export const GALLERY_CONTENT = {
  eyebrow: 'Gallery',
  headlineLines: ['A closer', 'look inside.'],
  intro: 'A few frames from the floor — no stock photography, no staged smiles.',
  // "variant" controls the mosaic span (see Gallery.css): large = 2x2,
  // wide = 2x1, unset = 1x1. Two entries are candid phone photos (not
  // graded renders like the rest) and get the same duotone treatment
  // already used for gym-floor-training-session in Programs.
  tiles: [
    {
      id: 'community-day',
      image: IMAGES['gym-floor-community-day'],
      variant: 'large',
      treatment: 'duotone',
    },
    {
      id: 'weightroom',
      image: IMAGES['weightroom-skyline-night'],
      variant: 'wide',
    },
    {
      id: 'equipment',
      image: IMAGES['equipment-cable-station'],
    },
    {
      id: 'training-session',
      image: IMAGES['gym-floor-training-session'],
      treatment: 'duotone',
    },
    {
      id: 'cardio-deck',
      image: IMAGES['cardio-deck-skyline'],
      variant: 'wide',
    },
    {
      id: 'reception',
      image: IMAGES['reception-lobby'],
      variant: 'wide',
    },
  ],
};
