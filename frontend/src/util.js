// Backend timestamps are LocalDateTime strings without a zone. The hosted API runs in UTC, so read them as UTC.
export function parseDate(value) {
  if (!value) return null;
  const s = String(value);
  const hasZone = /(Z|[+-]\d{2}:?\d{2})$/.test(s);
  const d = new Date(hasZone ? s : `${s}Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function relTime(value, now = Date.now()) {
  const d = parseDate(value);
  if (!d) return '';
  const sec = Math.max(0, Math.round((now - d.getTime()) / 1000));
  if (sec < 45) return 'just now';
  const min = Math.round(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.round(hr / 24);
  if (day < 30) return `${day}d ago`;
  return d.toISOString().slice(0, 10);
}

export function fullDate(value) {
  const d = parseDate(value);
  return d ? d.toISOString().replace('T', ' ').slice(0, 16) + ' UTC' : '';
}

// Same weights as the backend's ProductivityService. These are raw counts, not normalised.
export const SCORE_WEIGHTS = { commits: 0.4, mergedPrs: 0.4, resolvedIssues: 0.2 };

export function score({ commits = 0, mergedPrs = 0, resolvedIssues = 0 }) {
  const total =
    commits * SCORE_WEIGHTS.commits + mergedPrs * SCORE_WEIGHTS.mergedPrs + resolvedIssues * SCORE_WEIGHTS.resolvedIssues;
  return Math.round(total * 10) / 10;
}

export function initials(name = '') {
  const parts = String(name).replace(/\(.*\)/, '').trim().split(/[\s._-]+/).filter(Boolean);
  return (parts[0]?.[0] || '?').toUpperCase() + (parts[1]?.[0] || '').toUpperCase();
}

export const prStatusLabel = (s) => ({ OPEN: 'Open', REVIEWING: 'Reviewing', MERGED: 'Merged', REJECTED: 'Rejected' }[s] || s);

export function countBy(items, keyFn) {
  const out = {};
  items.forEach((i) => {
    const k = keyFn(i);
    out[k] = (out[k] || 0) + 1;
  });
  return out;
}
