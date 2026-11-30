import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { inspectPackage } from './package-workflow.mjs';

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
