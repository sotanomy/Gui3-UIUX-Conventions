import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Sparkline, collectBrushedPointIds } from '@gui3/charts';
import { Tree, createTreeIndex, flattenTree } from '@gui3/tree';
import { DataGrid, createSelectionStore, setRowsSelected, isRowSelected } from '@gui3/table';
import { NumericField, validateNumericDraft } from '@gui3/forms';
import bridge from 'echarts';

const req = createRequire(import.meta.url);
const containerPath = req.resolve('@gui3/containers/package.json');
for (const pkg of ['charts', 'tree', 'table', 'forms']) {
  const consumer = createRequire(req.resolve(`@gui3/${pkg}/package.json`));
  assert.equal(consumer.resolve('@gui3/containers/package.json'), containerPath);
  assert.equal(consumer('@gui3/containers/package.json').version, '0.1.0-alpha.3');
}
assert.equal(req('echarts/package.json').name, '@gui3/echarts-offline-bridge');
assert.equal(req('echarts/package.json').version, '5.6.1');
const rows = [{id: 8, parentId: null, label: 'Registers'}, {id: 0, parentId: 8, label: 'CONTROL'}];
const projection = flattenTree(createTreeIndex(rows), new Set([8]));
assert.deepEqual(projection.rows.map(row => row.node.id), [8, 0]);
const table = createSelectionStore();
setRowsSelected(table, [0], true);
assert.equal(isRowSelected(table.state, 0), true);
assert.deepEqual(collectBrushedPointIds([0,1,2], ['a','b','c'], [1,2]), ['b','c']);
assert.equal(validateNumericDraft('99', {max: 10}).ok, false);
assert.equal(validateNumericDraft('0', {min: 0}).value, 0);
const output = renderToStaticMarkup(h('main', null,
  h(Tree, {label:'Register tree', nodes:rows, expandedIds:[8], selectedIds:[0], activeId:0, onCommand:()=>{}}),
  h(DataGrid, {label:'Register grid', columns:[{id:'label',label:'Name',value:r=>r.label}], source:{mode:'client',rows}, getRowId:r=>r.id}),
  h(NumericField, {id:'value-zero',fieldId:'value',entityId:0,value:0,'aria-label':'Register value'}),
  h(Sparkline, {label:'Register trend',seriesId:'register',values:[0,1,2],renderer:'svg',engine:bridge})
));
for (const name of ['Register tree', 'Register grid', 'Register value', 'Register trend']) assert.ok(output.includes(name), name);
assert.match(output, /role="tree"/);
assert.match(output, /role="grid"/);
console.log('PASS. All four public entries share Containers alpha.3. Tree projection, table numeric-ID selection, chart brushing, numeric validation and combined React server rendering passed.');
