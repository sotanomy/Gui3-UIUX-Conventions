// @gui3/conventions-coverage 0.1.0 · GOV-COV-001 positive and deliberate-fault cases.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { RULES, checkCoverage, globToRegExp, incrementalCheck } from '../src/index.js';

test('all ten GUI3 laws have a positive and a deliberate-fault case', () => {
  assert.deepEqual(RULES.rules.map(r => r.id), Array.from({ length: 10 }, (_, i) => `GUI3-LAW-${String(i + 1).padStart(3, '0')}`));
  assert.deepEqual(checkCoverage(), []);
});

test('fault: a rule without a fault case is reported', () => {
  const broken = JSON.parse(JSON.stringify(RULES));
  broken.rules[0].cases = broken.rules[0].cases.filter(c => c.kind !== 'fault');
  assert.deepEqual(checkCoverage(broken), ['GUI3-LAW-001: no deliberate-fault case']);
});

test('globs: * is one segment, ** any depth', () => {
  assert.ok(globToRegExp('packages/*/node.graph.json').test('packages/gui3-tree/node.graph.json'));
  assert.ok(!globToRegExp('packages/*/node.graph.json').test('packages/a/b/node.graph.json'));
  assert.ok(globToRegExp('atlases/**').test('atlases/site/index.html'));
  assert.ok(globToRegExp('packages/**/*.woff2').test('packages/gui3-qa/fonts/x.woff2'));
});

test('incremental: a workbench change selects LAW-001/004/005/006; an unmapped convention path is a HOLD', () => {
  const ok = incrementalCheck(['packages/gui3-gallery/workbench/App.tsx', 'README.md']);
  assert.equal(ok.status, 'PASS');
  assert.deepEqual(ok.affected, ['GUI3-LAW-001', 'GUI3-LAW-004', 'GUI3-LAW-005', 'GUI3-LAW-006']);
  const hold = incrementalCheck(['packages/gui3-forms/src/NewField.tsx']);
  assert.equal(hold.status, 'HOLD');
  assert.match(hold.hold[0], /unmapped convention change: packages\/gui3-forms\/src\/NewField.tsx/);
});

test('the r5 reference case inventory ships with the package', () => {
  const r5 = JSON.parse(readFileSync(new URL('../reference/r5-cases.json', import.meta.url), 'utf8'));
  const count = Object.values(r5).flatMap(group => Object.values(group)).flat().length;
  assert.ok(count >= 50, `r5 reference cases: ${count}`);
});
