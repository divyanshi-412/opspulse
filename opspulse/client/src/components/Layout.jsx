import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <>
      <header className="nav">
        <span className="brand">◉ OpsPulse</span>
        <nav>
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/incidents">Incidents</NavLink>
          <NavLink to="/services">Services</NavLink>
        </nav>
        <span className="spacer" />
        <span className="muted">{user.name}</span>
        <button className="btn ghost" onClick={() => { logout(); navigate('/login'); }}>Log out</button>
      </header>
      <main className="container"><Outlet /></main>
    </>
  );
}
