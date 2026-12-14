import { useMemo, useState } from 'react';
import { fetchAdminPlans, fetchEnquiries, updateEnquiryStatus } from '../../services/adminService';
import { useAdminResource } from '../useAdminResource';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  Modal,
  Notice,
  PageHeader,
  StatusBadge,
} from '../components';
import { formatDate } from '../format';

const FILTERS = ['all', 'new', 'contacted', 'converted', 'closed'];

export default function Enquiries() {
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState('');
  const [noticeTone, setNoticeTone] = useState('ok');
  const [busyId, setBusyId] = useState('');

  const { data, loading, error, reload } = useAdminResource(
    async () => {
      const [enquiries, plans] = await Promise.all([
        fetchEnquiries(filter === 'all' ? undefined : filter),
        fetchAdminPlans(),
      ]);
      return { enquiries, plans };
    },
    [filter]
  );

  const planNames = useMemo(
    () => new Map((data?.plans || []).map((plan) => [plan.id, `${plan.name} · ₹${Number(plan.price_inr)}`])),
    [data]
  );
  const enquiries = data?.enquiries || [];

  const handleStatus = async (id, status) => {
    setBusyId(id);
    setNotice('');
    try {
      await updateEnquiryStatus(id, status);
      setNoticeTone('ok');
      setNotice('Enquiry status updated.');
      reload();
    } catch (err) {
      setNoticeTone('error');
      setNotice(err?.message || 'Could not update the enquiry status.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <>
      <PageHeader
        title="Membership enquiries"
        subtitle="Leads from membership plan CTAs. Prices are resolved server-side from the plan record."
      />

      <div className="admin-toolbar">
        <div className="admin-filter-group" role="group" aria-label="Filter enquiries by status">
          {FILTERS.map((value) => (
            <button
              key={value}
              type="button"
              className={`admin-filter${filter === value ? ' admin-filter--active' : ''}`}
              onClick={() => setFilter(value)}
            >
              {value}
            </button>
          ))}
        </div>
        <button type="button" className="admin-btn admin-btn--ghost" onClick={reload}>
          Refresh
        </button>
      </div>

      <Notice tone={noticeTone}>{notice}</Notice>

      {loading ? (
        <LoadingState label="Loading enquiries…" />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : enquiries.length === 0 ? (
        <EmptyState title="No enquiries found">Selecting a membership plan on the site creates an enquiry here.</EmptyState>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Lead</th>
                <th>Plan</th>
                <th>Note</th>
                <th>Received</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {enquiries.map((enquiry) => (
                <tr key={enquiry.id}>
                  <td>
                    <div className="admin-cell-stack">
                      <strong>{enquiry.full_name}</strong>
                      <span>{enquiry.email}</span>
                      {enquiry.phone ? <span>{enquiry.phone}</span> : null}
                    </div>
                  </td>
                  <td>{planNames.get(enquiry.membership_plan_id) || 'Plan removed'}</td>
                  <td>
                    <div className="admin-cell-message">
                      <span>{enquiry.message}</span>
                      <button type="button" className="admin-link" onClick={() => setSelected(enquiry)}>
                        View
                      </button>
                    </div>
                  </td>
                  <td>{formatDate(enquiry.created_at)}</td>
                  <td>
                    <div className="admin-cell-status">
                      <StatusBadge status={enquiry.status} />
                      <select
                        aria-label={`Update status for ${enquiry.full_name}`}
                        value={enquiry.status}
                        disabled={busyId === enquiry.id}
                        onChange={(event) => handleStatus(enquiry.id, event.target.value)}
                      >
                        {['new', 'contacted', 'converted', 'closed'].map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected ? (
        <Modal
          title={`Enquiry from ${selected.full_name}`}
          onClose={() => setSelected(null)}
          footer={
            <button type="button" className="admin-btn admin-btn--ghost" onClick={() => setSelected(null)}>
              Close
            </button>
          }
        >
          <dl className="admin-detail-list">
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${selected.email}`}>{selected.email}</a>
              </dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{selected.phone || 'Not provided'}</dd>
            </div>
            <div>
              <dt>Plan</dt>
              <dd>{planNames.get(selected.membership_plan_id) || 'Plan removed'}</dd>
            </div>
            <div>
              <dt>Received</dt>
              <dd>{formatDate(selected.created_at)}</dd>
            </div>
          </dl>
          <p className="admin-message-body">{selected.message}</p>
        </Modal>
      ) : null}
    </>
  );
}

