import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkComposition } from '../alignment/check-composition.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const fixture = join(root, 'alignment');
const modules = join(fixture, 'node_modules');
const readJson = file => JSON.parse(readFileSync(file, 'utf8'));
const consumer = readJson(join(fixture, 'package.json'));
const lock = readJson(join(fixture, 'package-lock.json')).packages;
const archives = new Map();
for (const [name, spec] of Object.entries({...consumer.dependencies, ...consumer.devDependencies})) {
  if (!spec.startsWith('file:')) continue;
  const bytes = readFileSync(resolve(fixture, spec.slice(5)));
  const integrity = 'sha512-' + createHash('sha512').update(bytes).digest('base64');
  assert.equal(integrity, lock['node_modules/' + name]?.integrity, name + ' locked archive digest');
  const installed = readJson(join(modules, name, 'package.json'));
  assert.equal(installed.name, name);
  assert.equal(installed.version, lock['node_modules/' + name].version, name + ' locked installed version');
  archives.set(name, bytes);
}
console.log(archives.size + ' package archives match their frozen consumer lock.');

for (const directory of ['.', 'atlas', 'lab', 'n07-review']) {
  const manifestPath = join(root, directory, 'package.json');
  const consumerManifest = readJson(manifestPath);
  for (const [name, spec] of Object.entries({...consumerManifest.dependencies, ...consumerManifest.devDependencies})) {
    if (!spec.startsWith('file:')) continue;
    assert.ok(archives.has(name), directory + ' references an archive outside the aligned set: ' + name);
    assert.ok(readFileSync(resolve(dirname(manifestPath), spec.slice(5))).equals(archives.get(name)),
      directory + ' must use the aligned archive for ' + name);
  }
}
console.log('Kit, Atlas, N06 lab and N07 inspector use the same GUI3 tarball bytes.');

const matrix = readJson(join(root, 'atlas/src/decisions/package-matrix.json'));
for (const node of matrix.nodes.filter(row => row.npm)) {
  const base = join(modules, node.name);
  const pkg = readJson(join(base, 'package.json'));
  const graph = readJson(join(base, 'node.graph.json'));
  assert.equal(node.id, graph.id);
  assert.equal(node.name, graph.package);
  assert.equal(node.version, pkg.version, node.id + ' package version in the matrix');
  assert.deepEqual(node.dependencies, graph.links, node.id + ' architecture');
  assert.deepEqual(node.gates, graph.gates, node.id + ' gates');
  assert.deepEqual(node.npm.dependencies, pkg.dependencies ?? {}, node.id + ' npm dependencies');
  assert.deepEqual(node.npm.peerDependencies, pkg.peerDependencies ?? {}, node.id + ' peer ranges');
  const optional = Object.keys(pkg.peerDependenciesMeta ?? {}).filter(name => pkg.peerDependenciesMeta[name].optional);
  assert.deepEqual([...node.npm.optionalPeers].sort(), optional.sort(), node.id + ' optional peers');
}
const table = readJson(join(modules, '@table-atlas/configured-table/package.json'));
assert.equal(matrix.references.find(item => item.title === 'Table Atlas')?.version, table.version);
console.log('Release matrix matches installed GUI3 versions, graph edges, gates and npm contracts.');

const workbench = readJson(join(modules, '@gui3/standards/contracts/workbench.json'));
const tokens = readJson(join(modules, '@gui3/tokens/registry/tokens.registry.json'));
const tokensByName = new Map(tokens.tokens.map(token => [token.name, token]));
let modeValues = 0;
for (const [key, metric] of Object.entries(workbench.metrics)) {
  const token = tokensByName.get(key);
  assert.ok(token, 'Missing N03 token for N01 metric ' + key);
  for (const [mode, value] of Object.entries(metric)) {
    if (typeof value !== 'number') continue;
    const actual = mode === 'default' ? token.fallback : token.modes[mode];
    assert.equal(actual, value + 'px', key + ' in ' + mode);
    modeValues++;
  }
}
const canonicalCSS = readFileSync(join(modules, '@gui3/tokens/dist/tokens.css'), 'utf8');
const tableCSS = readFileSync(join(modules, '@table-atlas/configured-table/styles.css'), 'utf8');
assert.ok(tableCSS.startsWith(canonicalCSS), 'The table recipe must begin with the exact N03 stylesheet');
console.log(Object.keys(workbench.metrics).length + ' N01 metrics (' + modeValues +
  ' default and mode values) match N03. The standalone table embeds the same token CSS.');
await checkComposition();
