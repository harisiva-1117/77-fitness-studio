import { apiRequest } from './api';

export async function submitContactMessage(payload) {
  const res = await apiRequest('/contact', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}
