import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import * as forms from '../dist/index.js';

test('FRM-REQ-002 numeric trust-boundary validator accepts valid bounds/steps and rejects invalid drafts without losing input', () => {
  const okZero = forms.validateNumericDraft('0', {label: 'Offset', min: -16, max: 16, step: 0.5, unit: 'ms'});
  assert.deepEqual(okZero, {ok: true, value: 0, normalized: '0'});

  const okStep = forms.validateNumericDraft('128', {label: 'Buffer samples', min: 16, max: 4096, step: 16, integer: true, unit: 'samples'});
  assert.deepEqual(okStep, {ok: true, value: 128, normalized: '128'});

  const badRange = forms.validateNumericDraft('8192', {label: 'Buffer samples', min: 16, max: 4096, step: 16, integer: true, unit: 'samples'});
  assert.equal(badRange.ok, false);
  assert.equal(badRange.raw, '8192');
  assert.match(badRange.message, /16–4096 samples/);

  const badStep = forms.validateNumericDraft('24', {label: 'Buffer samples', min: 16, max: 4096, step: 16, integer: true});
  assert.equal(badStep.ok, false);
  assert.match(badStep.message, /increments of 16/);

  const badText = forms.validateNumericDraft('12mV', {label: 'Threshold', integer: true});
  assert.equal(badText.ok, false);
  assert.equal(badText.raw, '12mV');
});

test('FRM-REQ-002 hexadecimal register validator enforces 0x prefix, bit-width bounds, and byte alignment', () => {
  const validAligned = forms.validateHexAddressDraft('0x4000_0010', {label: 'CSR Base', bitWidth: 32, alignBytes: 4, groupNibbles: true});
  assert.deepEqual(validAligned, {ok: true, address: 0x40000010n, formatted: '0x4000_0010'});

  const unaligned = forms.validateHexAddressDraft('0x4000_0012', {label: 'CSR Base', bitWidth: 32, alignBytes: 4});
  assert.equal(unaligned.ok, false);
  assert.equal(unaligned.raw, '0x4000_0012');
  assert.match(unaligned.message, /4-byte boundary/);

  const missingPrefix = forms.validateHexAddressDraft('40000010', {label: 'CSR Base', requirePrefix: true});
  assert.equal(missingPrefix.ok, false);
  assert.match(missingPrefix.message, /Prefix CSR Base with 0x/);

  const overflow32 = forms.validateHexAddressDraft('0x1_0000_0000', {label: 'CSR Base', bitWidth: 32});
  assert.equal(overflow32.ok, false);
  assert.match(overflow32.message, /32-bit range/);
});

test('FRM-REQ-003 focusFieldById uses ownerDocument without touching global document and selects input', () => {
  let focused = false;
  let selected = false;
  let scrolled = false;
  const target = {
    isConnected: true,
    scrollIntoView() { scrolled = true; },
    focus() { focused = true; mockDoc.activeElement = target; },
    select() { selected = true; }
  };
  const mockDoc = {
    activeElement: null,
    getElementById(id) { return id === 'field-threshold' ? target : null; }
  };
  assert.equal(forms.focusFieldById(mockDoc, 'field-threshold'), true);
  assert.equal(focused, true);
  assert.equal(selected, true);
  assert.equal(scrolled, true);
  assert.equal(forms.focusFieldById(mockDoc, 'missing'), false);
});

