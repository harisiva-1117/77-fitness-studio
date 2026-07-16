import { IMAGES } from './assets';

export const EQUIPMENT_CONTENT = {
  eyebrow: 'The equipment',
  headlineLines: ['Commercial-grade.', 'Zero shortcuts.'],
  intro:
    'From competition plates to precision cable stacks, every piece is chosen for how it performs under load — not how it looks in a photo.',
  image: IMAGES['equipment-cable-station'],
  specs: [
    {
      id: 'free-weights',
      label: 'Free Weights',
      copy: "Plates up to 50kg, dumbbells to 60kg — you won't run out of load.",
    },
    {
      id: 'cardio',
      label: 'Cardio',
      copy: 'Treadmills, bikes, and rowers with a skyline view built in.',
    },
    {
      id: 'machines',
      label: 'Machines',
      copy: 'Selectorized and cable stations for every push, pull, and press.',
    },
    {
      id: 'functional',
      label: 'Functional',
      copy: "Turf, sleds, and open floor space for work that doesn't fit a machine.",
    },
  ],
};
