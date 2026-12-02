import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const json = async path => JSON.parse(await readFile(new URL(path,import.meta.url),"utf8"));
const [pkg,graph,registry] = await Promise.all([
  json("../package.json"),json("../node.graph.json"),json("../registry/primitives.registry.json")
]);
assert.equal(graph.id,"N06");
assert.equal(graph.package,pkg.name);
assert.deepEqual(graph.links,{runtime:["N02","N03","N05"],peer:[],dev:["N04"]});
assert.equal(graph.deliveryIndependent,false);
assert.deepEqual(graph.gates,["M3"]);
assert.equal(graph.registry,pkg.exports["./registry"]);
assert.equal(registry.node,graph.id);
assert.equal(registry.package,pkg.name);
assert.equal(registry.version,pkg.version);
const names = new Set(registry.entries.map(entry=>entry.name));
assert.equal(names.size,registry.entries.length);
for (const {name,entry,gate} of registry.entries) {
  assert.equal(entry,"./"+name);
  assert.ok(pkg.exports[entry]?.types && pkg.exports[entry]?.import);
  assert.ok(graph.gates.includes(gate));
}
console.log("N06 graph, manifest, registry and public subpaths agree.");
