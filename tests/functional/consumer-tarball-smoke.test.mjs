// v0.7.0 · Offline consumer smoke test: every packages/gui3-* workspace is built, packed with
// `npm pack --ignore-scripts` and extracted into an isolated consumer that has no registry access.
// Each ESM export must import in Node and each `.d.ts` export must resolve under NodeNext.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { runFunctionalSuite } from '../../tools/repository/functional-suite.mjs';

const report = await runFunctionalSuite({ stages: ['pack', 'consumer'] });

test('every workspace packs into an offline .tgz', () => {
  assert.equal(report.stages.pack.length, report.workspaces.length);
  for (const pack of report.stages.pack) {
    assert.equal(pack.status, 'pass', pack.name + ':\n' + pack.log);
    assert.match(pack.integrity, /^sha512-/);
    assert.ok(pack.files > 0);
  }
});

test('every ESM export imports from the extracted tarballs', () => {
  const checks = report.stages.consumer.flatMap(item => item.checks.map(check => ({ name: item.name, ...check })));
  const esm = checks.filter(check => check.runtime === 'pass' || check.runtime === 'fail');
  assert.ok(esm.length >= 30, 'ESM exports probed: ' + esm.length);
  for (const check of esm) assert.equal(check.runtime, 'pass', check.specifier + '\n' + (check.log ?? ''));
  for (const name of ['@gui3/primitives', '@gui3/containers', '@gui3/forms', '@gui3/tree', '@gui3/table', '@gui3/atlas-framework']) {
    const root = checks.find(check => check.specifier === name);
    assert.ok(root && root.exportCount > 0, name + ' exposes named exports');
  }
  for (const check of checks.filter(check => check.runtime === 'asset')) assert.equal(check.runtimeFile, true, check.specifier);
});

test('every .d.ts export resolves in a NodeNext consumer', () => {
  const typed = report.stages.consumer.flatMap(item => item.checks).filter(check => check.types);
  assert.ok(typed.length >= 30, 'typed exports: ' + typed.length);
  for (const check of typed) assert.equal(check.types, 'pass', check.specifier);
  for (const check of typed) assert.equal(check.typesFile, true, check.specifier);
});

test('the consumer fixture is isolated from the checkout', () => {
  assert.equal(existsSync(new URL('../../node_modules/@gui3', import.meta.url)), false, 'no @gui3 link in the root node_modules');
  assert.deepEqual(report.problems, []);
});
