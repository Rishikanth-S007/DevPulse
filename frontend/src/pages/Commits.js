import React, { useState } from 'react';
import { Empty, RepoSelect } from '../components/ui';
import { fullDate, relTime } from '../util';

export default function Commits({ store, backend, act }) {
  const { commits, repos } = store;
  const [form, setForm] = useState({ message: '', repositoryId: '' });
  const [open, setOpen] = useState(false);
  const rows = [...commits].sort((a, b) => String(b.commitDate).localeCompare(String(a.commitDate)));

  async function create(e) {
    e.preventDefault();
    const ok = await act(() => backend.createCommit({ message: form.message.trim(), repositoryId: Number(form.repositoryId) }), 'Commit recorded');
    if (ok) {
      setForm({ message: '', repositoryId: '' });
      setOpen(false);
    }
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <h1 className="h-page">Commit activity</h1>
        <button type="button" className="btn" onClick={() => setOpen((v) => !v)} aria-expanded={open}>{open ? 'Cancel' : 'Record commit'}</button>
      </div>
      {open && (
        <form className="inline-form" onSubmit={create}>
          <label htmlFor="c-msg">Message</label>
          <input id="c-msg" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} maxLength={500} required />
          <label htmlFor="c-repo">Repository</label>
          <RepoSelect id="c-repo" repos={repos} value={form.repositoryId} onChange={(v) => setForm({ ...form, repositoryId: v })} />
          <p className="hint">The commit is recorded under your username.</p>
          <button className="btn btn-primary">Record commit</button>
        </form>
      )}
      {rows.length === 0 ? <Empty>No commits recorded.</Empty> : (
        <table className="table">
          <thead>
            <tr><th className="c-hash">Hash</th><th>Message</th><th className="c-author">Author</th><th className="c-age">When</th><th className="c-status">Status</th></tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id}>
                <td className="c-hash mono">{c.commitHash}</td>
                <td className="c-title"><span className="title-text">{c.message}</span><span className="repo mono">{c.repository?.repoName}</span></td>
                <td className="c-author mono">{c.author}</td>
                <td className="c-age mono" title={fullDate(c.commitDate)}>{relTime(c.commitDate)}</td>
                <td className="c-status"><span className={`pill pill-c-${String(c.status).toLowerCase()}`}>{String(c.status).charAt(0) + String(c.status).slice(1).toLowerCase()}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
