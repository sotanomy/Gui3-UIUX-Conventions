// GOV-COV-001 checker for the Iteration 0029 Engineering cone.
// check(record, fixture) evaluates every rule that applies to the record and returns the
// sorted IDs of the violated rules. evaluate() returns the same with messages.
// The oracles below restate the behavior of the cited package sources; the source anchors
// in each fixture pin the exact lines they restate (rule ENG-SRC-001).
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual as same } from 'node:util';

export const repoRoot = fileURLToPath(new URL('../../../../', import.meta.url));

const sorted = values => [...values].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
const has = (list, id) => list.some(item => item === id);
const sameSet = (a, b) => a.length === b.length && a.every(id => has(b, id)) && b.every(id => has(a, id));
const isText = value => typeof value === 'string' && value.trim() !== '';

export function defaultRead(path) {
  return existsSync(path) && statSync(path).isFile() ? readFileSync(path, 'utf8') : null;
}

// ---------------------------------------------------------------- package oracles
// Restated from packages/gui3-forms/src/validation.ts (validateNumericDraft,
// formatHexAddress, validateHexAddressDraft) and packages/gui3-charts/src/series-cues.ts
// (formatChartNumber). Anchors in the fixtures pin the restated lines.

const NUMERIC_PATTERN = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/;
const INTEGER_PATTERN = /^[+-]?\d+$/;

function decimalPlaces(num) {
  const text = String(num);
  const dot = text.indexOf('.');
  return dot < 0 ? 0 : text.length - dot - 1;
}

function alignsWithStep(value, base, step) {
  if (!(step > 0) || !Number.isFinite(step)) return true;
  const scale = Math.pow(10, Math.min(9, Math.max(decimalPlaces(value), decimalPlaces(base), decimalPlaces(step))));
  const scaledStep = Math.round(step * scale);
  if (scaledStep === 0) return true;
  return Math.abs(Math.round((value - base) * scale) % scaledStep) === 0;
}

export function validateNumericDraft(raw, constraints = {}) {
  const trimmed = raw.trim();
  const suffix = constraints.unit ? ` ${constraints.unit}` : '';
  const subject = constraints.label ?? 'Value';
  if (trimmed.length === 0) {
    return { ok: false, raw, message: constraints.required === false ? `Enter a complete number for ${subject}.` : `${subject} is required.` };
  }
  if (constraints.integer) {
    if (!INTEGER_PATTERN.test(trimmed)) return { ok: false, raw, message: `Enter a whole integer${suffix}.` };
  } else if (!NUMERIC_PATTERN.test(trimmed)) {
    return { ok: false, raw, message: `Enter a valid number${suffix}.` };
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || (constraints.integer && !Number.isSafeInteger(parsed))) {
    return { ok: false, raw, message: `${subject} is outside representable numeric bounds.` };
  }
  const value = Object.is(parsed, -0) ? 0 : parsed;
  const { min, max, exclusiveMin, exclusiveMax } = constraints;
  if (min !== undefined && value < min) {
    return { ok: false, raw, message: `Use ${max !== undefined ? `${min}–${max}${suffix}` : `at least ${min}${suffix}`}.` };
  }
  if (max !== undefined && value > max) {
    return { ok: false, raw, message: `Use ${min !== undefined ? `${min}–${max}${suffix}` : `at most ${max}${suffix}`}.` };
  }
  if (exclusiveMin !== undefined && value <= exclusiveMin) return { ok: false, raw, message: `Enter a value greater than ${exclusiveMin}${suffix}.` };
  if (exclusiveMax !== undefined && value >= exclusiveMax) return { ok: false, raw, message: `Enter a value less than ${exclusiveMax}${suffix}.` };
  if (constraints.step !== undefined && !alignsWithStep(value, min ?? 0, constraints.step)) {
    return { ok: false, raw, message: `Use increments of ${constraints.step}${suffix}.` };
  }
  return { ok: true, value, normalized: String(value) };
}

export function formatHexAddress(address, bitWidth = 32, groupNibbles = false) {
  const big = typeof address === 'bigint' ? address : BigInt(Math.trunc(address));
  const hex = (big < 0n ? 0n : big).toString(16).toUpperCase().padStart(Math.max(2, bitWidth / 4), '0');
  if (!groupNibbles || hex.length <= 4) return '0x' + hex;
  const groups = [];
  for (let index = 0; index < hex.length; index += 4) groups.push(hex.slice(index, index + 4));
  return '0x' + groups.join('_');
}

export function validateHexAddressDraft(raw, constraints = {}) {
  const trimmed = raw.trim();
  const bitWidth = constraints.bitWidth ?? 32;
  const subject = constraints.label ?? 'Address';
  if (trimmed.length === 0) return { ok: false, raw, message: `${subject} requires a hexadecimal address (for example 0x4000_0000).` };
  const hasPrefix = /^0[xX]/.test(trimmed);
  if ((constraints.requirePrefix ?? true) && !hasPrefix) return { ok: false, raw, message: `Prefix ${subject} with 0x (for example 0x4000_0000).` };
  const body = (hasPrefix ? trimmed.slice(2) : trimmed).replaceAll('_', '');
  if (body.length === 0 || !/^[0-9a-fA-F]+$/.test(body)) return { ok: false, raw, message: `Use hexadecimal digits 0–9 and A–F for ${subject}.` };
  const maxValue = (1n << BigInt(bitWidth)) - 1n;
  const address = BigInt('0x' + body);
  if (address > maxValue) return { ok: false, raw, message: `${subject} exceeds ${bitWidth}-bit range (max ${formatHexAddress(maxValue, bitWidth)}).` };
  if (constraints.minAddress !== undefined && address < BigInt(constraints.minAddress)) {
    return { ok: false, raw, message: `${subject} must be at least ${formatHexAddress(constraints.minAddress, bitWidth)}.` };
  }
  if (constraints.maxAddress !== undefined && address > BigInt(constraints.maxAddress)) {
    return { ok: false, raw, message: `${subject} must not exceed ${formatHexAddress(constraints.maxAddress, bitWidth)}.` };
  }
  const align = BigInt(constraints.alignBytes ?? 1);
  if (align > 1n && address % align !== 0n) return { ok: false, raw, message: `${subject} must align to ${String(align)}-byte boundary.` };
  return { ok: true, address, formatted: formatHexAddress(address, bitWidth, constraints.groupNibbles ?? false) };
}

export function formatChartNumber(value, unit) {
  if (value === null || value === undefined || !Number.isFinite(value)) return 'Missing sample';
  const abs = Math.abs(value);
  let text;
  if (abs === 0) text = '0.00';
  else if (abs >= 10000) text = value.toLocaleString('en-US', { maximumFractionDigits: 1 });
  else if (abs >= 100) text = value.toFixed(1);
  else if (abs >= 1) text = value.toFixed(2);
  else text = value.toFixed(3);
  return unit ? `${text} ${unit}` : text;
}

const isValidSample = value => typeof value === 'number' && Number.isFinite(value);

// ---------------------------------------------------------------- N08 Tree
// Source: packages/gui3-tree/src/Tree.tsx, TreeRowView.tsx, tree-model.ts

