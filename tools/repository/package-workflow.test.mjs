import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkRepository, formatCatalogList, inspectPackage, readCatalog } from './package-workflow.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const packageRoot = name => join(root, 'packages', 'gui3-' + name);

function temporaryFolder(t) {
  const folder = mkdtempSync(join(tmpdir(), 'gui3-repo-test-'));
  t.after(() => rmSync(folder, {recursive:true, force:true}));
  return folder;
}

function runNode(directory, args) {
  // Each child starts its own upstream test runner. Node otherwise marks it as a descendant worker.
  const env = {...process.env};
  delete env.NODE_TEST_CONTEXT;
  const result = spawnSync(process.execPath, args, {cwd:directory, encoding:'utf8', env});
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stdout + result.stderr);
}

test('rejects an unexpected package version and a missing public export', t => {
  const folder = temporaryFolder(t);
  const directory = join(folder, 'packages', 'gui3-fixture');
  mkdirSync(directory, {recursive:true});
  const entry = {
    name:'@gui3/fixture', version:'1.0.0', directory:'packages/gui3-fixture',
    approvedPin:null, status:'Working Dev build', publicExports:['.'], gui3Peers:{}
  };
  const manifest = {name:entry.name, version:'0.9.0', exports:{'.':'./index.js'}};
  const save = () => writeFileSync(join(directory, 'package.json'), JSON.stringify(manifest));
  save();
  assert.throws(() => inspectPackage(folder, entry), /expected @gui3\/fixture@1\.0\.0, found/);
  manifest.version = entry.version;
  save();
  assert.throws(() => inspectPackage(folder, entry), /missing or invalid export target/);
  writeFileSync(join(directory, 'index.js'), 'export const ready = true;\n');
  assert.equal(inspectPackage(folder, entry).version, '1.0.0');
});

test('distinguishes checked-out sourceVersion from the historical r5 selection and rejects mismatched source or registry versions', t => {
  const folder = temporaryFolder(t);
  const directory = join(folder, 'packages', 'gui3-containers');
  mkdirSync(join(directory, 'registry'), {recursive:true});
  writeFileSync(join(directory, 'index.js'), 'export const ready = true;\n');
  const entry = {
    name: '@gui3/containers',
    version: '0.1.0-alpha.5',
    sourceVersion: '0.1.0',
    packageSha256: '634a9cb25eadbf68e1514e3e6b65294551e8448a45bafe28279d4b0b1fc8f926',
    directory: 'packages/gui3-containers',
    approvedPin: null,
    status: 'Selected working alpha',
    publicExports: ['.', './registry'],
    gui3Peers: {}
  };
  const saveManifest = version => writeFileSync(
    join(directory, 'package.json'),
    JSON.stringify({name: entry.name, version, exports: {'.': './index.js', './registry': './registry/containers.registry.json'}})
  );
  const saveRegistry = version => writeFileSync(
    join(directory, 'registry', 'containers.registry.json'),
    JSON.stringify({package: entry.name, version, entries: []})
  );

  saveManifest('0.1.0-alpha.5');
  saveRegistry('0.1.0-alpha.5');
  assert.throws(() => inspectPackage(folder, entry), /expected @gui3\/containers@0\.1\.0, found @gui3\/containers@0\.1\.0-alpha\.5/);

  saveManifest('0.1.1');
  saveRegistry('0.1.1');
  assert.throws(() => inspectPackage(folder, entry), /expected @gui3\/containers@0\.1\.0, found @gui3\/containers@0\.1\.1/);

  saveManifest('0.1.0');
  saveRegistry('0.1.0-alpha.5');
  assert.throws(() => inspectPackage(folder, entry), /registry identity differs/);

  saveRegistry('0.1.0');
  assert.equal(inspectPackage(folder, entry).version, '0.1.0');
});

test('catalog listing and validation identify active @gui3/containers@0.1.0 while preserving r5 alpha.5 and shared alpha.3 records', () => {
  const catalog = readCatalog(root);
  checkRepository(root, catalog);
  const containers = catalog.packages.find(p => p.name === '@gui3/containers');
  assert.equal(containers.sourceVersion, '0.1.0');
  assert.equal(containers.version, '0.1.0-alpha.5');
  assert.equal(containers.packageSha256, '634a9cb25eadbf68e1514e3e6b65294551e8448a45bafe28279d4b0b1fc8f926');
  const compat = catalog.compatibility.find(c => c.name === '@gui3/containers');
  assert.equal(compat.version, '0.1.0-alpha.3');
  assert.equal(compat.sha256, 'fe1a778ce27bfb9671024c8198c234ab943d6e3fd535aed3ca961522826d148e');

  const listing = formatCatalogList(catalog);
  assert.match(listing, /@gui3\/containers\s+0\.1\.0\s+Active source \(2026-12-01-r5: 0\.1\.0-alpha\.5, Selected working alpha\)\s+packages\/gui3-containers/);
  assert.match(listing, /Compatibility: @gui3\/containers@0\.1\.0-alpha\.3 for @gui3\/charts, @gui3\/tree, @gui3\/table, @gui3\/forms/);
});

test('Standards workbench contract, checklist and geometry agree with the shipped Tokens definitions', () => {
  const directory = packageRoot('standards');
  runNode(directory, ['scripts/check.mjs', join(packageRoot('tokens'), 'tokens', 'geometry.dtcg.json')]);
  runNode(directory, ['scripts/checklist.mjs']);
  runNode(directory, ['--test', 'scripts/contract-checks.test.mjs']);
});

test('Tokens builds from tracked inputs and passes its upstream suite in a temporary directory', t => {
  const directory = temporaryFolder(t);
  const source = packageRoot('tokens');
  for (const path of ['package.json', 'node.graph.json', 'scripts', 'tokens', 'test', 'licenses']) {
    cpSync(join(source, path), join(directory, path), {recursive:true});
  }
  runNode(directory, ['scripts/build.mjs']);
  const tests = readdirSync(join(directory, 'test')).filter(p => p.endsWith('.test.mjs'));
  assert.ok(tests.length > 0, 'missing Tokens tests');
  runNode(directory, ['--test', ...tests.map(file => join('test', file))]);
});

test('UX Core geometry passes its original transit and hit-testing suite', () => {
  runNode(packageRoot('ux-core'), ['--test', 'tests/geometry.test.mjs']);
});

test('the SVG bridge delegates its public initialization to a host-provided ECharts implementation', async () => {
  const bridge = await import('../../packages/gui3-echarts-offline-bridge/index.js');
  const calls = [];
  const instance = {};
  const host = {init(...args) { calls.push(args); return instance; }};
  const element = {ownerDocument:{defaultView:{echarts:host}}};
  const options = {renderer:'svg'};
  assert.equal(bridge.init(element, 'dark', options), instance);
  assert.deepEqual(calls, [[element, 'dark', options]]);
});
