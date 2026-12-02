#!/usr/bin/env node
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const graphRaw = readFileSync(join(root, 'node.graph.json'));
const graph = JSON.parse(graphRaw.toString('utf8'));
const registry = JSON.parse(readFileSync(join(root, 'registry/charts.registry.json'), 'utf8'));

const CANONICAL_N11_GRAPH_SHA256 =
  'a2a546266323725573a7530407d717d4fe4d612293aa9f9804470f0f74df28eb';
const actualSha = createHash('sha256').update(graphRaw).digest('hex');

assert.equal(
  actualSha,
  CANONICAL_N11_GRAPH_SHA256,
  `node.graph.json SHA-256 mismatch: ${actualSha}`
);
assert.equal(graph.id, 'N11');
assert.equal(graph.package, '@gui3/charts');
assert.equal(graph.deliveryIndependent, true);
assert.deepEqual(graph.links, {
  runtime: [],
  peer: ['N03', 'N05', 'N06', 'N07'],
  dev: ['N04', 'N13'],
});

assert.equal(pkg.name, '@gui3/charts');
assert.equal(pkg.version, '0.1.0-alpha.1');
assert.equal(pkg.dependencies ?? undefined, undefined, 'No bundled runtime dependencies; echarts is a peerDependency');
assert.deepEqual(pkg.peerDependencies, {
  '@gui3/tokens': '0.4.0',
  '@gui3/ux-core': '0.1.0',
  '@gui3/primitives': '0.1.0-alpha.2',
  '@gui3/containers': '0.1.0-alpha.3',
  echarts: '^5.5.0 || ^6.0.0',
  react: '^18.2.0 || ^19.0.0',
  'react-dom': '^18.2.0 || ^19.0.0',
});

assert.equal(registry.schemaVersion, 1);
assert.equal(registry.node, 'N11');
assert.equal(registry.package, '@gui3/charts');
assert.equal(registry.version, pkg.version);
assert.equal(registry.engine.name, 'echarts');
assert.deepEqual(registry.engine.renderers, ['canvas', 'svg']);
assert.ok(Array.isArray(registry.recipes) && registry.recipes.length >= 6);

const componentNames = registry.entries
  .filter((e) => e.kind === 'component')
  .map((e) => e.name);
assert.deepEqual(componentNames, [
  'LineChart',
  'BarChart',
  'AreaChart',
  'ScatterChart',
  'Heatmap',
  'Sparkline',
]);

console.log('Manifest & registry check passed (Apache ECharts peer + canonical N11 node.graph.json SHA-256 verified).');
