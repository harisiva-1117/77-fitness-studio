import { useState } from 'react';
import {
  createTestimonial,
  deleteTestimonial,
  fetchAdminTestimonials,
  updateTestimonial,
} from '../../services/adminService';
import { useAdminResource } from '../useAdminResource';
import {
  EmptyState,
  ErrorState,
  Field,
  LoadingState,
  Modal,
  Notice,
  PageHeader,
  StatusBadge,
} from '../components';
import { formatDate } from '../format';

const EMPTY_FORM = {
  customer_name: '',
  review: '',
  rating: 5,
  image_url: '',
  is_published: false,
};

export default function Testimonials() {
  const { data, loading, error, reload } = useAdminResource(() => fetchAdminTestimonials());
  const [form, setForm] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [noticeTone, setNoticeTone] = useState('ok');

  const testimonials = data || [];

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setFormError('');
  };

  const openEdit = (testimonial) => {
    setEditingId(testimonial.id);
    setForm({
      customer_name: testimonial.customer_name || '',
      review: testimonial.review || '',
      rating: Number(testimonial.rating) || 5,
      image_url: testimonial.image_url || '',
      is_published: Boolean(testimonial.is_published),
    });
    setFormError('');
  };

  const closeForm = () => {
    if (saving) return;
    setForm(null);
    setEditingId(null);
    setFormError('');
  };

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    if (!form.customer_name.trim() || form.customer_name.trim().length < 2) {
      setFormError('Customer name must be at least 2 characters.');
      return;
    }
    if (!form.review.trim() || form.review.trim().length < 5) {
      setFormError('Review must be at least 5 characters.');
      return;
    }

    const payload = {
      customer_name: form.customer_name.trim(),
      review: form.review.trim(),
      rating: Number(form.rating) || 5,
      image_url: form.image_url.trim() || null,
      is_published: form.is_published,
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateTestimonial(editingId, payload);
        setNotice('Testimonial updated.');
      } else {
        await createTestimonial(payload);
        setNotice('Testimonial created.');
      }
      setNoticeTone('ok');
      setForm(null);
      setEditingId(null);
      reload();
    } catch (err) {
      setNoticeTone('error');
      setNotice(err?.message || 'Could not save the testimonial.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (testimonial) => {
    setNotice('');
    try {
      await updateTestimonial(testimonial.id, { is_published: !testimonial.is_published });
      setNoticeTone('ok');
      setNotice(testimonial.is_published ? 'Testimonial unpublished.' : 'Testimonial published.');
      reload();
    } catch (err) {
      setNoticeTone('error');
      setNotice(err?.message || 'Could not update the testimonial.');
    }
  };

  const handleDelete = async (testimonial) => {
    if (!window.confirm(`Delete the testimonial from "${testimonial.customer_name}"?`)) return;
    setNotice('');
    try {
      await deleteTestimonial(testimonial.id);
      setNoticeTone('ok');
      setNotice('Testimonial deleted.');
      reload();
    } catch (err) {
      setNoticeTone('error');
      setNotice(err?.message || 'Could not delete the testimonial.');
    }
  };

  return (
    <>
      <PageHeader
        title="Testimonials"
        subtitle="Only published testimonials appear on the public site. Add real member quotes only."
      >
        <button type="button" className="admin-btn admin-btn--primary" onClick={openCreate}>
          New testimonial
        </button>
      </PageHeader>

      <Notice tone={noticeTone}>{notice}</Notice>

      {loading ? (
        <LoadingState label="Loading testimonials…" />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : testimonials.length === 0 ? (
        <EmptyState title="No testimonials yet">
          The public section currently shows illustrative placeholder quotes until real ones are published.
        </EmptyState>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Review</th>
                <th>Rating</th>
                <th>Published</th>
                <th>Added</th>
                <th className="admin-table__actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {testimonials.map((testimonial) => (
                <tr key={testimonial.id}>
                  <td>
                    <strong>{testimonial.customer_name}</strong>
                  </td>
                  <td>
                    <div className="admin-cell-message">
                      <span>{testimonial.review}</span>
                    </div>
                  </td>
                  <td>{testimonial.rating} / 5</td>
                  <td>
                    <StatusBadge status={testimonial.is_published ? 'active' : 'inactive'} />
                  </td>
                  <td>{formatDate(testimonial.created_at)}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button type="button" className="admin-btn admin-btn--small" onClick={() => openEdit(testimonial)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn--small"
                        onClick={() => handleTogglePublish(testimonial)}
                      >
                        {testimonial.is_published ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn--small admin-btn--danger"
                        onClick={() => handleDelete(testimonial)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {form ? (
        <Modal
          title={editingId ? 'Edit testimonial' : 'New testimonial'}
          onClose={closeForm}
          footer={
            <>
              <button type="button" className="admin-btn admin-btn--ghost" onClick={closeForm} disabled={saving}>
                Cancel
              </button>
              <button type="submit" form="testimonial-form" className="admin-btn admin-btn--primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save testimonial'}
              </button>
            </>
          }
        >
          <form id="testimonial-form" className="admin-form" onSubmit={handleSubmit}>
            {formError ? <div className="admin-alert admin-alert--error">{formError}</div> : null}
            <div className="admin-form__row">
              <Field label="Customer name">
                <input
                  value={form.customer_name}
                  onChange={(event) => update('customer_name', event.target.value)}
                  required
                />
              </Field>
              <Field label="Rating">
                <select value={form.rating} onChange={(event) => update('rating', Number(event.target.value))}>
                  {[5, 4, 3, 2, 1].map((value) => (
                    <option key={value} value={value}>
                      {value} / 5
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Review">
              <textarea rows={4} value={form.review} onChange={(event) => update('review', event.target.value)} required />
            </Field>
            <Field label="Image URL" hint="Optional.">
              <input
                value={form.image_url}
                onChange={(event) => update('image_url', event.target.value)}
                placeholder="https://…"
              />
            </Field>
            <label className="admin-inline-check">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(event) => update('is_published', event.target.checked)}
              />
              <span>Publish on the public site</span>
            </label>
          </form>
        </Modal>
      ) : null}
    </>
  );
}

