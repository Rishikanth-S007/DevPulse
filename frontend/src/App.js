import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Shell, { ROUTES } from './components/Shell';
import Login from './components/Login';
import Queue from './pages/Queue';
import Repos from './pages/Repos';
import Issues from './pages/Issues';
import Commits from './pages/Commits';
import Team from './pages/Team';
import Admin from './pages/Admin';
import { ApiError, clearSession, createLiveBackend, loadSession, saveSession, waitForServer } from './api';
import { createDemoBackend } from './demo';
import { isPreview } from './config';

function useRoute() {
  const read = () => {
    const id = window.location.hash.replace(/^#\/?/, '').split('?')[0];
    return ROUTES.some((r) => r.id === id) ? id : 'queue';
  };
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => setRoute(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = useCallback((id) => {
    window.location.hash = `#/${id}`;
  }, []);
  return [route, go];
}

function useStore(backend, enabled) {
  const [data, setData] = useState({ repos: [], prs: [], issues: [], commits: [] });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const reload = useCallback(async () => {
    try {
      const [repos, prs, issues, commits] = await Promise.all([backend.repos(), backend.prs(), backend.issues(), backend.commits()]);
      setData({ repos, prs, issues, commits });
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [backend]);
  useEffect(() => {
    if (enabled) reload();
  }, [enabled, reload]);
  return { ...data, error, loading, reload };
}

export default function App() {
  const preview = useMemo(() => isPreview(), []);
  const backend = useMemo(() => (preview ? createDemoBackend() : createLiveBackend()), [preview]);
  const [session, setSession] = useState(() => (preview ? backend.session() : loadSession()));
  const [phase, setPhase] = useState(preview ? 'ready' : 'waking');
  const [retry, setRetry] = useState(0);
  const [health, setHealth] = useState(null);
  const [bootError, setBootError] = useState('');
  const [toast, setToast] = useState(null);
  const [route, go] = useRoute();
  const toastTimer = useRef(null);

  useEffect(() => {
    if (preview) return undefined;
    let alive = true;
    setPhase('waking');
    setBootError('');
    waitForServer()
      .then((h) => {
        if (!alive) return;
        setHealth(h);
        setPhase('ready');
      })
      .catch((e) => {
        if (!alive) return;
        setBootError(e.message);
        setPhase('down');
      });
    return () => {
      alive = false;
    };
  }, [preview, retry]);

  useEffect(() => {
    const out = () => setSession(null);
    window.addEventListener('devpulse:signed-out', out);
    return () => window.removeEventListener('devpulse:signed-out', out);
  }, []);

  const store = useStore(backend, phase === 'ready' && Boolean(session));

  const say = useCallback((text, kind = 'ok') => {
    setToast({ text, kind });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  }, []);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const { reload } = store;
  const act = useCallback(
    async (fn, okText) => {
      try {
        await fn();
        await reload();
        if (okText) say(okText);
        return true;
      } catch (e) {
        say(e instanceof ApiError ? e.message : 'Something went wrong.', 'err');
        return false;
      }
    },
    [reload, say]
  );

  function signedIn(s) {
    saveSession(s);
    setSession(s);
    go('queue');
  }
  function signOut() {
    clearSession();
    setSession(null);
  }

  if (phase === 'waking') {
    return (
      <main className="boot" role="status">
        <div className="brand brand-lg"><span className="mark" aria-hidden="true" />DevPulse</div>
        <p className="boot-title">Waking the server</p>
        <p className="boot-sub">The demo API runs on a free host that sleeps when idle. This takes up to a minute.</p>
        <span className="boot-bar" aria-hidden="true" />
      </main>
    );
  }
  if (phase === 'down') {
    return (
      <main className="boot" role="alert">
        <div className="brand brand-lg"><span className="mark" aria-hidden="true" />DevPulse</div>
        <p className="boot-title">The server is not responding</p>
        <p className="boot-sub">{bootError}</p>
        <button type="button" className="btn btn-primary" onClick={() => setRetry((r) => r + 1)}>Try again</button>
      </main>
    );
  }
  if (!session) return <Login backend={backend} health={health} onSignedIn={signedIn} />;

  const open = store.prs.filter((p) => p.status === 'OPEN' || p.status === 'REVIEWING').length;
  const tag = preview ? 'Sample data' : health && health.demo ? 'Demo' : '';
  const pageProps = { store, session, backend, act, preview };

  return (
    <Shell session={session} route={route} counts={{ queue: open }} tag={tag} onNavigate={go} onSignOut={preview ? null : signOut}>
      {store.error && <p className="note err" role="alert">{store.error}</p>}
      {store.loading ? <p className="dim pad">Loading</p> : (
        <>
          {route === 'queue' && <Queue {...pageProps} />}
          {route === 'repos' && <Repos {...pageProps} />}
          {route === 'issues' && <Issues {...pageProps} />}
          {route === 'commits' && <Commits {...pageProps} />}
          {route === 'team' && <Team {...pageProps} />}
          {route === 'admin' && session.role === 'ROLE_ADMIN' && <Admin {...pageProps} />}
        </>
      )}
      <div className={`toast${toast ? ' show' : ''} ${toast ? toast.kind : ''}`} role="status" aria-live="polite">{toast ? toast.text : ''}</div>
    </Shell>
  );
}