function treeProjection(nodes, expandedIds) {
  const children = new Map();
  for (const node of nodes) {
    if (!children.has(node.parentId)) children.set(node.parentId, []);
    children.get(node.parentId).push(node);
  }
  const rows = [];
  const visit = (parentId, level) => {
    for (const node of children.get(parentId) ?? []) {
      const hasChildren = (children.get(node.id) ?? []).length > 0;
      const expanded = hasChildren && has(expandedIds, node.id);
      rows.push({ id: node.id, parentId: node.parentId, level, hasChildren, expanded });
      if (expanded) visit(node.id, level + 1);
    }
  };
  visit(null, 1);
  return rows;
}

function nearestVisibleId(nodes, rows, id) {
  let candidate = id;
  while (candidate !== null && candidate !== undefined) {
    if (rows.some(row => row.id === candidate)) return candidate;
    candidate = nodes.find(node => node.id === candidate)?.parentId ?? null;
  }
  return rows[0]?.id ?? null;
}

function simulateTree(nodes, start, keys) {
  let { expandedIds, selectedIds, localId } = start;
  const commands = [];
  const currentOf = rows => nearestVisibleId(nodes, rows, localId ?? selectedIds[0] ?? null);
  for (const key of keys) {
    const rows = treeProjection(nodes, expandedIds);
    const current = currentOf(rows);
    if (current === null) continue;
    const index = rows.findIndex(row => row.id === current);
    const row = rows[index];
    const preferred = localId ?? selectedIds[0] ?? null;
    const move = position => {
      const id = rows[Math.max(0, Math.min(rows.length - 1, position))].id;
      localId = id;
      if (id !== current || preferred !== id) commands.push({ type: 'focus', id });
    };
    if (key === 'Tab') continue;
    else if (key === 'ArrowDown') move(index + 1);
    else if (key === 'ArrowUp') move(index - 1);
    else if (key === 'Home') move(0);
    else if (key === 'End') move(rows.length - 1);
    else if (key === 'ArrowRight') {
      if (row.hasChildren && !row.expanded) {
        commands.push({ type: 'expand', id: current, expanded: true });
        expandedIds = [...expandedIds, current];
      } else if (row.expanded) move(index + 1);
    } else if (key === 'ArrowLeft') {
      if (row.expanded) {
        commands.push({ type: 'expand', id: current, expanded: false });
        expandedIds = expandedIds.filter(id => id !== current);
      } else if (row.parentId !== null) {
        const parent = rows.findIndex(item => item.id === row.parentId);
        move(parent >= 0 ? parent : index);
      }
    } else if (key === 'Enter') {
      // No modifier: selectTreeRange replaces the selection with the current row.
      selectedIds = [current];
      commands.push({ type: 'select', id: current, selectedIds: [current] });
      commands.push({ type: 'activate', id: current });
    } else throw new Error('Tree replay does not model key ' + key);
  }
  const activeId = currentOf(treeProjection(nodes, expandedIds));
  return { expandedIds, selectedIds, localId, activeId, commands };
}

function replayTree(fixture) {
  let state = { expandedIds: [], selectedIds: [], localId: null };
  return fixture.steps.map(step => (state = simulateTree(fixture.nodes, state, step.keys)));
}

const treeFocus = (selector, id) => `${selector}[aria-activedescendant$="-node-${id}"]`;
const isSelect = command => command.type === 'select';

const treeRules = [
  {
    id: 'ENG-TREE-001',
    title: 'Visible rows and aria-expanded follow the consumer expansion: the group is collapsed, then expanded with its children visible',
    states: ['collapsed', 'expanded'],
    check({ fixture }) {
      const problems = [];
      fixture.steps.forEach((step, n) => {
        const expected = treeProjection(fixture.nodes, step.expandedIds)
          .map(row => ({ id: row.id, level: row.level, expanded: row.hasChildren ? row.expanded : null }));
        const actual = step.rows.map(({ id, level, expanded }) => ({ id, level, expanded }));
        if (!same(actual, expected)) problems.push(`step ${n}: rows ${JSON.stringify(actual)} differ from projection ${JSON.stringify(expected)}`);
        const group = step.rows.find(row => row.id === fixture.groupId);
        const open = step.state === 'expanded' || step.state === 'child-selected';
        if (step.state === 'collapsed' && group?.expanded !== false) problems.push(`step ${n}: group must report aria-expanded=false`);
        if (open && group?.expanded !== true) problems.push(`step ${n}: group must report aria-expanded=true`);
        if (step.state === 'expanded' && !step.rows.some(row => row.id === fixture.childId)) problems.push(`step ${n}: child row is not visible`);
      });
      return problems;
    },
  },
  {
    id: 'ENG-TREE-002',
    title: 'Keyboard selection records the child identity (id 0) with === and it survives collapse',
    states: ['child-selected', 'collapsed'],
    check({ fixture }) {
      const problems = [];
      const sims = replayTree(fixture);
      const at = fixture.steps.findIndex(step => step.state === 'child-selected');
      if (at < 0) return ['no child-selected step'];
      fixture.steps.forEach((step, n) => {
        for (const row of step.rows) {
          if (row.selected !== has(step.selectedIds, row.id)) problems.push(`step ${n}: row ${row.id} aria-selected=${row.selected} disagrees with selectedIds`);
        }
        if (!same(step.commands.filter(isSelect), sims[n].commands.filter(isSelect))) problems.push(`step ${n}: select commands differ from Tree.tsx replay`);
        if (!same(sorted(step.selectedIds), sorted(sims[n].selectedIds))) problems.push(`step ${n}: selectedIds differ from replay`);
        if (n < at && step.selectedIds.length !== 0) problems.push(`step ${n}: selection before the child is chosen`);
        if (n >= at && !has(step.selectedIds, fixture.childId)) problems.push(`step ${n}: child id ${fixture.childId} is not selected`);
      });
      if (!same(fixture.steps[at].selectedIds, [fixture.childId])) problems.push('child-selected must select exactly the child id');
      return problems;
    },
  },
  {
    id: 'ENG-TREE-003',
    title: 'Focus stays on the tree and aria-activedescendant follows the Tree.tsx keyboard replay across expand, select and collapse',
    states: ['collapsed', 'expanded', 'child-selected'],
    check({ fixture }) {
      const problems = [];
      const sims = replayTree(fixture);
      fixture.steps.forEach((step, n) => {
        const sim = sims[n];
        if (step.activeId !== sim.activeId) problems.push(`step ${n}: active id ${step.activeId} but replay gives ${sim.activeId}`);
        if (!step.rows.some(row => row.id === step.activeId)) problems.push(`step ${n}: active id ${step.activeId} is not a visible row`);
        if (!same(sorted(step.expandedIds), sorted(sim.expandedIds))) problems.push(`step ${n}: expandedIds differ from replay`);
        const others = list => list.filter(command => !isSelect(command));
        if (!same(others(step.commands), others(sim.commands))) problems.push(`step ${n}: focus/expand/activate commands differ from replay`);
        if (step.focus !== treeFocus(fixture.treeSelector, step.activeId)) problems.push(`step ${n}: focus selector does not name the active descendant`);
      });
      return problems;
    },
  },
];

// ---------------------------------------------------------------- N09 NumericField, HexAddressField
// Source: packages/gui3-forms/src/NumericField.tsx, HexAddressField.tsx, validation.ts, InspectorRow.tsx

function validateField(fixture, raw) {
  return fixture.kind === 'hex' ? validateHexAddressDraft(raw, fixture.constraints) : validateNumericDraft(raw, fixture.constraints);
}

