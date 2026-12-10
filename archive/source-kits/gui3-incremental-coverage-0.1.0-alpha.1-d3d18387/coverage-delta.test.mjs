import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { difference, checkMapping } from './coverage-delta.mjs';
import { readJson, readRegistry, affectedPackages, SELF } from './registry.mjs';
import {
  readInventory,
  capture,
  ROOT,
  FOLDER,
  hash,
} from './drive-inventory.mjs';

const here = fileURLToPath(new URL('./', import.meta.url)),
  fixture = join(here, 'samples/r5-pilot-registry');
const [before, after, reg, mapping] = await Promise.all(
  ['latest-before', 'latest-after']
    .map((n) => readJson(join(here, 'samples/' + n + '.json')))
    .concat([
      readRegistry(fixture),
      readJson(join(here, 'samples/decisions.json')),
    ]),
);
const delta = difference(before, after, reg, reg);
const check = (rows) =>
  checkMapping(delta, { ...mapping, rows }, before, after, reg, reg);
const makeMap = (d, rows) => ({ schema: 1, base: d.base, head: d.head, rows });
const testRule = {
  ...mapping.rows[0],
  surface: 'ui',
  packages: ['@gui3/containers'],
  checks: ['UI.WORKBENCH.CHROMIUM', 'UI.WORKBENCH.FIREFOX'],
  cases: ['N07.WORKSPACE'],
};
const registerFile = 'policy/scenarios.json';
const driveDoc = (id) => ({
  id,
  parent: ROOT,
  name: id,
  type: 'application/vnd.google-apps.document',
  modified: '2026-12-02T00:00:00.000Z',
});

