import React, { useEffect, useState } from 'react';
import { roleLabel } from '../config';

export default function Admin({ backend }) {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let alive = true;
    Promise.all([backend.adminUsers(), backend.adminStats()])
      .then(([u, s]) => { if (alive) { setUsers(u); setStats(s); } })
      .catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, [backend]);

  return (
    <section className="panel">
      <div className="panel-head"><h1 className="h-page">Administration</h1></div>
      {error && <p className="note err" role="alert">{error}</p>}
      {stats && (
        <div className="strip inner">
          {[['Users', stats.totalUsers], ['Repositories', stats.totalRepositories], ['Open pull requests', stats.pendingPRs], ['Status', stats.systemStatus]].map(([l, n]) => (
            <div key={l} className="stat"><span className="stat-n">{n}</span><span className="stat-l">{l}</span></div>
          ))}
        </div>
      )}
      <table className="table">
        <thead><tr><th>User</th><th className="c-author">Role</th><th>Email</th></tr></thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td className="c-title"><span className="title-text">{u.fullName}</span><span className="repo mono">{u.username}</span></td>
              <td className="c-author">{roleLabel(u.role)}</td>
              <td className="mono">{u.email}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
