import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {Tree} from '@gui3/tree';

const require = createRequire(import.meta.url);
const readJson = name => JSON.parse(readFileSync(require.resolve(name), 'utf8'));
const meta = readJson('@gui3/tree/package.json');
const registry = readJson('@gui3/tree/registry/tree.registry.json');
const graph = readJson('@gui3/tree/node.graph.json');
assert.equal(meta.version, '0.1.0-alpha.1');
assert.equal(registry.version, meta.version);
assert.equal(registry.node, graph.id);
assert.deepEqual(graph.links, {runtime:['N05','N06','N07'],peer:[],dev:['N04']});
assert.deepEqual(registry.entries.filter(e => e.kind === 'component').map(e => e.name), ['Tree']);
assert.ok(Tree, 'Tree is a public component');
assert.match(readFileSync(require.resolve('@gui3/tree/styles.css'), 'utf8'), /\.gui3-root/);
const nodes = Object.freeze([
  Object.freeze({id:7, parentId:null, label:'Clock control'}),
  Object.freeze({id:0, parentId:7, label:'CONTROL'})
]);
const html = renderToStaticMarkup(createElement(Tree, {
  label:'Register explorer', nodes, expandedIds:[7], selectedIds:[0], activeId:0,
  onCommand:() => { throw new Error('Rendering must not issue user commands'); }
}));
assert.match(html, /role="tree"/);
assert.match(html, /Register explorer/);
for (const [name, version] of Object.entries(meta.peerDependencies)) {
  const installed = readJson(name + '/package.json').version;
  if (name.startsWith('@gui3/')) assert.equal(installed, version, name);
}
console.log('Packed Tree imports, styles, registry, canonical graph, GUI3 peer versions and server rendering passed.');
