import { useState } from 'react';
import api, { errorMessage } from '../api/client';
import { ErrorBox } from './Feedback.jsx';

export default function IncidentForm({ services, onCreated, onCancel }) {
  const [form, setForm] = useState({ title: '', description: '', severity: 'medium', service: services[0]?._id || '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post('/incidents', form);
      onCreated(data.data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (!services.length) return <div className="card">Create a service first (Services tab) before reporting an incident.</div>;

  return (
    <form className="card form" onSubmit={submit}>
      <h3>Report an incident</h3>
      <ErrorBox message={error} />
      <label>Title<input value={form.title} onChange={set('title')} required minLength={3} maxLength={120} /></label>
      <label>Description<textarea rows={3} value={form.description} onChange={set('description')} maxLength={2000} /></label>
      <div className="row">
        <label>Severity
          <select value={form.severity} onChange={set('severity')}>
            {['low', 'medium', 'high', 'critical'].map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>Service
          <select value={form.service} onChange={set('service')}>
            {services.map((s) => <option key={s._id} value={s._id}>{s.name} ({s.environment})</option>)}
          </select>
        </label>
      </div>
      <div className="row">
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Create incident'}</button>
        <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
