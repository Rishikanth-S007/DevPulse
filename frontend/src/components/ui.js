import React, { useEffect, useState } from 'react';
import { initials, prStatusLabel } from '../util';

export function Pill({ status }) {
  return <span className={`pill pill-${String(status).toLowerCase()}`}>{prStatusLabel(status)}</span>;
}

export function Priority({ level }) {
  return <span className={`prio prio-${String(level).toLowerCase()}`}>{level}</span>;
}

export function Avatar({ name }) {
  return (
    <span className="avatar" aria-hidden="true">
      {initials(name)}
    </span>
  );
}

export function Empty({ children }) {
  return <p className="empty">{children}</p>;
}

// A button that asks for a second click before running a destructive action.
export function ConfirmButton({ label, confirmLabel = 'Confirm', onConfirm, className = '', disabled }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return undefined;
    const t = setTimeout(() => setArmed(false), 3500);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button
      type="button"
      className={`btn ${armed ? 'btn-danger-solid' : 'btn-danger'} ${className}`}
      disabled={disabled}
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else {
          setArmed(true);
        }
      }}
    >
      {armed ? confirmLabel : label}
    </button>
  );
}

export function RepoSelect({ repos, value, onChange, id = 'repo' }) {
  return (
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)} required>
      <option value="">Choose a repository</option>
      {repos.map((r) => (
        <option key={r.id} value={r.id}>
          {r.repoName}
        </option>
      ))}
    </select>
  );
}
