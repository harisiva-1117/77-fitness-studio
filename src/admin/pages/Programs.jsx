import { useState } from 'react';
import {
  createProgram,
  deleteProgram,
  fetchAdminPrograms,
  updateProgram,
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
  description: '',
  duration: '',
  difficulty: '',
  image_url: '',
  is_active: true,
  display_order: 0,
};

export default function Programs() {
  const { data, loading, error, reload } = useAdminResource(() => fetchAdminPrograms());
  const [form, setForm] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [noticeTone, setNoticeTone] = useState('ok');

  const programs = data || [];

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, display_order: programs.length + 1 });
    setFormError('');
  };

  const openEdit = (program) => {
    setEditingId(program.id);
    setForm({
      name: program.name || '',
      description: program.description || '',
      duration: program.duration || '',
      difficulty: program.difficulty || '',
      image_url: program.image_url || '',
      is_active: Boolean(program.is_active),
      display_order: Number(program.display_order) || 0,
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
      setFormError('Program name must be at least 2 characters.');
      return;
    }
    if (!form.description.trim() || form.description.trim().length < 5) {
      setFormError('Description must be at least 5 characters.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      duration: form.duration.trim() || null,
      difficulty: form.difficulty.trim() || null,
      image_url: form.image_url.trim() || null,
      is_active: form.is_active,
      display_order: Number(form.display_order) || 0,
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateProgram(editingId, payload);
        setNotice('Program updated.');
      } else {
        await createProgram(payload);
        setNotice('Program created.');
      }
      setNoticeTone('ok');
      setForm(null);
      setEditingId(null);
      reload();
    } catch (err) {
      setNoticeTone('error');
      setNotice(err?.message || 'Could not save the program.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (program) => {
    if (!window.confirm(`Delete "${program.name}"?`)) return;
    setNotice('');
    try {
      await deleteProgram(program.id);
      setNoticeTone('ok');
      setNotice(`"${program.name}" deleted.`);
      reload();
    } catch (err) {
      setNoticeTone('error');
      setNotice(err?.message || 'Could not delete the program.');
    }
  };

  return (
    <>
      <PageHeader title="Programs" subtitle="Programs shown in the public carousel.">
        <button type="button" className="admin-btn admin-btn--primary" onClick={openCreate}>
          New program
        </button>
      </PageHeader>

      <Notice tone={noticeTone}>{notice}</Notice>

      {loading ? (
        <LoadingState label="Loading programs…" />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : programs.length === 0 ? (
        <EmptyState title="No programs yet">
          No program rows exist, so the public site uses its configured local content until a program is added.
        </EmptyState>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Program</th>
                <th>Duration</th>
                <th>Difficulty</th>
                <th>Status</th>
                <th>Order</th>
                <th className="admin-table__actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {programs.map((program) => (
                <tr key={program.id}>
                  <td>
                    <div className="admin-cell-stack">
                      <strong>{program.name}</strong>
                      <span>{program.description}</span>
                    </div>
                  </td>
                  <td>{program.duration || '—'}</td>
                  <td>{program.difficulty || '—'}</td>
                  <td>
                    <StatusBadge status={program.is_active ? 'active' : 'inactive'} />
                  </td>
                  <td>{program.display_order}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button type="button" className="admin-btn admin-btn--small" onClick={() => openEdit(program)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn--small admin-btn--danger"
                        onClick={() => handleDelete(program)}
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
          title={editingId ? 'Edit program' : 'New program'}
          onClose={closeForm}
          footer={
            <>
              <button type="button" className="admin-btn admin-btn--ghost" onClick={closeForm} disabled={saving}>
                Cancel
              </button>
              <button type="submit" form="program-form" className="admin-btn admin-btn--primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save program'}
              </button>
            </>
          }
        >
          <form id="program-form" className="admin-form" onSubmit={handleSubmit}>
            {formError ? <div className="admin-alert admin-alert--error">{formError}</div> : null}
            <Field label="Program name">
              <input value={form.name} onChange={(event) => update('name', event.target.value)} required />
            </Field>
            <Field label="Description">
              <textarea
                rows={3}
                value={form.description}
                onChange={(event) => update('description', event.target.value)}
                required
              />
            </Field>
            <div className="admin-form__row">
              <Field label="Duration">
                <input
                  placeholder="e.g. 60 min"
                  value={form.duration}
                  onChange={(event) => update('duration', event.target.value)}
                />
              </Field>
              <Field label="Difficulty">
                <input
                  placeholder="e.g. All levels"
                  value={form.difficulty}
                  onChange={(event) => update('difficulty', event.target.value)}
                />
              </Field>
            </div>
            <Field label="Image URL" hint="Optional. Leave blank to use the site's configured image.">
              <input
                value={form.image_url}
                onChange={(event) => update('image_url', event.target.value)}
                placeholder="https://…"
              />
            </Field>
            <div className="admin-form__row">
              <Field label="Display order">
                <input
                  type="number"
                  value={form.display_order}
                  onChange={(event) => update('display_order', event.target.value)}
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
            </div>
          </form>
        </Modal>
      ) : null}
    </>
  );
}

