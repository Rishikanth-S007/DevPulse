import React, { useState } from 'react';
import { Empty, ConfirmButton } from '../components/ui';
import { canCreateRepo } from '../config';
import { relTime } from '../util';

export default function Repos({ store, session, backend, act }) {
  const { repos, prs, commits } = store;
  const [form, setForm] = useState({ repoName: '', platform: 'GITHUB', owner: '', repoUrl: '' });
  const [open, setOpen] = useState(false);
  const can = canCreateRepo(session.role);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function create(e) {
    e.preventDefault();
    const ok = await act(() => backend.createRepo({ ...form, repoName: form.repoName.trim(), owner: form.owner.trim(), repoUrl: form.repoUrl.trim() }), 'Repository added');
    if (ok) {
      setForm({ repoName: '', platform: 'GITHUB', owner: '', repoUrl: '' });
      setOpen(false);
    }
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <h1 className="h-page">Repositories</h1>
        {can && <button type="button" className="btn" onClick={() => setOpen((v) => !v)} aria-expanded={open}>{open ? 'Cancel' : 'Add repository'}</button>}
      </div>
      {open && (
        <form className="inline-form" onSubmit={create}>
          <label htmlFor="r-name">Name</label>
          <input id="r-name" value={form.repoName} onChange={set('repoName')} required />
          <label htmlFor="r-platform">Platform</label>
          <select id="r-platform" value={form.platform} onChange={set('platform')}>
            <option value="GITHUB">GitHub</option>
            <option value="GITLAB">GitLab</option>
          </select>
          <label htmlFor="r-owner">Owner</label>
          <input id="r-owner" value={form.owner} onChange={set('owner')} required />
          <label htmlFor="r-url">URL</label>
          <input id="r-url" type="url" value={form.repoUrl} onChange={set('repoUrl')} placeholder="https://github.com/owner/name" required />
          <button className="btn btn-primary">Add repository</button>
        </form>
      )}
      {repos.length === 0 ? <Empty>No repositories yet.</Empty> : (
        <table className="table">
          <thead>
            <tr><th>Repository</th><th className="c-author">Platform</th><th className="c-num">PRs</th><th className="c-num">Commits</th><th className="c-age">Added</th>{can && <th className="c-act"><span className="sr">Actions</span></th>}</tr>
          </thead>
          <tbody>
            {repos.map((r) => (
              <tr key={r.id}>
                <td className="c-title">
                  <a className="rowlink" href={r.repoUrl} target="_blank" rel="noreferrer">{r.repoName}</a>
                  <span className="repo mono">{r.owner}</span>
                </td>
                <td className="c-author">{r.platform === 'GITLAB' ? 'GitLab' : 'GitHub'}</td>
                <td className="c-num mono">{prs.filter((p) => p.repository?.id === r.id).length}</td>
                <td className="c-num mono">{commits.filter((c) => c.repository?.id === r.id).length}</td>
                <td className="c-age mono">{relTime(r.createdAt)}</td>
                {can && <td className="c-act"><ConfirmButton className="btn-sm" label="Delete" confirmLabel="Delete?" onConfirm={() => act(() => backend.deleteRepo(r.id), 'Repository deleted')} /></td>}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
