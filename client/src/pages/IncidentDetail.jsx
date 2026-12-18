import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api/client';
import { Severity, Status } from '../components/Badges.jsx';
import { ErrorBox } from '../components/Feedback.jsx';
import { useAuth } from '../context/AuthContext.jsx';

// Mirrors the server's state machine so the UI only offers valid moves.
const NEXT = { open: ['investigating', 'resolved'], investigating: ['open', 'resolved'], resolved: ['open'] };

export default function IncidentDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [incident, setIncident] = useState(null);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/incidents/${id}`).then((r) => setIncident(r.data.data)).catch((e) => setError(errorMessage(e)));
  }, [id]);

  const post = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post(`/incidents/${id}/updates`, { message, ...(status && { status }) });
      setIncident(data.data);
      setMessage('');
      setStatus('');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!window.confirm('Delete this incident permanently?')) return;
    try {
      await api.delete(`/incidents/${id}`);
      navigate('/incidents');
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  if (!incident) return error ? <ErrorBox message={error} /> : <p className="muted">Loading…</p>;
  const isReporter = incident.reporter?._id === user._id;

  return (
    <>
      <p><Link to="/incidents">← All incidents</Link></p>
      <div className="card">
        <div className="page-head"><h2>{incident.title}</h2>{isReporter && <button className="btn danger" onClick={remove}>Delete</button>}</div>
        <p><Severity value={incident.severity} /> <Status value={incident.status} /> <span className="muted">on <b>{incident.service?.name}</b> ({incident.service?.environment}) · reported by {incident.reporter?.name} · {new Date(incident.createdAt).toLocaleString()}</span></p>
        {incident.description && <p>{incident.description}</p>}
        {incident.resolvedAt && <p className="muted">Resolved {new Date(incident.resolvedAt).toLocaleString()}</p>}
      </div>

      <div className="card">
        <h3>Timeline</h3>
        {incident.updates.length === 0 && <p className="muted">No updates yet.</p>}
        <ul className="timeline">
          {incident.updates.map((u) => (
            <li key={u._id}>
              <div className="muted small">{u.author?.name} · {new Date(u.createdAt).toLocaleString()}</div>
              {u.statusChange && <div>Status: <Status value={u.statusChange.from} /> → <Status value={u.statusChange.to} /></div>}
              <div>{u.message}</div>
            </li>
          ))}
        </ul>
        <form className="form" onSubmit={post}>
          <ErrorBox message={error} />
          <label>Add update<textarea rows={2} value={message} onChange={(e) => setMessage(e.target.value)} required maxLength={1000} /></label>
          <div className="row">
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Keep status ({incident.status})</option>
              {NEXT[incident.status].map((s) => <option key={s} value={s}>Move to {s}</option>)}
            </select>
            <button className="btn" disabled={busy}>{busy ? 'Posting…' : 'Post update'}</button>
          </div>
        </form>
      </div>
    </>
  );
}
