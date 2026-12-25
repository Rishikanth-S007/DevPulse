import { ApiError, clearSession, createLiveBackend, loadSession, saveSession, waitForServer } from './api';

function reply(status, body) {
  return Promise.resolve({ ok: status >= 200 && status < 300, status, text: () => Promise.resolve(body === undefined ? '' : JSON.stringify(body)) });
}

beforeEach(() => {
  clearSession();
  global.fetch = jest.fn();
});

test('sends the bearer token and parses JSON', async () => {
  saveSession({ token: 'abc', username: 'u' });
  global.fetch.mockReturnValue(reply(200, [{ id: 1 }]));
  const prs = await createLiveBackend().prs();
  expect(prs).toEqual([{ id: 1 }]);
  expect(global.fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer abc');
});

test('error responses carry the server message and status', async () => {
  global.fetch.mockReturnValue(reply(409, { message: 'Pull request is already merged' }));
  await expect(createLiveBackend().mergePR(1)).rejects.toMatchObject({ status: 409, message: 'Pull request is already merged' });
});

test('a 401 with a session clears it and signals sign-out', async () => {
  saveSession({ token: 'old' });
  const out = jest.fn();
  window.addEventListener('devpulse:signed-out', out);
  global.fetch.mockReturnValue(reply(401, { message: 'Unauthorized' }));
  await expect(createLiveBackend().prs()).rejects.toBeInstanceOf(ApiError);
  expect(loadSession()).toBeNull();
  expect(out).toHaveBeenCalled();
  window.removeEventListener('devpulse:signed-out', out);
});

test('a failed login does not trigger the sign-out flow', async () => {
  const out = jest.fn();
  window.addEventListener('devpulse:signed-out', out);
  global.fetch.mockReturnValue(reply(401, { message: 'bad' }));
  await expect(createLiveBackend().login('a', 'b')).rejects.toMatchObject({ status: 401 });
  expect(out).not.toHaveBeenCalled();
  window.removeEventListener('devpulse:signed-out', out);
});

test('managers fall back to /repositories/owned on 403', async () => {
  global.fetch.mockReturnValueOnce(reply(403, { message: 'Forbidden' })).mockReturnValueOnce(reply(200, [{ id: 7 }]));
  expect(await createLiveBackend().repos()).toEqual([{ id: 7 }]);
  expect(global.fetch.mock.calls[1][0]).toMatch(/\/repositories\/owned$/);
});

test('waitForServer retries while the host is waking, then returns health', async () => {
  global.fetch
    .mockReturnValueOnce(reply(503, 'waking'))
    .mockRejectedValueOnce(new TypeError('network'))
    .mockReturnValueOnce(reply(200, { status: 'ok', demo: true }));
  const ticks = [];
  const h = await waitForServer((n) => ticks.push(n), { attempts: 5, delayMs: 1 });
  expect(h).toEqual({ status: 'ok', demo: true });
  expect(ticks).toEqual([1, 2]);
});

test('waitForServer gives up after the attempt limit', async () => {
  global.fetch.mockReturnValue(reply(503, 'waking'));
  await expect(waitForServer(null, { attempts: 2, delayMs: 1 })).rejects.toMatchObject({ status: 503 });
});

test('waitForServer does not retry real errors', async () => {
  global.fetch.mockReturnValue(reply(404, { message: 'nope' }));
  await expect(waitForServer(null, { attempts: 5, delayMs: 1 })).rejects.toMatchObject({ status: 404 });
  expect(global.fetch).toHaveBeenCalledTimes(1);
});
