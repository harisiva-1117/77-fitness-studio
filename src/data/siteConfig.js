/**
 * Site-wide constants. Copy, nav structure, and brand facts live here so
 * no component ever hardcodes a string that another section might need
 * to reuse or that marketing may want to change later.
 */

export const BRAND = {
  name: '77 Fitness Studio',
  numeral: '77',
  wordmark: 'FITNESS STUDIO',
  tagline: 'Train with discipline. Train with power.',
  loaderLine: 'PREMIUM PERFORMANCE TRAINING',
};

// Populated section-by-section as each feature is approved and built.
// Kept here now so the Navbar (Feature 2) has a single list to render
// instead of a hardcoded set of <a> tags.
export const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Programs', href: '#programs' },
  { label: 'Facilities', href: '#facilities' },
  { label: 'Equipment', href: '#equipment' },
  { label: 'Personal Training', href: '#personal-training' },
  { label: 'Membership', href: '#membership' },
  { label: 'Contact', href: '#contact' },
];
