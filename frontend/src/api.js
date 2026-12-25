import { API_BASE } from './config';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const SESSION_KEY = 'devpulse.session';

export function loadSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    const s = raw ? JSON.parse(raw) : null;
    return s && s.token ? s : null;
  } catch {
    return null;
  }
}
export function saveSession(session) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* storage unavailable: the session lives in memory only */
  }
}
export function clearSession() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const session = auth ? loadSession() : null;
  if (session) headers.Authorization = `Bearer ${session.token}`;

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Cannot reach the server.', 0);
  }

  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (res.status === 401 && auth && session) {
    clearSession();
    window.dispatchEvent(new Event('devpulse:signed-out'));
  }
  if (!res.ok) {
    const message = typeof data === 'string' ? data : (data && (data.message || data.error)) || `Request failed (${res.status})`;
    throw new ApiError(message, res.status);
  }
  return data;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Free hosting puts the API to sleep. Poll /health until it answers (or give up).
export async function waitForServer(onWaiting, { attempts = 24, delayMs = 4000 } = {}) {
  for (let i = 0; i < attempts; i += 1) {
    try {
      return await request('/health', { auth: false });
    } catch (e) {
      const transient = e.status === 0 || e.status === 502 || e.status === 503 || e.status === 504;
      if (!transient) throw e;
      if (onWaiting) onWaiting(i + 1);
      await sleep(delayMs);
    }
  }
  throw new ApiError('The server did not wake up in time. Try again in a minute.', 503);
}

export function createLiveBackend() {
  return {
    kind: 'live',
    async login(username, password) {
      const r = await request('/auth/login', { method: 'POST', body: { username, password }, auth: false });
      return { token: r.token, id: r.id, username: r.username, role: r.role, fullName: r.fullName, email: r.email };
    },
    register: (data) =>
      request('/auth/register', {
        method: 'POST',
        body: { username: data.username, email: data.email, password: data.password, fullName: data.fullName },
        auth: false,
      }),
    async repos() {
      // /repositories is limited to developers and admins; managers fall back to /owned.
      try {
        return await request('/repositories');
      } catch (e) {
        if (e.status === 403) return request('/repositories/owned');
        throw e;
      }
    },
    createRepo: (data) => request('/repositories', { method: 'POST', body: data }),
    deleteRepo: (id) => request(`/repositories/${id}`, { method: 'DELETE' }),
    prs: () => request('/pullrequests'),
    createPR: (data) => request('/pullrequests', { method: 'POST', body: data }),
    mergePR: (id) => request(`/pullrequests/${id}/merge`, { method: 'PUT' }),
    rejectPR: (id) => request(`/pullrequests/${id}/reject`, { method: 'PUT' }),
    issues: () => request('/issues'),
    createIssue: (data) => request('/issues', { method: 'POST', body: data }),
    setIssueStatus: (issue, status) =>
      request(`/issues/${issue.id}`, { method: 'PUT', body: { title: issue.title, priority: issue.priority, status } }),
    commits: () => request('/commits'),
    createCommit: (data) => request('/commits', { method: 'POST', body: data }),
    async scores(role) {
      if (role === 'ROLE_DEVELOPER') return [await request('/productivity/me')];
      return request('/productivity/all');
    },
    adminUsers: () => request('/admin/users'),
    adminStats: () => request('/admin/stats'),
  };
}
