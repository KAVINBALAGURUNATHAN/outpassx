import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Info } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import { ROLES, ROLE_ORDER } from '../roles.js';
import { api } from '../api.js';
import { getSession, saveSession } from '../session.js';

export default function Login() {
  const navigate = useNavigate();
  const [role, setRole] = useState(null);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [demoCode, setDemoCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(() => {
    const reason = sessionStorage.getItem('signedOutReason');
    sessionStorage.removeItem('signedOutReason');
    return reason || '';
  });
  const codeRef = useRef(null);

  useEffect(() => { if (codeSent) codeRef.current?.focus(); }, [codeSent]);

  const session = getSession();
  if (session) return <Navigate to={`/dashboard/${session.role}`} replace />;

  function chooseRole(r) {
    setRole(r);
    setEmail('');
    setCode('');
    setCodeSent(false);
    setDemoCode('');
    setError('');
    setNotice('');
  }

  async function sendCode(address = email) {
    const value = address.trim();
    if (!value) return setError('Enter your email address.');
    setBusy(true);
    setError('');
    try {
      const data = await api('/auth/send-otp', { method: 'POST', body: { email: value, role }, auth: false });
      setEmail(value);
      setCodeSent(true);
      setCode('');
      setDemoCode(data.demo_otp ? String(data.demo_otp) : '');
    } catch (err) {
      setError(err.status === 404
        ? `No ${ROLES[role].title.toLowerCase()} account uses ${value}. Check the email, or choose a different role.`
        : err.message);
    } finally {
      setBusy(false);
    }
  }

  async function signIn(e) {
    e.preventDefault();
    if (code.length !== 6) return setError('Enter the 6-digit code.');
    setBusy(true);
    setError('');
    try {
      const data = await api('/auth/verify-otp', { method: 'POST', body: { email, role, otp: code }, auth: false });
      saveSession({ token: data.token, email, role });
      navigate(`/dashboard/${role}`, { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  function signInWithDemo() {
    const address = `${role}@example.com`;
    setEmail(address);
    sendCode(address);
  }

  return (
    <div className="auth">
      <div className="auth-panel">
        <div className="auth-brand">
          <Logo />
        </div>

        {!role ? (
          <>
            <h1 className="auth-title">Sign in</h1>
            <p className="muted auth-subtitle">Choose how you use OutpassX. You'll get a one-time code by email.</p>
            {notice && <div className="notice"><Info size={16} /><span>{notice}</span></div>}

            <ul className="role-list">
              {ROLE_ORDER.map(key => {
                const r = ROLES[key];
                const Icon = r.icon;
                return (
                  <li key={key}>
                    <button className="role-option" onClick={() => chooseRole(key)}>
                      <span className="role-icon"><Icon size={18} /></span>
                      <span className="role-text">
                        <span className="role-title">{r.title}</span>
                        <span className="role-description">{r.description}</span>
                      </span>
                      <ChevronRight size={16} className="role-chevron" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <>
            <button className="back-link" onClick={() => chooseRole(null)}>
              <ArrowLeft size={14} />
              All roles
            </button>
            <h1 className="auth-title">Sign in as {ROLES[role].title.toLowerCase()}</h1>
            <p className="muted auth-subtitle">{ROLES[role].description}.</p>

            <form onSubmit={codeSent ? signIn : e => { e.preventDefault(); sendCode(); }} noValidate>
              <label className="field">
                <span className="field-label">Email</span>
                <input
                  className="input"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={e => { setEmail(e.target.value); if (codeSent) { setCodeSent(false); setDemoCode(''); } }}
                  autoFocus
                />
                <span className="field-hint">{ROLES[role].emailHint}</span>
              </label>

              {codeSent && (
                <label className="field">
                  <span className="field-label">6-digit code</span>
                  <input
                    ref={codeRef}
                    className="input input-code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="000000"
                    value={code}
                    onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
                  />
                  <span className="field-hint">
                    {demoCode
                      ? <>Demo account: your code is <span className="mono strong">{demoCode}</span></>
                      : <>Sent to {email}. It expires in 5 minutes.</>}
                  </span>
                </label>
              )}

              {error && <p className="error-text" role="alert">{error}</p>}

              <button className="button button-primary button-block" type="submit" disabled={busy}>
                {busy ? 'Please wait…' : codeSent ? 'Sign in' : 'Send code'}
              </button>
              {codeSent && (
                <button type="button" className="link-button" onClick={() => sendCode()} disabled={busy}>
                  Send a new code
                </button>
              )}
            </form>

            <div className="auth-demo">
              <span className="muted">Just looking around?</span>
              <button type="button" className="link-button" onClick={signInWithDemo} disabled={busy}>
                Use the demo {ROLES[role].title.toLowerCase()} account
              </button>
            </div>
          </>
        )}
      </div>

      <p className="auth-footer muted">
        Requests move from student to class advisor, HOD and floor incharge.
      </p>
    </div>
  );
}
