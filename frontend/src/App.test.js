import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

async function mount(url) {
  window.history.pushState({}, '', url);
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  await act(async () => { root.render(<App />); });
  await act(async () => { await Promise.resolve(); });
  return { el, unmount: () => act(() => root.unmount()) };
}

test('preview mode renders the queue from sample data without sign-in or network', async () => {
  global.fetch = jest.fn();
  const { el, unmount } = await mount('/?preview=1');
  expect(global.fetch).not.toHaveBeenCalled();
  expect(el.textContent).toContain('Sample data');
  expect(el.textContent).toContain('Env-driven config and CORS origins');
  expect(el.querySelectorAll('tbody tr').length).toBe(6);
  expect(el.textContent).not.toContain('Sign in');
  await unmount();
});

const health = (status, body) =>
  jest.fn(() => Promise.resolve({ ok: status < 300, status, text: () => Promise.resolve(body ? JSON.stringify(body) : '') }));

test('live mode shows the waking state while the host answers 503', async () => {
  window.sessionStorage.clear();
  global.fetch = health(503);
  const { el, unmount } = await mount('/');
  expect(el.textContent).toContain('Waking the server');
  await unmount();
});

test('live mode shows the sign-in form once /health answers', async () => {
  window.sessionStorage.clear();
  global.fetch = health(200, { status: 'ok', demo: false });
  const { el, unmount } = await mount('/');
  expect(el.textContent).toContain('Sign in');
  expect(el.textContent).not.toContain('Waking the server');
  await unmount();
});