function replayField(fixture) {
  const entity = fixture.entityId === undefined ? {} : { entityId: fixture.entityId };
  const hex = fixture.kind === 'hex';
  let committed = fixture.value;
  return fixture.steps.map(step => {
    const commands = [];
    let draft = null;
    let verdict = null;
    if (step.input !== null && step.input !== undefined) {
      verdict = validateField(fixture, step.input);
      const base = { type: hex ? 'draftHex' : 'draftNumber', fieldId: fixture.fieldId, raw: step.input, valid: verdict.ok };
      commands.push(verdict.ok ? { ...base, ...entity } : { ...base, error: verdict.message, ...entity });
      draft = step.input;
      if (step.keys.includes('Enter') && verdict.ok) {
        commands.push(hex
          ? { type: 'commitHex', fieldId: fixture.fieldId, address: verdict.address, formatted: verdict.formatted, raw: step.input, ...entity }
          : { type: 'commitNumber', fieldId: fixture.fieldId, value: verdict.value, raw: step.input, ...entity });
        committed = hex ? verdict.address : verdict.value;
        draft = null;
      }
    }
    const shown = hex ? formatHexAddress(committed, fixture.constraints.bitWidth, fixture.constraints.groupNibbles) : String(committed);
    return { commands, committed, draft, displayed: draft ?? shown, verdict };
  });
}

const fieldRules = (prefix, states) => [
  {
    id: `${prefix}-001`,
    title: 'The feedback text equals the package validator verdict for the typed draft',
    states: [states[1]],
    check({ fixture }) {
      const sims = replayField(fixture);
      return fixture.steps.flatMap((step, n) => {
        const verdict = sims[n].verdict;
        const expected = verdict !== null && !verdict.ok ? verdict.message : null;
        return step.error === expected ? [] : [`step ${n}: feedback ${JSON.stringify(step.error)} but validator gives ${JSON.stringify(expected)}`];
      });
    },
  },
  {
    id: `${prefix}-${prefix === 'ENG-NUM' ? '002' : '003'}`,
    title: prefix === 'ENG-NUM'
      ? 'An invalid draft emits no commit and cannot change the committed value; every command carries entity id 0'
      : 'An invalid draft cannot commit; the committed address and display equal formatHexAddress of the public API',
    states: [states[1], states[2]],
    check({ fixture }) {
      const sims = replayField(fixture);
      const problems = [];
      fixture.steps.forEach((step, n) => {
        const sim = sims[n];
        if (!same(step.commands, sim.commands)) problems.push(`step ${n}: commands ${JSON.stringify(step.commands, bigints)} differ from replay ${JSON.stringify(sim.commands, bigints)}`);
        if (step.committed !== sim.committed) problems.push(`step ${n}: committed ${String(step.committed)} but replay gives ${String(sim.committed)}`);
        if (step.displayed !== sim.displayed) problems.push(`step ${n}: displayed ${step.displayed} but replay gives ${sim.displayed}`);
        if (fixture.entityId !== undefined && step.commands.some(command => command.entityId !== fixture.entityId)) {
          problems.push(`step ${n}: a command lost entity id ${fixture.entityId}`);
        }
      });
      return problems;
    },
  },
  {
    id: `${prefix}-${prefix === 'ENG-NUM' ? '003' : '002'}`,
    title: 'Feedback is associated with the field (aria-invalid, #<id>-error in aria-describedby) and focus stays on the field',
    states,
    check({ fixture }) {
      const problems = [];
      const errorId = `${fixture.controlId}-error`;
      fixture.steps.forEach((step, n) => {
        const invalid = step.error !== null;
        const describedBy = [...(fixture.hintId ? [fixture.hintId] : []), ...(invalid ? [errorId] : [])];
        if (step.ariaInvalid !== invalid) problems.push(`step ${n}: aria-invalid=${step.ariaInvalid} with feedback ${JSON.stringify(step.error)}`);
        if (step.errorId !== (invalid ? errorId : null)) problems.push(`step ${n}: feedback element id ${step.errorId}`);
        if (!same(step.describedBy, describedBy)) problems.push(`step ${n}: aria-describedby ${JSON.stringify(step.describedBy)} should be ${JSON.stringify(describedBy)}`);
        if (step.focus !== `#${fixture.controlId}`) problems.push(`step ${n}: focus ${step.focus} left the field`);
      });
      return problems;
    },
  },
];

function bigints(_key, value) {
  return typeof value === 'bigint' ? value.toString() + 'n' : value;
}

// ---------------------------------------------------------------- N09 ArrayField
// Source: packages/gui3-forms/src/ArrayField.tsx

const itemControl = (fixture, id) => `input[id$="-${fixture.fieldId}-${encodeURIComponent(id)}"]`;

const arrayRules = [
  {
    id: 'ENG-ARR-001',
    title: 'Add emits addItem and appends one item with a fresh identity; existing identities and values are unchanged',
    states: ['added'],
    check({ fixture }) {
      const problems = [];
      const n = fixture.steps.findIndex(step => step.state === 'added');
      if (n < 1) return ['no added step after the initial step'];
      const step = fixture.steps[n];
      const previous = fixture.steps[n - 1];
      if (!same(step.commands, [{ type: 'addItem', fieldId: fixture.fieldId }])) problems.push('added: commands must be exactly one addItem');
      if (step.items.length !== previous.items.length + 1) problems.push('added: item count must grow by one');
      if (!same(step.items.slice(0, previous.items.length), previous.items)) problems.push('added: existing items changed');
      const ids = step.items.map(item => item.id);
      if (new Set(ids).size !== ids.length) problems.push('added: item identities are not unique');
      const fresh = step.items[step.items.length - 1];
      if (fresh === undefined || previous.items.some(item => item.id === fresh.id)) problems.push('added: the new item reuses an identity');
      return problems;
    },
  },
  {
    id: 'ENG-ARR-002',
    title: 'Remove emits removeItem for the chosen identity; the other items keep their identities and values',
    states: ['removed'],
    check({ fixture }) {
      const problems = [];
      const n = fixture.steps.findIndex(step => step.state === 'removed');
      const added = fixture.steps.find(step => step.state === 'added');
      if (n < 1 || added === undefined) return ['no removed step after an added step'];
      const step = fixture.steps[n];
      const previous = fixture.steps[n - 1];
      const command = step.commands[0];
      if (step.commands.length !== 1 || command.type !== 'removeItem' || command.fieldId !== fixture.fieldId) return ['removed: commands must be exactly one removeItem'];
      if (previous.items[command.index]?.id !== command.itemId) problems.push(`removed: index ${command.index} does not hold ${command.itemId}`);
      if (!same(step.items, previous.items.filter(item => item.id !== command.itemId))) problems.push('removed: remaining identities or values disagree');
      if (command.itemId === added.items[added.items.length - 1].id) problems.push('removed: must remove a different item than the one added');
      return problems;
    },
  },
  {
    id: 'ENG-ARR-003',
    title: 'Item and remove-button names, the count badge and focus after add and remove follow ArrayField.tsx',
    states: ['initial', 'added', 'removed'],
    check({ fixture }) {
      const problems = [];
      fixture.steps.forEach((step, n) => {
        const names = step.items.map((_, i) => `${fixture.itemLabel} ${i + 1}`);
        if (!same(step.names, names)) problems.push(`step ${n}: item names ${JSON.stringify(step.names)}`);
        if (!same(step.removeNames, names.map(name => `Remove ${name}`))) problems.push(`step ${n}: remove names ${JSON.stringify(step.removeNames)}`);
        if (step.badge !== step.items.length) problems.push(`step ${n}: badge ${step.badge}`);
        const removal = step.commands.find(command => command.type === 'removeItem');
        let focus = fixture.addSelector;
        if (removal !== undefined && step.items.length > 0) {
          focus = itemControl(fixture, step.items[Math.min(step.items.length - 1, Math.max(0, removal.index))].id);
        }
        if (step.focus !== focus) problems.push(`step ${n}: focus ${step.focus} should be ${focus}`);
      });
      return problems;
    },
  },
];

