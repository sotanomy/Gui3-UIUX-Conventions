// v0.7.0 · Full-monorepo functional suite: tsc across every packages/gui3-* TypeScript workspace, each package's
// own build and unit tests, gui3-lint --max-warnings 0 and the GOV-COV-001 positive + deliberate-fault replay.
// Recorded upstream limitations come from config/functional-baseline.json and stay visible in the report.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { BUILD_ORDER, judge, lintArguments, listWorkspaces, readBaseline, repoRoot, runFunctionalSuite } from '../../tools/repository/functional-suite.mjs';

const report = await runFunctionalSuite({ stages: ['compile', 'build', 'test', 'lint', 'govcov'] });
const byName = stage => Object.fromEntries(report.stages[stage].map(item => [item.name, item]));
const baseline = readBaseline();

test('every packages/gui3-* workspace is staged in dependency order', () => {
  const dirs = readdirSync(join(repoRoot, 'packages')).filter(name => name.startsWith('gui3-')).map(name => name.slice(5)).sort();
  assert.deepEqual([...listWorkspaces()].sort(), dirs);
  assert.deepEqual(report.workspaces, BUILD_ORDER.filter(name => dirs.includes(name)));
  assert.ok(report.workspaces.indexOf('primitives') < report.workspaces.indexOf('containers'));
  assert.ok(report.workspaces.indexOf('containers') < report.workspaces.indexOf('table'));
});

test('tsc compiles every TypeScript workspace, except recorded upstream limitations', () => {
  const compile = byName('compile');
  const typed = report.stages.compile.filter(item => item.status !== 'skipped').map(item => item.name);
  assert.ok(typed.length >= 8, 'at least 8 TypeScript workspaces: ' + typed.join(', '));
  for (const name of ['primitives', 'containers', 'forms', 'tree', 'atlas-framework', 'table']) {
    assert.equal(compile[name].status, 'pass', name + ':\n' + compile[name].log);
    assert.equal(compile[name].errors, 0);
  }
  assert.deepEqual(judge(report.stages.compile, baseline, 'compile'), []);
});

test('each package build and unit suite passes, except recorded upstream limitations', () => {
  assert.deepEqual(judge(report.stages.build, baseline, 'build'), []);
  assert.deepEqual(judge(report.stages.test, baseline, 'test'), []);
  const tests = report.stages.test.filter(item => item.status === 'pass');
  assert.ok(tests.length >= 10, 'unit suites passing: ' + tests.map(t => t.name).join(', '));
  assert.ok(tests.reduce((n, item) => n + item.passed, 0) >= 80, 'node:test cases passed: ' + JSON.stringify(report.stages.test.map(t => [t.name, t.status, t.passed])));
  for (const item of tests) assert.equal(item.failed, 0, item.name);
});

test('gui3-lint --max-warnings 0 reports 0 warnings and 0 errors for every linted package', () => {
  const linted = report.stages.lint.filter(item => item.status !== 'skipped');
  assert.ok(linted.length >= 6, 'linted: ' + linted.map(item => item.name).join(', '));
  for (const item of linted) {
    assert.equal(item.status, 'pass', item.name + ':\n' + item.log);
    assert.deepEqual([item.warnings, item.errors], [0, 0], item.name);
    assert.deepEqual(item.args.slice(0, 2), ['--max-warnings', '0']);
  }
  assert.deepEqual(lintArguments({ scripts: { lint: 'gui3-lint --max-warnings 3 src atlas' } }), ['--max-warnings', '0', '--format', 'json', 'src', 'atlas']);
});

test('GOV-COV-001 passes on the specimens and every deliberate-fault fixture exits non-zero', () => {
  const { replays } = report.govcov;
  const positives = replays.filter(item => item.fixture === 'positive');
  const faults = replays.filter(item => item.fixture !== 'positive');
  assert.ok(positives.length >= 2, 'engineering and workbench-bars gates: ' + report.govcov.gates.join(', '));
  for (const item of positives) assert.equal(item.exit, 0, item.gate);
  assert.ok(faults.length >= 2);
  for (const item of faults) assert.notEqual(item.exit, 0, `${item.gate}/${item.fixture} must exit non-zero`);
  assert.equal(report.govcov.ok, true);
});

test('the suite verdict has no unrecorded problems', () => {
  assert.deepEqual(report.problems, []);
  assert.equal(report.ok, true);
});
