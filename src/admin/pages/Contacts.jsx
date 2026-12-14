import { useState } from 'react';
import { fetchContacts, updateContactStatus } from '../../services/adminService';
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

const FILTERS = ['all', 'new', 'read', 'replied', 'closed'];

export default function Contacts() {
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState('');
  const [noticeTone, setNoticeTone] = useState('ok');
  const [busyId, setBusyId] = useState('');

  const { data, loading, error, reload } = useAdminResource(
    () => fetchContacts(filter === 'all' ? undefined : filter),
    [filter]
  );

  const contacts = data || [];

  const handleStatus = async (id, status) => {
    setBusyId(id);
    setNotice('');
    try {
      await updateContactStatus(id, status);
      setNoticeTone('ok');
      setNotice('Message status updated.');
      reload();
    } catch (err) {
      setNoticeTone('error');
      setNotice(err?.message || 'Could not update the message status.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <>
      <PageHeader title="Contact messages" subtitle="Messages submitted through the public contact form." />

      <div className="admin-toolbar">
        <div className="admin-filter-group" role="group" aria-label="Filter messages by status">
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
        <LoadingState label="Loading messages…" />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : contacts.length === 0 ? (
        <EmptyState title="No messages found">Messages submitted through the site will appear here.</EmptyState>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>From</th>
                <th>Subject</th>
                <th>Message</th>
                <th>Received</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((message) => (
                <tr key={message.id}>
                  <td>
                    <div className="admin-cell-stack">
                      <strong>{message.full_name}</strong>
                      <span>{message.email}</span>
                      {message.phone ? <span>{message.phone}</span> : null}
                    </div>
                  </td>
                  <td>{message.subject}</td>
                  <td>
                    <div className="admin-cell-message">
                      <span>{message.message}</span>
                      <button type="button" className="admin-link" onClick={() => setSelected(message)}>
                        View
                      </button>
                    </div>
                  </td>
                  <td>{formatDate(message.created_at)}</td>
                  <td>
                    <div className="admin-cell-status">
                      <StatusBadge status={message.status} />
                      <select
                        aria-label={`Update status for ${message.full_name}`}
                        value={message.status}
                        disabled={busyId === message.id}
                        onChange={(event) => handleStatus(message.id, event.target.value)}
                      >
                        {['new', 'read', 'replied', 'closed'].map((status) => (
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
          title={`Message from ${selected.full_name}`}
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
              <dt>Subject</dt>
              <dd>{selected.subject}</dd>
            </div>
            <div>
              <dt>Received</dt>
              <dd>{formatDate(selected.created_at)}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                <StatusBadge status={selected.status} />
              </dd>
            </div>
          </dl>
          <p className="admin-message-body">{selected.message}</p>
        </Modal>
      ) : null}
    </>
  );
}

