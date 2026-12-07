import test from 'node:test';
import assert from 'node:assert/strict';
import {records} from './records.mjs';
import {iconButtonModel, toggleButtonModel} from './models.mjs';

const state = (recordId, stateId) => records.find(r => r.id === recordId).states.find(s => s.id === stateId);

test('IconButton: Enter emits the command once and keeps the accessible name', () => {
  const m = iconButtonModel({label: 'Save file', commandId: 'codeoss.editor.save'});
  m.press('Tab').press('Enter');
  assert.equal(m.name, 'Save file');
  assert.equal(m.adapter.count('codeoss.editor.save'), 1);
  assert.equal(m.adapter.log[0].entityId, 0);
  assert.equal(m.focus, state('icon-button', 'ready').focusAfter);
});

test('IconButton: focused state focuses without emitting', () => {
  const m = iconButtonModel({label: 'Save file', commandId: 'codeoss.editor.save'}).press('Tab');
  assert.equal(m.focus, state('icon-button', 'focused').focusAfter);
  assert.equal(m.adapter.count(), 0);
});

test('IconButton: disabled suppresses the command (zero emitted) and cannot take focus', () => {
  const m = iconButtonModel({label: 'Save file', commandId: 'codeoss.editor.save', disabled: true});
  m.press('Tab').press('Enter').press('Click');
  assert.equal(m.adapter.count(), 0);
  assert.equal(m.focus, state('icon-button', 'disabled').focusAfter);
});

test('IconButton: a blank label is rejected', () => {
  assert.throws(() => iconButtonModel({label: ' ', commandId: 'x'}), TypeError);
});

test('ToggleButton: Space toggles on and again off, value, pressed and restored value agree', () => {
  const m = toggleButtonModel({label: 'Word wrap', commandId: 'codeoss.view.toggleWordWrap'});
  m.press('Tab');
  assert.deepEqual([m.ariaPressed, m.value], ['false', false]);
  m.press(' ');
  assert.deepEqual([m.ariaPressed, m.value, m.adapter.count()], ['true', true, 1]);
  m.press(' ');
  assert.deepEqual([m.ariaPressed, m.value, m.adapter.count()], ['false', false, 2]);
  assert.equal(m.value, m.initial);
  assert.equal(m.name, 'Word wrap');
  assert.equal(m.focus, state('toggle-button', 'restored').focusAfter);
});
