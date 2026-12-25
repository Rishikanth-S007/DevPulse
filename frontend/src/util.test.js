import { countBy, initials, parseDate, relTime, score } from './util';

const NOW = Date.parse('2026-12-24T12:00:00Z');

test('timestamps without a zone are read as UTC', () => {
  expect(parseDate('2026-12-24T10:00:00').toISOString()).toBe('2026-12-24T10:00:00.000Z');
  expect(parseDate('2026-12-24T10:00:00+05:30').toISOString()).toBe('2026-12-24T04:30:00.000Z');
  expect(parseDate('not a date')).toBeNull();
  expect(parseDate(null)).toBeNull();
});

test('relative time buckets', () => {
  expect(relTime('2026-12-24T11:59:50', NOW)).toBe('just now');
  expect(relTime('2026-12-24T11:30:00', NOW)).toBe('30m ago');
  expect(relTime('2026-12-24T07:00:00', NOW)).toBe('5h ago');
  expect(relTime('2026-12-21T12:00:00', NOW)).toBe('3d ago');
  expect(relTime('2026-09-01T12:00:00', NOW)).toBe('2026-09-01');
});

test('score uses the backend weights', () => {
  expect(score({ commits: 10, mergedPrs: 5, resolvedIssues: 5 })).toBe(7);
  expect(score({})).toBe(0);
});

test('initials and countBy', () => {
  expect(initials('Asha K (sample)')).toBe('AK');
  expect(initials('demo.dev')).toBe('DD');
  expect(countBy(['a', 'b', 'a'], (x) => x)).toEqual({ a: 2, b: 1 });
});
