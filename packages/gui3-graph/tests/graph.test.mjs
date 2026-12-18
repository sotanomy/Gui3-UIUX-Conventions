// @gui3/graph 1.0.0 · GUI3-LAW-002: the DAG is acyclic, names N00–N16 and every package, and validate-graph catches faults.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { dependants, topoOrder, validateGraph, validateNode } from '../src/index.js';

const graph = JSON.parse(readFileSync(new URL('../graph.json', import.meta.url), 'utf8'));
const clone = value => JSON.parse(JSON.stringify(value));
const manifests = g => new Map(g.nodes.map(n => { const { directory, ...m } = n; return [n.id, m]; }));

test('graph.json has 17 DAG nodes and 6 companions, 23 packages in all', () => {
  assert.equal(graph.nodes.length, 23);
  assert.equal(graph.nodes.filter(n => n.id.startsWith('N')).length, 17);
  assert.equal(graph.upstreamBaseline, '1.152.0');
  assert.deepEqual(validateGraph(graph, manifests(graph), { strict: true }), []);
});

test('topological order puts foundations first and the Code-OSS app last', () => {
  const order = topoOrder(graph.nodes);
  assert.ok(order.indexOf('N01') < order.indexOf('N03'));
  assert.ok(order.indexOf('N15') < order.indexOf('N16'));
  assert.ok(dependants(graph, 'N05').includes('N06'));
});

test('faults: a cycle, an unknown link, a missing node and a drifted manifest are all reported', () => {
  const cyclic = clone(graph);
  cyclic.nodes.find(n => n.id === 'N01').links.runtime.push('N16');
  assert.ok(validateGraph(cyclic).some(p => p.includes('cycle')));
  const unknown = clone(graph);
  unknown.nodes.find(n => n.id === 'N05').links.peer.push('N99');
  assert.ok(validateGraph(unknown).length > 0);
  const missing = clone(graph);
  missing.nodes = missing.nodes.filter(n => n.id !== 'N08');
  assert.ok(validateGraph(missing, manifests(missing), { strict: true }).some(p => p.includes('N08 is missing')));
  const drift = manifests(graph);
  drift.set('N07', { ...drift.get('N07'), package: '@gui3/other' });
  assert.ok(validateGraph(graph, drift, { strict: true }).some(p => p.includes('package differs')));
  const noManifest = manifests(graph);
  noManifest.set('N10', null);
  assert.ok(validateGraph(graph, noManifest, { strict: true }).some(p => p.includes('node.graph.json is missing')));
});

test('ID 0-style edge: validateNode rejects a non-boolean deliveryIndependent and a self link', () => {
  const node = { id: 'N05', repo: 'x', package: '@gui3/x', group: 'ux-ui', gates: [], deliveryIndependent: 0, links: { runtime: ['N05'], peer: [], dev: [] }, registry: null };
  const problems = validateNode(node);
  assert.ok(problems.some(p => p.includes('deliveryIndependent')));
  assert.ok(problems.some(p => p.includes('itself')));
});
