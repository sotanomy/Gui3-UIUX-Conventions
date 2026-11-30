import assert from 'node:assert/strict';
import test from 'node:test';
import {createTreeIndex, flattenTree, nearestVisibleId, selectTreeRange, typeaheadTree}
  from '../dist/tree-model.js';

const sample = Object.freeze([
  {id: 9, parentId: 0, label: 'Status [3]'},
  {id: 14, parentId: null, label: 'Control'},
  {id: 4, parentId: 9, label: 'Status flag'},
  {id: 0, parentId: null, label: 'Clock'},
  {id: 6, parentId: 0, label: 'Rate'}
].map(Object.freeze));
const index = createTreeIndex(sample);
const expanded = new Set([0, 9]);
const full = flattenTree(index, expanded);
const rowIds = projection => projection.rows.map(row => row.node.id);

test('builds from children-first snapshots, preserves sibling order, and reports logical ARIA positions', () => {
  assert.deepEqual(rowIds(full), [14, 0, 9, 4, 6]);
  assert.equal(full.rows[2].node, sample[0]);
  assert.deepEqual(full.rows.map(({level, posInSet, setSize}) => [level, posInSet, setSize]),
    [[1, 1, 2], [1, 2, 2], [2, 1, 2], [3, 1, 1], [2, 2, 2]]);
  assert.equal(full.rows[3].hasChildren, false);
  assert.equal(full.rows[3].expanded, false);
});

test('collapsing an ancestor moves active focus to the nearest visible row while callers retain selected IDs', () => {
  const selection = Object.freeze([4]);
  const closed = flattenTree(index, new Set());
  assert.equal(nearestVisibleId(index, closed, selection[0]), 0);
  assert.equal(nearestVisibleId(index, flattenTree(index, new Set([0])), selection[0]), 9);
  assert.equal(nearestVisibleId(index, full, selection[0]), 4);
  assert.deepEqual(selection, [4]);
  assert.equal(nearestVisibleId(index, closed, 9999), 14);
  assert.equal(nearestVisibleId(createTreeIndex([]), flattenTree(createTreeIndex([]), new Set()), 0), null);
});

test('filtering keeps only matching paths, uses projected siblings, and never edits expansion', () => {
  const closed = new Set();
  const result = flattenTree(index, closed, '  FlAg ');
  assert.deepEqual(rowIds(result), [0, 9, 4]);
  assert.deepEqual(result.rows.map(({matchStart, matchEnd, expanded, setSize}) =>
    [matchStart, matchEnd, expanded, setSize]), [[-1, -1, true, 1], [-1, -1, true, 1], [7, 11, false, 1]]);
  const collapsedMatches = new Set([9]);
  assert.deepEqual(rowIds(flattenTree(index, closed, 'flag', collapsedMatches)), [0, 9]);
  assert.deepEqual(rowIds(flattenTree(index, expanded, '', collapsedMatches)), [14, 0, 9, 4, 6]);
  assert.deepEqual(closed, new Set());
  assert.deepEqual(rowIds(flattenTree(index, closed)), [14, 0]);
  assert.deepEqual(rowIds(flattenTree(index, closed, '[3]')), [0, 9]);
  assert.deepEqual(rowIds(flattenTree(index, closed, '(')), []);
});

test('selection supports stable zero, range replacement, additive ranges, and hidden anchors', () => {
  const previous = Object.freeze([14, 4]);
  assert.deepEqual(selectTreeRange(full, previous, 0, null), [0]);
  assert.deepEqual(selectTreeRange(full, previous, 4, null, {toggle: true}), [14]);
  assert.deepEqual(selectTreeRange(full, [], 6, 0, {range: true}), [0, 9, 4, 6]);
  assert.deepEqual(selectTreeRange(full, [], 0, 4, {range: true}), [0, 9, 4]);
  assert.deepEqual(selectTreeRange(full, previous, 9, 0, {range: true, toggle: true}), [14, 4, 0, 9]);
  assert.deepEqual(selectTreeRange(flattenTree(index, new Set()), previous, 0, 4, {range: true}), [0]);
  assert.deepEqual(selectTreeRange(full, previous, 987, 0), previous);
  assert.deepEqual(previous, [14, 4]);
});

test('typeahead wraps visible labels and can retain the current row while extending a prefix', () => {
  assert.equal(typeaheadTree(full, 0, 's'), 9);
  assert.equal(typeaheadTree(full, 9, 'STAT', true), 9);
  assert.equal(typeaheadTree(full, 9, 'stat'), 4);
  assert.equal(typeaheadTree(full, 4, 'stat'), 9);
  assert.equal(typeaheadTree(full, 0, 'Clo'), 0);
  assert.equal(typeaheadTree(full, null, 'cont'), 14);
  assert.equal(typeaheadTree(full, 0, 'missing'), null);
});

test('rejects duplicate IDs, invalid numbers, missing labels or parents and cycles', () => {
  const make = (id, parentId) => ({id, parentId, label: 'Node'});
  assert.throws(() => createTreeIndex([make(0, null), make(0, null)]), /Duplicate/);
  assert.throws(() => createTreeIndex([make(Infinity, null)]), /integer/);
  assert.throws(() => createTreeIndex([{...make(0, null), label: '  '}]), /label/);
  assert.throws(() => createTreeIndex([make(0, 1)]), /parent/);
  assert.throws(() => createTreeIndex([make(0, null), make(1, 2), make(2, 1)]), /Cycle/);
  assert.throws(() => createTreeIndex([make(0, 0)]), /Cycle/);
});

test('50,000-deep hierarchy indexes, flattens, filters and resolves focus without recursion', () => {
  const count = 50000;
  const nodes = Array.from({length: count}, (_, id) => ({
    id, parentId: id === 0 ? null : id - 1, label: 'Register ' + id
  }));
  const deep = createTreeIndex(nodes.slice().reverse());
  const ids = new Set(nodes.map(node => node.id));
  const all = flattenTree(deep, ids);
  assert.equal(all.rows.length, count);
  assert.equal(all.rows.at(-1).level, count);
  assert.equal(all.indexById.get(count - 1), count - 1);
  const needle = flattenTree(deep, new Set(), 'Register 49999');
  assert.equal(needle.rows.length, count);
  assert.equal(needle.rows.at(-1).node.id, count - 1);
  assert.equal(nearestVisibleId(deep, flattenTree(deep, new Set()), count - 1), 0);
});
