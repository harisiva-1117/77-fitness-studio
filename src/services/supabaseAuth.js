import { ApiError } from './api';

/**
 * Minimal Supabase Auth (GoTrue) client.
 *
 * Implemented with fetch instead of @supabase/supabase-js so the public site
 * bundle does not grow by ~120 kB just for the admin login. Tokens are kept in
 * sessionStorage (never localStorage) and cleared when the tab closes.
 */

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const STORAGE_KEY = 'harisiva77.admin.session';
const EXPIRY_MARGIN_MS = 30_000;

export function isAuthConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

function normalizeSession(payload) {
  if (!payload?.access_token) return null;
  const expiresIn = Number(payload.expires_in) || 3600;
  return {
    accessToken: payload.access_token,
    refreshToken: payload.refresh_token || '',
    expiresAt: Date.now() + expiresIn * 1000,
    user: {
      id: payload.user?.id || '',
      email: payload.user?.email || '',
    },
  };
}

function persist(session) {
  if (!session) {
    sessionStorage.removeItem(STORAGE_KEY);
    return null;
  }
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  return session;
}

export function getStoredSession() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.accessToken ? parsed : null;
  } catch {
    return null;
  }
}

async function authFetch(path, body) {
  let response;
  try {
    response = await fetch(`${SUPABASE_URL}/auth/v1${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Unable to reach Supabase Auth. Check your connection and configuration.');
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      data?.error_description || data?.msg || data?.error || 'Authentication failed. Check your credentials.';
    throw new ApiError(message, { status: response.status, data });
  }
  return data;
}

export async function signInWithPassword(email, password) {
  if (!isAuthConfigured()) {
    throw new ApiError(
      'Admin login is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in the frontend environment.'
    );
  }
  const payload = await authFetch('/token?grant_type=password', { email, password });
  return persist(normalizeSession(payload));
}

export async function refreshSession(session) {
  if (!session?.refreshToken || !isAuthConfigured()) return null;
  try {
    const payload = await authFetch('/token?grant_type=refresh_token', {
      refresh_token: session.refreshToken,
    });
    return persist(normalizeSession(payload));
  } catch {
    persist(null);
    return null;
  }
}

export async function signOut(session) {
  const current = session || getStoredSession();
  persist(null);
  if (current?.accessToken && isAuthConfigured()) {
    try {
      await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${current.accessToken}`,
        },
      });
    } catch {
      // Best-effort server-side logout; local session is already cleared.
    }
  }
}

export async function getValidSession() {
  const session = getStoredSession();
  if (!session) return null;
  if (session.expiresAt - EXPIRY_MARGIN_MS > Date.now()) return session;
  return refreshSession(session);
}
