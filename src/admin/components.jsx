import { useEffect } from 'react';

export function PageHeader({ title, subtitle, children }) {
  return (
    <header className="admin-page-header">
      <div>
        <h1>{title}</h1>
        {subtitle ? <p>{subtitle}</p> : null}
      </div>
      {children ? <div className="admin-page-header__actions">{children}</div> : null}
    </header>
  );
}

export function StatCard({ label, value, hint }) {
  return (
    <div className="admin-stat">
      <span className="admin-stat__label">{label}</span>
      <span className="admin-stat__value">{value ?? '—'}</span>
      {hint ? <span className="admin-stat__hint">{hint}</span> : null}
    </div>
  );
}

const TONES = {
  new: 'admin-badge--danger',
  read: 'admin-badge--muted',
  replied: 'admin-badge--ok',
  closed: 'admin-badge--muted',
  contacted: 'admin-badge--warn',
  converted: 'admin-badge--ok',
  active: 'admin-badge--ok',
  inactive: 'admin-badge--muted',
};

export function StatusBadge({ status }) {
  return <span className={`admin-badge ${TONES[status] || 'admin-badge--muted'}`}>{status}</span>;
}

export function LoadingState({ label = 'Loading…' }) {
  return (
    <div className="admin-state" role="status">
      <span className="admin-spinner" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="admin-state admin-state--error" role="alert">
      <p>{message || 'Something went wrong while loading this screen.'}</p>
      {onRetry ? (
        <button type="button" className="admin-btn admin-btn--ghost" onClick={onRetry}>
          Try again
        </button>
      ) : null}
    </div>
  );
}

export function EmptyState({ title, children }) {
  return (
    <div className="admin-state admin-state--empty">
      <h3>{title}</h3>
      {children ? <p>{children}</p> : null}
    </div>
  );
}

export function Modal({ title, onClose, children, footer }) {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="admin-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div
        className="admin-modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="admin-modal__head">
          <h2>{title}</h2>
          <button type="button" className="admin-modal__close" onClick={onClose} aria-label="Close dialog">
            &times;
          </button>
        </div>
        <div className="admin-modal__body">{children}</div>
        {footer ? <div className="admin-modal__footer">{footer}</div> : null}
      </div>
    </div>
  );
}

export function Field({ label, hint, children }) {
  return (
    <label className="admin-field">
      <span className="admin-field__label">{label}</span>
      {children}
      {hint ? <span className="admin-field__hint">{hint}</span> : null}
    </label>
  );
}

export function Notice({ tone = 'ok', children }) {
  if (!children) return null;
  return (
    <div className={`admin-notice admin-notice--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}
