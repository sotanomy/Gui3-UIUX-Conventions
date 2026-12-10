import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ajv, json, local, validate, hash } from '../scripts/shared.mjs';
import { policy, scopedRows, meets } from '../scripts/policy.mjs';
import { checkHandoff } from '../adapters/static.mjs';
import { buildCss } from '../adapters/tokens.mjs';
import { ratchet } from '../adapters/debt.mjs';
import { verifyLocal, validateReview } from '../scripts/adoption-lib.mjs';

test('reviewed profiles enumerate all six layers and independent engines', async () => {
  const pack = await policy();
  assert.deepEqual(
    [...new Set(scopedRows(pack, 'pilot').map((c) => c.layer))].sort(),
    [1, 2, 3, 4, 5, 6],
  );
  assert.deepEqual(
    pack.checks
      .filter((c) => c.adapter === 'browser')
      .map((c) => c.engine)
      .sort(),
    ['chromium', 'firefox'],
  );
  assert.equal(scopedRows(pack, 'static').length, 6);
  assert.throws(() => scopedRows(pack, 'fastest'));
});
test('closed policy schema and required typed facts reject unknown declarations', async () => {
  const pack = await policy(),
    schema = ajv.compile(await json(local('policy/controls.schema.json')));
  assert.equal(schema({ ...pack, hiddenSkip: true }), false);
  assert.equal(
    schema({ ...pack, checks: [{ ...pack.checks[0], adapter: 'shell' }] }),
    false,
  );
  assert.equal(meets(pack.checks[0], {}), false);
});
test('DTCG dimension fixture rejects unknown units and accepts the release token', async () => {
  const ok = ajv.compile(
      await json(local('policy/tokens/dimension.schema.json')),
    ),
    g = await json(local('assets/tokens/geometry.dtcg.json'));
  assert.ok(ok(g.shell['activity-bar-width']));
  assert.equal(
    ok({ $type: 'dimension', $value: { value: 48, unit: 'pt' } }),
    false,
  );
});
test('Style Dictionary rejects broken and cyclic aliases then rebuilds valid CSS', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'gui3-sd-'));
  const token = (v) => ({ $type: 'dimension', $value: v });
  try {
    await assert.rejects(
      buildCss({ a: token('{missing.token}') }, join(dir, 'missing')),
    );
    await assert.rejects(
      buildCss({ a: token('{b}'), b: token('{a}') }, join(dir, 'cycle')),
    );
    const result = await buildCss(
      { a: token({ value: 48, unit: 'px' }), b: token('{a}') },
      join(dir, 'good'),
    );
    assert.match(result, /--b: 48px/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
test('exceptions stay scoped to fingerprint, owner, issue, and valid calendar day', () => {
  const one = {
    fingerprint: 'A',
    issue: 'TEST-1',
    owner: 'fixtures',
    expires: '2026-12-02',
  };
  assert.deepEqual(ratchet(['A'], [one], '2026-12-02').newFindings, []);
  assert.deepEqual(ratchet(['B'], [one], '2026-12-02').newFindings, ['B']);
  assert.deepEqual(ratchet([], [one], '2026-12-02').retired, ['A']);
  assert.equal(ratchet(['A'], [one], '2026-12-03').invalid.length, 1);
  for (const fields of [
    { owner: '' },
    { issue: '' },
    { expires: '2026-02-30' },
  ])
    assert.ok(
      ratchet(['A'], [{ ...one, ...fields }], '2026-01-01').invalid.length,
    );
});
test('handoff schema rejects another revision, missing replay and zero-length proof', async () => {
  const check = ajv.compile(await json(local('policy/handoff.schema.json'))),
    expected = { release: 'a'.repeat(40), policySha256: 'b'.repeat(64) };
  const receipt = {
    slot: '01',
    candidate: expected.release,
    policySha256: expected.policySha256,
    evidenceSha256: 'c'.repeat(64),
    command: 'npm run static',
    exit: 0,
    observed: 'good',
    expected: 'good',
    replay: 'npm run static',
  };
  checkHandoff(check, receipt, expected);
  for (const bad of [
    { candidate: '0'.repeat(40) },
    { observed: '' },
    { replay: '' },
  ])
    assert.throws(() => checkHandoff(check, { ...receipt, ...bad }, expected));
});
test('adoption rejects partial, missing, duplicate, failing and stale evidence', async () => {
  const p = await policy(),
    identity = {
      release: '1'.repeat(40),
      tree: '2'.repeat(40),
      policySha256: '3'.repeat(64),
      lockSha256: '4'.repeat(64),
      inputSha256: '5'.repeat(64),
    };
  const git = { commit: '6'.repeat(40), tree: '7'.repeat(40), clean: true };
  const rows = p.checks.map((c) => ({
    id: c.id,
    status: 'PASS',
    facts: Object.fromEntries(
      Object.entries(c.assert.properties).map(([k, v]) => [k, v.const]),
    ),
  }));
  const good = {
    format: 1,
    ...identity,
    scope: 'pilot',
    sourceGit: git,
    outcome: 'PASS',
    rows,
  };
  verifyLocal(good, identity, p);
  for (const patch of [
    { scope: 'single' },
    { rows: rows.slice(1) },
    { rows: [rows[1], ...rows.slice(1)] },
    { inputSha256: 'x' },
    { sourceGit: { ...git, clean: false } },
    { rows: rows.map((r, i) => (i ? r : { ...r, facts: {} })) },
  ])
    assert.throws(() => verifyLocal({ ...good, ...patch }, identity, p));
  const subject = {
    kitSha256: 'a'.repeat(64),
    commit: git.commit,
    tree: git.tree,
    inputSha256: identity.inputSha256,
    reportSha256: 'b'.repeat(64),
  };
  const verdict = { ...subject, slot: '03', decision: 'APPROVED' },
    matrix = {
      ...subject,
      slot: '03',
      rows: rows.map((r) => ({
        id: r.id,
        status: 'PASS',
        log: r.id + '.txt',
        sha256: 'e'.repeat(64),
      })),
    };
  validateReview(subject, verdict, matrix, p);
  for (const patch of [
    { decision: 'HOLD' },
    { slot: '04' },
    { kitSha256: 'f'.repeat(64) },
  ])
    assert.throws(() =>
      validateReview(subject, { ...verdict, ...patch }, matrix, p),
    );
  assert.throws(() =>
    validateReview(
      subject,
      verdict,
      { ...matrix, rows: matrix.rows.slice(1) },
      p,
    ),
  );
});
