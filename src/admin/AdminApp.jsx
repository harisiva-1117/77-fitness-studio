import { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AdminAuthProvider } from './AdminAuthContext';
import { useAdminAuth } from './useAdminAuth';
import AdminLogin from './AdminLogin';
import AdminLayout from './AdminLayout';
import Overview from './pages/Overview';
import Contacts from './pages/Contacts';
import Enquiries from './pages/Enquiries';
import Memberships from './pages/Memberships';
import Programs from './pages/Programs';
import Trainers from './pages/Trainers';
import Testimonials from './pages/Testimonials';
import Settings from './pages/Settings';
import './admin.css';

function AdminGate() {
  const { status, error, logout, retry } = useAdminAuth();

  if (status === 'signed-out') {
    return <AdminLogin />;
  }

  if (status === 'checking') {
    return (
      <div className="admin-boot">
        <span className="admin-spinner" aria-hidden="true" />
        <p>Verifying admin accessâ€¦</p>
      </div>
    );
  }

  if (status === 'forbidden') {
    return (
      <div className="admin-boot">
        <h1>Access denied</h1>
        <p>This account is signed in but does not have the admin role.</p>
        <button type="button" className="admin-btn admin-btn--primary" onClick={logout}>
          Sign out
        </button>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="admin-boot">
        <h1>Backend unavailable</h1>
        <p>{error}</p>
        <div className="admin-boot__actions">
          <button type="button" className="admin-btn admin-btn--primary" onClick={retry}>
            Try again
          </button>
          <button type="button" className="admin-btn admin-btn--ghost" onClick={logout}>
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<Overview />} />
        <Route path="contacts" element={<Contacts />} />
        <Route path="enquiries" element={<Enquiries />} />
        <Route path="memberships" element={<Memberships />} />
        <Route path="programs" element={<Programs />} />
        <Route path="trainers" element={<Trainers />} />
        <Route path="testimonials" element={<Testimonials />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

export default function AdminApp() {
  useEffect(() => {
    const previousTitle = document.title;
    const robots = document.querySelector('meta[name="robots"]');
    const previousRobots = robots?.getAttribute('content');

    document.title = 'Admin · HARISIVA77 GYM';
    if (robots) robots.setAttribute('content', 'noindex, nofollow');

    return () => {
      document.title = previousTitle;
      if (robots && previousRobots) robots.setAttribute('content', previousRobots);
    };
  }, []);

  return (
    <AdminAuthProvider>
      <AdminGate />
    </AdminAuthProvider>
  );
}

