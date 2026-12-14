import { apiRequest } from './api';

export async function getTestimonials() {
  const res = await apiRequest('/testimonials');
  return res?.data ?? [];
}
