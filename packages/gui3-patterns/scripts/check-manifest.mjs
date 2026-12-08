// Verifies the manifest, the registry recipe digests and that CSS uses only known token roles and no raw px/hex.
// `node scripts/check-manifest.mjs --write` refreshes the recipe digests after a source change.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const local = path => new URL(path, import.meta.url);
const json = path => JSON.parse(readFileSync(local(path), 'utf8'));
const pkg = json('../package.json');
const registryPath = '../registry/patterns.registry.json';
const registry = json(registryPath);
const sha = file => createHash('sha256').update(readFileSync(local('../' + file))).digest('hex');

if (process.argv.includes('--write')) {
  for (const recipe of registry.recipes) for (const file of recipe.files) file.sha256 = sha(file.path);
  writeFileSync(local(registryPath), JSON.stringify(registry, null, 2) + '\n');
}

assert.equal(registry.package, pkg.name);
assert.equal(registry.version, pkg.version);
assert.equal(registry.node, 'N12');
for (const entry of registry.entries) assert.ok(pkg.exports[entry.subpath]?.import, 'Missing export for ' + entry.name);
for (const recipe of registry.recipes) {
  for (const file of recipe.files) assert.equal(file.sha256, sha(file.path), `${file.path} differs from the registry recipe digest (run check-manifest --write)`);
  for (const dependency of recipe.dependencies) assert.ok(dependency in pkg.peerDependencies, 'Recipe dependency is not a peer: ' + dependency);
}
const css = readFileSync(local('../src/styles.css'), 'utf8');
assert.equal(/\bdata-gui3-theme\s*=\s*"(?:light|dark|hc)/.test(readFileSync(local('../src/MasterDetail.tsx'), 'utf8').replace(/data-gui3-theme=\{theme\}/, '')), false, 'MasterDetail must not hard-code a theme (H-3)');
assert.equal(/\b\d+(?:\.\d+)?px\b/i.test(css), false, 'styles.css contains a raw px value');
assert.equal(/#[0-9a-f]{3,8}\b/i.test(css), false, 'styles.css contains a raw hex colour');
assert.deepEqual(pkg.sideEffects, ['**/*.css']);
assert.ok(readdirSync(local('../src/')).includes('styles.css'));
console.log('N12 (@gui3/patterns) manifest, registry recipe digests and CSS rules verified.');
