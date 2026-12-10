import assert from 'node:assert/strict';
import test from 'node:test';
import { checkBoundaries } from './check-boundaries.mjs';

const policy = Object.fromEntries(['app', 'features', 'shared-ui', 'core', 'tokens', 'tooling'].map(layer =>
  [layer, { nodes: [], identities: layer === 'features' ? ['@gui3/a', '@gui3/b'] : ['@gui3/' + layer] }]));
const pkg = (name, deps = {}) => ({ name: '@gui3/' + name, directory: 'packages/' + name, manifest: { dependencies: deps } });
test('declared product dependencies can descend through the layers', () => {
  assert.deepEqual(checkBoundaries([pkg('a', { '@gui3/core': '1' }), pkg('core', { '@gui3/tokens': '1' }), pkg('tokens')], policy), []);
});
test('rejects a reverse edge, a sibling feature import and a cycle, including an npm alias', () => {
  const errors = checkBoundaries([pkg('core', { renderer: 'npm:@gui3/a@1' }), pkg('a', { '@gui3/core': '1', '@gui3/b': '1' }), pkg('b')], policy);
  assert.ok(errors.some(e => e.includes('(core) -> @gui3/a (features)')));
  assert.ok(errors.some(e => e.includes('(features) -> @gui3/b (features)')));
  assert.ok(errors.some(e => e.includes('Runtime dependency cycle')));
});
test('flags unmapped package and required identity but accepts an explicitly optional external peer', () => {
  const p = pkg('unknown', { '@gui3/missing': '1' });
  p.manifest.peerDependencies = { '@gui3/icon-metadata': '*' };
  p.manifest.peerDependenciesMeta = { '@gui3/icon-metadata': { optional: true } };
  const errors = checkBoundaries([p], policy);
  assert.equal(errors.length, 2);
  assert.ok(errors.every(e => e.includes('GAP:')));
});