// ---------------------------------------------------------------- N09 PropertyInspector
// Source: packages/gui3-forms/src/PropertyInspector.tsx, ValidationSummary.tsx, NumericField.tsx

function inspectorIssues(fixture, draft) {
  if (draft === null) return [];
  const verdict = validateNumericDraft(draft, fixture.constraints);
  return verdict.ok ? [] : [{ fieldId: fixture.fieldId, controlId: fixture.controlId, label: fixture.label, message: verdict.message }];
}

const isFocusField = command => command.type === 'focusField';

const inspectorRules = [
  {
    id: 'ENG-PI-001',
    title: 'The validation summary lists exactly the validator issue for the draft, named "<label>: <message>"',
    states: ['clean', 'invalid', 'corrected'],
    check({ fixture }) {
      const problems = [];
      fixture.steps.forEach((step, n) => {
        const issues = inspectorIssues(fixture, step.draft);
        if (!same(step.issues, issues)) problems.push(`step ${n}: issues ${JSON.stringify(step.issues)} should be ${JSON.stringify(issues)}`);
        if (!same(step.summaryButtons, step.issues.map(issue => `${issue.label}: ${issue.message}`))) problems.push(`step ${n}: summary link names disagree with issues`);
        if (step.state === 'invalid' && step.issues.length === 0) problems.push(`step ${n}: invalid state exposes no issue`);
      });
      return problems;
    },
  },
  {
    id: 'ENG-PI-002',
    title: 'Activating the summary link emits focusField for its control and focus lands on that field in an open section',
    states: ['invalid'],
    check({ fixture }) {
      const problems = [];
      const entity = fixture.entityId === undefined ? {} : { entityId: fixture.entityId };
      fixture.steps.forEach((step, n) => {
        const expected = step.issues.slice(0, 1).map(issue => ({ type: 'focusField', fieldId: issue.fieldId, controlId: issue.controlId, ...entity }));
        if (!same(step.commands.filter(isFocusField), expected)) problems.push(`step ${n}: focusField commands disagree with the summary issue`);
        if (step.issues.length === 0) return;
        const issue = step.issues[0];
        const link = `button[aria-label="${issue.label}: ${issue.message}"]`;
        const at = step.via.indexOf(link);
        if (at < 0 || step.via[step.via.length - 1] !== `#${issue.controlId}` || at === step.via.length - 1) {
          problems.push(`step ${n}: focus path ${JSON.stringify(step.via)} does not go from the summary link to #${issue.controlId}`);
        }
        if (step.sectionOpen !== true) problems.push(`step ${n}: the field's section is not revealed`);
      });
      return problems;
    },
  },
  {
    id: 'ENG-PI-003',
    title: 'Draft, committed value, focus and the form node survive the inspector layout change; only a valid draft commits',
    states: ['invalid', 'corrected'],
    check({ fixture }) {
      const problems = [];
      const sims = replayField(fixture);
      const form = fixture.steps[0].formNode;
      fixture.steps.forEach((step, n) => {
        const sim = sims[n];
        const own = step.commands.filter(command => !isFocusField(command));
        if (!same(own, sim.commands)) problems.push(`step ${n}: field commands differ from replay`);
        if (step.committed !== sim.committed) problems.push(`step ${n}: committed ${step.committed} but replay gives ${sim.committed}`);
        if (step.draft !== sim.draft) problems.push(`step ${n}: draft ${step.draft} but replay gives ${sim.draft}`);
        if (step.formNode !== form) problems.push(`step ${n}: inspector form was remounted`);
        const change = step.layoutChange;
        if (change === undefined) return;
        if (step.layout !== change.to) problems.push(`step ${n}: layout ${step.layout} is not ${change.to}`);
        for (const key of ['draft', 'committed', 'focus', 'formNode']) {
          if (change.before[key] !== step[key]) problems.push(`step ${n}: ${key} changed across the layout change`);
        }
      });
      if (!fixture.steps.some(step => step.layoutChange !== undefined)) problems.push('no layout change is exercised');
      return problems;
    },
  },
];

// ---------------------------------------------------------------- N10 DataGrid
// Source: packages/gui3-table/src/DataGrid.tsx, GridViewport.tsx, GridRow.tsx, selection.ts, query.ts

const gridCell = (fixture, id) => `${fixture.grid} tr[data-row-id="${id}"] td[data-column-id="name"]`;
const sortButton = (fixture, column) => `${fixture.grid} th[data-column-id="${column}"] button.g3-table-sort`;

function sortRows(rows, sorting) {
  const order = rows.slice();
  for (const { id, desc } of [...sorting].reverse()) {
    order.sort((a, b) => {
      const result = a[id] < b[id] ? -1 : a[id] > b[id] ? 1 : 0;
      return desc ? -result : result;
    });
  }
  return order.map(row => row.id);
}

const gridRules = [
  {
    id: 'ENG-GRID-001',
    title: 'Space on rows 0 and 2 selects both IDs; the row whose ID is 0 is selected (compared with ===)',
    states: ['multiselected'],
    check({ fixture }) {
      const problems = [];
      const n = fixture.steps.findIndex(step => step.state === 'multiselected');
      if (n < 1) return ['no multiselected step after the initial step'];
      const step = fixture.steps[n];
      let selection = [...fixture.steps[n - 1].selection];
      let index = step.order.findIndex(id => gridCell(fixture, id) === step.focusBefore);
      for (const key of step.keys) {
        if (key === 'ArrowDown') index = Math.min(step.order.length - 1, index + 1);
        else if (key === 'ArrowUp') index = Math.max(0, index - 1);
        else if (key === ' ') {
          const id = step.order[index];
          selection = has(selection, id) ? selection.filter(item => item !== id) : [...selection, id];
        } else throw new Error('Grid replay does not model key ' + key);
      }
      if (!same(step.selection, selection)) problems.push(`selection ${JSON.stringify(step.selection)} but Space replay gives ${JSON.stringify(selection)}`);
      if (step.focus !== gridCell(fixture, step.order[index])) problems.push(`focus ${step.focus} is not the last toggled row`);
      for (const id of fixture.pairIds) if (!has(step.selection, id)) problems.push(`row id ${id} is not selected`);
      if (step.selection.length !== fixture.pairIds.length) problems.push('selection must hold exactly the two signal rows');
      return problems;
    },
  },
  {
    id: 'ENG-GRID-002',
    title: 'Sorting by Signal reorders rows and sets aria-sort while the selected set of IDs is unchanged',
    states: ['sorted'],
    check({ fixture }) {
      const problems = [];
      const multi = fixture.steps.find(step => step.state === 'multiselected');
      fixture.steps.forEach((step, n) => {
        const order = sortRows(fixture.rows, step.sorting);
        if (!same(step.order, order)) problems.push(`step ${n}: order ${JSON.stringify(step.order)} should be ${JSON.stringify(order)}`);
        const ariaSort = Object.fromEntries(step.sorting.map(({ id, desc }) => [id, desc ? 'descending' : 'ascending']));
        if (!same(step.ariaSort, ariaSort)) problems.push(`step ${n}: aria-sort disagrees with sorting`);
        if (step.state !== 'sorted') return;
        if (!same(step.sorting, [{ id: 'name', desc: false }])) problems.push(`step ${n}: Enter on the Signal header must sort ascending`);
        if (step.focus !== sortButton(fixture, 'name')) problems.push(`step ${n}: focus left the sort button`);
        if (multi === undefined || !sameSet(step.selection, multi.selection)) problems.push(`step ${n}: selection ${JSON.stringify(step.selection)} changed by sorting`);
      });
      return problems;
    },
  },
  {
    id: 'ENG-GRID-003',
    title: 'Row aria-selected, the selection bar text and the inspector agree with the selection store in every state',
    states: ['initial', 'multiselected', 'sorted'],
    check({ fixture }) {
      const problems = [];
      fixture.steps.forEach((step, n) => {
        const rows = step.order.map(id => ({ id, selected: has(step.selection, id) }));
        if (!same(step.rowSelected, rows)) problems.push(`step ${n}: aria-selected rows disagree with the store`);
        if (step.selectionText !== `${step.selection.length.toLocaleString()} selected`) problems.push(`step ${n}: selection bar reads ${step.selectionText}`);
        const inspector = step.order.filter(id => has(step.selection, id));
        if (!same(step.inspector, inspector)) problems.push(`step ${n}: inspector ${JSON.stringify(step.inspector)} should be ${JSON.stringify(inspector)}`);
      });
      return problems;
    },
  },
];

