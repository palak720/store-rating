import { Link, useNavigate } from 'react-router-dom';
import { useAuth, homeFor } from '../AuthContext.jsx';

const ROLE_LABEL = { ADMIN: 'Administrator', USER: 'Customer', OWNER: 'Store owner' };

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      <header className="topbar">
        <Link to={homeFor(user.role)} className="brand">Storefront Ratings</Link>
        <nav>
          <span className="who">{user.name} · {ROLE_LABEL[user.role]}</span>
          <Link to="/password">Change password</Link>
          <button className="btn btn-quiet" onClick={() => { logout(); navigate('/login'); }}>Log out</button>
        </nav>
      </header>
      <main className="page">{children}</main>
    </>
  );
}
