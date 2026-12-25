import { ApiError } from './api';

const DAY = 86400000;
const HOUR = 3600000;

// Sample team. Mirrors the data the hosted demo profile seeds on the server (DemoDataSeeder).
const USERS = [
  { id: 1, username: 'admin', email: 'admin@demo.devpulse', role: 'ROLE_ADMIN', fullName: 'Demo Admin' },
  { id: 2, username: 'demo.manager', email: 'manager@demo.devpulse', role: 'ROLE_MANAGER', fullName: 'Demo Manager' },
  { id: 3, username: 'demo.dev', email: 'dev@demo.devpulse', role: 'ROLE_DEVELOPER', fullName: 'Demo Developer' },
  { id: 4, username: 'asha.k', email: 'asha@demo.devpulse', role: 'ROLE_DEVELOPER', fullName: 'Asha K (sample)' },
  { id: 5, username: 'ravi.m', email: 'ravi@demo.devpulse', role: 'ROLE_DEVELOPER', fullName: 'Ravi M (sample)' },
];

const REPOS = ['LegalGPT', 'DevPulse', 'CodeSync', 'DisputeGuardAI', 'Attendance', 'Hindsight-Prj'];

// [repo, message, author, daysAgo, status]
const COMMITS = [
  [0, 'Route Devanagari queries through translation before retrieval', 3, 1, 'VERIFIED'],
  [0, 'Add Gemini layer with template fallback on 503 and rate limits', 3, 2, 'VERIFIED'],
  [0, 'Correct NDPS s.37 bail wording to commercial quantity only', 4, 3, 'VERIFIED'],
  [0, 'Rebuild kb.json after audit wording fixes', 3, 3, 'VERIFIED'],
  [1, 'Hash JWT secret to a 512-bit key and fail fast when it is short', 3, 1, 'PENDING'],
  [1, 'Stop serialising password hashes in user responses', 3, 1, 'PENDING'],
  [1, 'Lock self-registration to the developer role', 4, 2, 'VERIFIED'],
  [2, 'Debounce editor change events before broadcasting', 5, 4, 'VERIFIED'],
  [2, 'Reconnect the socket with backoff after a drop', 5, 5, 'PENDING'],
  [3, 'Cap uploaded evidence files at 10 MB', 4, 6, 'VERIFIED'],
  [4, 'Fix off-by-one in the monthly attendance percentage', 5, 7, 'REJECTED'],
  [4, 'Export a month of records as CSV', 4, 8, 'VERIFIED'],
  [5, 'Cache the embedding model between requests', 3, 9, 'VERIFIED'],
  [5, 'Add a health endpoint for the host platform', 3, 10, 'PENDING'],
];

// [repo, title, description, author, status, daysAgo]
const PRS = [
  [1, 'Env-driven config and CORS origins', 'Moves the datasource, JWT secret and allowed origins to environment variables.', 3, 'OPEN', 1],
  [0, 'Hindi routing through translation', 'Translate Devanagari queries to English before retrieval so Hindi inputs match the knowledge base.', 3, 'OPEN', 2],
  [2, 'Reconnect with backoff', 'Retries the socket connection with exponential backoff instead of failing silently.', 5, 'OPEN', 3],
  [3, 'Evidence size limit', 'Rejects uploads over 10 MB with a readable error.', 4, 'MERGED', 6],
  [4, 'CSV export', 'Adds a CSV download for one month of attendance.', 4, 'MERGED', 8],
  [4, 'Rewrite percentage calculation', 'Replaces the percentage helper. Closed because the off-by-one was fixed in a smaller change.', 5, 'REJECTED', 7],
];

// [repo, title, priority, status, assignee]
const ISSUES = [
  [1, 'Productivity score is not normalised across contributors', 'HIGH', 'OPEN', 3],
  [1, 'Repository list is not paginated', 'MEDIUM', 'OPEN', 4],
  [0, 'Add reviewed Hindi templates for the 38 answer groups', 'MEDIUM', 'OPEN', 3],
  [2, 'Cursor positions drift after a remote paste', 'HIGH', 'OPEN', 5],
  [3, 'Evidence upload shows no progress indicator', 'LOW', 'CLOSED', 4],
  [4, 'Percentage is wrong in months with a holiday on the 1st', 'HIGH', 'CLOSED', 5],
];

const clone = (x) => JSON.parse(JSON.stringify(x));
const iso = (ms) => new Date(ms).toISOString().replace('Z', '');