// ---------------------------------------------------------------- N11 LineChart
// Source: packages/gui3-charts/src/LineChart.tsx, CartesianChart.tsx, ChartChrome.tsx

export function summarizeLine(title, trace, unit) {
  if (trace.x.length === 0) return `${title}: no samples.`;
  const valid = trace.values.filter(isValidSample);
  if (valid.length === 0) return `${title}: ${trace.x.length} samples, none valid.`;
  return `${title}: ${trace.x.length} samples, ${valid.length} valid, range ${formatChartNumber(Math.min(...valid), unit)} to ${formatChartNumber(Math.max(...valid), unit)}.`;
}

const lineStatus = trace => (trace.x.length === 0 ? 'empty' : 'ready');

function replayLine(fixture) {
  let traceId = null;
  let index = 0;
  let live = '';
  return fixture.steps.map(step => {
    const { trace } = step;
    if (trace.id !== traceId) {
      traceId = trace.id;
      index = 0;
      live = '';
    }
    const commands = [];
    const total = trace.x.length;
    for (const key of step.keys) {
      if (key === 'Tab' || total === 0) continue;
      if (key === 'ArrowRight') index = Math.min(total - 1, index + 1);
      else if (key === 'ArrowLeft') index = Math.max(0, index - 1);
      else if (key === 'Home') index = 0;
      else if (key === 'End') index = total - 1;
      else throw new Error('LineChart replay does not model key ' + key);
      const pointId = index < trace.pointIds.length ? trace.pointIds[index] : index;
      const y = isValidSample(trace.values[index]) ? trace.values[index] : null;
      live = `${fixture.series.label}, point ${String(pointId)}, domain ${formatChartNumber(trace.x[index], fixture.xUnit)}, ${formatChartNumber(y, fixture.series.unit)}`;
      commands.push({ type: 'focusPoint', seriesId: fixture.series.id, pointId, index, x: trace.x[index], y, label: undefined });
    }
    return { index, live, commands };
  });
}

const lineRules = [
  {
    id: 'ENG-LINE-001',
    title: 'The inspected sample announced in the live region and the focusPoint command equal the fixture sample',
    states: ['populated', 'inspected'],
    check({ fixture }) {
      const problems = [];
      const sims = replayLine(fixture);
      fixture.steps.forEach((step, n) => {
        if (lineStatus(step.trace) !== 'ready') return;
        const sim = sims[n];
        if (step.focusedIndex !== sim.index) problems.push(`step ${n}: focused index ${step.focusedIndex} but replay gives ${sim.index}`);
        if (step.liveText !== sim.live) problems.push(`step ${n}: live region ${JSON.stringify(step.liveText)} but replay gives ${JSON.stringify(sim.live)}`);
        if (!same(step.commands, sim.commands)) problems.push(`step ${n}: focusPoint commands differ from replay`);
        if (step.focus !== fixture.stage) problems.push(`step ${n}: focus ${step.focus} is not the plot area`);
      });
      return problems;
    },
  },
  {
    id: 'ENG-LINE-002',
    title: 'The accessible summary and the derived status agree with the selected trace',
    states: ['populated', 'inspected', 'empty'],
    check({ fixture }) {
      return fixture.steps.flatMap((step, n) => {
        const problems = [];
        const summary = summarizeLine(fixture.title, step.trace, fixture.series.unit);
        if (step.summary !== summary) problems.push(`step ${n}: summary ${JSON.stringify(step.summary)} should be ${JSON.stringify(summary)}`);
        if (step.status !== lineStatus(step.trace)) problems.push(`step ${n}: status ${step.status} disagrees with the trace`);
        return problems;
      });
    },
  },
  {
    id: 'ENG-LINE-003',
    title: 'The no-data trace renders the distinct empty status box, removes the plot area and holds no stale sample',
    states: ['empty'],
    check({ fixture }) {
      const problems = [];
      if (!fixture.steps.some(step => step.status === 'empty')) problems.push('no empty step');
      fixture.steps.forEach((step, n) => {
        if (step.status === 'empty') {
          if (step.plotRendered !== false) problems.push(`step ${n}: plot area still rendered`);
          if (!same(step.stateBox, { role: 'status', text: fixture.emptyMessage })) problems.push(`step ${n}: empty status box missing or wrong`);
          if (step.liveText !== '') problems.push(`step ${n}: live region still announces ${JSON.stringify(step.liveText)}`);
          if (step.commands.length !== 0) problems.push(`step ${n}: empty chart emitted commands`);
          if (step.focus === fixture.stage) problems.push(`step ${n}: focus names the removed plot area`);
        } else if (step.plotRendered !== true || step.stateBox !== null) {
          problems.push(`step ${n}: ready chart must render the plot and no status box`);
        }
      });
      return problems;
    },
  },
];

// ---------------------------------------------------------------- N11 Heatmap
// Source: packages/gui3-charts/src/Heatmap.tsx

export function summarizeHeatmap(title, values, unit) {
  const cells = values.flat();
  const valid = cells.filter(isValidSample);
  if (valid.length === 0) return `${title}: no sampled cells.`;
  return `${title}: ${valid.length} of ${cells.length} cells sampled, range ${formatChartNumber(Math.min(...valid), unit)} to ${formatChartNumber(Math.max(...valid), unit)}.`;
}

