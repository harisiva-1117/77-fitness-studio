export const MEMBERSHIP_CONTENT = {
  eyebrow: 'Membership',
  headlineLines: ['Choose your', 'level of access.'],
  intro:
    "No contracts that trap you, no hidden fees — just a plan that matches how seriously you train.",
  tiers: [
    {
      id: 'foundation',
      name: 'Foundation',
      price: 99,
      desc: 'Full floor access for people who just want to train.',
      features: [
        'Full equipment access',
        'Standard hours (6am–9pm)',
        'Locker room & showers',
        'Free fitness assessment',
      ],
      cta: 'Get started',
    },
    {
      id: 'performance',
      name: 'Performance',
      price: 159,
      desc: 'Everything in Foundation, plus classes and extended access.',
      features: [
        'Everything in Foundation',
        'All group classes',
        'Extended hours (5am–11pm)',
        '2 guest passes / month',
        'Nutrition consultation',
      ],
      cta: 'Get started',
      featured: true,
      tag: 'Recommended',
    },
    {
      id: 'elite',
      name: 'Elite',
      price: 249,
      desc: 'Full access plus dedicated one-on-one coaching.',
      features: [
        'Everything in Performance',
        '4 personal training sessions / month',
        'Priority class booking',
        'Recovery suite access',
        'Unlimited guest passes',
      ],
      cta: 'Talk to an advisor',
    },
  ],
  disclaimer: 'Pricing shown is illustrative — confirm current rates before publishing.',
};
