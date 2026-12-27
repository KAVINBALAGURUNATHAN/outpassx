import { clearSession, getSession } from './session.js';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// Calls the Express API with the session token. An ended session (401) or a
// wrong-role request (403) signs the tab out and returns to the sign-in page.
export async function api(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const session = getSession();
  if (auth && session) headers.Authorization = `Bearer ${session.token}`;

  let res;
  try {
    res = await fetch(path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError('Could not reach the server. Check your connection and try again.', 0);
  }

  let data = null;
  try { data = await res.json(); } catch { /* non-JSON response */ }

  if (auth && (res.status === 401 || res.status === 403)) {
    clearSession();
    sessionStorage.setItem('signedOutReason', 'Your session has ended. Please sign in again.');
    window.location.assign('/');
    throw new ApiError('Session ended', res.status);
  }

  if (!res.ok || (data && data.success === false)) {
    const fallback = res.status >= 502
      ? "Can't reach the server right now. Please try again in a moment."
      : 'Something went wrong. Please try again.';
    throw new ApiError((data && data.message) || fallback, res.status);
  }
  return data;
}

// The approver endpoints return either an array or { requests } / { data }
export function asList(data) {
  if (Array.isArray(data)) return data;
  return (data && (data.requests || data.data)) || [];
}
