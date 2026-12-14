export const MEMBERSHIP_CONTENT = {
  eyebrow: 'Membership',
  headlineLines: ['Choose your', 'level of access.'],
  intro:
    "No contracts that trap you, no hidden fees — just a plan that matches how seriously you train.",
  // Provisional INR pricing for demo/commercial customization. Replace with real
  // business rates before launch. Values are stored as numeric INR amounts.
  tiers: [
    {
      id: 'foundation',
      name: 'Foundation',
      priceInr: 1499,
      billingPeriod: 'month',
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
      priceInr: 2499,
      billingPeriod: 'month',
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
      priceInr: 3999,
      billingPeriod: 'month',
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
  disclaimer:
    'Pricing shown is provisional in INR for demonstration — confirm actual HARISIVA77 GYM rates before publishing.',
};
