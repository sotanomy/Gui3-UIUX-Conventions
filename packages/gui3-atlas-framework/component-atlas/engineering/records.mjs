// Iteration 0029 slot 03 · Engineering cone records (plan "Record shape").
// Plain data only: slot 04 imports this file and never writes it.
// Each record: id, title, package, exportName, region, tsx, states, plus source and version.
// Each state: id, selector, action, expected, focusBefore, focusAfter.
// focusBefore/focusAfter are CSS selectors that match document.activeElement.
// Entity ids are compared with ===, so a numeric id 0 is a real id.

const tree = '[role="tree"][aria-label="Layer stack"]';
const treeFocus = id => `${tree}[aria-activedescendant$="-node-${id}"]`;
const addMask = 'button[aria-label="Add mask to Layer masks"]';
const grid = 'table[role="grid"][aria-label="Signal routes"]';
const gridCell = id => `${grid} tr[data-row-id="${id}"] td[data-column-id="name"]`;
const sortSignal = `${grid} th[data-column-id="name"] button.g3-table-sort`;
const lanePlot = '[role="group"][aria-label="Lane A voltage plot area"]';
const latencyMatrix = '[role="group"][aria-label="Link latency matrix area"]';
const summaryLink = 'button[aria-label="Focal length: Use 8–1200 mm."]';