test('actual exports identify exactly the two edited files and preserve the frozen registry', () => {
  assert.deepEqual(delta.changeCounts, { added: 0, changed: 2, retired: 0 });
  assert.deepEqual(
    delta.changes.map((c) => c.key),
    mapping.rows.map((c) => c.key),
  );
  assert.equal(mapping.base, delta.base);
  assert.equal(mapping.head, delta.head);
  assert.equal(before.files.length, 167);
  const recorded = check(mapping.rows);
  assert.equal(recorded.mappingStatus, 'MAPPED');
  assert.equal(recorded.requiredRun, 'full');
  assert.ok(recorded.commands.includes('npm run verify'));
});
test('inventories are order independent and unchanged inputs request zero runs', () => {
  const reverse = { ...before, files: [...before.files].reverse() };
  const d = difference(before, reverse, reg, reg);
  const result = checkMapping(d, makeMap(d, []), before, reverse, reg, reg);
  assert.equal(d.head, d.base);
  assert.equal(result.mappingStatus, 'NO_CHANGE');
  assert.deepEqual(result.commands, []);
});
test('new convention files are discovered by immutable Drive ID, even below a new folder', () => {
  const dir = {
    id: 'TESTDIR',
    parent: ROOT,
    name: 'More conventions',
    type: FOLDER,
  };
  const file = { ...driveDoc('TESTDOC'), parent: dir.id };
  const h = { ...before, files: [...before.files, dir, file] };
  const d = difference(before, h, reg, reg);
  assert.equal(d.changeCounts.added, 2);
  const result = checkMapping(d, makeMap(d, []), before, h, reg, reg);
  assert.equal(result.mappingStatus, 'HOLD');
  assert.equal(result.problems.length, 2);
});
test('renames retain identity and a newly introduced convention cannot claim an editorial exemption', () => {
  const orig = driveDoc('TESTDOC'),
    b = { schema: 1, rootId: ROOT, files: [orig] },
    h = { ...b, files: [{ ...orig, name: 'Renamed' }] };
  assert.equal(difference(b, h, reg, reg).changes[0].kind, 'changed');
  const n = { ...b, files: [orig, driveDoc('NEW')] };
  const d = difference(b, n, reg, reg);
  const result = checkMapping(
    d,
    makeMap(d, [{ ...mapping.rows[1], key: 'source:NEW' }]),
    b,
    n,
    reg,
    reg,
  );
  assert.equal(result.mappingStatus, 'HOLD');
});
test('missing, stale, duplicate and unrelated receipts fail closed', () => {
  assert.equal(check(mapping.rows.slice(1)).mappingStatus, 'HOLD');
  assert.throws(
    () =>
      checkMapping(
        delta,
        { ...mapping, head: 'e'.repeat(64) },
        before,
        after,
        reg,
        reg,
      ),
    /different comparison/,
  );
  assert.throws(() => check([...mapping.rows, mapping.rows[0]]), /Duplicate/);
  assert.equal(
    check([...mapping.rows, { ...mapping.rows[0], key: 'source:stale' }])
      .mappingStatus,
    'HOLD',
  );
});
test('a behavior mapping requires both examples and matching source version fields', () => {
  for (const patch of [
    { fault: '' },
    { expected: '' },
    { sourceRevision: { after: 'only-new' } },
    { rules: [] },
    { checks: ['UNKNOWN'] },
    { checks: [] },
  ])
    assert.equal(
      check([{ ...mapping.rows[0], ...patch }, mapping.rows[1]]).mappingStatus,
      'HOLD',
    );
});
test('UI changes require an executable browser control and a registered scenario', () => {
  for (const patch of [
    { cases: [] },
    { checks: [SELF] },
    { cases: ['N07.MISSING'] },
    { packages: ['@gui3/missing'] },
  ])
    assert.equal(
      check([{ ...testRule, ...patch }, mapping.rows[1]]).mappingStatus,
      'HOLD',
    );
  const valid = check([testRule, mapping.rows[1]]);
  assert.equal(valid.mappingStatus, 'MAPPED');
  assert.ok(valid.affectedPackages.includes('@gui3/table'));
  assert.ok(valid.affectedPackages.includes('@gui3/charts'));
});
test('transitive reverse dependencies include a consumer across two levels without looping', () => {
  const graph = {
    peers: new Map([
      ['A', ['C']],
      ['B', ['A']],
      ['C', ['B']],
      ['D', []],
    ]),
  };
  assert.deepEqual(affectedPackages(['A'], [graph]), ['A', 'B', 'C']);
});
test('removed case IDs need an independent retirement decision and a complete rerun', async () => {
  const dest = await mkdtemp(join(tmpdir(), 'gui3-coverage-'));
  try {
    await cp(fixture, dest, { recursive: true });
    const original = await readJson(join(dest, registerFile));
    const removed = original.scenarios.pop().id;
    await writeFile(join(dest, registerFile), JSON.stringify(original));
    const candidate = await readRegistry(dest),
      d = difference(before, before, reg, candidate);
    const caseChange = d.changes.find((c) => c.key === 'case:' + removed);
    assert.equal(caseChange.kind, 'retired');
    assert.ok(d.changes.every((c) => c.kind === 'retired'));
    const row = {
      key: 'case:' + removed,
      disposition: 'retired',
      rules: ['SAMPLE-1'],
      owner: '01',
      reason: 'Fixture for retirement control',
      reviewer: '03',
      decisionRef: 'fixture://independent-retirement',
      retirementReason: 'Synthetic test scope ended',
    };
    const run = (x) =>
      checkMapping(
        d,
        makeMap(
          d,
          d.changes.map((c) => ({ ...x, key: c.key })),
        ),
        before,
        before,
        reg,
        candidate,
      );
    assert.equal(run({ ...row, reviewer: '01' }).mappingStatus, 'HOLD');
    assert.equal(run({ ...row, decisionRef: '' }).mappingStatus, 'HOLD');
    assert.equal(run(row).requiredRun, 'full');
    assert.equal(run(row).mappingStatus, 'MAPPED');
  } finally {
    await rm(dest, { recursive: true, force: true });
  }
});
test('dropping a package-to-control mapping is an explicit retirement', async () => {
  const dest = await mkdtemp(join(tmpdir(), 'gui3-coverage-'));
  try {
    await cp(fixture, dest, { recursive: true });
    const p = join(dest, 'policy/package-coverage.json');
    const j = await readJson(p);
    j.packages
      .find((p) => p.name === '@gui3/containers')
      .additionalPilotControls.pop();
    await writeFile(p, JSON.stringify(j));
    const headReg = await readRegistry(dest),
      d = difference(before, before, reg, headReg);
    assert.equal(d.changes.length, 1);
    assert.equal(d.changes[0].kind, 'retired');
    assert.match(d.changes[0].key, /^binding:/);
    assert.equal(
      checkMapping(d, makeMap(d, []), before, before, reg, headReg)
        .mappingStatus,
      'HOLD',
    );
  } finally {
    await rm(dest, { recursive: true, force: true });
  }
});
test('new package grows the denominator and requires new coverage; a missing inventory row fails', async () => {
  const dest = await mkdtemp(join(tmpdir(), 'gui3-coverage-'));
  try {
    await cp(fixture, dest, { recursive: true });
    const p = join(dest, 'assets/repository/package-catalog.json'),
      c = await readJson(p);
    const name = '@gui3/test-only';
    c.packages.push({ name, version: '0.0.1', gui3Peers: {} });
    await writeFile(p, JSON.stringify(c));
    await assert.rejects(readRegistry(dest), /missing from coverage/);
    const f = join(dest, 'policy/package-coverage.json'),
      m = await readJson(f);
    m.packages.push({
      name,
      additionalPilotControls: [],
      proposedScenario: 'Synthetic sample only',
    });
    await writeFile(f, JSON.stringify(m));
    const rg = await readRegistry(dest),
      d = difference(before, before, reg, rg);
    assert.equal(rg.peers.size, reg.peers.size + 1);
    assert.deepEqual(
      d.changes.map((x) => x.key),
      ['coverage:' + name, 'package:' + name],
    );
    assert.equal(
      checkMapping(d, makeMap(d, []), before, before, reg, rg).mappingStatus,
      'HOLD',
    );
  } finally {
    await rm(dest, { recursive: true, force: true });
  }
});
test('capture reads empty intermediate pages, traverses folders and rejects partial listings', async () => {
  const folder = { id: 'sub', name: 'sub', mimeType: FOLDER };
  const doc = {
    id: 'doc',
    name: 'x',
    mimeType: 'text/plain',
    modifiedTime: '2026-12-02T00:00:00Z',
  };
  const res = await capture(async (id, token) =>
    id === 'sub'
      ? { files: [doc] }
      : token
        ? { files: [folder] }
        : { files: [], nextPageToken: 'page2' },
  );
  assert.equal(res.files.length, 2);
  assert.equal(res.files.find((x) => x.id === 'doc').parent, 'sub');
  await assert.rejects(
    capture(async () => ({ incompleteSearch: true, files: [] })),
    /Incomplete/,
  );
  await assert.rejects(
    capture(async () => ({ files: [], nextPageToken: 'same' })),
    /Repeated/,
  );
});
test('malformed, empty, cyclic, duplicate and wrong-root captures cannot be compared as clean', () => {
  const row = driveDoc('A');
  for (const data of [
    { ...before, rootId: 'other' },
    { ...before, files: [] },
    { ...before, files: [row, row] },
    { ...before, files: [{ ...row, parent: 'missing' }] },
    { ...before, files: [{ ...row, type: FOLDER, parent: 'A' }] },
    { ...before, files: [{ ...row, modified: '' }] },
  ])
    assert.throws(() => readInventory(data));
});
test('the copied pilot registry matches the original published file digests', async () => {
  const { createHash } = await import('node:crypto'),
    provenance = await readJson(join(fixture, 'provenance.json'));
  for (const [name, sha] of Object.entries(provenance.files))
    assert.equal(
      createHash('sha256')
        .update(await readFile(join(fixture, name)))
        .digest('hex'),
      sha,
    );
  assert.equal(
    hash(readInventory(before)),
    hash(readInventory({ ...before, files: [...before.files].reverse() })),
  );
});
