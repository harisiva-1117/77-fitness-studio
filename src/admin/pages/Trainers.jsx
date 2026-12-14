import { useState } from 'react';
import {
  createTrainer,
  deleteTrainer,
  fetchAdminTrainers,
  updateTrainer,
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

const EMPTY_FORM = {
  name: '',
  specialization: '',
  experience: '',
  bio: '',
  image_url: '',
  is_active: true,
  display_order: 0,
};

export default function Trainers() {
  const { data, loading, error, reload } = useAdminResource(() => fetchAdminTrainers());
  const [form, setForm] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [noticeTone, setNoticeTone] = useState('ok');

  const trainers = data || [];

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, display_order: trainers.length + 1 });
    setFormError('');
  };

  const openEdit = (trainer) => {
    setEditingId(trainer.id);
    setForm({
      name: trainer.name || '',
      specialization: trainer.specialization || '',
      experience: trainer.experience || '',
      bio: trainer.bio || '',
      image_url: trainer.image_url || '',
      is_active: Boolean(trainer.is_active),
      display_order: Number(trainer.display_order) || 0,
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
    if (!form.name.trim() || form.name.trim().length < 2) {
      setFormError('Trainer name must be at least 2 characters.');
      return;
    }
    if (!form.specialization.trim() || form.specialization.trim().length < 2) {
      setFormError('Specialization must be at least 2 characters.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      specialization: form.specialization.trim(),
      experience: form.experience.trim() || null,
      bio: form.bio.trim() || null,
      image_url: form.image_url.trim() || null,
      is_active: form.is_active,
      display_order: Number(form.display_order) || 0,
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateTrainer(editingId, payload);
        setNotice('Trainer updated.');
      } else {
        await createTrainer(payload);
        setNotice('Trainer created.');
      }
      setNoticeTone('ok');
      setForm(null);
      setEditingId(null);
      reload();
    } catch (err) {
      setNoticeTone('error');
      setNotice(err?.message || 'Could not save the trainer.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (trainer) => {
    if (!window.confirm(`Delete "${trainer.name}"?`)) return;
    setNotice('');
    try {
      await deleteTrainer(trainer.id);
      setNoticeTone('ok');
      setNotice(`"${trainer.name}" deleted.`);
      reload();
    } catch (err) {
      setNoticeTone('error');
      setNotice(err?.message || 'Could not delete the trainer.');
    }
  };

  return (
    <>
      <PageHeader title="Trainers" subtitle="Coaching profiles shown in the personal training section.">
        <button type="button" className="admin-btn admin-btn--primary" onClick={openCreate}>
          New trainer
        </button>
      </PageHeader>

      <Notice tone={noticeTone}>{notice}</Notice>

      {loading ? (
        <LoadingState label="Loading trainers…" />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : trainers.length === 0 ? (
        <EmptyState title="No trainers yet">
          Add real trainer profiles. No placeholder staff records are created automatically.
        </EmptyState>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Trainer</th>
                <th>Specialization</th>
                <th>Experience</th>
                <th>Status</th>
                <th>Order</th>
                <th className="admin-table__actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {trainers.map((trainer) => (
                <tr key={trainer.id}>
                  <td>
                    <div className="admin-cell-stack">
                      <strong>{trainer.name}</strong>
                      {trainer.bio ? <span>{trainer.bio}</span> : null}
                    </div>
                  </td>
                  <td>{trainer.specialization}</td>
                  <td>{trainer.experience || '—'}</td>
                  <td>
                    <StatusBadge status={trainer.is_active ? 'active' : 'inactive'} />
                  </td>
                  <td>{trainer.display_order}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button type="button" className="admin-btn admin-btn--small" onClick={() => openEdit(trainer)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn--small admin-btn--danger"
                        onClick={() => handleDelete(trainer)}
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
          title={editingId ? 'Edit trainer' : 'New trainer'}
          onClose={closeForm}
          footer={
            <>
              <button type="button" className="admin-btn admin-btn--ghost" onClick={closeForm} disabled={saving}>
                Cancel
              </button>
              <button type="submit" form="trainer-form" className="admin-btn admin-btn--primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save trainer'}
              </button>
            </>
          }
        >
          <form id="trainer-form" className="admin-form" onSubmit={handleSubmit}>
            {formError ? <div className="admin-alert admin-alert--error">{formError}</div> : null}
            <div className="admin-form__row">
              <Field label="Name">
                <input value={form.name} onChange={(event) => update('name', event.target.value)} required />
              </Field>
              <Field label="Specialization">
                <input
                  value={form.specialization}
                  onChange={(event) => update('specialization', event.target.value)}
                  required
                />
              </Field>
            </div>
            <div className="admin-form__row">
              <Field label="Experience">
                <input
                  placeholder="e.g. 6 years"
                  value={form.experience}
                  onChange={(event) => update('experience', event.target.value)}
                />
              </Field>
              <Field label="Display order">
                <input
                  type="number"
                  value={form.display_order}
                  onChange={(event) => update('display_order', event.target.value)}
                />
              </Field>
            </div>
            <Field label="Short bio">
              <textarea rows={3} value={form.bio} onChange={(event) => update('bio', event.target.value)} />
            </Field>
            <Field label="Image URL" hint="Optional. Use a real photo URL when available.">
              <input
                value={form.image_url}
                onChange={(event) => update('image_url', event.target.value)}
                placeholder="https://…"
              />
            </Field>
            <label className="admin-inline-check">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(event) => update('is_active', event.target.checked)}
              />
              <span>Active on the public site</span>
            </label>
          </form>
        </Modal>
      ) : null}
    </>
  );
}

