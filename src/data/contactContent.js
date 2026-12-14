import { IMAGES } from './assets';
import { BRAND } from './siteConfig';

export const CONTACT_CONTENT = {
  eyebrow: 'Contact',
  headlineLines: ['Come see it', 'for yourself.'],
  body: "Book a tour, ask a question, or just tell us what you're training for. We'll get back to you within one business day.",
  image: IMAGES['exterior-night-facade'],
  info: [
    { id: 'address', icon: 'address', label: BRAND.address },
    { id: 'hours', icon: 'hours', label: BRAND.hours },
    { id: 'phone', icon: 'phone', label: BRAND.phone },
    { id: 'email', icon: 'email', label: BRAND.email },
  ],
  form: {
    fields: {
      name: { label: 'Name', type: 'text', autoComplete: 'name' },
      email: { label: 'Email', type: 'email', autoComplete: 'email' },
      phone: { label: 'Phone (optional)', type: 'tel', autoComplete: 'tel', required: false },
      plan: { label: 'Interested membership (optional)', type: 'select', required: false },
      message: { label: 'Message', type: 'textarea' },
    },
    submitLabel: 'Send message',
    submittingLabel: 'Sending...',
    successTitle: 'Message sent.',
    successBody: "Thanks for reaching out — we'll get back to you within one business day.",
    errorTitle: 'Message not sent.',
    errorBody: 'Something went wrong while sending your message. Please try again.',
  },
  disclaimer:
    'Contact details shown are placeholders until real HARISIVA77 GYM business details are confirmed. Form submissions are saved only when the backend and Supabase are configured.',
};
