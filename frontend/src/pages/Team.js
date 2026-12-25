import React, { useEffect, useState } from 'react';
import { Empty } from '../components/ui';
import { SCORE_WEIGHTS, score } from '../util';

export default function Team({ session, backend }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let alive = true;
    backend.scores(session.role).then((r) => alive && setRows(r)).catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, [backend, session.role]);

  const ranked = (rows || [])
    .map((r) => ({ ...r, total: typeof r.totalScore === 'number' ? Math.round(r.totalScore * 10) / 10 : score(r) }))
    .sort((a, b) => b.total - a.total);
  const max = Math.max(1, ...ranked.map((r) => r.total));

  return (
    <section className="panel">
      <div className="panel-head"><h1 className="h-page">{session.role === 'ROLE_DEVELOPER' ? 'Your score' : 'Team ranking'}</h1></div>
      <p className="formula mono">
        score = {SCORE_WEIGHTS.commits} x commits + {SCORE_WEIGHTS.mergedPrs} x merged PRs + {SCORE_WEIGHTS.resolvedIssues} x closed issues
      </p>
      <p className="hint pad">Raw counts, not adjusted for team size or change size, so read the ranking as activity rather than quality.</p>
      {error && <p className="note err" role="alert">{error}</p>}
      {rows && ranked.length === 0 && <Empty>No developer activity yet.</Empty>}
      {ranked.length > 0 && (
        <table className="table">
          <thead>
            <tr><th className="c-rank">#</th><th>Developer</th><th className="c-num">Commits</th><th className="c-num">Merged PRs</th><th className="c-num">Closed issues</th><th className="c-bar">Score</th></tr>
          </thead>
          <tbody>
            {ranked.map((r, i) => (
              <tr key={r.username}>
                <td className="c-rank mono">{i + 1}</td>
                <td className="c-title"><span className="title-text">{r.fullName || r.username}</span><span className="repo mono">{r.username}</span></td>
                <td className="c-num mono">{r.commits}</td>
                <td className="c-num mono">{r.mergedPrs}</td>
                <td className="c-num mono">{r.resolvedIssues}</td>
                <td className="c-bar">
                  <span className="bar" role="img" aria-label={`Score ${r.total}`}><span className="bar-fill" style={{ width: `${(r.total / max) * 100}%` }} /></span>
                  <span className="mono bar-n">{r.total}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
