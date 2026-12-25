import React, { useEffect, useMemo, useState } from 'react';
import { Pill, Empty, Avatar, ConfirmButton, RepoSelect } from '../components/ui';
import { canDecide } from '../config';
import { countBy, fullDate, relTime } from '../util';

const FILTERS = [
  ['open', 'Open'],
  ['merged', 'Merged'],
  ['rejected', 'Rejected'],
  ['all', 'All'],
];
const isOpen = (p) => p.status === 'OPEN' || p.status === 'REVIEWING';
const matches = (p, f) => f === 'all' || (f === 'open' ? isOpen(p) : p.status === f.toUpperCase());

export default function Queue({ store, session, backend, preview, act }) {
  const { prs, issues, commits, repos, reload } = store;
  const [filter, setFilter] = useState(preview ? 'all' : 'open');
  const [selectedId, setSelectedId] = useState(null);
  const [autoplay, setAutoplay] = useState(preview);
  const [armedId, setArmedId] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', repositoryId: '' });
  const [showForm, setShowForm] = useState(false);
  const decide = canDecide(session.role);

  const rows = useMemo(
    () => prs.filter((p) => matches(p, filter)).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
    [prs, filter]
  );
  const counts = countBy(prs, (p) => (isOpen(p) ? 'open' : p.status.toLowerCase()));
  const shown = prs.find((p) => p.id === selectedId) || rows[0] || null;

  const merge = (p) => act(() => backend.mergePR(p.id), `Merged #${p.id}`);
  const reject = (p) => act(() => backend.rejectPR(p.id), `Rejected #${p.id}`);

  // j/k move the selection, m merges, x then x again rejects.
  useEffect(() => {
    function onKey(e) {
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.metaKey || e.ctrlKey || e.altKey) return;
      const idx = rows.findIndex((p) => shown && p.id === shown.id);
      if (e.key === 'j' || e.key === 'k') {
        const next = rows[Math.min(rows.length - 1, Math.max(0, idx + (e.key === 'j' ? 1 : -1)))];
        if (next) setSelectedId(next.id);
        setAutoplay(false);
      } else if (decide && shown && isOpen(shown) && e.key === 'm') {
        merge(shown);
      } else if (decide && shown && isOpen(shown) && e.key === 'x') {
        if (armedId === shown.id) {
          setArmedId(null);
          reject(shown);
        } else {
          setArmedId(shown.id);
        }
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    if (armedId === null) return undefined;
    const t = setTimeout(() => setArmedId(null), 3500);
    return () => clearTimeout(t);
  }, [armedId]);

  // Preview only: walk through selecting a pull request, merging one and rejecting another, then start over.
  useEffect(() => {
    if (!autoplay) return undefined;
    let alive = true;
    const timers = [];
    const at = (ms, fn) => timers.push(setTimeout(() => alive && fn(), ms));
    const cycle = () => {
      at(900, () => setSelectedId(1));
      at(2800, () => backend.mergePR(1).then(reload));
      at(4800, () => setSelectedId(2));
      at(6600, () => backend.rejectPR(2).then(reload));
      at(8600, () => setSelectedId(3));
      at(11000, () => {
        backend.reset();
        setSelectedId(null);
        reload();
      });
      at(11400, cycle);
    };
    cycle();
    return () => {
      alive = false;
      timers.forEach(clearTimeout);
    };
  }, [autoplay, backend, reload]);

  async function create(e) {
    e.preventDefault();
    const ok = await act(
      () => backend.createPR({ title: form.title.trim(), description: form.description.trim(), repositoryId: Number(form.repositoryId) }),
      'Pull request opened'
    );
    if (ok) {
      setForm({ title: '', description: '', repositoryId: '' });
      setShowForm(false);
    }
  }

  const repoCommits = shown ? commits.filter((c) => c.repository && c.repository.id === shown.repository?.id).slice(0, 3) : [];
  const repoIssues = shown ? issues.filter((i) => i.status === 'OPEN' && i.repository?.id === shown.repository?.id).slice(0, 3) : [];

  return (
    <div className="queue" onPointerDown={() => setAutoplay(false)}>
      <section className="strip" aria-label="Summary">
        {[
          ['Open', counts.open || 0, 'signal'],
          ['Merged', counts.merged || 0, ''],
          ['Rejected', counts.rejected || 0, ''],
          ['Open issues', issues.filter((i) => i.status === 'OPEN').length, ''],
        ].map(([label, n, tone]) => (
          <div key={label} className="stat">
            <span className={`stat-n ${tone}`}>{n}</span>
            <span className="stat-l">{label}</span>
          </div>
        ))}
      </section>

      <div className="queue-grid">
        <section className="panel" aria-label="Pull requests">
          <div className="panel-head">
            <div className="tabs" role="tablist" aria-label="Filter pull requests">
              {FILTERS.map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={filter === id}
                  className={`tab${filter === id ? ' is-active' : ''}`}
                  onClick={() => setFilter(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <button type="button" className="btn" onClick={() => setShowForm((v) => !v)} aria-expanded={showForm}>
              {showForm ? 'Cancel' : 'New pull request'}
            </button>
          </div>

          {showForm && (
            <form className="inline-form" onSubmit={create}>
              <label htmlFor="pr-title">Title</label>
              <input id="pr-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} maxLength={200} required />
              <label htmlFor="pr-repo">Repository</label>
              <RepoSelect id="pr-repo" repos={repos} value={form.repositoryId} onChange={(v) => setForm({ ...form, repositoryId: v })} />
              <label htmlFor="pr-desc">Description</label>
              <textarea id="pr-desc" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <button className="btn btn-primary">Open pull request</button>
            </form>
          )}

          {rows.length === 0 ? (
            <Empty>{filter === 'open' ? 'Nothing waiting for review.' : 'No pull requests match this filter.'}</Empty>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th className="c-id">#</th>
                  <th>Pull request</th>
                  <th className="c-author">Author</th>
                  <th className="c-age">Opened</th>
                  <th className="c-status">Status</th>
                  {decide && <th className="c-act"><span className="sr">Actions</span></th>}
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id} className={shown && p.id === shown.id ? 'is-selected' : ''} onClick={() => setSelectedId(p.id)}>
                    <td className="c-id mono">{p.id}</td>
                    <td className="c-title">
                      <button type="button" className="rowlink" onClick={() => setSelectedId(p.id)} aria-current={shown && p.id === shown.id ? 'true' : undefined}>
                        {p.title}
                      </button>
                      <span className="repo mono">{p.repository?.repoName}</span>
                    </td>
                    <td className="c-author">{p.createdBy?.fullName || p.createdBy?.username}</td>
                    <td className="c-age mono" title={fullDate(p.createdAt)}>{relTime(p.createdAt)}</td>
                    <td className="c-status"><Pill status={p.status} /></td>
                    {decide && (
                      <td className="c-act">
                        {isOpen(p) && (
                          <span className="act-row" onClick={(e) => e.stopPropagation()}>
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => merge(p)}>Merge</button>
                            <ConfirmButton className="btn-sm" label="Reject" confirmLabel="Sure?" onConfirm={() => reject(p)} />
                          </span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {decide && <p className="keys">Keys: <kbd>j</kbd> <kbd>k</kbd> move, <kbd>m</kbd> merge, <kbd>x</kbd> twice rejects.</p>}
        </section>

        <aside className="panel detail" aria-label="Selected pull request" aria-live="polite">
          {!shown ? (
            <Empty>Select a pull request to see its details.</Empty>
          ) : (
            <>
              <div className="detail-head">
                <span className="mono dim">#{shown.id}</span>
                <Pill status={shown.status} />
              </div>
              <h2 className="detail-title">{shown.title}</h2>
              <p className="detail-meta">
                <span className="mono">{shown.repository?.repoName}</span>
                <span className="sep" aria-hidden="true">/</span>
                <Avatar name={shown.createdBy?.fullName || shown.createdBy?.username} />
                {shown.createdBy?.fullName || shown.createdBy?.username}
              </p>
              {shown.description && <p className="detail-desc">{shown.description}</p>}

              <h3 className="h-small">Timeline</h3>
              <ol className="timeline">
                <li><span className="t-dot" />Opened <span className="dim mono">{relTime(shown.createdAt)}</span></li>
                {shown.status === 'MERGED' && <li className="t-merged"><span className="t-dot" />Merged <span className="dim mono">{relTime(shown.mergedAt) || 'just now'}</span></li>}
                {shown.status === 'REJECTED' && <li className="t-rejected"><span className="t-dot" />Rejected</li>}
                {isOpen(shown) && <li className="t-wait"><span className="t-dot" />Waiting for review</li>}
              </ol>

              <h3 className="h-small">Recent commits in this repository</h3>
              {repoCommits.length === 0 ? <p className="dim small">None recorded.</p> : (
                <ul className="mini">
                  {repoCommits.map((c) => (
                    <li key={c.id}><span className="mono hash">{c.commitHash}</span>{c.message}</li>
                  ))}
                </ul>
              )}

              <h3 className="h-small">Open issues in this repository</h3>
              {repoIssues.length === 0 ? <p className="dim small">None open.</p> : (
                <ul className="mini">
                  {repoIssues.map((i) => (
                    <li key={i.id}><span className={`prio prio-${i.priority.toLowerCase()}`}>{i.priority}</span>{i.title}</li>
                  ))}
                </ul>
              )}

              {decide && isOpen(shown) && (
                <div className="detail-actions">
                  <button type="button" className="btn btn-primary" onClick={() => merge(shown)}>Merge</button>
                  <ConfirmButton label="Reject" confirmLabel="Confirm reject" onConfirm={() => reject(shown)} />
                </div>
              )}
              {!decide && isOpen(shown) && <p className="dim small">Only managers and admins can merge or reject.</p>}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
