// A2/A5 · GOV-COV-001 register checks for coverage.json: stable, unique and complete rule and
// case IDs, executable cases, source pins, retired and inherited entries.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { coverageProblems, repoRoot, rules } from './check.mjs';
import { cases } from './cases.mjs';
import { records } from './records.mjs';
import { fixtureFor } from './fixtures.mjs';

const coverage = JSON.parse(readFileSync(new URL('./coverage.json', import.meta.url), 'utf8'));
const caseIds = cases.map(item => item.id);
const sha = path => createHash('sha256').update(readFileSync(join(repoRoot, path))).digest('hex');

// Frozen at the first published register. Changing an ID here is a GOV-COV-001 retirement.
const FROZEN = {
  'ENG-ARR-001': ['C1', 'C2'], 'ENG-ARR-002': ['C1', 'C2'], 'ENG-ARR-003': ['C1', 'C2', 'C3'],
  'ENG-CSS-001': ['C1', 'C2', 'C3'], 'ENG-EXP-001': ['C1', 'C2', 'C3'],
  'ENG-GRID-001': ['C1', 'C2'], 'ENG-GRID-002': ['C1', 'C2', 'C3'], 'ENG-GRID-003': ['C1', 'C2'],
  'ENG-HEAT-001': ['C1', 'C2'], 'ENG-HEAT-002': ['C1', 'C2', 'C3'], 'ENG-HEAT-003': ['C1', 'C2'],
  'ENG-HEX-001': ['C1', 'C2'], 'ENG-HEX-002': ['C1', 'C2'], 'ENG-HEX-003': ['C1', 'C2'],
  'ENG-LINE-001': ['C1', 'C2'], 'ENG-LINE-002': ['C1', 'C2'], 'ENG-LINE-003': ['C1', 'C2', 'C3'],
  'ENG-NUM-001': ['C1', 'C2'], 'ENG-NUM-002': ['C1', 'C2', 'C3'], 'ENG-NUM-003': ['C1', 'C2'],
  'ENG-PI-001': ['C1', 'C2'], 'ENG-PI-002': ['C1', 'C2'], 'ENG-PI-003': ['C1', 'C2'],
  'ENG-REC-001': ['C1', 'C2'], 'ENG-REC-002': ['C1', 'C2'], 'ENG-REC-003': ['C1', 'C2', 'C3'], 'ENG-REC-004': ['C1', 'C2'],
  'ENG-SRC-001': ['C1', 'C2'],
  'ENG-TREE-001': ['C1', 'C2'], 'ENG-TREE-002': ['C1', 'C2'], 'ENG-TREE-003': ['C1', 'C2'],
};
const FROZEN_RULES = Object.keys(FROZEN);
const FROZEN_CASES = FROZEN_RULES.flatMap(rule => FROZEN[rule].map(suffix => `${rule}-${suffix}`));

test('A2 · coverage.json has no duplicate, missing, malformed or unexecutable ID', () => {
  assert.deepEqual(coverageProblems(coverage, { caseIds }), []);
});

test('A2 · rule and case IDs equal the frozen list in the register, the checker and the case inventory', () => {
  assert.deepEqual(coverage.rules.map(rule => rule.id), FROZEN_RULES);
  assert.deepEqual(rules.map(rule => rule.id), FROZEN_RULES);
  assert.deepEqual(coverage.rules.flatMap(rule => rule.cases.map(item => item.id)), FROZEN_CASES);
  assert.deepEqual([...caseIds].sort(), [...FROZEN_CASES].sort());
});

test('A2 · register entries agree with the executable cases and rules', () => {
  for (const rule of coverage.rules) {
    const live = rules.find(item => item.id === rule.id);
    assert.equal(rule.component, live.component, rule.id);
    assert.equal(rule.package, live.package, rule.id);
    assert.equal(rule.layer, live.layer, rule.id);
    for (const item of rule.cases) {
      const executable = cases.find(other => other.id === item.id);
      assert.equal(item.kind, executable.kind, item.id);
      assert.equal(item.rule, executable.rule, item.id);
      assert.match(item.run, new RegExp(`^node --test --test-name-pattern="\\^${item.id} " packages/gui3-atlas-framework/component-atlas/engineering/[a-z-]+\\.test\\.mjs$`));
      assert.equal(item.expected.startsWith(item.kind === 'fault' ? 'fail-then-caught' : 'pass'), true, item.id);
    }
  }
});

test('A2 · the validator rejects a duplicate rule ID', () => {
  const copy = structuredClone(coverage);
  copy.rules.push(structuredClone(copy.rules[0]));
  assert.ok(coverageProblems(copy, { caseIds }).includes('duplicate rule id ' + copy.rules[0].id));
});

