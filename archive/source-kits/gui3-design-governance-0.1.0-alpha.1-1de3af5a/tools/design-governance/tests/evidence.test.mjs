import { compareScene } from '../adapters/browser.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { verifyRun, verifyReviewLogs } from '../scripts/adoption-lib.mjs';
import { ajv, json, local, hash } from '../scripts/shared.mjs';
import { scenarios } from '../adapters/scenarios.mjs';

test('role-based scenario data rejects arbitrary commands and records observed facts', async () => {
  const plays = await scenarios();
  assert.equal(plays[0].id, 'N07.WORKSPACE');
  const schema = ajv.compile(await json(local('policy/scenarios.schema.json')));
  assert.equal(
    schema({
      version: 1,
      scenarios: [
        {
          ...plays[0],
          steps: [{ op: 'shell', command: 'pass' }, { op: 'skip' }],
        },
      ],
    }),
    false,
  );
});
test('each selected r5 identity has one explicit coverage and expansion row', async () => {
  const selected = (await json(local('assets/release.lock.json'))).selected,
    rows = (await json(local('policy/package-coverage.json'))).packages;
  const pack = await json(local('policy/controls.json'));
  assert.deepEqual(
    rows.map((r) => r.name).sort(),
    selected.map((r) => r.name).sort(),
  );
  for (const r of rows) {
    assert.ok(r.proposedScenario);
    assert.ok(
      r.additionalPilotControls.every((id) =>
        pack.checks.some((c) => c.id === id),
      ),
    );
  }
});
test('provider evidence binds event, workflow, successful run, checkout, tree and attempt', () => {
  const a = 'a'.repeat(40),
    b = 'b'.repeat(40),
    t = '9'.repeat(40),
    repo = 'example/gui3',
    workflow = '.github/workflows/design-governance.yml',
    source = { commit: a, tree: t };
  const run = {
    repository: { full_name: repo },
    path: workflow,
    event: 'merge_group',
    head_sha: b,
    status: 'completed',
    conclusion: 'success',
    id: 123,
    run_attempt: 2,
  };
  const git = { sha: b, tree: { sha: t } },
    report = {
      sourceGit: { commit: b, tree: t },
      hosted: true,
      provider: { event: 'merge_group', attempt: 2, runId: 123 },
    };
  verifyRun(run, 'merge_group', repo, workflow, source, git, a, report);
  for (const fields of [
    { event: 'pull_request' },
    { path: 'test.yml' },
    { conclusion: 'skipped' },
    { run_attempt: 3 },
    { head_sha: a },
  ])
    assert.throws(() =>
      verifyRun(
        { ...run, ...fields },
        'merge_group',
        repo,
        workflow,
        source,
        git,
        a,
        report,
      ),
    );
  assert.throws(() =>
    verifyRun(run, 'merge_group', repo, workflow, source, git, b, report),
  );
  assert.throws(() =>
    verifyRun(run, 'merge_group', repo, workflow, source, git, a, {
      ...report,
      hosted: false,
    }),
  );
});
test('review matrix logs must exist inside its folder and match their actual bytes', async () => {
  const root = await mkdtemp(join(tmpdir(), 'gui3-review-')),
    bytes = 'independent replay\n';
  try {
    await writeFile(join(root, 'test.log'), bytes);
    const row = { id: 'A', log: 'test.log', sha256: hash(bytes) };
    await verifyReviewLogs({ rows: [row] }, root);
    for (const fields of [
      { log: '../test.log' },
      { log: 'missing.txt' },
      { sha256: '0'.repeat(64) },
    ])
      await assert.rejects(
        verifyReviewLogs({ rows: [{ ...row, ...fields }] }, root),
      );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('frozen visual budget is passed to the released comparator', async () => {
  const a = await readFile(local('assets/n13/light-plus-baseline.png'));
  const b = await readFile(local('assets/n13/dark-plus-baseline.png'));
  const strict = compareScene(a, b, 0.00001),
    loose = compareScene(a, b, 1);
  assert.equal(strict.thresholdRatio, 0.00001);
  assert.equal(strict.ok, false);
  assert.equal(loose.thresholdRatio, 1);
  assert.equal(loose.mismatchRatio, strict.mismatchRatio);
});
