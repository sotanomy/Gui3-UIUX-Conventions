import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { gitInputs } from './git-input.mjs';
import { readRegistry, readJson } from './registry.mjs';
import { difference, checkMapping } from './coverage-delta.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
test('an implementation-only TSX edit selects its UI check before Latest Standard changes', async () => {
  const repo = await mkdtemp(join(tmpdir(), 'gui3-ui-'));
  const run = (...args) =>
    execFileSync(
      'git',
      [
        '-C',
        repo,
        '-c',
        'user.name=Fixture',
        '-c',
        'user.email=fixture@example.invalid',
        ...args,
      ],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
    ).trim();
  try {
    run('init', '--quiet');
    const file = join(repo, 'Chooser.tsx');
    await writeFile(file, 'export const role = "button";\n');
    run('add', '.');
    run('commit', '-qm', 'base');
    const a = run('rev-parse', 'HEAD');
    await writeFile(file, 'export const role = "tab";\n');
    run('add', '.');
    run('commit', '-qm', 'test UI change');
    const b = run('rev-parse', 'HEAD'),
      git = gitInputs(repo, a, b);
    const inv = await readJson(join(root, 'samples/latest-after.json')),
      reg = await readRegistry(join(root, 'samples/r5-pilot-registry'));
    const delta = difference(inv, inv, reg, reg, git);
    assert.deepEqual(
      delta.changes.map((x) => x.key),
      ['repo:Chooser.tsx'],
    );
    assert.equal(delta.git.head, b);
    assert.notEqual(delta.changes[0].baseObject, delta.changes[0].headObject);
    const map = { schema: 1, base: delta.base, head: delta.head, rows: [] };
    assert.equal(
      checkMapping(delta, map, inv, inv, reg, reg).mappingStatus,
      'HOLD',
    );
    map.rows.push({
      key: 'repo:Chooser.tsx',
      disposition: 'cover',
      rules: ['DEMO-1'],
      owner: '02',
      reason: 'Synthetic behavior edit',
      surface: 'ui',
      packages: ['@gui3/containers'],
      checks: ['UI.WORKBENCH.CHROMIUM'],
      cases: ['N07.WORKSPACE'],
      expected: 'Role is reachable',
      fault: 'Wrong role misses the action',
    });
    const routed = checkMapping(delta, map, inv, inv, reg, reg);
    assert.equal(routed.mappingStatus, 'MAPPED');
    assert.ok(routed.checks.includes('UI.WORKBENCH.CHROMIUM'));
    assert.ok(routed.affectedPackages.includes('@gui3/table'));
    assert.equal(routed.requiredRun, 'full');
    assert.throws(() => gitInputs(repo, b, a), /ancestor/);
  } finally {
    await rm(repo, { recursive: true, force: true });
  }
});
