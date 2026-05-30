import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout, isAdmin, isManager } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">TF</span>
          <div>
            <strong>TaskFlow</strong>
            <small>Team task management</small>
          </div>
        </div>
        <nav className="nav-links">
          <NavLink to="/tasks" end>
            Tasks
          </NavLink>
          {isAdmin && (
            <NavLink to="/users">Users</NavLink>
          )}
        </nav>
        <div className="user-menu">
          <div className="user-chip">
            <span>{user?.name}</span>
            <small>{user?.role}</small>
          </div>
          <button type="button" className="btn btn-ghost" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>
      <main className="main-content">
        <Outlet />
      </main>
      <footer className="footer">
        API docs:{' '}
        <a href="http://localhost:3000/api-docs" target="_blank" rel="noreferrer">
          Swagger
        </a>
        {isManager && ' · Managers can create & assign tasks'}
      </footer>
    </div>
  );
}
