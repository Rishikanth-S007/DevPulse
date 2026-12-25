import React, { useState } from 'react';
import { Empty, Priority, RepoSelect } from '../components/ui';
import { canDecide } from '../config';

export default function Issues({ store, session, backend, act }) {
  const { issues, repos } = store;
  const [form, setForm] = useState({ title: '', priority: 'MEDIUM', repositoryId: '' });
  const [open, setOpen] = useState(false);
  const [showClosed, setShowClosed] = useState(false);
  const rank = { HIGH: 0, MEDIUM: 1, LOW: 2 };
  const rows = issues
    .filter((i) => showClosed || i.status === 'OPEN')
    .sort((a, b) => (a.status === b.status ? rank[a.priority] - rank[b.priority] : a.status === 'OPEN' ? -1 : 1));
  const canToggle = (i) => canDecide(session.role) || i.assignee?.id === session.id;

  async function create(e) {
    e.preventDefault();
    const ok = await act(() => backend.createIssue({ title: form.title.trim(), priority: form.priority, repositoryId: Number(form.repositoryId) }), 'Issue reported');
    if (ok) {
      setForm({ title: '', priority: 'MEDIUM', repositoryId: '' });
      setOpen(false);
    }
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <h1 className="h-page">Issues</h1>
        <div className="head-actions">
          <label className="check"><input type="checkbox" checked={showClosed} onChange={(e) => setShowClosed(e.target.checked)} /> Show closed</label>
          <button type="button" className="btn" onClick={() => setOpen((v) => !v)} aria-expanded={open}>{open ? 'Cancel' : 'Report issue'}</button>
        </div>
      </div>
      {open && (
        <form className="inline-form" onSubmit={create}>
          <label htmlFor="i-title">Title</label>
          <input id="i-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} maxLength={200} required />
          <label htmlFor="i-repo">Repository</label>
          <RepoSelect id="i-repo" repos={repos} value={form.repositoryId} onChange={(v) => setForm({ ...form, repositoryId: v })} />
          <label htmlFor="i-prio">Priority</label>
          <select id="i-prio" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
          <button className="btn btn-primary">Report issue</button>
        </form>
      )}
      {rows.length === 0 ? <Empty>No open issues.</Empty> : (
        <table className="table">
          <thead>
            <tr><th className="c-prio">Priority</th><th>Issue</th><th className="c-author">Assignee</th><th className="c-status">Status</th><th className="c-act"><span className="sr">Actions</span></th></tr>
          </thead>
          <tbody>
            {rows.map((i) => (
              <tr key={i.id} className={i.status === 'CLOSED' ? 'is-closed' : ''}>
                <td className="c-prio"><Priority level={i.priority} /></td>
                <td className="c-title"><span className="title-text">{i.title}</span><span className="repo mono">{i.repository?.repoName}</span></td>
                <td className="c-author">{i.assignee?.fullName || i.assignee?.username || 'Unassigned'}</td>
                <td className="c-status"><span className={`pill pill-${i.status.toLowerCase()}`}>{i.status === 'OPEN' ? 'Open' : 'Closed'}</span></td>
                <td className="c-act">
                  {canToggle(i) && (
                    <button type="button" className="btn btn-sm" onClick={() => act(() => backend.setIssueStatus(i, i.status === 'OPEN' ? 'CLOSED' : 'OPEN'), i.status === 'OPEN' ? 'Issue closed' : 'Issue reopened')}>
                      {i.status === 'OPEN' ? 'Close' : 'Reopen'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
