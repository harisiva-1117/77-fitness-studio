import { Link } from 'react-router-dom';
import { fetchAdminPlans, fetchContacts, fetchDashboard, fetchEnquiries } from '../../services/adminService';
import { formatINR } from '../../utils/currency';
import { useAdminResource } from '../useAdminResource';
import { ErrorState, LoadingState, PageHeader, StatCard, StatusBadge } from '../components';
import { formatDate } from '../format';

const ENQUIRY_STATUSES = ['new', 'contacted', 'converted', 'closed'];
const CONTACT_STATUSES = ['new', 'read', 'replied', 'closed'];

function countBy(rows, statuses) {
  return statuses.map((status) => ({
    label: status,
    count: (rows || []).filter((row) => row.status === status).length,
  }));
}

function StatusChart({ title, rows, statuses }) {
  const series = countBy(rows, statuses);
  const max = Math.max(1, ...series.map((item) => item.count));
  return (
    <div className="admin-chart">
      <h3>{title}</h3>
      <div className="admin-chart__bars">
        {series.map((item) => (
          <div className="admin-chart__row" key={item.label}>
            <span className="admin-chart__label">{item.label}</span>
            <div className="admin-chart__track">
              <div
                className={`admin-chart__bar admin-chart__bar--${item.label}`}
                style={{ width: `${Math.round((item.count / max) * 100)}%` }}
              />
            </div>
            <span className="admin-chart__value">{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Overview() {
  const { data, loading, error, reload } = useAdminResource(async () => {
    const [dashboard, contacts, enquiries, plans] = await Promise.all([
      fetchDashboard(),
      fetchContacts(),
      fetchEnquiries(),
      fetchAdminPlans(),
    ]);
    return { dashboard, contacts, enquiries, plans };
  });

  if (loading) return <LoadingState label="Loading dashboard…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const { dashboard, contacts, enquiries, plans } = data || {};
  const recentContacts = (contacts || []).slice(0, 5);
  const recentEnquiries = (enquiries || []).slice(0, 5);
  const planNames = new Map((plans || []).map((plan) => [plan.id, plan.name]));
  const featuredPlan = (plans || []).filter((plan) => plan.is_active).sort((a, b) => a.display_order - b.display_order)[0];

  return (
    <>
      <PageHeader
        title="Overview"
        subtitle="A quick read on enquiries, messages and published content."
      >
        <button type="button" className="admin-btn admin-btn--ghost" onClick={reload}>
          Refresh
        </button>
      </PageHeader>

      <section className="admin-stats" aria-label="Key statistics">
        <StatCard label="New messages" value={dashboard?.new_contact_messages} hint={`${dashboard?.total_contacts ?? 0} total`} />
        <StatCard label="New enquiries" value={dashboard?.new_enquiries} hint={`${dashboard?.total_enquiries ?? 0} total`} />
        <StatCard
          label="Active plans"
          value={dashboard?.active_membership_plans}
          hint={featuredPlan ? `${featuredPlan.name} · ${formatINR(featuredPlan.price_inr)}/mo` : 'No active plan'}
        />
        <StatCard label="Programs" value={dashboard?.total_programs} hint="Published on the site" />
        <StatCard label="Trainers" value={dashboard?.total_trainers} hint="Visible profiles" />
        <StatCard
          label="Testimonials"
          value={dashboard?.published_testimonials}
          hint={`${dashboard?.total_testimonials ?? 0} total`}
        />
      </section>

      <section className="admin-grid admin-grid--2">
        <div className="admin-panel">
          <div className="admin-panel__head">
            <h2>Enquiry pipeline</h2>
            <Link to="/admin/enquiries" className="admin-link">
              Manage
            </Link>
          </div>
          <StatusChart title="Membership enquiries by status" rows={enquiries} statuses={ENQUIRY_STATUSES} />
          <StatusChart title="Contact messages by status" rows={contacts} statuses={CONTACT_STATUSES} />
        </div>

        <div className="admin-panel">
          <div className="admin-panel__head">
            <h2>Recent enquiries</h2>
            <Link to="/admin/enquiries" className="admin-link">
              View all
            </Link>
          </div>
          {recentEnquiries.length === 0 ? (
            <p className="admin-muted">No membership enquiries yet.</p>
          ) : (
            <ul className="admin-activity">
              {recentEnquiries.map((item) => (
                <li key={item.id}>
                  <div>
                    <strong>{item.full_name}</strong>
                    <span>
                      {planNames.get(item.membership_plan_id) || 'Plan removed'} · {formatDate(item.created_at)}
                    </span>
                  </div>
                  <StatusBadge status={item.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="admin-panel">
          <div className="admin-panel__head">
            <h2>Recent messages</h2>
            <Link to="/admin/contacts" className="admin-link">
              View all
            </Link>
          </div>
          {recentContacts.length === 0 ? (
            <p className="admin-muted">No contact messages yet.</p>
          ) : (
            <ul className="admin-activity">
              {recentContacts.map((item) => (
                <li key={item.id}>
                  <div>
                    <strong>{item.full_name}</strong>
                    <span>
                      {item.subject} · {formatDate(item.created_at)}
                    </span>
                  </div>
                  <StatusBadge status={item.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="admin-panel">
          <div className="admin-panel__head">
            <h2>Quick actions</h2>
          </div>
          <div className="admin-quick-actions">
            <Link to="/admin/memberships" className="admin-quick-action">
              Update membership pricing
            </Link>
            <Link to="/admin/programs" className="admin-quick-action">
              Publish a new program
            </Link>
            <Link to="/admin/trainers" className="admin-quick-action">
              Add a trainer profile
            </Link>
            <Link to="/admin/testimonials" className="admin-quick-action">
              Publish a testimonial
            </Link>
            <Link to="/admin/settings" className="admin-quick-action">
              Review site settings
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

