import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { difference, checkMapping } from './coverage-delta.mjs';
import { readJson, readRegistry } from './registry.mjs';

const root = fileURLToPath(new URL('./samples/', import.meta.url));
const source = join(root, 'r5-pilot-registry');
test('dropping one observation or required assertion counts as a retirement even when the case ID survives', async () => {
  const dest = await mkdtemp(join(tmpdir(), 'gui3-retention-'));
  try {
    await cp(source, dest, { recursive: true });
    const cpPath = join(dest, 'policy/controls.json'),
      spPath = join(dest, 'policy/scenarios.json');
    const controls = await readJson(cpPath),
      stories = await readJson(spPath),
      check = controls.checks[0];
    const fact = check.assert.required.pop();
    delete check.assert.properties[fact];
    const story = stories.scenarios[0],
      step = story.steps.find((s) => s.fact);
    story.steps = story.steps.filter((s) => s !== step);
    await writeFile(cpPath, JSON.stringify(controls));
    await writeFile(spPath, JSON.stringify(stories));
    const inv = await readJson(join(root, 'latest-after.json')),
      before = await readRegistry(source),
      after = await readRegistry(dest);
    const delta = difference(inv, inv, before, after),
      removed = delta.changes
        .filter((c) => c.kind === 'retired')
        .map((c) => c.key);
    assert.deepEqual(removed, [
      'assertion:' + check.id + ':' + fact,
      'observation:' + story.id + ':' + step.fact,
    ]);
    const decision = checkMapping(
      delta,
      { schema: 1, base: delta.base, head: delta.head, rows: [] },
      inv,
      inv,
      before,
      after,
    );
    assert.equal(decision.mappingStatus, 'HOLD');
  } finally {
    await rm(dest, { recursive: true, force: true });
  }
});
test('a scoped lint-rule change reruns the named checks and keeps unrelated packages outside the development selection', async () => {
  const [b, h, reg, decisions] = await Promise.all([
    readJson(join(root, 'latest-before.json')),
    readJson(join(root, 'latest-after.json')),
    readRegistry(source),
    readJson(join(root, 'decisions.json')),
  ]);
  const d = difference(b, h, reg, reg),
    rows = structuredClone(decisions.rows);
  Object.assign(rows[0], {
    packages: ['@gui3/lint'],
    checks: ['ARCH.IMPORTS'],
  });
  const record = checkMapping(
    d,
    { schema: 1, base: d.base, head: d.head, rows },
    b,
    h,
    reg,
    reg,
  );
  assert.equal(record.requiredRun, 'affected');
  assert.deepEqual(record.affectedPackages, ['@gui3/lint']);
  assert.deepEqual(record.commands, [
    'npm run case -- ARCH.IMPORTS',
    'npm run case -- STYLE.CONTRACT',
  ]);
});
