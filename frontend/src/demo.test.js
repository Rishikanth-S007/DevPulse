import { createDemoBackend } from './demo';

test('merging an open pull request records the decision', async () => {
  const b = createDemoBackend();
  const merged = await b.mergePR(1);
  expect(merged.status).toBe('MERGED');
  expect(merged.mergedAt).toBeTruthy();
  expect((await b.prs()).find((p) => p.id === 1).status).toBe('MERGED');
});

test('a decided pull request cannot be decided again', async () => {
  const b = createDemoBackend();
  await b.rejectPR(2);
  await expect(b.mergePR(2)).rejects.toMatchObject({ status: 409 });
  await expect(b.mergePR(999)).rejects.toMatchObject({ status: 404 });
});

test('reset restores the seeded state', async () => {
  const b = createDemoBackend();
  await b.mergePR(1);
  b.reset();
  expect((await b.prs()).find((p) => p.id === 1).status).toBe('OPEN');
});

test('seed data has the expected shape and the right open count', async () => {
  const b = createDemoBackend();
  const [prs, issues, commits, repos] = await Promise.all([b.prs(), b.issues(), b.commits(), b.repos()]);
  expect([prs.length, issues.length, commits.length, repos.length]).toEqual([6, 6, 14, 6]);
  expect(prs.filter((p) => p.status === 'OPEN')).toHaveLength(3);
  expect((await b.adminStats()).pendingPRs).toBe(3);
});

test('records created in preview are attributed to the signed-in user', async () => {
  const b = createDemoBackend();
  const c = await b.createCommit({ message: 'x', repositoryId: 1 });
  expect(c.author).toBe('demo.manager');
  await expect(b.createIssue({ title: 't', repositoryId: 99 })).rejects.toMatchObject({ status: 404 });
});

test('scores count merged pull requests per developer', async () => {
  const b = createDemoBackend();
  const before = (await b.scores()).find((s) => s.username === 'demo.dev').mergedPrs;
  await b.mergePR(1); // authored by demo.dev
  const after = (await b.scores()).find((s) => s.username === 'demo.dev').mergedPrs;
  expect(after).toBe(before + 1);
});
