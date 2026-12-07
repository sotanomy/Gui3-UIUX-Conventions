// Deterministic passing fixtures, one per record id. Each fixture is the journey through
// the record's states as ordered steps. A step records the keys pressed, the observed
// semantic result and the selector of document.activeElement before and after.
// fixtureFor() returns a deep copy, so a deliberate fault can edit it freely.

const tree = '[role="tree"][aria-label="Layer stack"]';
const treeFocus = id => `${tree}[aria-activedescendant$="-node-${id}"]`;
const treeRow = (id, level, expanded, selected = false) => ({ id, level, expanded, selected });

const fixtures = {
  tree: {
    // Tree.tsx keyboard(): ArrowRight expands, ArrowDown moves, Enter selects and activates,
    // ArrowLeft moves to the parent and then collapses. Selection and expansion are consumer-owned.
    anchors: [
      { file: 'packages/gui3-tree/src/Tree.tsx', text: `role="tree" aria-label={label} aria-multiselectable="true"` },
      { file: 'packages/gui3-tree/src/Tree.tsx', text: `aria-activedescendant={current === null ? undefined : domId(current)} tabIndex={0}` },
      { file: 'packages/gui3-tree/src/Tree.tsx', text: `const domId = (id: number) => prefix + '-node-' + id;` },
      { file: 'packages/gui3-tree/src/Tree.tsx', text: `if (row.hasChildren && !row.expanded) setBranch(current, true);` },
      { file: 'packages/gui3-tree/src/Tree.tsx', text: `else if (row.node.parentId !== null) move(indexById.get(row.node.parentId) ?? currentIndex);` },
      { file: 'packages/gui3-tree/src/Tree.tsx', text: `if (key === 'Enter') onCommand({ type: 'activate', id: current });` },
      { file: 'packages/gui3-tree/src/TreeRowView.tsx', text: `aria-level={level} aria-posinset={posInSet} aria-setsize={setSize} aria-selected={selected}` },
      { file: 'packages/gui3-tree/src/tree-model.ts', text: `return projection.rows[0]?.node.id ?? null;` },
    ],
    treeSelector: tree,
    groupId: 10,
    childId: 0,
    nodes: [
      { id: 10, parentId: null, label: 'Characters' },
      { id: 0, parentId: 10, label: 'Hero' },
      { id: 11, parentId: 10, label: 'Crowd' },
      { id: 20, parentId: null, label: 'Set' },
      { id: 21, parentId: 20, label: 'Backdrop' },
    ],
    steps: [
      {
        state: 'collapsed', keys: ['Tab'], focusBefore: 'body', focus: treeFocus(10),
        expandedIds: [], selectedIds: [], activeId: 10,
        rows: [treeRow(10, 1, false), treeRow(20, 1, false)],
        commands: [],
      },
      {
        state: 'expanded', keys: ['ArrowRight'], focusBefore: treeFocus(10), focus: treeFocus(10),
        expandedIds: [10], selectedIds: [], activeId: 10,
        rows: [treeRow(10, 1, true), treeRow(0, 2, null), treeRow(11, 2, null), treeRow(20, 1, false)],
        commands: [{ type: 'expand', id: 10, expanded: true }],
      },
      {
        state: 'child-selected', keys: ['ArrowDown', 'Enter'], focusBefore: treeFocus(10), focus: treeFocus(0),
        expandedIds: [10], selectedIds: [0], activeId: 0,
        rows: [treeRow(10, 1, true), treeRow(0, 2, null, true), treeRow(11, 2, null), treeRow(20, 1, false)],
        commands: [
          { type: 'focus', id: 0 },
          { type: 'select', id: 0, selectedIds: [0] },
          { type: 'activate', id: 0 },
        ],
      },
      {
        // Return path: collapse the group again. The record's collapsed state covers both visits.
        state: 'collapsed', keys: ['ArrowLeft', 'ArrowLeft'], focusBefore: treeFocus(0), focus: treeFocus(10),
        expandedIds: [], selectedIds: [0], activeId: 10,
        rows: [treeRow(10, 1, false), treeRow(20, 1, false)],
        commands: [
          { type: 'focus', id: 10 },
          { type: 'expand', id: 10, expanded: false },
        ],
      },
    ],
  },

  'numeric-field': {
    // NumericField.tsx keeps an invalid draft local and only emits commitNumber when
    // validateNumericDraft() accepts it; InspectorRow renders the error as #<controlId>-error.
    anchors: [
      { file: 'packages/gui3-forms/src/NumericField.tsx', text: `onCommand?.(withEntity({type: 'commitNumber', fieldId, value: check.value, raw: candidateRaw}));` },
      { file: 'packages/gui3-forms/src/NumericField.tsx', text: `onCommand?.(withEntity({type: 'draftNumber', fieldId, raw: nextRaw, valid: false, error: check.message}));` },
      { file: 'packages/gui3-forms/src/NumericField.tsx', text: `return entityId === undefined ? payload : {...payload, entityId};` },
      { file: 'packages/gui3-forms/src/NumericField.tsx', text: `if (event.key === 'Enter' && activeDraft !== null && activeDraft !== undefined) {` },
      { file: 'packages/gui3-forms/src/validation.ts', text: 'const range = constraints.max !== undefined ? `${constraints.min}–${constraints.max}${suffix}` : `at least ${constraints.min}${suffix}`;' },
      { file: 'packages/gui3-forms/src/validation.ts', text: 'return `${controlId}-error`;' },
      { file: 'packages/gui3-forms/src/InspectorRow.tsx', text: '<p id={fieldErrorId(controlId)} className="g3-form-feedback g3-form-error">' },
    ],
    kind: 'number',
    controlId: 'decision-threshold',
    fieldId: 'threshold',
    entityId: 0,
    hintId: 'decision-threshold-hint',
    constraints: { label: 'Confidence threshold', min: 0, max: 100, step: 0.5, unit: '%', integer: false, required: true },
    value: 42.5,
    steps: [
      {
        state: 'valid', keys: ['Tab'], input: null, focusBefore: 'body', focus: '#decision-threshold',
        committed: 42.5, displayed: '42.5', error: null, errorId: null, ariaInvalid: false,
        describedBy: ['decision-threshold-hint'], commands: [],
      },
      {
        state: 'invalid-draft', keys: ['Enter'], input: '150', focusBefore: '#decision-threshold', focus: '#decision-threshold',
        committed: 42.5, displayed: '150', error: 'Use 0–100 %.', errorId: 'decision-threshold-error', ariaInvalid: true,
        describedBy: ['decision-threshold-hint', 'decision-threshold-error'],
        commands: [{ type: 'draftNumber', fieldId: 'threshold', raw: '150', valid: false, error: 'Use 0–100 %.', entityId: 0 }],
      },
      {
        state: 'corrected', keys: ['Enter'], input: '87.5', focusBefore: '#decision-threshold', focus: '#decision-threshold',
        committed: 87.5, displayed: '87.5', error: null, errorId: null, ariaInvalid: false,
        describedBy: ['decision-threshold-hint'],
        commands: [
          { type: 'draftNumber', fieldId: 'threshold', raw: '87.5', valid: true, entityId: 0 },
          { type: 'commitNumber', fieldId: 'threshold', value: 87.5, raw: '87.5', entityId: 0 },
        ],
      },
    ],
  },

  'hex-address-field': {
    anchors: [
      { file: 'packages/gui3-forms/src/HexAddressField.tsx', text: `type: 'commitHex',` },
      { file: 'packages/gui3-forms/src/HexAddressField.tsx', text: `onCommand?.(withEntity({type: 'draftHex', fieldId, raw: nextRaw, valid: false, error: check.message}));` },
      { file: 'packages/gui3-forms/src/HexAddressField.tsx', text: `groupNibbles = true,` },
      { file: 'packages/gui3-forms/src/validation.ts', text: 'return {ok: false, raw, message: `Use hexadecimal digits 0–9 and A–F for ${subject}.`};' },
      { file: 'packages/gui3-forms/src/validation.ts', text: `return '0x' + groups.join('_');` },
      { file: 'packages/gui3-forms/src/InspectorRow.tsx', text: '<p id={fieldErrorId(controlId)} className="g3-form-feedback g3-form-error">' },
    ],
    kind: 'hex',
    controlId: 'source-base-address',
    fieldId: 'baseAddress',
    hintId: null,
    constraints: { label: 'Base address', bitWidth: 32, alignBytes: 4, requirePrefix: true, groupNibbles: true },
    value: 0x40000000n,
    steps: [
      {
        state: 'initial', keys: ['Tab'], input: null, focusBefore: 'body', focus: '#source-base-address',
        committed: 0x40000000n, displayed: '0x4000_0000', error: null, errorId: null, ariaInvalid: false,
        describedBy: [], commands: [],
      },
      {
        state: 'invalid-draft', keys: ['Enter'], input: '0x4000_00G0', focusBefore: '#source-base-address', focus: '#source-base-address',
        committed: 0x40000000n, displayed: '0x4000_00G0',
        error: 'Use hexadecimal digits 0–9 and A–F for Base address.', errorId: 'source-base-address-error', ariaInvalid: true,
        describedBy: ['source-base-address-error'],
        commands: [{
          type: 'draftHex', fieldId: 'baseAddress', raw: '0x4000_00G0', valid: false,
          error: 'Use hexadecimal digits 0–9 and A–F for Base address.',
        }],
      },
      {
        state: 'committed', keys: ['Enter'], input: '0x4000_1000', focusBefore: '#source-base-address', focus: '#source-base-address',
        committed: 0x40001000n, displayed: '0x4000_1000', error: null, errorId: null, ariaInvalid: false,
        describedBy: [],
        commands: [
          { type: 'draftHex', fieldId: 'baseAddress', raw: '0x4000_1000', valid: true },
          { type: 'commitHex', fieldId: 'baseAddress', address: 0x40001000n, formatted: '0x4000_1000', raw: '0x4000_1000' },
        ],
      },
    ],
  },

  'array-field': {
    // ArrayField.tsx names items "<itemLabel> <n>", keys controls by item id and, after a
    // removal, focuses the item now at the removed index (pendingFocusIndex).
    anchors: [
      { file: 'packages/gui3-forms/src/ArrayField.tsx', text: 'const humanName = `${itemLabel} ${index + 1}`;' },
      { file: 'packages/gui3-forms/src/ArrayField.tsx', text: 'return `${baseId}-${fieldId}-${encodeURIComponent(itemId)}`;' },
      { file: 'packages/gui3-forms/src/ArrayField.tsx', text: 'aria-label={`${addLabel} to ${label}`}' },
      { file: 'packages/gui3-forms/src/ArrayField.tsx', text: 'aria-label={`Remove ${humanName}`}' },
      { file: 'packages/gui3-forms/src/ArrayField.tsx', text: `onCommand(withEntity({type: 'removeItem', fieldId, itemId: item.id, index}));` },
      { file: 'packages/gui3-forms/src/ArrayField.tsx', text: 'const clamped = Math.min(items.length - 1, Math.max(0, targetIdx));' },
    ],
    fieldId: 'masks',
    label: 'Layer masks',
    itemLabel: 'Mask',
    addSelector: 'button[aria-label="Add mask to Layer masks"]',
    steps: [
      {
        state: 'initial', keys: ['Tab'], focusBefore: 'body', focus: 'button[aria-label="Add mask to Layer masks"]',
        items: [{ id: 'm-0', value: 'Alpha' }, { id: 'm-1', value: 'Luma' }, { id: 'm-2', value: 'Depth' }],
        badge: 3, names: ['Mask 1', 'Mask 2', 'Mask 3'], removeNames: ['Remove Mask 1', 'Remove Mask 2', 'Remove Mask 3'],
        commands: [],
      },
      {
        state: 'added', keys: ['Enter'], focusBefore: 'button[aria-label="Add mask to Layer masks"]', focus: 'button[aria-label="Add mask to Layer masks"]',
        items: [{ id: 'm-0', value: 'Alpha' }, { id: 'm-1', value: 'Luma' }, { id: 'm-2', value: 'Depth' }, { id: 'm-3', value: 'Matte' }],
        badge: 4, names: ['Mask 1', 'Mask 2', 'Mask 3', 'Mask 4'],
        removeNames: ['Remove Mask 1', 'Remove Mask 2', 'Remove Mask 3', 'Remove Mask 4'],
        commands: [{ type: 'addItem', fieldId: 'masks' }],
      },
      {
        state: 'removed', keys: ['Enter'], focusBefore: 'button[aria-label="Remove Mask 2"]', focus: 'input[id$="-masks-m-2"]',
        items: [{ id: 'm-0', value: 'Alpha' }, { id: 'm-2', value: 'Depth' }, { id: 'm-3', value: 'Matte' }],
        badge: 3, names: ['Mask 1', 'Mask 2', 'Mask 3'], removeNames: ['Remove Mask 1', 'Remove Mask 2', 'Remove Mask 3'],
        commands: [{ type: 'removeItem', fieldId: 'masks', itemId: 'm-1', index: 1 }],
      },
    ],
  },

  'property-inspector': {
    // PropertyInspector.tsx routes summary activation through ValidationSummary, which calls
    // focusFieldById() and emits focusField. The draft is consumer-owned (controlled `draft`).
    anchors: [
      { file: 'packages/gui3-forms/src/PropertyInspector.tsx', text: '<ValidationSummary' },
      { file: 'packages/gui3-forms/src/PropertyInspector.tsx', text: 'data-fluid={fluid ? \'true\' : undefined}' },
      { file: 'packages/gui3-forms/src/PropertyInspector.tsx', text: 'flushSync(reveal);' },
      { file: 'packages/gui3-forms/src/ValidationSummary.tsx', text: 'aria-label={`${issue.label}: ${issue.message}`}' },
      { file: 'packages/gui3-forms/src/ValidationSummary.tsx', text: 'focusFieldById(doc, issue.controlId);' },
      { file: 'packages/gui3-forms/src/NumericField.tsx', text: 'const activeDraft = controlledDraft ? draft : localDraft;' },
    ],
    kind: 'number',
    controlId: 'shot-focal-length',
    fieldId: 'focalLength',
    label: 'Focal length',
    constraints: { label: 'Focal length', min: 8, max: 1200, unit: 'mm', integer: false, required: true },
    value: 35,
    steps: [
      {
        state: 'clean', keys: ['Tab'], input: null, focusBefore: 'body', focus: '#shot-focal-length',
        layout: 'wide', formNode: 'form:shot-12', sectionOpen: true,
        draft: null, committed: 35, issues: [], summaryButtons: [], via: [], commands: [],
      },
      {
        state: 'invalid', keys: ['Enter', 'Shift+Tab', 'Enter'], input: '4', focusBefore: '#shot-focal-length', focus: '#shot-focal-length',
        via: ['#shot-focal-length', 'button[aria-label="Focal length: Use 8–1200 mm."]', '#shot-focal-length'],
        layoutChange: { from: 'wide', to: 'narrow', before: { draft: '4', committed: 35, focus: '#shot-focal-length', formNode: 'form:shot-12' } },
        layout: 'narrow', formNode: 'form:shot-12', sectionOpen: true,
        draft: '4', committed: 35,
        issues: [{ fieldId: 'focalLength', controlId: 'shot-focal-length', label: 'Focal length', message: 'Use 8–1200 mm.' }],
        summaryButtons: ['Focal length: Use 8–1200 mm.'],
        commands: [
          { type: 'draftNumber', fieldId: 'focalLength', raw: '4', valid: false, error: 'Use 8–1200 mm.' },
          { type: 'focusField', fieldId: 'focalLength', controlId: 'shot-focal-length' },
        ],
      },
      {
        state: 'corrected', keys: ['Enter'], input: '50', focusBefore: '#shot-focal-length', focus: '#shot-focal-length',
        layout: 'narrow', formNode: 'form:shot-12', sectionOpen: true,
        draft: null, committed: 50, issues: [], summaryButtons: [], via: [],
        commands: [
          { type: 'draftNumber', fieldId: 'focalLength', raw: '50', valid: true },
          { type: 'commitNumber', fieldId: 'focalLength', value: 50, raw: '50' },
        ],
      },
    ],
  },

  'data-grid': {
    // GridViewport.tsx toggles the focused row with Space; selection.ts keys the store by
    // RowId, so sorting reorders rows without changing the selected set.
    anchors: [
      { file: 'packages/gui3-table/src/DataGrid.tsx', text: `const store = props.selectionStore ?? localStore;` },
      { file: 'packages/gui3-table/src/GridViewport.tsx', text: `case " ":` },
      { file: 'packages/gui3-table/src/GridViewport.tsx', text: `toggle(r, e.shiftKey);` },
      { file: 'packages/gui3-table/src/GridViewport.tsx', text: `engineColumn.toggleSorting(undefined, multiSort.current);` },
      { file: 'packages/gui3-table/src/GridViewport.tsx', text: `? "ascending"` },
      { file: 'packages/gui3-table/src/GridRow.tsx', text: `aria-selected={selected}` },
      { file: 'packages/gui3-table/src/GridRow.tsx', text: `data-row-id={id}` },
      { file: 'packages/gui3-table/src/selection.ts', text: `: selection.ids.has(id);` },
      { file: 'packages/gui3-table/src/SelectionControls.tsx', text: `<span aria-live="polite">{count.toLocaleString()} selected</span>` },
      { file: 'packages/gui3-table/src/query.ts', text: `return left < right ? -1 : left > right ? 1 : 0;` },
    ],
    grid: 'table[role="grid"][aria-label="Signal routes"]',
    pairIds: [0, 2],
    columns: [{ id: 'name', label: 'Signal' }, { id: 'gain', label: 'Gain' }],
    rows: [
      { id: 0, name: 'Video sync', gain: -3 },
      { id: 1, name: 'Audio clock', gain: 0 },
      { id: 2, name: 'Reset', gain: 6 },
      { id: 3, name: 'Data bus', gain: 1.5 },
    ],
    steps: [
      {
        state: 'initial', keys: ['Tab'], focusBefore: 'body',
        focus: 'table[role="grid"][aria-label="Signal routes"] tr[data-row-id="0"] td[data-column-id="name"]',
        sorting: [], ariaSort: {}, order: [0, 1, 2, 3], selection: [],
        rowSelected: [{ id: 0, selected: false }, { id: 1, selected: false }, { id: 2, selected: false }, { id: 3, selected: false }],
        selectionText: '0 selected', inspector: [],
      },
      {
        state: 'multiselected', keys: [' ', 'ArrowDown', 'ArrowDown', ' '],
        focusBefore: 'table[role="grid"][aria-label="Signal routes"] tr[data-row-id="0"] td[data-column-id="name"]',
        focus: 'table[role="grid"][aria-label="Signal routes"] tr[data-row-id="2"] td[data-column-id="name"]',
        sorting: [], ariaSort: {}, order: [0, 1, 2, 3], selection: [0, 2],
        rowSelected: [{ id: 0, selected: true }, { id: 1, selected: false }, { id: 2, selected: true }, { id: 3, selected: false }],
        selectionText: '2 selected', inspector: [0, 2],
      },
      {
        state: 'sorted', keys: ['Enter'],
        focusBefore: 'table[role="grid"][aria-label="Signal routes"] th[data-column-id="name"] button.g3-table-sort',
        focus: 'table[role="grid"][aria-label="Signal routes"] th[data-column-id="name"] button.g3-table-sort',
        sorting: [{ id: 'name', desc: false }], ariaSort: { name: 'ascending' }, order: [1, 3, 2, 0], selection: [0, 2],
        rowSelected: [{ id: 1, selected: false }, { id: 3, selected: false }, { id: 2, selected: true }, { id: 0, selected: true }],
        selectionText: '2 selected', inspector: [2, 0],
      },
    ],
  },

  'line-chart': {
    // CartesianChart.tsx announces the focused sample in the ChartChrome live region and derives
    // status "empty" when x is empty; ChartChrome then renders the role=status box, not the plot.
    anchors: [
      { file: 'packages/gui3-charts/src/LineChart.tsx', text: `return <CartesianChart {...props} kind="line" />;` },
      { file: 'packages/gui3-charts/src/CartesianChart.tsx', text: 'setLiveText(`${s.label}, point ${String(pid)}, domain ${xText}, ${yText}`);' },
      { file: 'packages/gui3-charts/src/CartesianChart.tsx', text: `explicitStatus ?? (totalPoints === 0 || series.length === 0 ? 'empty' : 'ready');` },
      { file: 'packages/gui3-charts/src/CartesianChart.tsx', text: 'aria-label={`${title} plot area`}' },
      { file: 'packages/gui3-charts/src/ChartChrome.tsx', text: `emptyMessage = 'No data points available for the active filter or window.',` },
      { file: 'packages/gui3-charts/src/ChartChrome.tsx', text: `{status === 'ready' && children}` },
      { file: 'packages/gui3-charts/src/series-cues.ts', text: `return 'Missing sample';` },
      { file: 'packages/gui3-charts/src/lttb.ts', text: `return pointIds[rawIndex];` },
    ],
    title: 'Lane A voltage',
    xUnit: 'ms',
    series: { id: 'lane-a', label: 'Lane A', unit: 'V' },
    stage: '[role="group"][aria-label="Lane A voltage plot area"]',
    emptyMessage: 'No data points available for the active filter or window.',
    steps: [
      {
        state: 'populated', keys: ['Tab'], focusBefore: 'body', focus: '[role="group"][aria-label="Lane A voltage plot area"]',
        trace: { id: 'lane-a-run-1', x: [0, 1, 2, 3, 4, 5], pointIds: [0, 1, 2, 3, 4, 5], values: [0, 1.2, 3.3, 2.5, null, 0.8] },
        status: 'ready', plotRendered: true, stateBox: null,
        summary: 'Lane A voltage: 6 samples, 5 valid, range 0.00 V to 3.30 V.',
        focusedIndex: 0, liveText: '', commands: [],
      },
      {
        state: 'inspected', keys: ['ArrowRight', 'ArrowRight'],
        focusBefore: '[role="group"][aria-label="Lane A voltage plot area"]', focus: '[role="group"][aria-label="Lane A voltage plot area"]',
        trace: { id: 'lane-a-run-1', x: [0, 1, 2, 3, 4, 5], pointIds: [0, 1, 2, 3, 4, 5], values: [0, 1.2, 3.3, 2.5, null, 0.8] },
        status: 'ready', plotRendered: true, stateBox: null,
        summary: 'Lane A voltage: 6 samples, 5 valid, range 0.00 V to 3.30 V.',
        focusedIndex: 2, liveText: 'Lane A, point 2, domain 2.00 ms, 3.30 V',
        commands: [
          { type: 'focusPoint', seriesId: 'lane-a', pointId: 1, index: 1, x: 1, y: 1.2, label: undefined },
          { type: 'focusPoint', seriesId: 'lane-a', pointId: 2, index: 2, x: 2, y: 3.3, label: undefined },
        ],
      },
      {
        // The composition keys LineChart by trace id, so the no-data trace mounts a fresh live region.
        state: 'empty', keys: [], focusBefore: '[role="group"][aria-label="Lane A voltage plot area"]', focus: 'body',
        trace: { id: 'lane-a-no-data', x: [], pointIds: [], values: [] },
        status: 'empty', plotRendered: false,
        stateBox: { role: 'status', text: 'No data points available for the active filter or window.' },
        summary: 'Lane A voltage: no samples.',
        focusedIndex: 0, liveText: '', commands: [],
      },
    ],
  },

  heatmap: {
    // Heatmap.tsx keeps its cursor across data changes; ArrowUp moves to r + 1 and ArrowDown to r - 1.
    anchors: [
      { file: 'packages/gui3-charts/src/Heatmap.tsx', text: 'setLiveText(`${rows[r]} ${columns[c]}, cell ${String(cid)}, ${formatChartNumber(yVal, valueUnit)}`);' },
      { file: 'packages/gui3-charts/src/Heatmap.tsx', text: 'r = Math.min(rows.length - 1, r + 1);' },
      { file: 'packages/gui3-charts/src/Heatmap.tsx', text: `const [cursor, setCursor] = useState<{ r: number; c: number }>({ r: 0, c: 0 });` },
      { file: 'packages/gui3-charts/src/Heatmap.tsx', text: `seriesId: 'heatmap-0',` },
      { file: 'packages/gui3-charts/src/Heatmap.tsx', text: 'aria-label={`${title} matrix area`}' },
      { file: 'packages/gui3-charts/src/series-cues.ts', text: `return 'Missing sample';` },
    ],
    title: 'Link latency',
    rows: ['Core A', 'Core B', 'Core C'],
    columns: ['Link 1', 'Link 2', 'Link 3'],
    cellIds: [['a1', 'a2', 'a3'], ['b1', 'b2', 'b3'], ['c1', 'c2', 'c3']],
    valueUnit: 'ms',
    stage: '[role="group"][aria-label="Link latency matrix area"]',
    steps: [
      {
        state: 'populated', keys: ['Tab', 'ArrowRight'], focusBefore: 'body', focus: '[role="group"][aria-label="Link latency matrix area"]',
        values: [[4, 12, 7], [9, 3, 15], [6, 8, 2]],
        summary: 'Link latency: 9 of 9 cells sampled, range 2.00 ms to 15.00 ms.',
        cursor: { r: 0, c: 1 }, liveText: 'Core A Link 2, cell a2, 12.00 ms',
        commands: [{ type: 'focusPoint', seriesId: 'heatmap-0', pointId: 'a2', index: 1, x: 1, y: 12, label: 'Core A × Link 2' }],
      },
      {
        state: 'sparse', keys: ['ArrowRight'],
        focusBefore: '[role="group"][aria-label="Link latency matrix area"]', focus: '[role="group"][aria-label="Link latency matrix area"]',
        values: [[4, 12, null], [null, 3, null], [null, null, 2]],
        summary: 'Link latency: 4 of 9 cells sampled, range 2.00 ms to 12.00 ms.',
        cursor: { r: 0, c: 2 }, liveText: 'Core A Link 3, cell a3, Missing sample',
        commands: [{ type: 'focusPoint', seriesId: 'heatmap-0', pointId: 'a3', index: 2, x: 2, y: null, label: 'Core A × Link 3' }],
      },
      {
        state: 'restored', keys: ['ArrowLeft'],
        focusBefore: '[role="group"][aria-label="Link latency matrix area"]', focus: '[role="group"][aria-label="Link latency matrix area"]',
        values: [[4, 12, 7], [9, 3, 15], [6, 8, 2]],
        summary: 'Link latency: 9 of 9 cells sampled, range 2.00 ms to 15.00 ms.',
        cursor: { r: 0, c: 1 }, liveText: 'Core A Link 2, cell a2, 12.00 ms',
        commands: [{ type: 'focusPoint', seriesId: 'heatmap-0', pointId: 'a2', index: 1, x: 1, y: 12, label: 'Core A × Link 2' }],
      },
    ],
  },
};

export const fixtureIds = Object.keys(fixtures);

export function fixtureFor(id) {
  if (!Object.hasOwn(fixtures, id)) throw new Error('No fixture for ' + String(id));
  return structuredClone(fixtures[id]);
}
