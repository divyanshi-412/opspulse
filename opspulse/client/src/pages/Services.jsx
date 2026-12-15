import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/client';
import { ErrorBox, Empty } from '../components/Feedback.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Services() {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [form, setForm] = useState({ name: '', environment: 'production', description: '' });
  const [error, setError] = useState('');

  const load = () => api.get('/services').then((r) => setServices(r.data.data)).catch((e) => setError(errorMessage(e)));
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/services', form);
      setForm({ name: '', environment: 'production', description: '' });
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const remove = async (s) => {
    if (!window.confirm(`Delete ${s.name}?`)) return;
    setError('');
    try {
      await api.delete(`/services/${s._id}`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <>
      <div className="page-head"><h2>Services</h2></div>
      <form className="card form" onSubmit={add}>
        <ErrorBox message={error} />
        <div className="row">
          <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required minLength={2} placeholder="payments-api" /></label>
          <label>Environment
            <select value={form.environment} onChange={(e) => setForm({ ...form, environment: e.target.value })}>
              {['production', 'staging', 'development'].map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
        </div>
        <label>Description<input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={500} /></label>
        <button className="btn">Add service</button>
      </form>
      {services.length === 0 ? <Empty>No services yet. Add your first one above.</Empty> : (
        <div className="grid3">
          {services.map((s) => (
            <div className="card" key={s._id}>
              <h3>{s.name} <span className="badge env">{s.environment}</span></h3>
              <p className="muted">{s.description || 'No description'}</p>
              <p>{s.openIncidents ? <span className="badge sev-high">{s.openIncidents} active</span> : <span className="badge st-resolved">healthy</span>}</p>
              {s.owner?._id === user._id && <button className="btn ghost danger" onClick={() => remove(s)}>Delete</button>}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
