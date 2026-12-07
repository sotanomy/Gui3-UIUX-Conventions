// GOV-COV-001 case inventory. Every rule has a pass case (the untouched fixture must report
// no violation at all) and at least one deliberate fault: an edit of the fixture or record
// that the checker must report as exactly that rule. Assert cases pin acceptance facts (A4)
// and resolver/stylesheet behavior directly.
// Case IDs are stable: add a new case with the next number, never renumber or reuse one, and
// retire a case in coverage.json with its successor instead of deleting it.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveExport, summarizeHeatmap, tokenViolations, repoRoot, defaultRead } from './check.mjs';

const step = (fixture, state, nth = 0) => fixture.steps.filter(item => item.state === state)[nth];
const pass = (rule, title = 'passing fixture reports no violation') => ({ id: rule + '-C1', rule, kind: 'pass', title });
const coneDir = fileURLToPath(new URL('.', import.meta.url));

function cssFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    if (entry.name === 'node_modules') return [];
    const path = join(dir, entry.name);
    return entry.isDirectory() ? cssFiles(path) : entry.name.endsWith('.css') ? [path] : [];
  });
}

export const cases = [
  // ------------------------------------------------------------ cross-cutting record rules
  pass('ENG-REC-001'),
  {
    id: 'ENG-REC-001-C2', rule: 'ENG-REC-001', kind: 'fault',
    title: 'a state without its expected result is caught',
    edit({ record }) { delete record.states[1].expected; },
  },
  pass('ENG-REC-002'),
  {
    id: 'ENG-REC-002-C2', rule: 'ENG-REC-002', kind: 'fault',
    title: 'a record moved to an unassigned workbench region is caught',
    edit({ record }) { record.region = 'gui3.unassigned-region'; },
  },
  pass('ENG-REC-003'),
  {
    id: 'ENG-REC-003-C2', rule: 'ENG-REC-003', kind: 'fault',
    title: 'a selector built from a React useId value is caught',
    edit({ record }) { record.states[0].selector = '#«r1»'; },
  },
  {
    id: 'ENG-REC-003-C3', rule: 'ENG-REC-003', kind: 'fault',
    title: 'a positional :nth-child selector is caught',
    edit({ record }) { record.states[0].selector += ' :nth-child(2)'; },
  },
  pass('ENG-REC-004'),
  {
    id: 'ENG-REC-004-C2', rule: 'ENG-REC-004', kind: 'fault',
    title: 'a record focus destination that the fixture does not reach is caught',
    edit({ record }) { record.states[1].focusAfter = '[data-atlas-stale-focus]'; },
  },
  pass('ENG-EXP-001'),
  {
    id: 'ENG-EXP-001-C2', rule: 'ENG-EXP-001', kind: 'fault',
    title: 'a fake export name that the public index does not export is caught',
    edit({ record }) { record.exportName += 'View'; },
  },
  {
    id: 'ENG-EXP-001-C3', rule: 'ENG-EXP-001', kind: 'assert',
    title: 'the resolver follows export *, export { X } and export { X as Y } chains and rejects type-only and fake names',
    assert(_ctx, assert) {
      const files = {
        '/pkg/src/index.ts': "export * from './forms.js';\nexport * from './legacy.js';\nexport { Panel } from './panel.js';\nexport { Grid as DataView } from './grid.js';\nexport type { GridProps } from './grid.js';\nexport type * from './types.js';",
        '/pkg/src/forms.ts': "export * from './NumberInput.js';",
        '/pkg/src/NumberInput.tsx': 'export const NumberInput = forwardRef(function NumberInput() {});',
        '/pkg/src/panel.tsx': 'const Inner = () => null;\nexport { Inner as Panel };',
        '/pkg/src/grid.tsx': 'export function Grid() {}\nexport interface GridProps {}',
        '/pkg/src/types.ts': 'export interface Shape {}',
        '/pkg/src/legacy.ts': "import { Grid as Base } from './grid.js';\nexport { Base as LegacyGrid };",
      };
      const read = path => files[path] ?? null;
      assert.equal(resolveExport('/pkg/src/index.ts', 'NumberInput', read), '/pkg/src/NumberInput.tsx');
      assert.equal(resolveExport('/pkg/src/index.ts', 'Panel', read), '/pkg/src/panel.tsx');
      assert.equal(resolveExport('/pkg/src/index.ts', 'DataView', read), '/pkg/src/grid.tsx');
      assert.equal(resolveExport('/pkg/src/index.ts', 'LegacyGrid', read), '/pkg/src/grid.tsx', 'an imported binding is followed');
      assert.equal(resolveExport('/pkg/src/index.ts', 'Grid', read), null, 'an alias hides the original name');
      assert.equal(resolveExport('/pkg/src/index.ts', 'GridProps', read), null, 'type-only exports are not values');
      assert.equal(resolveExport('/pkg/src/index.ts', 'Shape', read), null, 'export type * is not a value export');
      assert.equal(resolveExport('/pkg/src/index.ts', 'NotAComponent', read), null);
      const forms = join(repoRoot, 'packages/gui3-forms/src/index.ts');
      assert.match(resolveExport(forms, 'NumericField', defaultRead) ?? '', /gui3-forms\/src\/NumericField\.tsx$/);
      assert.equal(resolveExport(forms, 'NumericFieldView', defaultRead), null);
      assert.equal(resolveExport(join(repoRoot, 'packages/gui3-tree/src/index.ts'), 'TreeProps', defaultRead), null);
    },
  },
  pass('ENG-SRC-001'),
  {
    id: 'ENG-SRC-001-C2', rule: 'ENG-SRC-001', kind: 'fault',
    title: 'a fixture anchor that no longer matches its source line is caught',
    edit({ fixture }) { fixture.anchors[0].text += ' /* drifted */'; },
  },
  pass('ENG-CSS-001'),
  {
    id: 'ENG-CSS-001-C2', rule: 'ENG-CSS-001', kind: 'fault',
    title: 'an inline raw color and pixel value in the TSX snippet are caught',
    edit({ record }) { record.tsx += "\n<div style={{ color: '#ff0000', padding: '4px' }} />"; },
  },
  {
    id: 'ENG-CSS-001-C3', rule: 'ENG-CSS-001', kind: 'assert',
    title: 'every stylesheet in the cone uses only --gui3-*/--vscode-* tokens and a raw stylesheet is rejected',
    assert(_ctx, assert) {
      for (const file of cssFiles(coneDir)) assert.deepEqual(tokenViolations(defaultRead(file), { css: true }), [], file);
      const tokens = '.eng-pane { color: var(--vscode-foreground); padding: var(--gui3-space-2); border-color: var(--gui3-color-blue-fg); }';
      assert.deepEqual(tokenViolations(tokens, { css: true }), []);
      const raw = '.eng-pane { color: #fff; padding: 4px; background: white; margin: var(--my-gap); }';
      assert.deepEqual(tokenViolations(raw, { css: true }), [
        'raw color #fff', 'pixel value 4px', 'non-token custom property --my-gap', 'named color in background: white',
      ]);
    },
  },

  // ------------------------------------------------------------ Tree
  pass('ENG-TREE-001', 'layer stack journey passes'),
  {
    id: 'ENG-TREE-001-C2', rule: 'ENG-TREE-001', kind: 'fault',
    title: 'stale aria-expanded=false on the expanded group is caught',
    edit({ fixture }) { step(fixture, 'expanded').rows[0].expanded = false; },
  },
  pass('ENG-TREE-002', 'layer stack journey passes'),
  {
    id: 'ENG-TREE-002-C2', rule: 'ENG-TREE-002', kind: 'fault',
    title: 'a truthiness test that drops child id 0 from the selection is caught',
    edit({ fixture }) {
      const selected = step(fixture, 'child-selected');
      selected.selectedIds = [];
      selected.rows.find(row => row.id === 0).selected = false;
      selected.commands.find(command => command.type === 'select').selectedIds = [];
      step(fixture, 'collapsed', 1).selectedIds = [];
    },
  },
  pass('ENG-TREE-003', 'layer stack journey passes'),
  {
    id: 'ENG-TREE-003-C2', rule: 'ENG-TREE-003', kind: 'fault',
    title: 'focus left on the hidden child after collapse is caught',
    edit({ fixture }) {
      const back = step(fixture, 'collapsed', 1);
      back.activeId = 0;
      back.focus = fixture.treeSelector + '[aria-activedescendant$="-node-0"]';
    },
  },

  // ------------------------------------------------------------ NumericField
  pass('ENG-NUM-001', 'decision threshold journey passes'),
  {
    id: 'ENG-NUM-001-C2', rule: 'ENG-NUM-001', kind: 'fault',
    title: 'a generic message instead of the validator range message is caught',
    edit({ fixture }) { step(fixture, 'invalid-draft').error = 'Invalid value'; },
  },
  pass('ENG-NUM-002', 'decision threshold journey passes'),
  {
    id: 'ENG-NUM-002-C2', rule: 'ENG-NUM-002', kind: 'fault',
    title: 'an invalid draft that commits 150 is caught',
    edit({ fixture }) {
      const invalid = step(fixture, 'invalid-draft');
      invalid.commands.push({ type: 'commitNumber', fieldId: 'threshold', value: 150, raw: '150', entityId: 0 });
      invalid.committed = 150;
    },
  },
  {
    id: 'ENG-NUM-002-C3', rule: 'ENG-NUM-002', kind: 'fault',
    title: 'commands that drop entity id 0 through a truthiness test are caught',
    edit({ fixture }) { for (const item of fixture.steps) for (const command of item.commands) delete command.entityId; },
  },
  pass('ENG-NUM-003', 'decision threshold journey passes'),
  {
    id: 'ENG-NUM-003-C2', rule: 'ENG-NUM-003', kind: 'fault',
    title: 'feedback that aria-describedby does not reference is caught',
    edit({ fixture }) { step(fixture, 'invalid-draft').describedBy = ['decision-threshold-hint']; },
  },

  // ------------------------------------------------------------ HexAddressField
  pass('ENG-HEX-001', 'base address journey passes'),
  {
    id: 'ENG-HEX-001-C2', rule: 'ENG-HEX-001', kind: 'fault',
    title: 'feedback that differs from the hex validator message is caught',
    edit({ fixture }) { step(fixture, 'invalid-draft').error = 'Invalid address'; },
  },
  pass('ENG-HEX-002', 'base address journey passes'),
  {
    id: 'ENG-HEX-002-C2', rule: 'ENG-HEX-002', kind: 'fault',
    title: 'feedback not associated with the field is caught',
    edit({ fixture }) { step(fixture, 'invalid-draft').describedBy = []; },
  },
  pass('ENG-HEX-003', 'base address journey passes'),
  {
    id: 'ENG-HEX-003-C2', rule: 'ENG-HEX-003', kind: 'fault',
    title: 'a committed address that skips the package nibble grouping is caught',
    edit({ fixture }) {
      const committed = step(fixture, 'committed');
      committed.commands.find(command => command.type === 'commitHex').formatted = '0x40001000';
      committed.displayed = '0x40001000';
    },
  },

  // ------------------------------------------------------------ ArrayField
  pass('ENG-ARR-001', 'layer masks journey passes'),
  {
    id: 'ENG-ARR-001-C2', rule: 'ENG-ARR-001', kind: 'fault',
    title: 'an added mask that reuses identity m-0 is caught',
    edit({ fixture }) {
      step(fixture, 'added').items[3].id = 'm-0';
      step(fixture, 'removed').items[2].id = 'm-0';
    },
  },
  pass('ENG-ARR-002', 'layer masks journey passes'),
  {
    id: 'ENG-ARR-002-C2', rule: 'ENG-ARR-002', kind: 'fault',
    title: 'values bound by position (Depth shows Luma after removing m-1) are caught',
    edit({ fixture }) { step(fixture, 'removed').items[1].value = 'Luma'; },
  },
  pass('ENG-ARR-003', 'layer masks journey passes'),
  {
    id: 'ENG-ARR-003-C2', rule: 'ENG-ARR-003', kind: 'fault',
    title: 'item names that are not renumbered after removal are caught',
    edit({ fixture }) { step(fixture, 'removed').names = ['Mask 1', 'Mask 3', 'Mask 4']; },
  },
  {
    id: 'ENG-ARR-003-C3', rule: 'ENG-ARR-003', kind: 'fault',
    title: 'focus dropped to the document after removal is caught even when record and fixture agree',
    edit({ record, fixture }) {
      step(fixture, 'removed').focus = 'body';
      record.states.find(state => state.id === 'removed').focusAfter = 'body';
    },
  },

  // ------------------------------------------------------------ PropertyInspector
  pass('ENG-PI-001', 'shot framer journey passes'),
  {
    id: 'ENG-PI-001-C2', rule: 'ENG-PI-001', kind: 'fault',
    title: 'a summary link named without its message is caught',
    edit({ fixture }) { step(fixture, 'invalid').summaryButtons = ['Focal length']; },
  },
  pass('ENG-PI-002', 'shot framer journey passes'),
  {
    id: 'ENG-PI-002-C2', rule: 'ENG-PI-002', kind: 'fault',
    title: 'a summary link that leaves focus on itself and emits no focusField is caught',
    edit({ fixture }) {
      const invalid = step(fixture, 'invalid');
      invalid.via = invalid.via.slice(0, 2);
      invalid.commands = invalid.commands.filter(command => command.type !== 'focusField');
    },
  },
  pass('ENG-PI-003', 'shot framer journey passes'),
  {
    id: 'ENG-PI-003-C2', rule: 'ENG-PI-003', kind: 'fault',
    title: 'an inspector remounted by the layout change is caught',
    edit({ fixture }) { step(fixture, 'invalid').formNode = 'form:shot-12#remounted'; },
  },

  // ------------------------------------------------------------ DataGrid
  pass('ENG-GRID-001', 'routing matrix journey passes'),
  {
    id: 'ENG-GRID-001-C2', rule: 'ENG-GRID-001', kind: 'fault',
    title: 'a truthiness test that never selects row id 0 is caught',
    edit({ fixture }) {
      for (const state of ['multiselected', 'sorted']) {
        const item = step(fixture, state);
        item.selection = [2];
        item.rowSelected.find(row => row.id === 0).selected = false;
        item.selectionText = '1 selected';
        item.inspector = [2];
      }
    },
  },
  pass('ENG-GRID-002', 'routing matrix journey passes'),
  {
    id: 'ENG-GRID-002-C2', rule: 'ENG-GRID-002', kind: 'fault',
    title: 'selection kept by row position instead of row id after sorting is caught',
    edit({ fixture }) {
      const sorted = step(fixture, 'sorted');
      sorted.selection = [1, 2];
      sorted.rowSelected = sorted.order.map(id => ({ id, selected: id === 1 || id === 2 }));
      sorted.inspector = [1, 2];
    },
  },
  {
    id: 'ENG-GRID-002-C3', rule: 'ENG-GRID-002', kind: 'assert',
    title: 'A4: rows 0 and 2 are selected, reordered by the sort and both still selected (===)',
    assert({ fixture }, assert) {
      const multi = step(fixture, 'multiselected');
      const sorted = step(fixture, 'sorted');
      assert.ok(multi.selection.some(id => id === 0) && multi.selection.some(id => id === 2));
      assert.ok(sorted.selection.some(id => id === 0) && sorted.selection.some(id => id === 2));
      assert.equal(sorted.selection.length, 2);
      assert.equal(multi.order.indexOf(0), 0);
      assert.equal(sorted.order.indexOf(0), 3, 'row 0 moved');
      assert.deepEqual(sorted.inspector, [2, 0]);
      assert.equal(sorted.rowSelected.find(row => row.id === 0).selected, true);
    },
  },
  pass('ENG-GRID-003', 'routing matrix journey passes'),
  {
    id: 'ENG-GRID-003-C2', rule: 'ENG-GRID-003', kind: 'fault',
    title: 'an inspector still in pre-sort order is caught',
    edit({ fixture }) { step(fixture, 'sorted').inspector = [0, 2]; },
  },

  // ------------------------------------------------------------ LineChart
  pass('ENG-LINE-001', 'sequence lane journey passes'),
  {
    id: 'ENG-LINE-001-C2', rule: 'ENG-LINE-001', kind: 'fault',
    title: 'an announcement of the previous sample (off by one) is caught',
    edit({ fixture }) { step(fixture, 'inspected').liveText = 'Lane A, point 1, domain 1.00 ms, 1.20 V'; },
  },
  pass('ENG-LINE-002', 'sequence lane journey passes'),
  {
    id: 'ENG-LINE-002-C2', rule: 'ENG-LINE-002', kind: 'fault',
    title: 'a stale populated summary on the no-data trace is caught',
    edit({ fixture }) { step(fixture, 'empty').summary = step(fixture, 'populated').summary; },
  },
  pass('ENG-LINE-003', 'sequence lane journey passes'),
  {
    id: 'ENG-LINE-003-C2', rule: 'ENG-LINE-003', kind: 'fault',
    title: 'an empty chart whose live region still announces the last sample is caught',
    edit({ fixture }) { step(fixture, 'empty').liveText = step(fixture, 'inspected').liveText; },
  },
  {
    id: 'ENG-LINE-003-C3', rule: 'ENG-LINE-003', kind: 'assert',
    title: 'A4: populated, inspected and no-data accessible summaries and values are asserted',
    assert({ fixture }, assert) {
      assert.equal(step(fixture, 'populated').summary, 'Lane A voltage: 6 samples, 5 valid, range 0.00 V to 3.30 V.');
      assert.equal(step(fixture, 'inspected').liveText, 'Lane A, point 2, domain 2.00 ms, 3.30 V');
      assert.equal(step(fixture, 'inspected').trace.values[2], 3.3);
      const empty = step(fixture, 'empty');
      assert.equal(empty.summary, 'Lane A voltage: no samples.');
      assert.notEqual(empty.summary, step(fixture, 'populated').summary);
      assert.equal(empty.status, 'empty');
      assert.deepEqual(empty.stateBox, { role: 'status', text: 'No data points available for the active filter or window.' });
      assert.equal(empty.trace.x.length, 0);
    },
  },

  // ------------------------------------------------------------ Heatmap
  pass('ENG-HEAT-001', 'topology matrix journey passes'),
  {
    id: 'ENG-HEAT-001-C2', rule: 'ENG-HEAT-001', kind: 'fault',
    title: 'a sparse-cell announcement that still reads the populated value is caught',
    edit({ fixture }) {
      const sparse = step(fixture, 'sparse');
      sparse.liveText = 'Core A Link 3, cell a3, 7.00 ms';
      sparse.commands[0].y = 7;
    },
  },
  pass('ENG-HEAT-002', 'topology matrix journey passes'),
  {
    id: 'ENG-HEAT-002-C2', rule: 'ENG-HEAT-002', kind: 'fault',
    title: 'a stale populated summary on the sparse data is caught',
    edit({ fixture }) { step(fixture, 'sparse').summary = step(fixture, 'populated').summary; },
  },
  {
    id: 'ENG-HEAT-002-C3', rule: 'ENG-HEAT-002', kind: 'assert',
    title: 'A4: populated, sparse and restored accessible summaries are asserted',
    assert({ fixture }, assert) {
      const sparse = step(fixture, 'sparse');
      assert.equal(step(fixture, 'populated').summary, 'Link latency: 9 of 9 cells sampled, range 2.00 ms to 15.00 ms.');
      assert.equal(sparse.summary, 'Link latency: 4 of 9 cells sampled, range 2.00 ms to 12.00 ms.');
      assert.equal(sparse.values.flat().filter(value => value === null).length, 5);
      assert.equal(sparse.liveText, 'Core A Link 3, cell a3, Missing sample');
      assert.equal(step(fixture, 'restored').summary, step(fixture, 'populated').summary);
    },
  },
  pass('ENG-HEAT-003', 'topology matrix journey passes'),
  {
    id: 'ENG-HEAT-003-C2', rule: 'ENG-HEAT-003', kind: 'fault',
    title: 'a restore that keeps the sparse matrix is caught',
    edit({ fixture }) {
      const restored = step(fixture, 'restored');
      restored.values = structuredClone(step(fixture, 'sparse').values);
      restored.summary = summarizeHeatmap(fixture.title, restored.values, fixture.valueUnit);
    },
  },
];
