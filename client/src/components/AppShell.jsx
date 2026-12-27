import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import Logo from './Logo.jsx';
import { ROLES } from '../roles.js';
import { clearSession } from '../session.js';

export default function AppShell({ session, children }) {
  const navigate = useNavigate();
  const role = ROLES[session.role];

  function signOut() {
    clearSession();
    navigate('/', { replace: true });
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div className="topbar-inner">
          <Logo size={24} />
          <div className="topbar-user">
            <div className="topbar-identity">
              <span className="topbar-role">{role.title}</span>
              <span className="topbar-email">{session.email}</span>
            </div>
            <button className="button button-ghost" onClick={signOut}>
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="content">{children}</main>
    </div>
  );
}

export function PageHeader({ title, description, actions }) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        {description && <p className="muted">{description}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
}