export const records = [
  {
    id: 'tree',
    title: 'Tree · ArtCraft layer stack',
    package: '@gui3/tree',
    version: '0.1.0-alpha.1',
    exportName: 'Tree',
    region: 'artcraft.layer-stack',
    source: 'packages/gui3-tree/src/Tree.tsx',
    tsx: `import { Tree, type TreeCommand } from '@gui3/tree';

<Tree
  label="Layer stack"
  nodes={layers}
  expandedIds={expandedIds}
  selectedIds={selectedIds}
  onCommand={(command: TreeCommand) => {
    if (command.type === 'expand') setExpanded(command.id, command.expanded);
    if (command.type === 'select') setSelectedIds(command.selectedIds);
  }}
/>`,
    states: [
      {
        id: 'collapsed',
        selector: `${tree} [role="treeitem"][data-node-id="10"][aria-expanded="false"]`,
        action: 'Tab into the Layer stack tree. Return path from child-selected: press ArrowLeft twice.',
        expected: 'Characters (id 10) has aria-expanded="false", its layers are hidden and it is the active descendant. On the return path Tree emits focus {id: 10} and expand {id: 10, expanded: false}, and Hero (id 0) stays selected.',
        focusBefore: 'body',
        focusAfter: treeFocus(10),
      },
      {
        id: 'expanded',
        selector: `${tree} [role="treeitem"][data-node-id="10"][aria-expanded="true"]`,
        action: 'Press ArrowRight on Characters.',
        expected: 'Tree emits expand {id: 10, expanded: true}. Hero (id 0) and Crowd (id 11) appear at aria-level 2. Characters stays the active descendant.',
        focusBefore: treeFocus(10),
        focusAfter: treeFocus(10),
      },
      {
        id: 'child-selected',
        selector: `${tree} [role="treeitem"][data-node-id="0"][aria-selected="true"]`,
        action: 'Press ArrowDown, then Enter.',
        expected: 'Tree emits focus {id: 0}, select {id: 0, selectedIds: [0]} and activate {id: 0}. Hero (id 0) is aria-selected and the active descendant.',
        focusBefore: treeFocus(10),
        focusAfter: treeFocus(0),
      },
    ],
  },
  {
    id: 'numeric-field',
    title: 'NumericField · decision threshold',
    package: '@gui3/forms',
    version: '0.1.0-alpha.2',
    exportName: 'NumericField',
    region: 'gui3.decision-inspector',
    source: 'packages/gui3-forms/src/NumericField.tsx',
    tsx: `import { InspectorRow, NumericField, fieldErrorId, fieldHintId, mergeDescribedBy } from '@gui3/forms';

<InspectorRow controlId="decision-threshold" label="Confidence threshold" unit="%" error={error}>
  <NumericField id="decision-threshold" fieldId="threshold" label="Confidence threshold"
    value={threshold} min={0} max={100} step={0.5} unit="%" entityId={decisionId}
    aria-describedby={mergeDescribedBy(fieldHintId('decision-threshold'), error && fieldErrorId('decision-threshold'))}
    onCommand={command => {
      if (command.type === 'draftNumber') setError(command.error);
      if (command.type === 'commitNumber') setThreshold(command.value);
    }} />
</InspectorRow>`,
    states: [
      {
        id: 'valid',
        selector: '#decision-threshold:not([aria-invalid])',
        action: 'Tab to Confidence threshold.',
        expected: 'The field shows the committed value 42.5 with no aria-invalid and is described by its unit hint.',
        focusBefore: 'body',
        focusAfter: '#decision-threshold',
      },
      {
        id: 'invalid-draft',
        selector: '#decision-threshold[aria-invalid="true"]',
        action: 'Replace the value with 150 and press Enter.',
        expected: 'NumericField emits draftNumber {raw: "150", valid: false, error: "Use 0–100 %.", entityId: 0} and no commitNumber. The committed value stays 42.5. The draft stays visible with aria-invalid="true" and aria-describedby names #decision-threshold-error.',
        focusBefore: '#decision-threshold',
        focusAfter: '#decision-threshold',
      },
      {
        id: 'corrected',
        selector: '#decision-threshold:not([aria-invalid])',
        action: 'Replace the value with 87.5 and press Enter.',
        expected: 'NumericField emits draftNumber {valid: true} and commitNumber {value: 87.5, raw: "87.5", entityId: 0}. The committed value is 87.5 and the error is removed.',
        focusBefore: '#decision-threshold',
        focusAfter: '#decision-threshold',
      },
    ],
  },
  {
    id: 'hex-address-field',
    title: 'HexAddressField · source base address',
    package: '@gui3/forms',
    version: '0.1.0-alpha.2',
    exportName: 'HexAddressField',
    region: 'gui3.source-browser',
    source: 'packages/gui3-forms/src/HexAddressField.tsx',
    tsx: `import { HexAddressField, InspectorRow, fieldErrorId } from '@gui3/forms';

<InspectorRow controlId="source-base-address" label="Base address" error={error}>
  <HexAddressField id="source-base-address" fieldId="baseAddress" label="Base address"
    value={baseAddress} bitWidth={32} alignBytes={4}
    aria-describedby={error ? fieldErrorId('source-base-address') : undefined}
    onCommand={command => {
      if (command.type === 'draftHex') setError(command.error);
      if (command.type === 'commitHex') setBaseAddress(command.address);
    }} />
</InspectorRow>`,
    states: [
      {
        id: 'initial',
        selector: '#source-base-address:not([aria-invalid])',
        action: 'Tab to Base address.',
        expected: 'The field shows the committed address formatted by formatHexAddress as 0x4000_0000.',
        focusBefore: 'body',
        focusAfter: '#source-base-address',
      },
      {
        id: 'invalid-draft',
        selector: '#source-base-address[aria-invalid="true"][aria-describedby~="source-base-address-error"]',
        action: 'Replace the value with 0x4000_00G0 and press Enter.',
        expected: 'HexAddressField emits draftHex {valid: false} and no commitHex. #source-base-address-error reads "Use hexadecimal digits 0–9 and A–F for Base address." and is named by aria-describedby. The committed address is unchanged.',
        focusBefore: '#source-base-address',
        focusAfter: '#source-base-address',
      },
      {
        id: 'committed',
        selector: '#source-base-address:not([aria-invalid])',
        action: 'Replace the value with 0x4000_1000 and press Enter.',
        expected: 'HexAddressField emits commitHex {address: 0x40001000n, formatted: "0x4000_1000"}. The field shows 0x4000_1000 and the feedback is removed.',
        focusBefore: '#source-base-address',
        focusAfter: '#source-base-address',
      },
    ],
  },
  {
    id: 'array-field',
    title: 'ArrayField · layer masks',
    package: '@gui3/forms',
    version: '0.1.0-alpha.2',
    exportName: 'ArrayField',
    region: 'artcraft.layer-stack',
    source: 'packages/gui3-forms/src/ArrayField.tsx',
    tsx: `import { ArrayField } from '@gui3/forms';

<ArrayField fieldId="masks" label="Layer masks" itemLabel="Mask" addLabel="Add mask" items={masks}
  onCommand={command => {
    if (command.type === 'addItem') setMasks(items => [...items, { id: nextMaskId(), value: 'Matte' }]);
    if (command.type === 'removeItem') setMasks(items => items.filter(item => item.id !== command.itemId));
  }} />`,
    states: [
      {
        id: 'initial',
        selector: 'fieldset.g3-form-array ol[aria-label="Layer masks"]',
        action: 'Tab to Add mask.',
        expected: 'Three masks m-0 Alpha, m-1 Luma and m-2 Depth are named Mask 1 to Mask 3. The count badge reads 3.',
        focusBefore: 'body',
        focusAfter: addMask,
      },
      {
        id: 'added',
        selector: 'input[id$="-masks-m-3"]',
        action: 'Press Enter on Add mask.',
        expected: 'ArrayField emits addItem {fieldId: "masks"}. The consumer appends m-3 Matte as Mask 4. Existing identities and values are unchanged and focus stays on Add mask.',
        focusBefore: addMask,
        focusAfter: addMask,
      },
      {
        id: 'removed',
        selector: 'ol[aria-label="Layer masks"]:not(:has(input[id$="-masks-m-1"]))',
        action: 'Tab to Remove Mask 2 and press Enter.',
        expected: 'ArrayField emits removeItem {itemId: "m-1", index: 1}. m-0 Alpha, m-2 Depth and m-3 Matte remain as Mask 1 to Mask 3, and focus moves to the input of m-2, now at index 1.',
        focusBefore: 'button[aria-label="Remove Mask 2"]',
        focusAfter: 'input[id$="-masks-m-2"]',
      },
    ],
  },
  {
    id: 'property-inspector',
    title: 'PropertyInspector · shot framer',
    package: '@gui3/forms',
    version: '0.1.0-alpha.2',
    exportName: 'PropertyInspector',
    region: 'artcraft.shot-framer',
    source: 'packages/gui3-forms/src/PropertyInspector.tsx',
    tsx: `import { InspectorRow, NumericField, PropertyInspector, fieldErrorId } from '@gui3/forms';

<PropertyInspector title="Shot 12" subjectId="shot-12" issues={issues} fluid={narrow}
  sections={[{ id: 'lens', title: 'Lens', children: (
    <InspectorRow controlId="shot-focal-length" label="Focal length" unit="mm" error={draftError}>
      <NumericField id="shot-focal-length" fieldId="focalLength" label="Focal length"
        value={focalLength} draft={draft} min={8} max={1200} unit="mm"
        aria-invalid={Boolean(draftError)}
        aria-describedby={draftError ? fieldErrorId('shot-focal-length') : undefined}
        onCommand={onFocalLengthCommand} />
    </InspectorRow>
  ) }]}
  onCommand={command => { if (command.type === 'focusField') setFocusTarget(command.controlId); }} />`,
    states: [
      {
        id: 'clean',
        selector: 'form.g3-inspector[data-subject-id="shot-12"]',
        action: 'Tab to Focal length.',
        expected: 'Focal length shows 35 with no draft. The validation summary is empty.',
        focusBefore: 'body',
        focusAfter: '#shot-focal-length',
      },
      {
        id: 'invalid',
        selector: `form.g3-inspector[data-subject-id="shot-12"] ${summaryLink}`,
        action: 'Type 4 in Focal length and press Enter. Shift+Tab to the summary link "Focal length: Use 8–1200 mm." and press Enter. Then narrow the pane so the inspector moves below the editor.',
        expected: 'The summary lists one issue. Activating it emits focusField {fieldId: "focalLength", controlId: "shot-focal-length"} and focuses the field. After the layout change the same form keeps the draft 4, the committed value 35 and focus on the field.',
        focusBefore: '#shot-focal-length',
        focusAfter: '#shot-focal-length',
      },
      {
        id: 'corrected',
        selector: 'form.g3-inspector[data-subject-id="shot-12"]:not(:has(.g3-form-summary))',
        action: 'Replace the draft with 50 and press Enter.',
        expected: 'NumericField emits commitNumber {value: 50}. The draft and the summary are cleared in the narrow layout.',
        focusBefore: '#shot-focal-length',
        focusAfter: '#shot-focal-length',
      },
    ],
  },
  {
    id: 'data-grid',
    title: 'DataGrid · signal routing matrix',
    package: '@gui3/table',
    version: '0.1.0-alpha.2',
    exportName: 'DataGrid',
    region: 'gui3.routing-matrix',
    source: 'packages/gui3-table/src/DataGrid.tsx',
    tsx: `import { DataGrid, createSelectionStore } from '@gui3/table';

const selection = createSelectionStore();

<DataGrid label="Signal routes" columns={signalColumns} source={{ mode: 'client', rows: signals }}
  getRowId={row => row.id} selectionMode="bulk" selectionStore={selection} />
{/* App-level SelectionInspector reads the same store and lists the selected rows in display order. */}
<SelectionInspector store={selection} rows={signals} />`,
    states: [
      {
        id: 'initial',
        selector: `${grid} tbody tr[data-row-id="0"][aria-selected="false"]`,
        action: 'Tab into the Signal routes grid.',
        expected: 'Rows 0 to 3 are in source order with none selected. The selection bar reads "0 selected".',
        focusBefore: 'body',
        focusAfter: gridCell(0),
      },
      {
        id: 'multiselected',
        selector: `${grid} tr[data-row-id="0"][aria-selected="true"]`,
        action: 'Press Space on row 0, ArrowDown twice, then Space on row 2.',
        expected: 'The selection store holds row IDs 0 and 2 (compared with ===). Both rows are aria-selected, the bar reads "2 selected" and the inspector lists 0 and 2.',
        focusBefore: gridCell(0),
        focusAfter: gridCell(2),
      },
      {
        id: 'sorted',
        selector: `${grid} th[data-column-id="name"][aria-sort="ascending"]`,
        action: 'Move focus to the Signal column header button and press Enter.',
        expected: 'Rows reorder to 1, 3, 2, 0 by Signal ascending. IDs 0 and 2 stay selected, the bar reads "2 selected" and the inspector lists 2 then 0 in display order.',
        focusBefore: sortSignal,
        focusAfter: sortSignal,
      },
    ],
  },
  {
    id: 'line-chart',
    title: 'LineChart · sequence lane voltage',
    package: '@gui3/charts',
    version: '0.1.0',
    exportName: 'LineChart',
    region: 'gui3.sequence-lanes',
    source: 'packages/gui3-charts/src/LineChart.tsx',
    tsx: `import * as offlineECharts from '@gui3/echarts-offline-bridge';
import { ChartsEngineProvider, LineChart } from '@gui3/charts';

<ChartsEngineProvider engine={offlineECharts}>
  <LineChart key={trace.id} title="Lane A voltage" summary={summarizeTrace(trace)}
    x={trace.x} pointIds={trace.pointIds} xUnit="ms"
    series={[{ id: 'lane-a', label: 'Lane A', values: trace.values, unit: 'V' }]}
    onCommand={onChartCommand} />
</ChartsEngineProvider>`,
    states: [
      {
        id: 'populated',
        selector: 'section.gui3-chart-card[aria-label="Lane A voltage"][data-gui3-chart-status="ready"]',
        action: 'Tab to the Lane A voltage plot area.',
        expected: 'Six samples render with one missing sample. The summary reads "Lane A voltage: 6 samples, 5 valid, range 0.00 V to 3.30 V."',
        focusBefore: 'body',
        focusAfter: lanePlot,
      },
      {
        id: 'inspected',
        selector: `section.gui3-chart-card[aria-label="Lane A voltage"] .gui3-chart-sr-only[role="status"]`,
        action: 'Press ArrowRight twice.',
        expected: 'LineChart emits focusPoint for index 1 and then index 2. The live region reads "Lane A, point 2, domain 2.00 ms, 3.30 V", matching the fixture sample.',
        focusBefore: lanePlot,
        focusAfter: lanePlot,
      },
      {
        id: 'empty',
        selector: 'section.gui3-chart-card[aria-label="Lane A voltage"][data-gui3-chart-status="empty"]',
        action: 'Load the no-data trace (route state=empty).',
        expected: 'Status is empty. A role="status" box reads "No data points available for the active filter or window." and the plot area is removed. The summary reads "Lane A voltage: no samples." and the live region holds no stale sample.',
        focusBefore: lanePlot,
        focusAfter: 'body',
      },
    ],
  },
  {
    id: 'heatmap',
    title: 'Heatmap · topology link latency',
    package: '@gui3/charts',
    version: '0.1.0',
    exportName: 'Heatmap',
    region: 'gui3.topology-canvas',
    source: 'packages/gui3-charts/src/Heatmap.tsx',
    tsx: `import * as offlineECharts from '@gui3/echarts-offline-bridge';
import { ChartsEngineProvider, Heatmap } from '@gui3/charts';

<ChartsEngineProvider engine={offlineECharts}>
  <Heatmap title="Link latency" summary={summarizeMatrix(matrix)} rows={cores} columns={links}
    values={matrix.values} cellIds={cellIds} valueUnit="ms" onCommand={onChartCommand} />
</ChartsEngineProvider>`,
    states: [
      {
        id: 'populated',
        selector: 'section.gui3-chart-card[aria-label="Link latency"] .gui3-chart-sr-only[role="status"]',
        action: 'Tab to the Link latency matrix area and press ArrowRight.',
        expected: 'The live region reads "Core A Link 2, cell a2, 12.00 ms". The summary reads "Link latency: 9 of 9 cells sampled, range 2.00 ms to 15.00 ms."',
        focusBefore: 'body',
        focusAfter: latencyMatrix,
      },
      {
        id: 'sparse',
        selector: 'section.gui3-chart-card[aria-label="Link latency"][data-gui3-chart-status="ready"]',
        action: 'With the matrix focused, load the sparse fixture and press ArrowRight.',
        expected: 'The live region reads "Core A Link 3, cell a3, Missing sample". The summary reads "Link latency: 4 of 9 cells sampled, range 2.00 ms to 12.00 ms."',
        focusBefore: latencyMatrix,
        focusAfter: latencyMatrix,
      },
      {
        id: 'restored',
        selector: 'section.gui3-chart-card[aria-label="Link latency"] .gui3-chart-sr-only[role="status"]',
        action: 'Load the populated fixture again and press ArrowLeft.',
        expected: 'The matrix and summary equal the populated state. The live region reads "Core A Link 2, cell a2, 12.00 ms" again.',
        focusBefore: latencyMatrix,
        focusAfter: latencyMatrix,
      },
    ],
  },
];
