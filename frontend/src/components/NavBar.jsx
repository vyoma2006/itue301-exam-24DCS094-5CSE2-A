
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { LogoIcon } from './Icons.jsx';

export default function NavBar() {
  const { token, user, role, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const cls = (path) => (pathname === path ? 'active' : '');
  const initials = (user?.name || '?')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <nav className="navbar">
      <div className="nav-inner">
        <Link to="/" className="brand" style={{ textDecoration: 'none', color: 'inherit' }}>
          <LogoIcon /> <span>MediSlot</span>
        </Link>

        <div className="nav-links">
          {!token && (
            <Link to="/" className={cls('/')}>Login</Link>
          )}

          {token && role === 'patient' && (
            <>
              <Link to="/book" className={cls('/book')}>Book</Link>
              <Link to="/my-appointments" className={cls('/my-appointments')}>
                My Appointments
              </Link>
            </>
          )}

          {token && role === 'doctor' && (
            <Link to="/doctor" className={cls('/doctor')}>
              Dashboard
            </Link>
          )}
        </div>

        {token && (
          <div className="nav-user">
            <div className="avatar">{initials}</div>
            <div className="nav-user-info">
              <strong>{user?.name}</strong>
              <span>{role}</span>
            </div>
            <button className="btn btn-ghost" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
