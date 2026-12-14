import { apiRequest } from './api';

export async function getTrainers() {
  const res = await apiRequest('/trainers');
  return res?.data ?? [];
}
