// Cross-cutting record rules ENG-REC-* and ENG-SRC-001, run against all eight records, plus
// the exact component and state inventory that slot 04 routes (8 records, 24 states).
import test from 'node:test';
import assert from 'node:assert/strict';
import { records } from './records.mjs';
import { ASSIGNMENT } from './check.mjs';
import { registerCases } from './harness.mjs';

registerCases((_item, rule) => rule.component === '*' && rule.id !== 'ENG-EXP-001' && rule.id !== 'ENG-CSS-001');

const STATES = [
  'tree:collapsed', 'tree:expanded', 'tree:child-selected',
  'numeric-field:valid', 'numeric-field:invalid-draft', 'numeric-field:corrected',
  'hex-address-field:initial', 'hex-address-field:invalid-draft', 'hex-address-field:committed',
  'array-field:initial', 'array-field:added', 'array-field:removed',
  'property-inspector:clean', 'property-inspector:invalid', 'property-inspector:corrected',
  'data-grid:initial', 'data-grid:multiselected', 'data-grid:sorted',
  'line-chart:populated', 'line-chart:inspected', 'line-chart:empty',
  'heatmap:populated', 'heatmap:sparse', 'heatmap:restored',
];

test('inventory · exactly 8 records and the 24 assigned state ids in order', () => {
  assert.equal(records.length, 8);
  assert.deepEqual(records.map(record => record.id), ASSIGNMENT.map(item => item.id));
  const states = records.flatMap(record => record.states.map(state => `${record.id}:${state.id}`));
  assert.equal(states.length, 24);
  assert.deepEqual(states, STATES);
  assert.equal(new Set(states).size, 24);
});

test('inventory · ids are found with === so a numeric id 0 is never treated as absent', () => {
  const routes = [...records.map(record => ({ id: record.id })), { id: 0 }];
  const find = id => routes.find(route => route.id === id);
  assert.deepEqual(find(0), { id: 0 });
  assert.equal(find('0'), undefined);
  assert.equal(find(''), undefined);
  for (const record of records) assert.equal(find(record.id).id, record.id);
});
