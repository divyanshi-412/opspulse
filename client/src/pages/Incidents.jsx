import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api/client';
import IncidentForm from '../components/IncidentForm.jsx';
import { Severity, Status } from '../components/Badges.jsx';
import { ErrorBox, Empty } from '../components/Feedback.jsx';

export default function Incidents() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [services, setServices] = useState([]);
  const [filters, setFilters] = useState({ status: '', severity: '', service: '', q: '' });
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/services').then((r) => setServices(r.data.data)).catch((e) => setError(errorMessage(e)));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = Object.fromEntries(Object.entries({ ...filters, page }).filter(([, v]) => v !== ''));
      const { data } = await api.get('/incidents', { params });
      setItems(data.data);
      setMeta(data.meta);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  // Debounce so typing in search doesn't fire a request per keystroke.
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const setFilter = (k) => (e) => { setPage(1); setFilters({ ...filters, [k]: e.target.value }); };

  return (
    <>
      <div className="page-head"><h2>Incidents</h2><button className="btn" onClick={() => setShowForm((s) => !s)}>+ New incident</button></div>
      {showForm && <IncidentForm services={services} onCancel={() => setShowForm(false)} onCreated={() => { setShowForm(false); setPage(1); load(); }} />}
      <div className="filters">
        <input placeholder="Search title or description…" value={filters.q} onChange={setFilter('q')} />
        <select value={filters.status} onChange={setFilter('status')}><option value="">All statuses</option>{['open', 'investigating', 'resolved'].map((s) => <option key={s}>{s}</option>)}</select>
        <select value={filters.severity} onChange={setFilter('severity')}><option value="">All severities</option>{['critical', 'high', 'medium', 'low'].map((s) => <option key={s}>{s}</option>)}</select>
        <select value={filters.service} onChange={setFilter('service')}><option value="">All services</option>{services.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}</select>
      </div>
      <ErrorBox message={error} />
      {loading ? <p className="muted">Loading…</p> : items.length === 0 ? <Empty>No incidents match. 🎉</Empty> : (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Title</th><th>Service</th><th>Severity</th><th>Status</th><th>Reported</th></tr></thead>
            <tbody>
              {items.map((i) => (
                <tr key={i._id}>
                  <td><Link to={`/incidents/${i._id}`}>{i.title}</Link></td>
                  <td>{i.service?.name}</td>
                  <td><Severity value={i.severity} /></td>
                  <td><Status value={i.status} /></td>
                  <td className="muted">{new Date(i.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="pager">
        <button className="btn ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Prev</button>
        <span className="muted">Page {meta.page} of {meta.pages} · {meta.total} total</span>
        <button className="btn ghost" disabled={page >= meta.pages} onClick={() => setPage(page + 1)}>Next →</button>
      </div>
    </>
  );
}
