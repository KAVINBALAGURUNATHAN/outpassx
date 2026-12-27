// The session lives in sessionStorage, so each browser tab can be signed in as a different role
const KEYS = ['token', 'email', 'role'];

export function getSession() {
  const token = sessionStorage.getItem('token');
  const email = sessionStorage.getItem('email');
  const role = sessionStorage.getItem('role');
  return token && email && role ? { token, email, role } : null;
}

export function saveSession({ token, email, role }) {
  sessionStorage.setItem('token', token);
  sessionStorage.setItem('email', email);
  sessionStorage.setItem('role', role);
}

export function clearSession() {
  KEYS.forEach(k => sessionStorage.removeItem(k));
}
