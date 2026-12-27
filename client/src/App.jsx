import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import { getSession } from './session.js';
import { ROLES } from './roles.js';
import Login from './pages/Login.jsx';
import AppShell from './components/AppShell.jsx';
import Student from './pages/Student.jsx';
import Advisor from './pages/Advisor.jsx';
import Hod from './pages/Hod.jsx';
import Floor from './pages/Floor.jsx';

const PAGES = { student: Student, advisor: Advisor, hod: Hod, floor: Floor };

// A dashboard opens only for the role this tab signed in as
function Dashboard() {
  const { role } = useParams();
  const session = getSession();
  if (!session) return <Navigate to="/" replace />;
  if (!ROLES[role] || role !== session.role) return <Navigate to={`/dashboard/${session.role}`} replace />;

  const Page = PAGES[role];
  return (
    <AppShell session={session}>
      <Page session={session} />
    </AppShell>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/dashboard/:role" element={<Dashboard />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
