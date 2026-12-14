import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchDashboard } from '../services/adminService';
import { ApiError } from '../services/api';
import { getStoredSession, getValidSession, signInWithPassword, signOut } from '../services/supabaseAuth';
import { AdminAuthContext } from './authContext';

/**
 * Admin auth state machine:
 * signed-out -> checking -> authorized | forbidden | error
 *
 * The frontend gate is only UX. The FastAPI backend independently verifies
 * the JWT and the admin role on every /api/admin/* request.
 */
export function AdminAuthProvider({ children }) {
  const [session, setSession] = useState(() => getStoredSession());
  const [status, setStatus] = useState(() => (getStoredSession() ? 'checking' : 'signed-out'));
  const [error, setError] = useState('');

  const verify = useCallback(async () => {
    setStatus('checking');
    setError('');
    const current = await getValidSession();
    if (!current) {
      setSession(null);
      setStatus('signed-out');
      return;
    }
    setSession(current);
    try {
      await fetchDashboard();
      setStatus('authorized');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        await signOut(current);
        setSession(null);
        setStatus('signed-out');
      } else if (err instanceof ApiError && err.status === 403) {
        setStatus('forbidden');
      } else {
        setError(err?.message || 'Unable to verify the admin session.');
        setStatus('error');
      }
    }
  }, []);

  useEffect(() => {
    if (getStoredSession()) verify();
  }, [verify]);

  useEffect(() => {
    const onUnauthorized = async () => {
      await signOut();
      setSession(null);
      setStatus('signed-out');
      setError('Your session has expired. Please sign in again.');
    };
    window.addEventListener('harisiva77:admin-unauthorized', onUnauthorized);
    return () => window.removeEventListener('harisiva77:admin-unauthorized', onUnauthorized);
  }, []);

  const login = useCallback(
    async (email, password) => {
      setStatus('checking');
      setError('');
      try {
        const next = await signInWithPassword(email, password);
        setSession(next);
        await verify();
        return true;
      } catch (err) {
        setSession(null);
        setStatus('signed-out');
        setError(err?.message || 'Sign in failed.');
        return false;
      }
    },
    [verify]
  );

  const logout = useCallback(async () => {
    await signOut(session);
    setSession(null);
    setStatus('signed-out');
    setError('');
  }, [session]);

  const value = useMemo(
    () => ({ session, status, error, login, logout, retry: verify }),
    [session, status, error, login, logout, verify]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

