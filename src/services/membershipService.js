import { apiRequest } from './api';

export async function getMemberships() {
  const res = await apiRequest('/memberships');
  return res?.data ?? [];
}

export async function submitMembershipEnquiry(payload) {
  const res = await apiRequest('/membership-enquiries', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}