test('FRM-REQ-004 progressive JSON Schema validator aggregates nested & array errors and retains Ponytail shortcut marker', () => {
  const schemaSrc = readFileSync(new URL('../src/schema.ts', import.meta.url), 'utf8');
  assert.match(schemaSrc, /shortcut:/);

  const schema = {
    type: 'object',
    title: 'SERDES RX Inspector',
    required: ['alias', 'thresholdMv'],
    properties: {
      alias: {type: 'string', title: 'Channel Alias', minLength: 2},
      thresholdMv: {type: 'integer', title: 'Slicer Threshold', minimum: 16, maximum: 4096, multipleOf: 16, unit: 'mV'},
      registers: {
        type: 'object',
        title: 'Register Map',
        required: ['baseAddr'],
        properties: {
          baseAddr: {type: 'string', format: 'hex-address', title: 'Base Address', bitWidth: 32, alignBytes: 4}
        }
      },
      ffeTaps: {
        type: 'array',
        title: 'FFE Tap Weights',
        minItems: 2,
        uniqueItems: true,
        items: {type: 'number', minimum: -1, maximum: 1}
      }
    }
  };

  const issues = forms.validateSchemaRecord({
    schema,
    value: {
      alias: 'RX0',
      thresholdMv: 128,
      registers: {baseAddr: '0x4000_0000'},
      ffeTaps: [0.5]
    },
    drafts: {
      thresholdMv: '9999',
      'registers.baseAddr': '0x4000_0003'
    },
    controlIdForField: path => 'ctrl-' + path
  });

  assert.equal(issues.length, 3);
  assert.deepEqual(
    issues.map(i => [i.fieldId, i.controlId]),
    [
      ['thresholdMv', 'ctrl-thresholdMv'],
      ['registers.baseAddr', 'ctrl-registers.baseAddr'],
      ['ffeTaps', 'ctrl-ffeTaps']
    ]
  );
});

test('SSR rendering of PropertyInspector, ValidationSummary, InspectorRow, NumericField, HexAddressField, ArrayField, and SchemaForm works without window', () => {
  const schema = {
    type: 'object',
    title: 'Clock Lane RX-0',
    required: ['baseAddress', 'samples'],
    properties: {
      baseAddress: {
        type: 'string',
        format: 'hex-address',
        title: 'Localized Long Hardware Register Base Address Offset (CSR_RX0_BASE)',
        bitWidth: 32,
        alignBytes: 4
      },
      samples: {
        type: 'integer',
        title: 'Capture Buffer Depth',
        minimum: 16,
        maximum: 4096,
        multipleOf: 16,
        unit: 'samples'
      },
      mode: {
        type: 'string',
        title: 'Equalizer Adaptation Mode',
        enum: ['manual', 'continuous', 'locked'],
        enumLabels: ['Manual', 'Continuous', 'Locked']
      },
      enabled: {
        type: 'boolean',
        title: 'CDR Loop Enable'
      },
      taps: {
        type: 'array',
        title: 'DFE Taps',
        minItems: 1,
        items: {type: 'integer', minimum: -64, maximum: 64}
      }
    }
  };

  const html = renderToStaticMarkup(
    createElement(forms.SchemaForm, {
      subjectId: 'RX-0',
      subjectBadge: 'RX-0',
      schema,
      value: {
        baseAddress: '0x4000_0010',
        samples: 64,
        mode: 'continuous',
        enabled: true,
        taps: [12, -4]
      },
      onCommand() {}
    })
  );

  for (const snippet of [
    'class="g3-inspector"',
    'data-subject-id="RX-0"',
    'aria-live="polite"',
    'g3-form-hex',
    '0x4000_0010',
    'g3-form-numeric',
    'samples',
    'aria-pressed="true"',
    'DFE Taps'
  ]) {
    assert.ok(html.includes(snippet), 'Missing expected SSR markup: ' + snippet);
  }
});

test('all registry entries resolve from root barrel and matching subpath exports', async () => {
  const registry = JSON.parse(readFileSync(new URL('../registry/forms.registry.json', import.meta.url), 'utf8'));
  for (const entry of registry.entries) {
    assert.equal(typeof forms[entry.name], entry.name.endsWith('Field') && entry.name !== 'ArrayField' ? 'object' : 'function', entry.name + ' exported on barrel');
    const sub = await import(`../dist/${entry.name}.js`);
    assert.equal(sub[entry.name], forms[entry.name], entry.name + ' matches subpath export');
  }
});
