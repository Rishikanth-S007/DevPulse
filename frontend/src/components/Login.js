import React, { useState } from 'react';
import { DEMO_PASSWORD } from '../config';

export default function Login({ backend, health, onSignedIn }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ username: '', password: '', email: '', fullName: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const demoOn = Boolean(health && health.demo && DEMO_PASSWORD);

  async function signIn(username, password) {
    setBusy(true);
    setError('');
    try {
      onSignedIn(await backend.login(username, password));
    } catch (e) {
      setError(e.status === 401 ? 'Username or password is incorrect.' : e.message);
    } finally {
      setBusy(false);
    }
  }

  async function submit(e) {
    e.preventDefault();
    if (mode === 'login') return signIn(form.username.trim(), form.password);
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await backend.register({ ...form, username: form.username.trim() });
      setMode('login');
      setNotice('Account created. Sign in to continue.');
      setForm((f) => ({ ...f, password: '' }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
    return undefined;
  }

  return (
    <main className="login">
      <div className="login-card">
        <div className="brand brand-lg">
          <span className="mark" aria-hidden="true" />
          DevPulse
        </div>
        <p className="login-lede">Pull requests, issues and commit activity across your team's repositories, in one review queue.</p>

        {demoOn && (
          <div className="demo-box">
            <p>
              This is a hosted demo with sample data. Sign in with one click, or read the queue as a manager and try the
              developer view separately.
            </p>
            <div className="demo-actions">
              <button type="button" className="btn btn-primary" disabled={busy} onClick={() => signIn('demo.manager', DEMO_PASSWORD)}>
                Enter as manager
              </button>
              <button type="button" className="btn" disabled={busy} onClick={() => signIn('demo.dev', DEMO_PASSWORD)}>
                Enter as developer
              </button>
            </div>
          </div>
        )}

        <form onSubmit={submit} className="form" noValidate={false}>
          <h1 className="h-form">{mode === 'login' ? 'Sign in' : 'Create an account'}</h1>
          {notice && <p className="note ok" role="status">{notice}</p>}
          {error && <p className="note err" role="alert">{error}</p>}
          <label htmlFor="username">Username</label>
          <input id="username" value={form.username} onChange={set('username')} autoComplete="username" required minLength={3} />
          {mode === 'register' && (
            <>
              <label htmlFor="fullName">Full name</label>
              <input id="fullName" value={form.fullName} onChange={set('fullName')} required />
              <label htmlFor="email">Email</label>
              <input id="email" type="email" value={form.email} onChange={set('email')} autoComplete="email" required />
            </>
          )}
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={form.password}
            onChange={set('password')}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            required
            minLength={mode === 'register' ? 8 : undefined}
          />
          {mode === 'register' && <p className="hint">New accounts are created as developers. A manager or admin role is assigned by an administrator.</p>}
          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Working' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
        <button
          type="button"
          className="linklike center"
          onClick={() => {
            setMode(mode === 'login' ? 'register' : 'login');
            setError('');
            setNotice('');
          }}
        >
          {mode === 'login' ? 'Need an account? Register' : 'Have an account? Sign in'}
        </button>
      </div>
    </main>
  );
}
