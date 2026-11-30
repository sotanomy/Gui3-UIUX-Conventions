import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import Ajv from 'ajv';
import { createRecipe } from '../atlas/recipes.mjs';

const root = new URL('../', import.meta.url);
const json = async (path) => JSON.parse(await readFile(new URL(path, root), 'utf8'));
const pkg = await json('package.json');
const graph = await json('node.graph.json');
const contract = { runtime: [], peer: ['N03', 'N05', 'N06', 'N07'], dev: ['N04', 'N13'] };
assert.deepEqual(graph.links, contract);
assert.equal(graph.deliveryIndependent, true);
assert.equal(graph.package, pkg.name);
assert.deepEqual(graph.gates, ['M6-Table']);

const entries = [
  ['DataGrid', 'component'],
  ['createSelectionStore', 'mechanic'],
  ['queryRows', 'query'],
].map(([name, kind]) => ({ name, entry: '.', kind, gate: 'M6-Table' }));

const recipes = [];
for (const mode of ['local', 'server']) {
  for (const intent of ['browse', 'edit']) {
    for (const action of ['single', 'bulk']) {
      const choices = { mode, intent, action };
      const name = ['register', mode, intent, action].join('-');
      const content = createRecipe(choices);
      assert.equal(typeof content, 'string');
      assert.ok(content.includes('@gui3/table'), name + ' must use the public package');
      assert.ok(!content.includes('@gui3/charts'), name + ' must run independently');
      recipes.push({ name, choices, files: [{ path: 'RegisterMap.tsx', content }] });
    }
  }
}
assert.equal(new Set(recipes.map(r => r.files[0].content)).size, 8);
const registry = {
  $schema: './table.registry.schema.json', schemaVersion: 1, node: graph.id,
  package: pkg.name, version: pkg.version, group: graph.group, stage: 'developer-candidate',
  entries, recipes, extensionPoints: {
    tier2: ['grouping', 'aggregation', 'treeData', 'facetedSidebar'],
    tier3: ['cellRange', 'batchEditing', 'asyncCell'],
  },
};
const validator = new Ajv({ allErrors: true });
const validate = validator.compile(await json('registry/table.registry.schema.json'));
assert.ok(validate(registry), validator.errorsText(validate.errors));
const target = new URL(graph.registry, root);
if (process.argv[2] === '--write') {
  await writeFile(target, JSON.stringify(registry, null, 2) + '\n');
} else {
  assert.equal(process.argv[2], '--check', 'use --write or --check');
  assert.deepEqual(await json(graph.registry), registry, 'Generated recipe registry is stale.');
}
console.log('N10 graph links and 8 distinct decision recipes verified.');
