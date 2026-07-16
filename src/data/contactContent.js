import { IMAGES } from './assets';

export const CONTACT_CONTENT = {
  eyebrow: 'Contact',
  headlineLines: ['Come see it', 'for yourself.'],
  body: "Book a tour, ask a question, or just tell us what you're training for. We'll get back to you within one business day.",
  image: IMAGES['exterior-night-facade'],
  info: [
    { id: 'address', icon: 'address', label: '42 Industrial Estate Road, Unit 3' },
    { id: 'hours', icon: 'hours', label: 'Mon–Fri 5am–11pm · Sat–Sun 6am–9pm' },
    { id: 'phone', icon: 'phone', label: '+1 (555) 019-7700' },
    { id: 'email', icon: 'email', label: 'hello@77fitnessstudio.com' },
  ],
  form: {
    fields: {
      name: { label: 'Name', type: 'text', autoComplete: 'name' },
      email: { label: 'Email', type: 'email', autoComplete: 'email' },
      phone: { label: 'Phone (optional)', type: 'tel', autoComplete: 'tel', required: false },
      message: { label: 'Message', type: 'textarea' },
    },
    submitLabel: 'Send message',
    successTitle: "Message sent.",
    successBody: "Thanks for reaching out — we'll get back to you within one business day.",
  },
  disclaimer:
    "This form is a working UI with no backend wired up yet — connect it to a real endpoint (e.g. a FastAPI route or a form service) before publishing. Address, hours, and phone shown are placeholders too.",
};
