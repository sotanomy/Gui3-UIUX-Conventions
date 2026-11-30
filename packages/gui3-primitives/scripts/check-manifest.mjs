import assert from "node:assert/strict";
import {readFile, readdir} from "node:fs/promises";
import {createRequire} from "node:module";

const require = createRequire(import.meta.url);
const local = path => new URL(path, import.meta.url);
const json = async path => JSON.parse(await readFile(local(path), "utf8"));
const [pkg, graph, registry] = await Promise.all([
  json("../package.json"), json("../node.graph.json"), json("../registry/primitives.registry.json")
]);

assert.equal(graph.id, "N06");
assert.equal(graph.package, pkg.name);
assert.deepEqual(graph.links, {runtime:["N02","N03","N05"], peer:[], dev:["N04"]});
assert.equal(graph.deliveryIndependent, false);
assert.deepEqual(graph.gates, ["M3"]);
assert.equal(graph.registry, pkg.exports["./registry"]);
assert.equal(registry.node, graph.id);
assert.equal(registry.package, pkg.name);
assert.equal(registry.version, pkg.version);
assert.equal(registry.entries.length, 18, "Wave 2 primitive inventory");
const names = new Set(registry.entries.map(entry => entry.name));
assert.equal(names.size, registry.entries.length);
const fields = ["intent", "semanticRole", "valueOwner", "keyboardModel", "changeBoundary"];
for (const record of registry.entries) {
  assert.equal(record.entry, "./" + record.name);
  assert.ok(pkg.exports[record.entry]?.types && pkg.exports[record.entry]?.import);
  assert.ok(graph.gates.includes(record.gate));
  for (const field of fields) assert.ok(record[field]?.trim(), record.name + " missing " + field);
}

const tokens = await readFile(require.resolve("@gui3/tokens/tokens.css"), "utf8");
const roles = new Set([...tokens.matchAll(/(--gui3-[\w-]+)\s*:/g)].map(match => match[1]));
const directory = local("../src/");
const sheets = (await readdir(directory)).filter(name => name.endsWith(".css"));
const entry = await readFile(new URL("styles.css", directory), "utf8");
for (const name of sheets) {
  if (name !== "styles.css") assert.ok(entry.includes('@import "./' + name + '";'), "CSS delivery: " + name);
  const css = await readFile(new URL(name, directory), "utf8");
  for (const match of css.matchAll(/var\((--gui3-[\w-]+)/g)) {
    assert.ok(roles.has(match[1]), name + " uses an unknown N03 role: " + match[1]);
  }
}
assert.deepEqual(pkg.sideEffects, ["**/*.css"]);
console.log("18 public entries, interaction contracts, shipped styles and N03 token references agree.");
