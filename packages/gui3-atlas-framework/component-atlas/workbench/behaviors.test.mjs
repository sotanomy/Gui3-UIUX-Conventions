import test from 'node:test';
import assert from 'node:assert/strict';
import {records} from './records.mjs';
import {splitButtonModel, comboboxModel, tooltipModel, popoverModel, tabsModel, commandPaletteModel} from './models-more.mjs';

const st = (rid, sid) => records.find(r => r.id === rid).states.find(s => s.id === sid);

test('SplitButton: primary and menu ids are distinct, menu opens, chosen restores trigger focus', () => {
  const m = splitButtonModel({label: 'Run', menuLabel: 'Run options', primaryCommandId: 'codeoss.titlebar.run',
    items: [{id: 0, label: 'Run active file'}, {id: 1, label: 'Run without debugging'}],
    menuCommandIds: {0: 'codeoss.titlebar.runActiveFile', 1: 'codeoss.titlebar.runWithoutDebugging'}});
  assert.deepEqual([m.group.name, m.primary.name, m.trigger.name, m.trigger.haspopup], ['Run', 'Run', 'Run options', 'menu']);
  m.press('Tab').press('Enter');
  assert.deepEqual(m.adapter.ids(), ['codeoss.titlebar.run']);
  assert.equal(m.adapter.log[0].type, 'press');
  assert.equal(m.focus, st('split-button', 'ready').focusAfter);
  m.press('Tab').press('ArrowDown');
  assert.equal(m.trigger.expanded, true);
  assert.equal(m.menu.role, 'menu');
  assert.equal(m.focus, st('split-button', 'menu-open').focusAfter);
  assert.equal(m.adapter.count(), 1);
  m.press('ArrowDown').press('Enter');
  assert.deepEqual(m.adapter.ids(), ['codeoss.titlebar.run', 'codeoss.titlebar.runWithoutDebugging']);
  assert.deepEqual(m.adapter.log[1], {commandId: 'codeoss.titlebar.runWithoutDebugging', type: 'menu', itemId: 1, entityId: 0});
  assert.equal(m.menu, null);
  assert.equal(m.focus, st('split-button', 'chosen').focusAfter);
});

test('SplitButton: menu item id 0 is a valid choice (=== lookup)', () => {
  const m = splitButtonModel({label: 'Run', menuLabel: 'Run options', primaryCommandId: 'p',
    items: [{id: 0, label: 'A'}], menuCommandIds: {0: 'zero'}});
  m.press('Tab').press('Tab').press('ArrowDown').press('Enter');
  assert.deepEqual(m.adapter.ids(), ['zero']);
});

const languages = [{value: 'ts', label: 'TypeScript'}, {value: 'js', label: 'JavaScript'}, {value: 'json', label: 'JSON'}, {value: 'py', label: 'Python'}];
const combo = () => comboboxModel({options: languages, label: 'Select language', commandId: 'codeoss.quickpick.accept'});

test('Combobox: closed, filtered, empty and committed', () => {
  const m = combo().press('Tab');
  assert.deepEqual([m.role, m.name, m.ariaExpanded, m.listbox], ['combobox', 'Select language', false, null]);
  assert.equal(m.focus, st('combobox', 'closed').focusAfter);
  m.type('j');
  assert.deepEqual(m.listbox.rows.map(r => r.label), ['JavaScript', 'JSON']);
  assert.equal(m.activeDescendant, 'js');
  assert.equal(m.adapter.count(), 0);
  m.press('ArrowDown');
  assert.equal(m.activeDescendant, 'json');
  assert.equal(m.adapter.count(), 0, 'navigation does not commit');
  m.press('Enter');
  assert.equal(m.value, 'json');
  assert.deepEqual(m.adapter.log, [{commandId: 'codeoss.quickpick.accept', type: 'change', value: 'json', entityId: 0}]);
  assert.equal(m.ariaExpanded, false);
  assert.equal(m.inputValue, 'JSON');
  assert.equal(m.focus, st('combobox', 'committed').focusAfter);
});

test('Combobox: a no-match query shows an empty result and commits nothing', () => {
  const m = combo().press('Tab').type('zzz');
  assert.deepEqual(m.listbox.rows, [{label: 'No matches', selected: false, disabled: true}]);
  m.press('Enter').press('ArrowDown').press('Enter');
  assert.equal(m.adapter.count(), 0);
  assert.equal(m.value, undefined);
  assert.equal(m.focus, st('combobox', 'empty').focusAfter);
});

test('Tooltip: focus shows the description without taking focus; Escape dismisses and the action stays reachable', () => {
  const m = tooltipModel({triggerLabel: 'Problems', description: 'Show the Problems panel', commandId: 'codeoss.statusbar.showProblems'});
  assert.equal(m.panel, null);
  assert.equal(m.description, 'Show the Problems panel');
  m.press('Tab');
  assert.deepEqual(m.panel, {role: 'tooltip', text: 'Show the Problems panel', focusable: false});
  assert.equal(m.trigger.name, 'Problems');
  assert.equal(m.focus, st('tooltip', 'focused-visible').focusAfter);
  m.press('Escape');
  assert.equal(m.panel, null);
  assert.equal(m.focus, st('tooltip', 'dismissed').focusAfter);
  m.press('Enter');
  assert.equal(m.adapter.count('codeoss.statusbar.showProblems'), 1);
  assert.equal(m.adapter.count(), 1);
});