function replayHeatmap(fixture) {
  let r = 0;
  let c = 0;
  let live = '';
  const rows = fixture.rows.length;
  const columns = fixture.columns.length;
  return fixture.steps.map(step => {
    const commands = [];
    for (const key of step.keys) {
      if (key === 'Tab') continue;
      if (key === 'ArrowRight') c = Math.min(columns - 1, c + 1);
      else if (key === 'ArrowLeft') c = Math.max(0, c - 1);
      else if (key === 'ArrowUp') r = Math.min(rows - 1, r + 1);
      else if (key === 'ArrowDown') r = Math.max(0, r - 1);
      else throw new Error('Heatmap replay does not model key ' + key);
      const raw = step.values[r]?.[c];
      const y = isValidSample(raw) ? raw : null;
      const pointId = fixture.cellIds?.[r]?.[c] ?? `${r}:${c}`;
      live = `${fixture.rows[r]} ${fixture.columns[c]}, cell ${String(pointId)}, ${formatChartNumber(y, fixture.valueUnit)}`;
      commands.push({ type: 'focusPoint', seriesId: 'heatmap-0', pointId, index: r * columns + c, x: c, y, label: `${fixture.rows[r]} × ${fixture.columns[c]}` });
    }
    return { cursor: { r, c }, live, commands };
  });
}

const heatmapRules = [
  {
    id: 'ENG-HEAT-001',
    title: 'The inspected cell value in the live region and focusPoint command tracks the selected fixture data',
    states: ['populated', 'sparse', 'restored'],
    check({ fixture }) {
      const problems = [];
      const sims = replayHeatmap(fixture);
      fixture.steps.forEach((step, n) => {
        const sim = sims[n];
        if (!same(step.cursor, sim.cursor)) problems.push(`step ${n}: cursor ${JSON.stringify(step.cursor)} but replay gives ${JSON.stringify(sim.cursor)}`);
        if (step.liveText !== sim.live) problems.push(`step ${n}: live region ${JSON.stringify(step.liveText)} but replay gives ${JSON.stringify(sim.live)}`);
        if (!same(step.commands, sim.commands)) problems.push(`step ${n}: focusPoint commands differ from replay`);
      });
      return problems;
    },
  },
  {
    id: 'ENG-HEAT-002',
    title: 'The accessible summary counts the sampled cells of the selected data; the sparse data really has missing cells',
    states: ['populated', 'sparse', 'restored'],
    check({ fixture }) {
      const problems = [];
      fixture.steps.forEach((step, n) => {
        const summary = summarizeHeatmap(fixture.title, step.values, fixture.valueUnit);
        if (step.summary !== summary) problems.push(`step ${n}: summary ${JSON.stringify(step.summary)} should be ${JSON.stringify(summary)}`);
      });
      const sparse = fixture.steps.find(step => step.state === 'sparse');
      const cells = sparse?.values.flat() ?? [];
      if (!cells.some(isValidSample) || cells.every(isValidSample)) problems.push('sparse data must mix sampled and missing cells');
      return problems;
    },
  },
  {
    id: 'ENG-HEAT-003',
    title: 'Restore brings back the populated matrix exactly and focus stays on the matrix area across both data switches',
    states: ['sparse', 'restored'],
    check({ fixture }) {
      const problems = [];
      const populated = fixture.steps.find(step => step.state === 'populated');
      const restored = fixture.steps.find(step => step.state === 'restored');
      if (populated === undefined || restored === undefined || !same(restored.values, populated.values)) problems.push('restored data differs from the populated data');
      fixture.steps.forEach((step, n) => {
        if (step.focus !== fixture.stage) problems.push(`step ${n}: focus ${step.focus} left the matrix area`);
        if (step.values.length !== fixture.rows.length || step.values.some(row => row.length !== fixture.columns.length)) problems.push(`step ${n}: matrix shape changed`);
      });
      return problems;
    },
  },
];

// ---------------------------------------------------------------- cross-cutting record rules
// Apply to every record. The assignment is frozen from control/iterations/0029/prompts/03.md,
// which takes its components and states from the 0018 Engineering prompt.

export const ASSIGNMENT = Object.freeze([
  { id: 'tree', package: '@gui3/tree', exportName: 'Tree', region: 'artcraft.layer-stack', states: ['collapsed', 'expanded', 'child-selected'] },
  { id: 'numeric-field', package: '@gui3/forms', exportName: 'NumericField', region: 'gui3.decision-inspector', states: ['valid', 'invalid-draft', 'corrected'] },
  { id: 'hex-address-field', package: '@gui3/forms', exportName: 'HexAddressField', region: 'gui3.source-browser', states: ['initial', 'invalid-draft', 'committed'] },
  { id: 'array-field', package: '@gui3/forms', exportName: 'ArrayField', region: 'artcraft.layer-stack', states: ['initial', 'added', 'removed'] },
  { id: 'property-inspector', package: '@gui3/forms', exportName: 'PropertyInspector', region: 'artcraft.shot-framer', states: ['clean', 'invalid', 'corrected'] },
  { id: 'data-grid', package: '@gui3/table', exportName: 'DataGrid', region: 'gui3.routing-matrix', states: ['initial', 'multiselected', 'sorted'] },
  { id: 'line-chart', package: '@gui3/charts', exportName: 'LineChart', region: 'gui3.sequence-lanes', states: ['populated', 'inspected', 'empty'] },
  { id: 'heatmap', package: '@gui3/charts', exportName: 'Heatmap', region: 'gui3.topology-canvas', states: ['populated', 'sparse', 'restored'] },
]);

