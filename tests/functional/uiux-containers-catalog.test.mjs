// v0.11.0 GUI3-UIUX-Containers functional gates (W1C · GOV-COV-001).
import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { EXPECTED, PATTERNS, loadInputs, readExports, run, validateSchema } from '../../tools/containers/build-uiux-containers-catalog.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const json = path => JSON.parse(readFileSync(join(root, path), 'utf8'));
const gate = join(root, 'tools/gui3-conventions-coverage/uiux-containers/gov-cov-001-uiux-containers.mjs');
const faultDir = join(root, 'tools/gui3-conventions-coverage/uiux-containers/faults');
const TIER1 = ['WorkbenchShell', 'TitleBar', 'StatusBar', 'ActivityBar', 'DockPanel', 'EditorGroupContainer', 'ContextMenu', 'QuickPick'];
const TIER2 = ['BreadcrumbsBar', 'FloatingPalette', 'FindWidget', 'NotificationCenter', 'CanvasViewportFrame', 'TimelineViewportFrame',
  'TerminalOutputFrame', 'ConversationThreadFrame'];
// sha256 over sorted (path NUL bytes NUL) of archive/compatibility/gui3-containers-0.1.0-alpha.3 at v0.10.0 (4ce7dc7).
const ALPHA3_TREE = {files: 32, sha256: 'c248f722d451ac1b825e7f43b294aeeb4377276a0ac9ab6dd4035ad2bc6c923d'};

test('generated catalogs/uiux-containers/ is fresh and passes every catalog rule', () => {
  const result = run({root, check: true});
  assert.deepEqual(result.problems, []);
  assert.deepEqual(result.stale, []);
});

test('29/29 N07 runtime containers reconcile with the registry and public exports', () => {
  const registry = json('packages/gui3-containers/registry/containers.registry.json');
  const runtime = json('catalogs/uiux-containers/n07-runtime-containers.json');
  assert.equal(registry.version, '0.13.0');
  assert.equal(registry.entries.length, 29);
  assert.deepEqual(runtime.containers.map(c => c.name), registry.entries.map(e => e.name));
  assert.deepEqual(registry.entries.filter(e => e.tier === 'tier-1-core-workbench').map(e => e.name), TIER1);
  assert.deepEqual(registry.entries.filter(e => e.tier === 'tier-2-specialized-workspace-frame').map(e => e.name), TIER2);
  const exported = new Set(readExports(root));
  for (const name of registry.entries.flatMap(e => [e.name, ...(e.members ?? [])])) assert.ok(exported.has(name), name);
  assert.equal(json('packages/gui3-containers/package.json').version, '0.13.0');
});

test('29/29 canonical shells are implemented and cover all 20 structural patterns, Tier-2 included', () => {
  const index = json('catalogs/uiux-containers/containers-index.json');
  assert.equal(index.shells.length, 29);
  assert.equal(new Set(index.shells.map(s => s.name)).size, 29);
  assert.deepEqual(json('catalogs/uiux-containers/tier2-shells.json').frames.map(f => f.name), TIER2);
  assert.ok(index.shells.every(s => s.status === 'implemented'));
  assert.equal(index.summary.n07Implemented, 29);
  assert.equal(index.summary.tier2PlannedV0120, 0);
  assert.equal(PATTERNS.length, 20);
  for (const pattern of PATTERNS) assert.ok(index.shells.some(s => s.patterns.includes(pattern)), 'pattern ' + pattern);
  const shellIds = new Set(index.shells.map(s => s.id));
  for (const entry of index.entries) assert.ok(shellIds.has(entry.shell), entry.id + ' -> ' + entry.shell);
});

