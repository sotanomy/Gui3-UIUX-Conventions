import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const local = path => new URL(path, import.meta.url);
const json = async path => JSON.parse(await readFile(local(path), 'utf8'));
const [pkg, graph, registry] = await Promise.all([
  json('../package.json'),
  json('../node.graph.json'),
  json('../registry/forms.registry.json')
]);

assert.equal(graph.id, 'N09');
assert.equal(graph.repo, 'gui3-forms');
assert.equal(graph.package, pkg.name);
assert.deepEqual(graph.links, {runtime: ['N05', 'N06', 'N07'], peer: [], dev: ['N04']});
assert.equal(graph.deliveryIndependent, false);
assert.deepEqual(graph.gates, ['M5']);
assert.equal(graph.registry, pkg.exports['./registry']);
assert.equal(registry.node, graph.id);
assert.equal(registry.package, pkg.name);
assert.equal(registry.version, pkg.version);
assert.equal(registry.entries.length, 7);

const names = new Set(registry.entries.map(entry => entry.name));
assert.equal(names.size, registry.entries.length);
const fields = ['intent', 'semanticRole', 'valueOwner', 'keyboardModel', 'changeBoundary'];
for (const record of registry.entries) {
  assert.equal(record.entry, './' + record.name);
  assert.ok(pkg.exports[record.entry]?.types && pkg.exports[record.entry]?.import, 'Missing export for ' + record.name);
  assert.ok(graph.gates.includes(record.gate));
  for (const field of fields) assert.ok(record[field]?.trim(), record.name + ' missing ' + field);
}

const tokens = await readFile(require.resolve('@gui3/tokens/tokens.css'), 'utf8');
const roles = new Set([...tokens.matchAll(/(--gui3-[\w-]+)\s*:/g)].map(match => match[1]));
const directory = local('../src/');
const sheets = (await readdir(directory)).filter(name => name.endsWith('.css'));
for (const name of sheets) {
  const css = await readFile(new URL(name, directory), 'utf8');
  for (const match of css.matchAll(/var\((--gui3-[\w-]+)/g)) {
    assert.ok(roles.has(match[1]), name + ' uses an unknown N03 role: ' + match[1]);
  }
  assert.equal(/\b\d+(?:\.\d+)?px\b/i.test(css), false, name + ' contains raw px value');
  assert.equal(/#[0-9a-f]{3,8}\b/i.test(css), false, name + ' contains raw hex color');
}
assert.deepEqual(pkg.sideEffects, ['**/*.css']);
console.log('N09 (@gui3/forms) manifest, 7 registry entries, CSS scoping, and N03 token references verified.');
