import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  HiOutlineArrowRightOnRectangle,
  HiOutlineBars3,
  HiOutlineBolt,
  HiOutlineChatBubbleLeftRight,
  HiOutlineCog6Tooth,
  HiOutlineCreditCard,
  HiOutlineEnvelope,
  HiOutlineIdentification,
  HiOutlineSquares2X2,
  HiOutlineUserGroup,
  HiOutlineXMark,
} from 'react-icons/hi2';
import { BRAND } from '../data/siteConfig';
import { useAdminAuth } from './useAdminAuth';

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: HiOutlineSquares2X2, end: true },
  { to: '/admin/contacts', label: 'Contact messages', icon: HiOutlineEnvelope },
  { to: '/admin/enquiries', label: 'Membership enquiries', icon: HiOutlineChatBubbleLeftRight },
  { to: '/admin/memberships', label: 'Membership plans', icon: HiOutlineCreditCard },
  { to: '/admin/programs', label: 'Programs', icon: HiOutlineBolt },
  { to: '/admin/trainers', label: 'Trainers', icon: HiOutlineIdentification },
  { to: '/admin/testimonials', label: 'Testimonials', icon: HiOutlineUserGroup },
  { to: '/admin/settings', label: 'Gym settings', icon: HiOutlineCog6Tooth },
];

export default function AdminLayout() {
  const { session, logout } = useAdminAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className={`admin-shell${menuOpen ? ' admin-shell--open' : ''}`}>
      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand">
          <span className="admin-sidebar__mark">H</span>
          <div>
            <strong>{BRAND.primaryWordmark}</strong>
            <span>{BRAND.secondaryWordmark} Admin</span>
          </div>
        </div>

        <nav className="admin-sidebar__nav" aria-label="Admin sections">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `admin-nav-link${isActive ? ' admin-nav-link--active' : ''}`}
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar__footer">
          <a className="admin-sidebar__site-link" href="/" target="_blank" rel="noreferrer">
            View public site ↗
          </a>
          <button type="button" className="admin-sidebar__logout" onClick={logout}>
            <HiOutlineArrowRightOnRectangle aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <button
        type="button"
        className="admin-sidebar-backdrop"
        aria-label="Close navigation"
        onClick={() => setMenuOpen(false)}
      />

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="admin-topbar__menu"
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <HiOutlineXMark aria-hidden="true" /> : <HiOutlineBars3 aria-hidden="true" />}
          </button>
          <div className="admin-topbar__title">{BRAND.name} Operations</div>
          <div className="admin-topbar__user">
            <span className="admin-topbar__email">{session?.user?.email || 'Admin'}</span>
            <span className="admin-topbar__dot" aria-hidden="true" />
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

