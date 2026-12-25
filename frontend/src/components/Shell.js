import React from 'react';
import { Avatar } from './ui';
import { ROLES, roleLabel } from '../config';

export const ROUTES = [
  { id: 'queue', label: 'Queue' },
  { id: 'repos', label: 'Repositories' },
  { id: 'issues', label: 'Issues' },
  { id: 'commits', label: 'Commits' },
  { id: 'team', label: 'Team' },
  { id: 'admin', label: 'Admin', roles: [ROLES.admin] },
];

export default function Shell({ session, route, counts, tag, onNavigate, onSignOut, children }) {
  const items = ROUTES.filter((r) => !r.roles || r.roles.includes(session.role));
  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="mark" aria-hidden="true" />
          DevPulse
        </div>
        {tag && <span className="envtag">{tag}</span>}
        <div className="who">
          <Avatar name={session.fullName || session.username} />
          <span className="who-text">
            <span className="who-name">{session.fullName || session.username}</span>
            <span className="who-role">{roleLabel(session.role)}</span>
          </span>
          {onSignOut && (
            <button type="button" className="btn btn-quiet" onClick={onSignOut}>
              Sign out
            </button>
          )}
        </div>
      </header>
      <nav className="nav" aria-label="Sections">
        {items.map((r) => (
          <a
            key={r.id}
            href={`#/${r.id}`}
            className={`nav-item${route === r.id ? ' is-active' : ''}`}
            aria-current={route === r.id ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(r.id);
            }}
          >
            {r.label}
            {counts[r.id] > 0 && <span className="nav-count">{counts[r.id]}</span>}
          </a>
        ))}
      </nav>
      <main className="main">{children}</main>
    </div>
  );
}