test('727 adopted UIC-* containers (7 tiers, 32 domains, 0 orphans) and the 213 atlas entries: 7 collections, 10 live labs, 915 authored states, 54 Chip-GW mappings, 0 duplicate IDs', () => {
  const index = json('catalogs/uiux-containers/containers-index.json');
  assert.deepEqual(validateSchema(index), []);
  assert.deepEqual(validateSchema(index, json('catalogs/uiux-containers/schemas/uiux-containers.schema.json')), []);
  assert.equal(index.containers.length, 727);
  assert.deepEqual(index.summary.tiers, EXPECTED.tiers);
  assert.equal(index.summary.domains, 32);
  assert.equal(index.summary.orphans, 0);
  assert.equal(new Set(index.containers.map(c => c.id)).size, 727);
  assert.equal(index.entries.length, EXPECTED.atlasEntries);
  assert.equal(index.entries.filter(e => e.kind === 'reference').length, 203);
  assert.equal(index.entries.filter(e => e.kind === 'live-lab').length, 10);
  assert.equal(index.entries.reduce((sum, e) => sum + e.states, 0), 915);
  assert.equal(index.chipGw.length, 54);
  const ids = [...index.shells.map(s => s.id), ...index.entries.map(e => e.id)];
  assert.equal(new Set(ids).size, ids.length);
  const states = {codeoss: 250, design: 343, trace: 181, communication: 132, engineering: 0, artcraft: 0, templates: 9};
  for (const [name, count] of Object.entries(EXPECTED.collections)) {
    const collection = json(`catalogs/uiux-containers/collections/${name}.json`);
    assert.equal(collection.entries.length, count, name);
    assert.equal(collection.states, states[name], name + ' states');
  }
  const readme = readFileSync(join(root, 'catalogs/uiux-containers/README.md'), 'utf8');
  for (const entry of index.entries) assert.ok(readme.includes('`' + entry.route + '`'), 'README route ' + entry.id);
});

test('standalone consumers get 0.13.0 while shared Charts/Tree/Table/Forms hosts keep the untouched alpha.3', () => {
  const catalog = json('config/package-catalog.json');
  assert.equal(catalog.packages.find(p => p.name === '@gui3/containers').version, '0.13.0');
  const compat = catalog.compatibility.find(p => p.name === '@gui3/containers');
  assert.equal(compat.version, '0.1.0-alpha.3');
  assert.deepEqual([...compat.usedBy].sort(), ['@gui3/charts', '@gui3/forms', '@gui3/table', '@gui3/tree']);
  for (const host of ['charts', 'table', 'tree']) {
    assert.equal(json(`packages/gui3-${host}/package.json`).peerDependencies['@gui3/containers'], '0.1.0-alpha.3', host);
  }
  assert.match(json('packages/gui3-forms/package.json').peerDependencies['@gui3/containers'], /0\.1\.0-alpha\.3/);
  const dir = join(root, 'archive/compatibility/gui3-containers-0.1.0-alpha.3');
  const walk = path => readdirSync(path).flatMap(name => statSync(join(path, name)).isDirectory() ? walk(join(path, name)) : [join(path, name)]);
  const files = walk(dir).map(file => relative(root, file).split('\\').join('/')).sort();
  const hash = createHash('sha256');
  for (const file of files) { hash.update(file + '\0'); hash.update(readFileSync(join(root, file))); hash.update('\0'); }
  assert.deepEqual({files: files.length, sha256: hash.digest('hex')}, ALPHA3_TREE);
  assert.equal(json('archive/compatibility/gui3-containers-0.1.0-alpha.3/package.json').version, '0.1.0-alpha.3');
});

test('GOV-COV-001 positive run passes and every deliberate fault exits non-zero', () => {
  const positive = spawnSync(process.execPath, [gate, '--json'], {encoding: 'utf8'});
  assert.equal(positive.status, 0, positive.stdout + positive.stderr);
  const faults = readdirSync(faultDir).filter(file => file.endsWith('.mjs')).sort();
  assert.deepEqual(faults, ['duplicate-container-id.mjs', 'duplicate-uic-id.mjs', 'missing-container-id.mjs', 'n07-registry-drift.mjs',
    'omitted-n07-export.mjs', 'orphan-uic-container.mjs', 'stale-readme.mjs', 'unmapped-pattern.mjs']);
  for (const file of faults) {
    const result = spawnSync(process.execPath, [gate, '--fault', join(faultDir, file), '--json'], {encoding: 'utf8'});
    assert.notEqual(result.status, 0, file + ' must fail');
    assert.equal(JSON.parse(result.stdout).status, 'FAIL', file);
  }
});

test('the loaded inputs are not mutated by a fault run in the same process', () => {
  const inputs = loadInputs(root);
  inputs.adopted.containers.pop();
  assert.ok(run({root, inputs, check: true}).problems.some(p => p.startsWith('adopted UIC-* containers')));
  assert.deepEqual(run({root, check: true}).problems, []);
});
