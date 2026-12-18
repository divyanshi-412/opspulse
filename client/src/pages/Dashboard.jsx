import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api/client';
import { ErrorBox } from '../components/Feedback.jsx';

const Stat = ({ label, value, tone }) => (
  <div className={`card stat ${tone || ''}`}><div className="stat-num">{value}</div><div className="muted">{label}</div></div>
);

function Bars({ rows, max }) {
  return rows.map((r) => (
    <div className="bar-row" key={r.label}>
      <span className="bar-label">{r.label}</span>
      <div className="bar"><div className={`bar-fill ${r.cls || ''}`} style={{ width: `${max ? (r.value / max) * 100 : 0}%` }} /></div>
      <span className="bar-val">{r.value}</span>
    </div>
  ));
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/stats').then((r) => setStats(r.data.data)).catch((e) => setError(errorMessage(e)));
  }, []);

  if (error) return <ErrorBox message={error} />;
  if (!stats) return <p className="muted">Loading…</p>;

  const sev = Object.entries(stats.activeBySeverity).map(([label, value]) => ({ label, value, cls: `sev-${label}` }));
  const days = stats.last7Days.map((d) => ({ label: d.date.slice(5), value: d.count }));
  const maxSev = Math.max(1, ...sev.map((s) => s.value));
  const maxDay = Math.max(1, ...days.map((d) => d.value));

  return (
    <>
      <div className="page-head"><h2>Dashboard</h2><Link className="btn" to="/incidents">View incidents</Link></div>
      <div className="grid4">
        <Stat label="Active incidents" value={stats.activeIncidents} tone={stats.activeIncidents ? 'warn' : ''} />
        <Stat label="Investigating" value={stats.status.investigating} />
        <Stat label="Resolved" value={stats.status.resolved} />
        <Stat label="Avg. time to resolve" value={stats.mttrMinutes == null ? '—' : stats.mttrMinutes >= 60 ? `${(stats.mttrMinutes / 60).toFixed(1)}h` : `${stats.mttrMinutes}m`} />
      </div>
      <div className="grid2">
        <div className="card"><h3>Active by severity</h3><Bars rows={sev} max={maxSev} /></div>
        <div className="card"><h3>Most affected services</h3>
          {stats.topServices.length ? <Bars rows={stats.topServices.map((s) => ({ label: s.name, value: s.count }))} max={stats.topServices[0].count} /> : <p className="muted">No active incidents 🎉</p>}
        </div>
      </div>
      <div className="card"><h3>New incidents (last 7 days)</h3>
        {days.length ? <Bars rows={days} max={maxDay} /> : <p className="muted">No incidents this week.</p>}
      </div>
    </>
  );
}
