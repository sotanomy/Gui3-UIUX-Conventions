import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {createSelectionStore, queryRows} from '@gui3/table';

const rows = [
  {id: 0, bank: 'A', value: 10, access: 'RW'},
  {id: '0', bank: 'AB', value: 2, access: 'RW'},
  {id: 4, bank: 'A', value: 2, access: 'RW'},
  {id: 5, bank: 'A', value: null, access: 'RO'},
];
const columns = ['id','bank','value','access'].map(key => ({
  id: key, label: key, value: row => row[key],
  ...(key === 'bank' ? {facets: ['A','AB','B']} : {}),
}));
const query = {search:'', filters:{}, sorting:[], pageIndex:0, pageSize:100};

test('client query sorts numerical values and preserves the type of zero-valued IDs', () => {
  const result = queryRows(rows, columns, {...query, sorting:[{id:'value',desc:false}]});
  assert.deepEqual(result.rows.map(r => r.id), ['0',4,0,5]);
  assert.deepEqual(rows.map(r => r.id), [0,'0',4,5]);
});
test('facet counts retain alternative exact values, apply other constraints and precede pagination', () => {
  const q = {...query, filters:{bank:'A',access:'RW'}, pageSize:1};
  const page = queryRows(rows, columns, q);
  assert.equal(page.total, 2);
  assert.deepEqual(page.rows.map(r => r.id), [0]);
  assert.deepEqual(page.facets.bank, [
    {value:'A',count:2},{value:'AB',count:1},{value:'B',count:0},
  ]);
  assert.deepEqual(queryRows(rows, columns, {...q,pageIndex:1}).rows.map(r => r.id), [4]);
  assert.deepEqual(queryRows(rows, columns, {...q,pageIndex:2}).rows, []);
});
test('two consumers have independently owned selection stores', () => {
  const first = createSelectionStore(), second = createSelectionStore();
  first.setState({mode:'explicit',ids:new Set([0,'0'])});
  assert.equal(first.state.ids.size,2);
  assert.equal(second.state.ids.size,0);
});
test('registry entry points and recipes resolve through the public export map', async () => {
  const api = await import('@gui3/table');
  const registry = JSON.parse(await readFile(new URL(import.meta.resolve('@gui3/table/registry/table.registry.json'))));
  for (const entry of registry.entries) assert.ok(entry.name in api, entry.name);
  assert.equal(registry.recipes.length,8);
  assert.ok(registry.recipes.every(r => r.files[0].path === 'RegisterMap.tsx'));
});
