import { useState } from 'react';
import { BRAND } from '../data/siteConfig';
import { isAuthConfigured } from '../services/supabaseAuth';
import { useAdminAuth } from './useAdminAuth';

export default function AdminLogin() {
  const { login, status, error } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const configured = isAuthConfigured();
  const busy = status === 'checking';

  const handleSubmit = async (event) => {
    event.preventDefault();
    await login(email.trim(), password);
    setPassword('');
  };

  return (
    <div className="admin-login">
      <div className="admin-login__panel">
        <div className="admin-login__brand">
          <span className="admin-login__mark">H</span>
          <div>
            <strong>{BRAND.primaryWordmark}</strong>
            <span>{BRAND.secondaryWordmark} · Admin</span>
          </div>
        </div>

        <h1>Staff sign in</h1>
        <p className="admin-login__lead">
          Authorised staff only. This dashboard manages enquiries, messages, membership plans and site content.
        </p>

        {!configured ? (
          <div className="admin-alert admin-alert--warn">
            Supabase Auth is not configured. Set <code>VITE_SUPABASE_URL</code> and{' '}
            <code>VITE_SUPABASE_ANON_KEY</code> in the frontend environment, then restart the dev server.
          </div>
        ) : null}

        {error ? (
          <div className="admin-alert admin-alert--error" role="alert">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="admin-login__form">
          <label className="admin-field">
            <span className="admin-field__label">Email</span>
            <input
              type="email"
              name="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={busy || !configured}
            />
          </label>
          <label className="admin-field">
            <span className="admin-field__label">Password</span>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={busy || !configured}
            />
          </label>
          <button type="submit" className="admin-btn admin-btn--primary admin-login__submit" disabled={busy || !configured}>
            {busy ? 'Checking access…' : 'Sign in'}
          </button>
        </form>

        <a className="admin-login__back" href="/">
          ← Back to the public site
        </a>
      </div>

      <aside className="admin-login__aside" aria-hidden="true">
        <div className="admin-login__aside-inner">
          <p className="admin-login__tagline">{BRAND.tagline}</p>
          <p className="admin-login__note">
            {BRAND.name} operations dashboard. Access requires a Supabase account with the admin role.
          </p>
        </div>
      </aside>
    </div>
  );
}

