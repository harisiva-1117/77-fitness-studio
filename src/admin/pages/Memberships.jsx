import { useState } from 'react';
import {
  createPlan,
  deletePlan,
  fetchAdminPlans,
  updatePlan,
} from '../../services/adminService';
import { formatINR } from '../../utils/currency';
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
  price_inr: '',
  billing_period: 'month',
  features: '',
  is_active: true,
  is_featured: false,
  display_order: 0,
};

function toForm(plan) {
  return {
    name: plan.name || '',
    description: plan.description || '',
    price_inr: String(plan.price_inr ?? ''),
    billing_period: plan.billing_period || 'month',
    features: Array.isArray(plan.features) ? plan.features.join('\n') : '',
    is_active: Boolean(plan.is_active),
    is_featured: Boolean(plan.is_featured),
    display_order: Number(plan.display_order) || 0,
  };
}

export default function Memberships() {
  const { data, loading, error, reload } = useAdminResource(() => fetchAdminPlans());
  const [form, setForm] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [noticeTone, setNoticeTone] = useState('ok');

  const plans = data || [];

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, display_order: plans.length + 1 });
    setFormError('');
  };

  const openEdit = (plan) => {
    setEditingId(plan.id);
    setForm(toForm(plan));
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

    const price = Number(form.price_inr);
    if (!form.name.trim() || form.name.trim().length < 2) {
      setFormError('Plan name must be at least 2 characters.');
      return;
    }
    if (!form.description.trim() || form.description.trim().length < 5) {
      setFormError('Description must be at least 5 characters.');
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setFormError('Price must be a valid INR amount (0 or more).');
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price_inr: price,
      billing_period: form.billing_period,
      features: form.features
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      is_active: form.is_active,
      is_featured: form.is_featured,
      display_order: Number(form.display_order) || 0,
    };

    setSaving(true);
    try {
      if (editingId) {
        await updatePlan(editingId, payload);
        setNotice('Membership plan updated.');
      } else {
        await createPlan(payload);
        setNotice('Membership plan created.');
      }
      setNoticeTone('ok');
      setForm(null);
      setEditingId(null);
      reload();
    } catch (err) {
      setNoticeTone('error');
      setNotice(err?.message || 'Could not save the membership plan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (plan) => {
    if (!window.confirm(`Deactivate "${plan.name}"? Existing enquiries keep their history.`)) return;
    setNotice('');
    try {
      await deletePlan(plan.id);
      setNoticeTone('ok');
      setNotice(`"${plan.name}" deactivated.`);
      reload();
    } catch (err) {
      setNoticeTone('error');
      setNotice(err?.message || 'Could not deactivate the plan.');
    }
  };

  return (
    <>
      <PageHeader
        title="Membership plans"
        subtitle="Prices are stored as numeric INR values. Enquiries always resolve the server-side price."
      >
        <button type="button" className="admin-btn admin-btn--primary" onClick={openCreate}>
          New plan
        </button>
      </PageHeader>

      <Notice tone={noticeTone}>{notice}</Notice>
      <p className="admin-hint">
        Provisional seeded pricing: Foundation {formatINR(1499)}, Performance {formatINR(2499)}, Elite{' '}
        {formatINR(3999)} per month. Confirm real business rates before launch.
      </p>

      {loading ? (
        <LoadingState label="Loading plans…" />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : plans.length === 0 ? (
        <EmptyState title="No membership plans">Create the first plan to show pricing on the public site.</EmptyState>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Plan</th>
                <th>Price</th>
                <th>Billing</th>
                <th>Flags</th>
                <th>Order</th>
                <th className="admin-table__actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {plans.map((plan) => (
                <tr key={plan.id}>
                  <td>
                    <div className="admin-cell-stack">
                      <strong>{plan.name}</strong>
                      <span>{plan.description}</span>
                    </div>
                  </td>
                  <td className="admin-cell-price">{formatINR(plan.price_inr)}</td>
                  <td>{plan.billing_period}</td>
                  <td>
                    <div className="admin-badge-row">
                      <StatusBadge status={plan.is_active ? 'active' : 'inactive'} />
                      {plan.is_featured ? <span className="admin-badge admin-badge--danger">featured</span> : null}
                    </div>
                  </td>
                  <td>{plan.display_order}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button type="button" className="admin-btn admin-btn--small" onClick={() => openEdit(plan)}>
                        Edit
                      </button>
                      {plan.is_active ? (
                        <button
                          type="button"
                          className="admin-btn admin-btn--small admin-btn--danger"
                          onClick={() => handleDeactivate(plan)}
                        >
                          Deactivate
                        </button>
                      ) : null}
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
          title={editingId ? 'Edit membership plan' : 'New membership plan'}
          onClose={closeForm}
          footer={
            <>
              <button type="button" className="admin-btn admin-btn--ghost" onClick={closeForm} disabled={saving}>
                Cancel
              </button>
              <button type="submit" form="plan-form" className="admin-btn admin-btn--primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save plan'}
              </button>
            </>
          }
        >
          <form id="plan-form" className="admin-form" onSubmit={handleSubmit}>
            {formError ? <div className="admin-alert admin-alert--error">{formError}</div> : null}
            <div className="admin-form__row">
              <Field label="Plan name">
                <input value={form.name} onChange={(event) => update('name', event.target.value)} required />
              </Field>
              <Field label="Price (INR)">
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.price_inr}
                  onChange={(event) => update('price_inr', event.target.value)}
                  required
                />
              </Field>
            </div>
            <Field label="Description">
              <textarea
                rows={3}
                value={form.description}
                onChange={(event) => update('description', event.target.value)}
                required
              />
            </Field>
            <div className="admin-form__row">
              <Field label="Billing period">
                <select value={form.billing_period} onChange={(event) => update('billing_period', event.target.value)}>
                  <option value="month">Monthly</option>
                  <option value="year">Yearly</option>
                </select>
              </Field>
              <Field label="Display order">
                <input
                  type="number"
                  value={form.display_order}
                  onChange={(event) => update('display_order', event.target.value)}
                />
              </Field>
            </div>
            <Field label="Features" hint="One feature per line.">
              <textarea rows={5} value={form.features} onChange={(event) => update('features', event.target.value)} />
            </Field>
            <div className="admin-checkbox-row">
              <label>
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(event) => update('is_active', event.target.checked)}
                />
                <span>Active (visible on the public site)</span>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(event) => update('is_featured', event.target.checked)}
                />
                <span>Featured plan</span>
              </label>
            </div>
          </form>
        </Modal>
      ) : null}
    </>
  );
}