test('A2 · the validator rejects a duplicate case ID', () => {
  const copy = structuredClone(coverage);
  const rule = copy.rules.find(item => item.id === 'ENG-TREE-001');
  rule.cases.push({ ...rule.cases[1] });
  assert.ok(coverageProblems(copy, { caseIds }).includes('duplicate case id ENG-TREE-001-C2'));
});

test('A2 · the validator rejects a missing rule, a missing case and a case without an ID', () => {
  const noRule = structuredClone(coverage);
  noRule.rules = noRule.rules.filter(rule => rule.id !== 'ENG-HEAT-003');
  assert.ok(coverageProblems(noRule, { caseIds }).includes('missing rule id ENG-HEAT-003'));

  const noFault = structuredClone(coverage);
  const grid = noFault.rules.find(rule => rule.id === 'ENG-GRID-003');
  grid.cases = grid.cases.filter(item => item.kind !== 'fault');
  const problems = coverageProblems(noFault, { caseIds });
  assert.ok(problems.includes('ENG-GRID-003 has no deliberate-fault case'));
  assert.ok(problems.includes('missing case id ENG-GRID-003-C2'));

  const noId = structuredClone(coverage);
  delete noId.rules[0].cases[0].id;
  assert.ok(coverageProblems(noId, { caseIds }).includes(`${noId.rules[0].id} case 0: missing id`));
});

test('A2 · the validator rejects a register case with no executable case and a rule the checker lacks', () => {
  const copy = structuredClone(coverage);
  copy.rules[0].cases.push({ ...copy.rules[0].cases[0], id: copy.rules[0].id + '-C9' });
  copy.rules.push({ ...structuredClone(copy.rules[1]), id: 'ENG-NEW-001', cases: [] });
  const problems = coverageProblems(copy, { caseIds });
  assert.ok(problems.includes(`case id has no executable case ${copy.rules[0].id}-C9`));
  assert.ok(problems.includes('rule id not in the checker ENG-NEW-001'));
});

test('A3 · 8 components, 24 states, every rule with a passing case and a deliberate fault', () => {
  assert.equal(coverage.counts.components, 8);
  assert.equal(coverage.counts.states, 24);
  assert.equal(coverage.counts.rules, rules.length);
  assert.equal(coverage.counts.cases, cases.length);
  for (const rule of rules) {
    assert.ok(cases.some(item => item.rule === rule.id && item.kind === 'pass'), rule.id + ' pass');
    assert.ok(cases.some(item => item.rule === rule.id && item.kind === 'fault'), rule.id + ' fault');
  }
  for (const record of records) {
    const own = rules.filter(rule => rule.component === record.id);
    assert.ok(own.length >= 3, record.id + ' has component rules');
    for (const state of record.states) {
      assert.ok(own.some(rule => rule.states.includes(state.id)), `${record.id}:${state.id} is exercised by a component rule`);
    }
  }
});

test('A5 · retired list exists and inherited results name their source revision', () => {
  assert.ok(Array.isArray(coverage.retired));
  const [inherited] = coverage.inherited;
  assert.equal(inherited.revision, 'd436cd993b93df8c5ffd2c129410d8165bbd7369');
  assert.equal(inherited.sha256, sha('archive/control/iterations/0018/GUI3-Iteration-0018-Four-Executor-Prompts.md'), '0018 prompts changed since the inherited revision');
  assert.deepEqual(inherited.states, records.flatMap(record => record.states.map(state => `${record.id}:${state.id}`)));
});

test('GOV-COV-001 · cited sources match their recorded SHA-256 (a change requires a coverage review)', () => {
  const cited = [...new Set(records.flatMap(record => [record.source, ...fixtureFor(record.id).anchors.map(anchor => anchor.file)]))].sort();
  assert.deepEqual(Object.keys(coverage.sources), cited);
  for (const path of cited) assert.equal(sha(path), coverage.sources[path], path + ' changed: re-review its rules and update coverage.json');
  assert.equal(sha(coverage.standardSource.path), coverage.standardSource.sha256, 'GOV-COV-001 text changed');
});

test('GOV-COV-001 · every coverage gap has an owner and an exact rerun', () => {
  for (const gap of coverage.gaps) {
    assert.match(gap.id, /^GAP-\d{2}$/);
    for (const key of ['lane', 'obligation', 'owner', 'rerun']) assert.ok(typeof gap[key] === 'string' && gap[key] !== '', `${gap.id} ${key}`);
  }
});
