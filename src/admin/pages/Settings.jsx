import { useState } from 'react';
import { fetchSettings, saveSetting } from '../../services/adminService';
import { useAdminResource } from '../useAdminResource';
import { EmptyState, ErrorState, Field, LoadingState, Notice, PageHeader } from '../components';

function pretty(value) {
  try {
    return JSON.stringify(value ?? {}, null, 2);
  } catch {
    return '{}';
  }
}

function SettingRow({ setting, onSaved, onError }) {
  const [text, setText] = useState(pretty(setting.setting_value));
  const [busy, setBusy] = useState(false);
  const [rowError, setRowError] = useState('');

  const handleSave = async () => {
    setRowError('');
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      setRowError('Value must be valid JSON.');
      return;
    }
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      setRowError('Value must be a JSON object.');
      return;
    }
    setBusy(true);
    try {
      await saveSetting(setting.setting_key, parsed);
      onSaved(`"${setting.setting_key}" saved.`);
    } catch (err) {
      setRowError(err?.message || 'Could not save this setting.');
      onError();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-setting">
      <div className="admin-setting__head">
        <div>
          <strong>{setting.setting_key}</strong>
          <span>Updated {setting.updated_at ? new Date(setting.updated_at).toLocaleString('en-IN') : '—'}</span>
        </div>
        <button type="button" className="admin-btn admin-btn--small" onClick={handleSave} disabled={busy}>
          {busy ? 'Saving…' : 'Save'}
        </button>
      </div>
      <textarea
        className="admin-code"
        rows={6}
        value={text}
        onChange={(event) => setText(event.target.value)}
        spellCheck={false}
        aria-label={`Value for ${setting.setting_key}`}
      />
      {rowError ? <p className="admin-field__error">{rowError}</p> : null}
    </div>
  );
}

export default function Settings() {
  const { data, loading, error, reload } = useAdminResource(() => fetchSettings());
  const [notice, setNotice] = useState('');
  const [noticeTone, setNoticeTone] = useState('ok');
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('{\n  \n}');
  const [creating, setCreating] = useState(false);

  const settings = data || [];

  const handleCreate = async (event) => {
    event.preventDefault();
    setNotice('');
    if (!newKey.trim()) {
      setNoticeTone('error');
      setNotice('Setting key is required.');
      return;
    }
    let parsed;
    try {
      parsed = JSON.parse(newValue);
    } catch {
      setNoticeTone('error');
      setNotice('Setting value must be valid JSON.');
      return;
    }
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      setNoticeTone('error');
      setNotice('Setting value must be a JSON object.');
      return;
    }
    setCreating(true);
    try {
      await saveSetting(newKey.trim(), parsed);
      setNoticeTone('ok');
      setNotice(`"${newKey.trim()}" saved.`);
      setNewKey('');
      setNewValue('{\n  \n}');
      reload();
    } catch (err) {
      setNoticeTone('error');
      setNotice(err?.message || 'Could not save the setting.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <PageHeader title="Gym settings" subtitle="Key/value configuration stored in Supabase (JSON values)." />

      <Notice tone={noticeTone}>{notice}</Notice>

      <div className="admin-panel">
        <div className="admin-panel__head">
          <h2>Existing settings</h2>
          <button type="button" className="admin-btn admin-btn--ghost" onClick={reload}>
            Refresh
          </button>
        </div>

        {loading ? (
          <LoadingState label="Loading settings…" />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : settings.length === 0 ? (
          <EmptyState title="No settings rows">
            Add the pricing notice or other key/value configuration below.
          </EmptyState>
        ) : (
          <div className="admin-setting-list">
            {settings.map((setting) => (
              <SettingRow
                key={`${setting.id}-${setting.updated_at}`}
                setting={setting}
                onSaved={(message) => {
                  setNoticeTone('ok');
                  setNotice(message);
                  reload();
                }}
                onError={() => {
                  setNoticeTone('error');
                  setNotice('One setting could not be saved. See the field error.');
                }}
              />
            ))}
          </div>
        )}
      </div>

      <div className="admin-panel">
        <div className="admin-panel__head">
          <h2>Add or update a setting</h2>
        </div>
        <form className="admin-form" onSubmit={handleCreate}>
          <Field label="Setting key" hint="Letters, numbers, underscores. Example: pricing_notice">
            <input value={newKey} onChange={(event) => setNewKey(event.target.value)} placeholder="setting_key" />
          </Field>
          <Field label="JSON value" hint="Must be a JSON object.">
            <textarea
              className="admin-code"
              rows={6}
              value={newValue}
              onChange={(event) => setNewValue(event.target.value)}
              spellCheck={false}
            />
          </Field>
          <div>
            <button type="submit" className="admin-btn admin-btn--primary" disabled={creating}>
              {creating ? 'Saving…' : 'Save setting'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

