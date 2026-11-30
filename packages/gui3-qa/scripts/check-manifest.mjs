import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const graph = JSON.parse(readFileSync(resolve(root, 'node.graph.json'), 'utf8'));

assert.equal(graph.id, 'N13');
assert.equal(graph.repo, 'gui3-qa');
assert.equal(graph.package, '@gui3/qa');
assert.equal(graph.group, 'tooling');
assert.deepEqual(graph.gates, ['M4']);
assert.equal(graph.deliveryIndependent, true);
assert.deepEqual(graph.links, { runtime: ['N05', 'N06'], peer: [], dev: ['N04'] });
assert.equal(graph.registry, null);
assert.equal(pkg.name, graph.package);

for (const [subpath, target] of Object.entries(pkg.exports)) {
  if (typeof target === 'string') {
    assert.ok(existsSync(resolve(root, target)), `Missing export file ${target} for ${subpath}`);
  } else {
    for (const file of Object.values(target)) {
      assert.ok(existsSync(resolve(root, file)), `Missing export target ${file} for ${subpath}`);
    }
  }
}

const css = readFileSync(resolve(root, 'src/styles.css'), 'utf8');
assert.doesNotMatch(css, /#[0-9a-fA-F]{3,8}\b/, 'Raw hex color forbidden in src/styles.css');
assert.doesNotMatch(css, /\b\d+(\.\d+)?px\b/i, 'Raw px literal forbidden in src/styles.css');
const selectors = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{/g)].map((m) => m[1].trim());
assert.ok(selectors.length > 0);
for (const sel of selectors) {
  for (const branch of sel.split(',').map((s) => s.trim())) {
    assert.ok(branch.startsWith('.gui3-root'), `Selector "${branch}" must scope under .gui3-root`);
  }
}

const fixturesSrc = readFileSync(resolve(root, 'src/fixtures.tsx'), 'utf8');
assert.doesNotMatch(fixturesSrc, /<button\b|createElement\(\s*['"]button['"]/, 'Raw <button> forbidden outside N06');
assert.doesNotMatch(fixturesSrc, /document\.body/, 'Direct document.body portal forbidden');
assert.doesNotMatch(fixturesSrc, /vs\/workbench\//, 'Private Code-OSS import forbidden');

console.log('N13 (@gui3/qa) manifest, exports, CSS scoping, and N04 source guardrails verified.');
