import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateGraph, loadGraph } from './reference/n00/scripts/validate-graph.mjs';

const graph = loadGraph();
const result = validateGraph(graph, { strict: true });
assert.ok(result.ok, result.errors.join('\n'));
const plans = JSON.parse(readFileSync(new URL('./reference/plan-manifests.json', import.meta.url)));
assert.equal(plans.length, graph.nodes.length);
const nodes = new Map(graph.nodes.map(node => [node.id, node]));
assert.equal(new Set(plans.map(row => row.manifest.id)).size, nodes.size);
for (const { manifest } of plans) {
  const definition = nodes.get(manifest.id);
  for (const key of ['repo', 'package', 'group', 'gates', 'deliveryIndependent', 'links', 'registry']) {
    assert.deepEqual(manifest[key], definition[key], manifest.id + ' differs from graph in ' + key);
  }
  for (const upstream of Object.values(manifest.links).flat()) {
    assert.ok(nodes.get(upstream).wave <= definition.wave, 'Wave inversion at ' + manifest.id);
  }
  if (!['N04', 'N05'].includes(manifest.id)) continue;
  const root = new URL('../' + manifest.repo + '/', import.meta.url);
  const read = path => JSON.parse(readFileSync(new URL(path, root)));
  assert.deepEqual(read('node.graph.json'), manifest);
  assert.equal(read('package.json').name, manifest.package);
  if (manifest.registry) assert.ok(read(manifest.registry));
}
console.log('N00 strict validation passed. All 17 plan manifests agree with the graph. N04/N05 source manifests match their plans.');
