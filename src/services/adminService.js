import { apiRequest, ApiError } from './api';
import { getValidSession } from './supabaseAuth';

/**
 * Authenticated admin API client. Every call attaches the Supabase access
 * token; the backend validates the JWT and the admin role, so this module is
 * only a convenience layer — never the authorization boundary.
 */

async function adminRequest(path, options = {}) {
  const session = await getValidSession();
  if (!session) {
    throw new ApiError('Your session has expired. Please sign in again.', { status: 401 });
  }

  try {
    return await apiRequest(path, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${session.accessToken}`,
      },
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      window.dispatchEvent(new CustomEvent('harisiva77:admin-unauthorized'));
      throw new ApiError('Your session has expired. Please sign in again.', { status: 401, data: error.data });
    }
    throw error;
  }
}

function body(payload) {
  return { method: 'POST', body: JSON.stringify(payload) };
}

// ---------- Dashboard ----------

export async function fetchDashboard() {
  const res = await adminRequest('/admin/dashboard');
  return res?.data ?? {};
}

// ---------- Contact messages ----------

export async function fetchContacts(status) {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  const res = await adminRequest(`/admin/contacts${query}`);
  return res?.data ?? [];
}

export async function updateContactStatus(id, status) {
  const res = await adminRequest(`/admin/contacts/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  return res?.data;
}

// ---------- Membership enquiries ----------

export async function fetchEnquiries(status) {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  const res = await adminRequest(`/admin/enquiries${query}`);
  return res?.data ?? [];
}

export async function updateEnquiryStatus(id, status) {
  const res = await adminRequest(`/admin/enquiries/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  return res?.data;
}

// ---------- Membership plans ----------

export async function fetchAdminPlans() {
  const res = await adminRequest('/admin/memberships');
  return res?.data ?? [];
}

export async function createPlan(payload) {
  const res = await adminRequest('/admin/memberships', body(payload));
  return res?.data;
}

export async function updatePlan(id, payload) {
  const res = await adminRequest(`/admin/memberships/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return res?.data;
}

export async function deletePlan(id) {
  const res = await adminRequest(`/admin/memberships/${id}`, { method: 'DELETE' });
  return res?.data;
}

// ---------- Programs ----------

export async function fetchAdminPrograms() {
  const res = await adminRequest('/admin/programs');
  return res?.data ?? [];
}

export async function createProgram(payload) {
  const res = await adminRequest('/admin/programs', body(payload));
  return res?.data;
}

export async function updateProgram(id, payload) {
  const res = await adminRequest(`/admin/programs/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return res?.data;
}

export async function deleteProgram(id) {
  const res = await adminRequest(`/admin/programs/${id}`, { method: 'DELETE' });
  return res?.data;
}

// ---------- Trainers ----------

export async function fetchAdminTrainers() {
  const res = await adminRequest('/admin/trainers');
  return res?.data ?? [];
}

export async function createTrainer(payload) {
  const res = await adminRequest('/admin/trainers', body(payload));
  return res?.data;
}

export async function updateTrainer(id, payload) {
  const res = await adminRequest(`/admin/trainers/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return res?.data;
}

export async function deleteTrainer(id) {
  const res = await adminRequest(`/admin/trainers/${id}`, { method: 'DELETE' });
  return res?.data;
}

// ---------- Testimonials ----------

export async function fetchAdminTestimonials() {
  const res = await adminRequest('/admin/testimonials');
  return res?.data ?? [];
}

export async function createTestimonial(payload) {
  const res = await adminRequest('/admin/testimonials', body(payload));
  return res?.data;
}

export async function updateTestimonial(id, payload) {
  const res = await adminRequest(`/admin/testimonials/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return res?.data;
}

export async function deleteTestimonial(id) {
  const res = await adminRequest(`/admin/testimonials/${id}`, { method: 'DELETE' });
  return res?.data;
}

// ---------- Settings ----------

export async function fetchSettings() {
  const res = await adminRequest('/admin/settings');
  return res?.data ?? [];
}

export async function saveSetting(settingKey, settingValue) {
  const res = await adminRequest('/admin/settings', body({ setting_key: settingKey, setting_value: settingValue }));
  return res?.data;
}
