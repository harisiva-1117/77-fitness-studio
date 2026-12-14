import { apiRequest } from './api';

export async function getPrograms() {
  const res = await apiRequest('/programs');
  return res?.data ?? [];
}