function seed(now) {
  const repos = REPOS.map((name, i) => ({
    id: i + 1,
    repoName: name,
    platform: 'GITHUB',
    owner: 'Rishikanth-S007',
    repoUrl: `https://github.com/Rishikanth-S007/${name}`,
    createdAt: iso(now - 30 * DAY),
    user: { id: 2, username: 'demo.manager' },
  }));
  const user = (id) => {
    const u = USERS.find((x) => x.id === id);
    return { id: u.id, username: u.username, fullName: u.fullName, role: u.role };
  };
  const commits = COMMITS.map(([r, message, a, days, status], i) => ({
    id: i + 1,
    commitHash: (0x9f3a1c + i * 7919).toString(16).padStart(8, 'b').slice(0, 8),
    message,
    author: USERS.find((u) => u.id === a).username,
    commitDate: iso(now - days * DAY - ((days * 3) % 11) * HOUR),
    status,
    repository: { id: r + 1, repoName: REPOS[r] },
  }));
  const prs = PRS.map(([r, title, description, a, status, days], i) => ({
    id: i + 1,
    title,
    description,
    status,
    createdAt: iso(now - days * DAY),
    mergedAt: status === 'MERGED' ? iso(now - Math.max(0, days - 1) * DAY) : null,
    repository: { id: r + 1, repoName: REPOS[r] },
    createdBy: user(a),
  }));
  const issues = ISSUES.map(([r, title, priority, status, a], i) => ({
    id: i + 1,
    title,
    priority,
    status,
    repository: { id: r + 1, repoName: REPOS[r] },
    assignee: user(a),
  }));
  return { repos, commits, prs, issues };
}

// In-memory stand-in for the API. Same method names and the same rules the server enforces.
export function createDemoBackend({ now = Date.now(), asUserId = 2 } = {}) {
  let db = seed(now);
  const me = () => USERS.find((u) => u.id === asUserId);
  const summary = (u) => ({ id: u.id, username: u.username, fullName: u.fullName, role: u.role });
  const nextId = (list) => list.reduce((m, x) => Math.max(m, x.id), 0) + 1;
  const repoRef = (id) => {
    const r = db.repos.find((x) => x.id === Number(id));
    if (!r) throw new ApiError('Repository not found', 404);
    return { id: r.id, repoName: r.repoName };
  };
  const decide = (id, status) => {
    const pr = db.prs.find((p) => p.id === Number(id));
    if (!pr) throw new ApiError('Pull request not found', 404);
    if (pr.status !== 'OPEN' && pr.status !== 'REVIEWING') {
      throw new ApiError(`Pull request is already ${pr.status.toLowerCase()}`, 409);
    }
    pr.status = status;
    if (status === 'MERGED') pr.mergedAt = iso(Date.now());
    return clone(pr);
  };

  return {
    kind: 'demo',
    reset() {
      db = seed(Date.now());
    },
    session() {
      const u = me();
      return { token: 'preview', ...summary(u), email: u.email };
    },
    async repos() { return clone(db.repos); },
    async createRepo(d) {
      const r = { id: nextId(db.repos), createdAt: iso(Date.now()), user: summary(me()), ...d };
      db.repos.push(r);
      return clone(r);
    },
    async deleteRepo(id) { db.repos = db.repos.filter((r) => r.id !== Number(id)); },
    async prs() { return clone(db.prs); },
    async createPR(d) {
      const pr = {
        id: nextId(db.prs), title: d.title, description: d.description || '', status: 'OPEN',
        createdAt: iso(Date.now()), mergedAt: null, repository: repoRef(d.repositoryId), createdBy: summary(me()),
      };
      db.prs.push(pr);
      return clone(pr);
    },
    async mergePR(id) { return decide(id, 'MERGED'); },
    async rejectPR(id) { return decide(id, 'REJECTED'); },
    async issues() { return clone(db.issues); },
    async createIssue(d) {
      const i = {
        id: nextId(db.issues), title: d.title, priority: d.priority || 'MEDIUM', status: 'OPEN',
        repository: repoRef(d.repositoryId), assignee: summary(me()),
      };
      db.issues.push(i);
      return clone(i);
    },
    async setIssueStatus(issue, status) {
      const i = db.issues.find((x) => x.id === issue.id);
      if (!i) throw new ApiError('Issue not found', 404);
      i.status = status;
      return clone(i);
    },
    async commits() { return clone(db.commits); },
    async createCommit(d) {
      const c = {
        id: nextId(db.commits), commitHash: Math.random().toString(16).slice(2, 10), message: d.message,
        author: me().username, commitDate: iso(Date.now()), status: 'PENDING', repository: repoRef(d.repositoryId),
      };
      db.commits.push(c);
      return clone(c);
    },
    async scores() {
      return USERS.filter((u) => u.role === 'ROLE_DEVELOPER').map((u) => ({
        username: u.username,
        fullName: u.fullName,
        commits: db.commits.filter((c) => c.author === u.username).length,
        mergedPrs: db.prs.filter((p) => p.status === 'MERGED' && p.createdBy.id === u.id).length,
        resolvedIssues: db.issues.filter((i) => i.status === 'CLOSED' && i.assignee.id === u.id).length,
      }));
    },
    async adminUsers() { return clone(USERS); },
    async adminStats() {
      return {
        totalUsers: USERS.length,
        totalRepositories: db.repos.length,
        pendingPRs: db.prs.filter((p) => p.status === 'OPEN').length,
        systemStatus: 'Stable',
      };
    },
  };
}