export const packageDir = name => 'packages/gui3-' + String(name).replace(/^@gui3\//, '');
const isId = value => (typeof value === 'number' && Number.isSafeInteger(value)) || isText(value);

const UNSTABLE_SELECTOR = [
  [/[«»]|:r[0-9a-z]+:|_r_[0-9a-z]+_/i, 'contains a React useId token'],
  [/:nth-(?:child|last-child|of-type|last-of-type)\(|:(?:first|last|only)-(?:child|of-type)\b/, 'depends on DOM position'],
];

export function selectorProblems(selector) {
  if (typeof selector !== 'string') return [];
  if (selector.trim() === '') return ['is empty'];
  const problems = UNSTABLE_SELECTOR.filter(([pattern]) => pattern.test(selector)).map(([, why]) => why);
  let depth = 0;
  let quote = null;
  for (const char of selector) {
    if (quote !== null) { if (char === quote) quote = null; continue; }
    if (char === '"' || char === "'") quote = char;
    else if (char === '[' || char === '(') depth += 1;
    else if (char === ']' || char === ')') depth -= 1;
    if (depth < 0) break;
  }
  if (depth !== 0 || quote !== null) problems.push('has unbalanced brackets or quotes');
  return problems;
}

// Raw colors, pixel lengths and non-GUI3 custom properties. Used for record TSX and, with
// { css: true }, for stylesheets in the cone (which also rejects named colors in declarations).
const NAMED_COLOR = /\b(?:red|green|blue|white|black|gr[ae]y|yellow|orange|purple|pink|brown|cyan|magenta|silver|navy|teal|maroon|olive|lime|aqua|fuchsia)\b/i;

export function tokenViolations(text, { css = false } = {}) {
  const problems = [];
  const source = String(text).replace(/\/\*[\s\S]*?\*\//g, '');
  for (const match of source.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) problems.push('raw color ' + match[0]);
  for (const match of source.matchAll(/\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/g)) problems.push('raw color function ' + match[0]);
  for (const match of source.matchAll(/(?<![\w-])-?\d*\.?\d+px\b/g)) problems.push('pixel value ' + match[0]);
  for (const match of source.matchAll(/var\(\s*(--[\w-]+)/g)) {
    if (!/^--(?:gui3|vscode)-/.test(match[1])) problems.push('non-token custom property ' + match[1]);
  }
  if (css) {
    for (const block of source.matchAll(/\{([^{}]*)\}/g)) {
      for (const declaration of block[1].split(';')) {
        const value = declaration.slice(declaration.indexOf(':') + 1).replace(/var\([^)]*\)/g, '');
        if (declaration.includes(':') && NAMED_COLOR.test(value)) problems.push('named color in ' + declaration.trim());
      }
    }
  }
  return problems;
}

// Follows `export * from`, `export { X } from`, `export { X as Y } from` and local
// declarations. Type-only exports do not resolve a value. Returns the defining file or null.
export function resolveExport(file, name, read = defaultRead, seen = new Set()) {
  const key = file + '#' + name;
  if (seen.has(key)) return null;
  seen.add(key);
  const text = read(file);
  if (text === null) return null;
  const source = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const declaration = (local, exported) => new RegExp(`(?:^|\\n)\\s*${exported ? 'export\\s+' : '(?:export\\s+)?'}(?:declare\\s+)?(?:async\\s+)?(?:const|let|var|function\\*?|class|enum)\\s+${escape(local)}\\b`);
  if (declaration(name, true).test(source)) return file;
  // A value bound in this module: a local declaration or a named import that we follow.
  const binding = local => {
    if (declaration(local, false).test(source)) return file;
    for (const match of source.matchAll(/import\s+\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/g)) {
      for (const part of match[1].split(',')) {
        const [imported, as = imported] = part.trim().split(/\s+as\s+/).map(item => item.trim());
        if (as !== local || imported === '' || /^type\s/.test(part.trim())) continue;
        const target = resolveModule(file, match[2], read);
        return target === null ? null : resolveExport(target, imported, read, seen);
      }
    }
    return null;
  };
  for (const match of source.matchAll(/export\s+(type\s+)?\{([^}]*)\}\s*(?:from\s*['"]([^'"]+)['"])?/g)) {
    if (match[1]) continue;
    for (const part of match[2].split(',')) {
      const spec = part.trim();
      if (spec === '' || /^type\s/.test(spec)) continue;
      const [original, alias = original] = spec.split(/\s+as\s+/).map(item => item.trim());
      if (alias !== name) continue;
      if (match[3] === undefined) return binding(original);
      const target = resolveModule(file, match[3], read);
      return target === null ? null : resolveExport(target, original, read, seen);
    }
  }
  for (const match of source.matchAll(/export\s+\*\s+from\s*['"]([^'"]+)['"]/g)) {
    const target = resolveModule(file, match[1], read);
    const found = target === null ? null : resolveExport(target, name, read, seen);
    if (found !== null) return found;
  }
  return null;
}

function resolveModule(from, specifier, read) {
  if (!specifier.startsWith('.')) return null;
  const base = resolve(dirname(from), specifier);
  const stem = base.replace(/\.(?:m?js)$/, '');
  for (const candidate of [stem + '.ts', stem + '.tsx', base, join(base, 'index.ts'), join(base, 'index.tsx')]) {
    if (read(candidate) !== null) return candidate;
  }
  return null;
}

const posix = path => path.split(sep).join('/');
const inside = (path, dir) => isText(path) && path.startsWith(dir + '/') && !path.split('/').includes('..');

const recordRules = [
  {
    id: 'ENG-REC-001',
    title: 'Record shape: id, title, package, version, exportName, region, tsx, source and states; each state has id, selector, action, expected, focusBefore and focusAfter',
    check({ record }) {
      const problems = [];
      if (record === null || typeof record !== 'object') return ['record is not an object'];
      if (!isId(record.id)) problems.push('id must be a number or non-empty string');
      for (const key of ['title', 'package', 'version', 'exportName', 'region', 'tsx', 'source']) {
        if (!isText(record[key])) problems.push(`${key} must be a non-empty string`);
      }
      if (!Array.isArray(record.states) || record.states.length === 0) return [...problems, 'states must be a non-empty array'];
      record.states.forEach((state, n) => {
        if (!isId(state?.id)) problems.push(`state ${n}: id must be a number or non-empty string`);
        for (const key of ['selector', 'action', 'expected', 'focusBefore', 'focusAfter']) {
          if (!isText(state?.[key])) problems.push(`state ${n}: ${key} must be a non-empty string`);
        }
        if (record.states.findIndex(other => other?.id === state?.id) !== n) problems.push(`state ${n}: duplicate id`);
      });
      return problems;
    },
  },
  {
    id: 'ENG-REC-002',
    title: 'Record id, package, region and the ordered state ids match the frozen 0018/0029 assignment (compared with ===)',
    check({ record }) {
      const assigned = ASSIGNMENT.find(item => item.id === record?.id);
      if (assigned === undefined) return [`record ${String(record?.id)} is not in the assignment`];
      const problems = [];
      for (const key of ['package', 'region']) if (record[key] !== assigned[key]) problems.push(`${key} ${record[key]} should be ${assigned[key]}`);
      const ids = Array.isArray(record.states) ? record.states.map(state => state?.id) : [];
      if (ids.length !== assigned.states.length || ids.some((id, n) => id !== assigned.states[n])) {
        problems.push(`state ids ${JSON.stringify(ids)} should be ${JSON.stringify(assigned.states)}`);
      }
      return problems;
    },
  },
  {
    id: 'ENG-REC-003',
    title: 'Every selector, focusBefore and focusAfter is stable: no React useId token, no positional pseudo-class, balanced syntax',
    check({ record }) {
      return (Array.isArray(record?.states) ? record.states : []).flatMap((state, n) =>
        ['selector', 'focusBefore', 'focusAfter'].flatMap(key => selectorProblems(state?.[key]).map(why => `state ${n} ${key} ${why}`)));
    },
  },
  {
    id: 'ENG-REC-004',
    title: 'Each record state has a fixture step whose focus before and after equal the record; every fixture step names a record state',
    check({ record, fixture }) {
      const problems = [];
      const states = Array.isArray(record?.states) ? record.states : [];
      if (fixture === undefined || !Array.isArray(fixture.steps)) return ['no fixture steps'];
      for (const state of states) {
        const step = fixture.steps.find(item => item.state === state?.id);
        if (step === undefined) { problems.push(`state ${String(state?.id)} has no fixture step`); continue; }
        if (typeof state.focusBefore === 'string' && state.focusBefore !== step.focusBefore) problems.push(`state ${state.id}: focusBefore differs from the fixture`);
        if (typeof state.focusAfter === 'string' && state.focusAfter !== step.focus) problems.push(`state ${state.id}: focusAfter differs from the fixture`);
      }
      for (const step of fixture.steps) if (!states.some(state => state?.id === step.state)) problems.push(`fixture step ${String(step.state)} is not a record state`);
      return problems;
    },
  },
  {
    id: 'ENG-EXP-001',
    title: 'exportName is the assigned export, resolves from the package public src/index.ts to the record source, and package/version match package.json',
    check({ record, root, read }) {
      const problems = [];
      const assigned = ASSIGNMENT.find(item => item.id === record?.id);
      if (assigned !== undefined && record.exportName !== assigned.exportName) problems.push(`exportName ${record.exportName} should be ${assigned.exportName}`);
      const dir = packageDir(record?.package);
      const manifestText = read(join(root, dir, 'package.json'));
      if (manifestText === null) return [...problems, `no package.json for ${record?.package}`];
      const manifest = JSON.parse(manifestText);
      if (manifest.name !== record.package || manifest.version !== record.version) problems.push(`package.json is ${manifest.name}@${manifest.version}`);
      if (!Object.hasOwn(manifest.exports ?? {}, '.')) problems.push('package has no public "." export');
      const found = typeof record.exportName === 'string' ? resolveExport(join(root, dir, 'src/index.ts'), record.exportName, read) : null;
      if (found === null) problems.push(`${record.exportName} does not resolve from ${dir}/src/index.ts`);
      else if (posix(relative(root, found)) !== record.source) problems.push(`${record.exportName} resolves to ${posix(relative(root, found))}, not ${record.source}`);
      return problems;
    },
  },
  {
    id: 'ENG-SRC-001',
    title: 'The cited source and every fixture anchor exist inside the record package and the anchor text is present verbatim',
    check({ record, fixture, root, read }) {
      const problems = [];
      const dir = packageDir(record?.package);
      if (!inside(record?.source, dir) || read(join(root, record.source)) === null) problems.push(`source ${record?.source} is not a file in ${dir}`);
      const anchors = Array.isArray(fixture?.anchors) ? fixture.anchors : [];
      if (anchors.length === 0) problems.push('fixture cites no source anchors');
      if (!anchors.some(anchor => anchor.file === record?.source)) problems.push('no anchor in the record source');
      for (const anchor of anchors) {
        const text = inside(anchor.file, dir) ? read(join(root, anchor.file)) : null;
        if (text === null) problems.push(`anchor file ${anchor.file} is not in ${dir}`);
        else if (!isText(anchor.text) || !text.includes(anchor.text)) problems.push(`anchor not found in ${anchor.file}: ${anchor.text}`);
      }
      return problems;
    },
  },
  {
    id: 'ENG-CSS-001',
    title: 'Record TSX uses only var(--gui3-*) or var(--vscode-*) tokens: no raw colors, pixel values or other custom properties',
    check({ record }) {
      return typeof record?.tsx === 'string' ? tokenViolations(record.tsx) : [];
    },
  },
];

// ---------------------------------------------------------------- rule table

const packages = {
  tree: { package: '@gui3/tree', layer: 'N08' },
  'numeric-field': { package: '@gui3/forms', layer: 'N09' },
  'hex-address-field': { package: '@gui3/forms', layer: 'N09' },
  'array-field': { package: '@gui3/forms', layer: 'N09' },
  'property-inspector': { package: '@gui3/forms', layer: 'N09' },
  'data-grid': { package: '@gui3/table', layer: 'N10' },
  'line-chart': { package: '@gui3/charts', layer: 'N11' },
  heatmap: { package: '@gui3/charts', layer: 'N11' },
};

const bind = (component, list) => list.map(rule => ({ ...rule, component, ...packages[component] }));

export const rules = [
  ...recordRules.map(rule => ({ ...rule, component: '*', package: '@gui3/atlas-framework', layer: 'atlas-record', states: [] })),
  ...bind('tree', treeRules),
  ...bind('numeric-field', fieldRules('ENG-NUM', ['valid', 'invalid-draft', 'corrected'])),
  ...bind('hex-address-field', fieldRules('ENG-HEX', ['initial', 'invalid-draft', 'committed'])),
  ...bind('array-field', arrayRules),
  ...bind('property-inspector', inspectorRules),
  ...bind('data-grid', gridRules),
  ...bind('line-chart', lineRules),
  ...bind('heatmap', heatmapRules),
].sort((a, b) => (a.id < b.id ? -1 : 1));

// ---------------------------------------------------------------- coverage register (GOV-COV-001)
// Returns problems for duplicate, missing, malformed or unexecutable rule and case IDs.

const RULE_FIELDS = ['id', 'title', 'component', 'package', 'layer', 'owner', 'source'];
const CASE_FIELDS = ['id', 'rule', 'kind', 'package', 'layer', 'owner', 'evidence', 'run', 'expected'];

export function coverageProblems(coverage, { ruleIds = rules.map(rule => rule.id), caseIds } = {}) {
  const problems = [];
  const seenRules = new Set();
  const seenCases = new Set();
  const retired = Array.isArray(coverage?.retired) ? coverage.retired : null;
  const retiredIds = new Set((retired ?? []).map(item => item?.id));
  for (const [n, rule] of (Array.isArray(coverage?.rules) ? coverage.rules : []).entries()) {
    for (const key of RULE_FIELDS) if (!isText(rule?.[key])) problems.push(`rule ${n}: missing ${key}`);
    if (!isText(rule?.id)) continue;
    if (seenRules.has(rule.id)) problems.push('duplicate rule id ' + rule.id);
    seenRules.add(rule.id);
    if (!/^ENG-[A-Z]+-\d{3}$/.test(rule.id)) problems.push('malformed rule id ' + rule.id);
    const kinds = new Set();
    for (const [m, item] of (Array.isArray(rule.cases) ? rule.cases : []).entries()) {
      for (const key of CASE_FIELDS) if (!isText(item?.[key])) problems.push(`${rule.id} case ${m}: missing ${key}`);
      if (!isText(item?.id)) continue;
      if (seenCases.has(item.id)) problems.push('duplicate case id ' + item.id);
      seenCases.add(item.id);
      if (!new RegExp(`^${rule.id}-C\\d+$`).test(item.id) || item.rule !== rule.id) problems.push(`case ${item.id} is not numbered under ${rule.id}`);
      if (retiredIds.has(item.id)) problems.push(`retired case id ${item.id} is reused`);
      kinds.add(item.kind);
    }
    if (!kinds.has('pass')) problems.push(`${rule.id} has no passing case`);
    if (!kinds.has('fault')) problems.push(`${rule.id} has no deliberate-fault case`);
  }
  for (const id of ruleIds) if (!seenRules.has(id)) problems.push('missing rule id ' + id);
  for (const id of seenRules) if (!ruleIds.includes(id)) problems.push('rule id not in the checker ' + id);
  if (caseIds !== undefined) {
    for (const id of caseIds) if (!seenCases.has(id)) problems.push('missing case id ' + id);
    for (const id of seenCases) if (!caseIds.includes(id)) problems.push('case id has no executable case ' + id);
  }
  if (retired === null) problems.push('retired list is missing');
  for (const item of retired ?? []) {
    if (!isText(item?.id) || !isText(item?.reason) || !(isText(item?.successor) || isText(item?.decision)) || !isText(item?.review)) {
      problems.push(`retired entry ${String(item?.id)} needs id, reason, successor or decision, and review`);
    }
  }
  if (!Array.isArray(coverage?.inherited)) problems.push('inherited list is missing');
  for (const item of Array.isArray(coverage?.inherited) ? coverage.inherited : []) {
    if (!/^[0-9a-f]{40}$/.test(item?.revision ?? '') || !isText(item?.source) || !isText(item?.result)) {
      problems.push(`inherited entry ${String(item?.id)} needs a source, full revision and result`);
    }
  }
  return problems;
}

export function rulesFor(record) {
  return rules.filter(rule => rule.component === '*' || rule.component === record?.id);
}

export function evaluate(record, fixture, options = {}) {
  const violations = [];
  for (const rule of rulesFor(record)) {
    let problems;
    try {
      problems = rule.check({ record, fixture, root: repoRoot, read: defaultRead, ...options });
    } catch (error) {
      problems = ['checker error: ' + error.message];
    }
    for (const message of problems) violations.push({ rule: rule.id, message });
  }
  return violations;
}

export function check(record, fixture, options = {}) {
  return sorted(new Set(evaluate(record, fixture, options).map(item => item.rule)));
}
