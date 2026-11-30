import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const read = async path => JSON.parse(await readFile(new URL('../' + path, import.meta.url)));
const manifest = await read('node.graph.json');
const registry = await read(manifest.registry);
const pkg = await read('package.json');
assert.deepEqual([manifest.id, manifest.repo, manifest.group, manifest.deliveryIndependent], ['N05','gui3-ux-core','ux-ui',false]);
assert.deepEqual(manifest.links, {runtime:['N02','N03'],peer:[],dev:['N04']});
assert.deepEqual(manifest.gates, ['M1','M3']);
assert.equal(manifest.package, pkg.name);
assert.equal(registry.node, manifest.id);
assert.equal(registry.package, pkg.name);
assert.equal(registry.version, pkg.version);
assert.equal(pkg.exports['./registry'], manifest.registry);
const names = new Set();
for (const {name, entry, gate} of registry.entries) {
  assert(!names.has(name), 'Duplicate registry entry ' + name);
  names.add(name);
  assert(manifest.gates.includes(gate));
  const api = await import(pkg.name + (entry === '.' ? '' : entry.slice(1)));
  assert(name in api, 'Missing public export ' + name);
}
const root = await import(pkg.name);
for (const key of Object.keys(root)) assert(names.has(key), 'Unregistered root export ' + key);
console.log('N05 manifest, public exports and federated registry agree.');
