/**
 * Site-wide brand/config constants. Copy, nav structure, and brand facts live
 * here so components do not hardcode reusable strings. Update this file for
 * rebranding or business-details changes.
 */

export const BRAND = {
  name: 'HARISIVA77 GYM',
  shortName: 'HARISIVA77',
  primaryWordmark: 'HARISIVA77',
  secondaryWordmark: 'GYM',
  // Kept for compatibility with existing components that render a split wordmark.
  numeral: 'HARISIVA77',
  wordmark: 'GYM',
  tagline: 'Train Hard. Stay Strong. Be Unstoppable.',
  loaderLine: 'PREMIUM PERFORMANCE TRAINING',
  description:
    'HARISIVA77 GYM is a premium strength and performance gym built for disciplined training, expert coaching, and real results.',
  email: 'hello@harisiva77gym.com',
  // Placeholder business contact details until real details are supplied.
  phone: '+91 90000 00000',
  phoneTel: '+919000000000',
  // Placeholder address until real business address is supplied.
  address: 'Address to be confirmed, Tamil Nadu, India',
  hours: 'Mon–Sat 5:00 AM–10:00 PM · Sun 6:00 AM–12:00 PM',
};

export const SITE = {
  locale: 'en-IN',
  currency: 'INR',
  currencySymbol: '₹',
  // Update to the real production domain before deployment.
  siteUrl: 'https://harisiva77gym.com',
  ogImage: '/images/weightroom-skyline-night.webp',
};

export const SEO = {
  title: 'HARISIVA77 GYM | Premium Strength & Performance Gym',
  description:
    'HARISIVA77 GYM — premium strength and performance training. Train hard, stay strong, and be unstoppable with expert coaching and elite facilities.',
  themeColor: '#050505',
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
