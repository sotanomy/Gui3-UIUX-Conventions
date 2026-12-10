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
const registry = JSON.parse(readFileSync(join(root, 'registry/patterns.registry.json'), 'utf8'));

const CANONICAL_N12_GRAPH_SHA256 =
  '8057a09e0872f10a19fe25ea9cefbd83ca1e7d0bc410a96268a914b19a6bb220';
const actualSha = createHash('sha256').update(graphRaw).digest('hex');

assert.equal(
  actualSha,
  CANONICAL_N12_GRAPH_SHA256,
  `node.graph.json SHA-256 mismatch: ${actualSha}`
);
assert.equal(graph.id, 'N12');
assert.equal(graph.package, '@gui3/patterns');
assert.equal(graph.deliveryIndependent, false);
assert.deepEqual(graph.gates, ['M7']);
assert.deepEqual(graph.links, {
  runtime: ['N07', 'N08', 'N09', 'N10', 'N11'],
  peer: [],
  dev: ['N04', 'N13'],
});
assert.equal(graph.registry, './registry/patterns.registry.json');

assert.equal(pkg.name, '@gui3/patterns');
assert.equal(pkg.version, '0.1.0-alpha.1');
assert.deepEqual(pkg.peerDependencies, {
  '@gui3/tokens': '0.4.0',
  '@gui3/ux-core': '0.1.0',
  '@gui3/primitives': '0.1.0-alpha.2',
  '@gui3/containers': '0.1.0-alpha.3',
  '@gui3/tree': '0.1.0-alpha.1',
  '@gui3/forms': '0.1.0-alpha.1',
  '@gui3/table': '0.1.0-alpha.2',
  '@gui3/charts': '0.1.0',
  echarts: '^5.5.0 || ^6.0.0',
  react: '^18.2.0 || ^19.0.0',
  'react-dom': '^18.2.0 || ^19.0.0',
});

assert.equal(registry.schemaVersion, 1);
assert.equal(registry.node, 'N12');
assert.equal(registry.package, '@gui3/patterns');
assert.equal(registry.version, pkg.version);
assert.equal(registry.recipes.length, 1);
assert.equal(registry.recipes[0].name, 'MasterDetail');
assert.ok(registry.recipes[0].files[0].content.includes("from '@gui3/charts/LineChart'"));

console.log('Manifest & registry check passed (canonical N12 node.graph.json SHA-256 verified).');