test('Popover: Escape dismisses, the value is kept and focus returns to the trigger', () => {
  const m = popoverModel({triggerLabel: 'Editor settings', label: 'Editor settings', commandId: 'codeoss.contextview.setFontSize', value: '14'});
  m.press('Tab');
  assert.deepEqual([m.trigger.haspopup, m.trigger.expanded, m.panel], ['dialog', false, null]);
  assert.equal(m.focus, st('popover', 'closed').focusAfter);
  m.press('Enter');
  assert.deepEqual(m.panel, {role: 'dialog', name: 'Editor settings'});
  assert.equal(m.focus, st('popover', 'open').focusAfter);
  m.type('16');
  m.press('Escape');
  assert.equal(m.panel, null);
  assert.equal(m.trigger.expanded, false);
  assert.equal(m.value, '16');
  assert.equal(m.adapter.count(), 1, 'Escape emits no command');
  assert.equal(m.focus, st('popover', 'returned').focusAfter);
  m.press('Enter');
  assert.equal(m.value, '16', 'value survives reopening');
});

const editors = [{id: 'main', label: 'main.ts', content: 'main body'}, {id: 'util', label: 'util.ts', content: 'util body'}, {id: 'off', label: 'off.ts', content: 'x', disabled: true}];

test('Tabs (manual): selection, panel and roving focus match; Enter activates once', () => {
  const m = tabsModel({label: 'Open editors', items: editors, commandId: 'codeoss.editor.activateTab'});
  assert.deepEqual([m.list.role, m.list.name], ['tablist', 'Open editors']);
  m.press('Tab');
  assert.equal(m.focus, st('tabs', 'first-active').focusAfter);
  assert.deepEqual(m.tabs.map(t => [t.id, t.selected, t.tabIndex]), [['main', true, 0], ['util', false, -1], ['off', false, -1]]);
  assert.equal(m.panel.content, 'main body');
  m.press('ArrowRight');
  assert.equal(m.focus, st('tabs', 'second-focused').focusAfter);
  assert.equal(m.selected, 'main');
  assert.equal(m.panel.content, 'main body');
  assert.equal(m.adapter.count(), 0);
  m.press('Enter');
  assert.equal(m.selected, 'util');
  assert.equal(m.panel.content, 'util body');
  assert.equal(m.panel.labelledBy, 'tab-util');
  assert.equal(m.focus, st('tabs', 'second-active').focusAfter);
  assert.deepEqual(m.adapter.log, [{commandId: 'codeoss.editor.activateTab', value: 'util'}]);
  m.press('ArrowRight');
  assert.equal(m.focus, 'tab-main', 'roving focus loops and skips the disabled tab');
});

test('Tabs (automatic): arrow focus also selects', () => {
  const m = tabsModel({label: 'Open editors', items: editors, activation: 'automatic', commandId: 'c'});
  m.press('Tab').press('ArrowRight');
  assert.deepEqual([m.focus, m.selected, m.adapter.count()], ['tab-util', 'util', 1]);
});

const palette = () => {
  const ran = [];
  const mk = (id, label, extra = {}) => ({id, label, run: () => ran.push(id), ...extra});
  const m = commandPaletteModel({commands: [mk('codeoss.file.save', 'File: Save'),
    mk('codeoss.view.toggleSidebar', 'View: Toggle Sidebar', {keywords: ['sidebar']}), mk('codeoss.disabled', 'Side Disabled', {disabled: true})]});
  return {m, ran};
};

test('CommandPalette: open, filter, invoke once with invoker focus restored; reopen and cancel', () => {
  const {m, ran} = palette();
  m.press('Enter');
  assert.deepEqual(m.input, {role: 'combobox', name: 'Search commands', expanded: true});
  assert.equal(m.results.length, 3);
  assert.equal(m.focus, st('command-palette', 'open').focusAfter);
  m.type('side');
  assert.deepEqual(m.results.map(c => c.id), ['codeoss.view.toggleSidebar', 'codeoss.disabled']);
  assert.equal(m.active.id, 'codeoss.view.toggleSidebar', 'disabled commands are not selectable');
  assert.equal(m.adapter.count(), 0);
  m.press('Enter');
  assert.deepEqual(ran, ['codeoss.view.toggleSidebar']);
  assert.equal(m.adapter.count('codeoss.view.toggleSidebar'), 1);
  assert.equal(m.open, false);
  assert.equal(m.focus, st('command-palette', 'invoked').focusAfter);
  m.press('Enter');
  assert.equal(m.open, true);
  assert.equal(m.query, '', 'reopens with an empty query');
  m.press('Escape');
  assert.equal(m.open, false);
  assert.equal(m.adapter.count(), 1, 'cancel runs nothing');
  assert.equal(ran.length, 1);
  assert.equal(m.focus, st('command-palette', 'cancelled').focusAfter);
});

test('CommandPalette: no match shows a status and Enter runs nothing', () => {
  const {m, ran} = palette();
  m.press('Enter').type('nothing-matches').press('Enter');
  assert.equal(m.status, 'No matching commands');
  assert.deepEqual(ran, []);
  assert.equal(m.open, true);
});
