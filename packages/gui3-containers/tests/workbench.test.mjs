import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import * as api from '../dist/index.js';
import * as model from '../dist/workbench-model.js';
import { dockBounds, clampDock, dockKeySize } from '../dist/pane-model.js';

const TIER1 = ['WorkbenchShell', 'TitleBar', 'StatusBar', 'ActivityBar', 'DockPanel', 'EditorGroupContainer', 'ContextMenu', 'QuickPick'];

test('the 8 Tier-1 Core Workbench containers are exported and registered as tier-1 0.2.0 entries', () => {
  const manifest = JSON.parse(readFileSync(new URL('../registry/containers.registry.json', import.meta.url)));
  const tier1 = manifest.entries.filter(entry => entry.tier === 'tier-1-core-workbench');
  assert.deepEqual(tier1.map(entry => entry.name), TIER1);
  for (const name of TIER1) assert.equal(typeof api[name], 'function', name);
  assert.equal(typeof api.MenuBar, 'function');
  assert.deepEqual(tier1.find(entry => entry.name === 'ContextMenu').members, ['MenuBar']);
});

test('shell layout collapses at the 320 / 960 / 1440 CSS px review widths', () => {
  assert.deepEqual([320, 599, 600, 960, 1199, 1200, 1440].map(model.shellLayout),
    ['compact', 'compact', 'medium', 'medium', 'medium', 'wide', 'wide']);
  assert.deepEqual(model.shellParts('compact', {primary: true, secondary: true, panel: true}),
    {primary: false, secondary: false, panel: true, activityLabels: 'hidden'});
  assert.deepEqual(model.shellParts('medium', {primary: true, secondary: true, panel: false}),
    {primary: true, secondary: false, panel: false, activityLabels: 'tooltip'});
  assert.equal(model.shellParts('wide', {primary: true, secondary: true, panel: true}).secondary, true);
});

test('ID 0 is a real identity: keys, equality, close order and selection keep it', () => {
  assert.notEqual(model.idKey(0), model.idKey('0'));
  assert.equal(model.sameId(0, 0), true);
  assert.equal(model.sameId(0, null), false);
  const tabs = [{id: 0, label: 'zero'}, {id: 1, label: 'one', pinned: true}, {id: 2, label: 'two'}];
  assert.deepEqual(model.orderTabs(tabs).map(tab => tab.id), [1, 0, 2]);
  assert.equal(model.nextActiveAfterClose(tabs, 0, 0), 2);
  assert.equal(model.nextActiveAfterClose(tabs, 2, 2), 0);
  assert.equal(model.nextActiveAfterClose(tabs, 1, 2), 1);
  assert.equal(model.nextActiveAfterClose([{id: 0, label: 'only'}], 0, 0), null);
  assert.deepEqual(model.toggleSelection([], 0, true), [0]);
  assert.deepEqual(model.toggleSelection([0, 3], 0, true), [3]);
  assert.deepEqual(model.toggleSelection([3], 0, false), [0]);
});

test('roving focus skips disabled entries and typeahead cycles from the focused item', () => {
  const disabled = [false, true, false, false];
  assert.equal(model.rovingIndex('ArrowDown', 0, disabled), 2);
  assert.equal(model.rovingIndex('ArrowUp', 0, disabled), 3);
  assert.equal(model.rovingIndex('Home', 3, [true, false, false]), 1);
  assert.equal(model.rovingIndex('End', 0, disabled), 3);
  assert.equal(model.rovingIndex('ArrowDown', 3, disabled, false), 3);
  assert.equal(model.rovingIndex('ArrowDown', 0, [true, true]), -1);
  const labels = ['Copy', 'Cut', 'Paste', 'Close'];
  assert.equal(model.typeaheadIndex(labels, [false, false, false, false], 'c', 0), 1);
  assert.equal(model.typeaheadIndex(labels, [false, true, false, false], 'c', 0), 3);
  assert.equal(model.typeaheadIndex(labels, [false, false, false, false], 'pa', -1), 2);
  assert.equal(model.typeaheadIndex(labels, [false, false, false, false], 'z', 0), -1);
});

test('dock sash clamps between the dock and editor minimums with fine, coarse and end-stop keys', () => {
  const bounds = dockBounds(600, 100, 200);
  assert.deepEqual(bounds, {min: 100, max: 400});
  assert.deepEqual(dockBounds(150, 100, 200), {min: 0, max: 0});
  assert.equal(clampDock(1000, bounds), 400);
  assert.equal(dockKeySize('ArrowUp', 200, bounds, false, false), 208);
  assert.equal(dockKeySize('ArrowDown', 200, bounds, true, false), 168);
  assert.equal(dockKeySize('ArrowRight', 200, bounds, false, true), 208);
  assert.equal(dockKeySize('Home', 200, bounds, false, false), 100);
  assert.equal(dockKeySize('End', 200, bounds, false, false), 400);
  assert.equal(dockKeySize('Tab', 200, bounds, false, false), undefined);
});

test('quick pick filtering matches every term across label, description and keywords', () => {
  const items = [{id: 0, label: 'Open File', keywords: ['editor']}, {id: 1, label: 'Toggle Panel', description: 'layout'},
    {id: 2, label: 'Open Folder', disabled: true}];
  assert.deepEqual(model.filterQuickPick(items, '').map(i => i.id), [0, 1, 2]);
  assert.deepEqual(model.filterQuickPick(items, 'open').map(i => i.id), [0, 2]);
  assert.deepEqual(model.filterQuickPick(items, 'open editor').map(i => i.id), [0]);
  assert.deepEqual(model.filterQuickPick(items, 'layout').map(i => i.id), [1]);
  assert.deepEqual(model.filterQuickPick(items, 'nothing'), []);
});

test('status tone and activity overflow capacity', () => {
  assert.equal(model.statusTone([undefined, 'progress', 'warning']), 'warning');
  assert.equal(model.statusTone(['error', 'warning']), 'error');
  assert.equal(model.statusTone([]), 'default');
  assert.equal(model.activityCapacity(480, 48, 8), 8);
  assert.equal(model.activityCapacity(240, 48, 8), 4);
  assert.equal(model.activityCapacity(0, 48, 3), 0);
});

test('Tier-1 containers render accessible workbench semantics on the server', () => {
  const titleBar = h(api.TitleBar, {title: 'GUI3 — main.ts', commandLabel: 'Search GUI3',
    layoutToggles: [{id: 0, label: 'Toggle Primary Side Bar', pressed: true}, {id: 1, label: 'Toggle Panel', pressed: false}]});
  const activity = h(api.ActivityBar, {items: [{id: 0, label: 'Explorer'}, {id: 1, label: 'Search', badge: 3}], activeId: 0, onActivate() {}, capacity: 2});
  const status = h(api.StatusBar, {items: [
    {id: 0, label: 'main', align: 'start', actionable: true},
    {id: 1, label: 'Indexing', align: 'start', tone: 'progress'},
    {id: 2, label: '2 errors', align: 'end', tone: 'error', actionable: true}]});
  const editor = h(api.EditorGroupContainer, {tabs: [{id: 0, label: 'main.ts', dirty: true}, {id: 1, label: 'README.md', pinned: true}],
    activeId: 0, onActivate() {}, onClose() {}, onTogglePin() {}, onSplit() {}, renderEditor: tab => 'Editor ' + tab.label});
  const panel = h(api.DockPanel, {views: [{id: 0, label: 'Problems', badge: 2, content: 'No problems'}, {id: 1, label: 'Terminal', content: '$'}],
    defaultActiveId: 0, defaultSize: 9999, containerSize: 600, minSize: 100, minEditorSize: 200});
  const html = renderToStaticMarkup(h(api.WorkbenchShell, {label: 'GUI3 workbench', layout: 'wide', titleBar, activityBar: activity,
    primarySidebar: 'Explorer view', secondarySidebar: 'Outline', secondarySidebarVisible: true, editor, panel, statusBar: status}));
  for (const fragment of ['aria-roledescription="workbench"', 'data-layout="wide"', 'data-workbench-part="title"',
    'data-workbench-part="activity"', 'data-workbench-part="primary"', 'data-workbench-part="editor"',
    'data-workbench-part="secondary"', 'data-workbench-part="panel"', 'data-workbench-part="status"',
    'aria-label="Layout controls"', 'aria-pressed="true"', 'aria-label="Search, 3"', 'role="tablist"',
    'aria-description="modified"', 'aria-label="Close main.ts"', 'aria-label="Split editor right"',
    'aria-valuenow="400"', 'aria-valuemax="400"', 'data-tone="error"', 'class="g3-status-spinner"',
    'Editor main.ts', 'No problems']) assert.ok(html.includes(fragment), fragment);
  // The pinned tab sorts first and cannot be closed from its tab.
  assert.ok(html.indexOf('README.md') < html.indexOf('main.ts</button>'));
  assert.ok(!html.includes('aria-label="Close README.md"'));
});

test('compact shell turns the primary side bar into an overlay and empty editor groups show the empty state', () => {
  const html = renderToStaticMarkup(h(api.WorkbenchShell, {label: 'Compact', layout: 'compact', primarySidebar: 'Explorer',
    editor: h(api.EditorGroupContainer, {tabs: [], activeId: null, onActivate() {}, renderEditor: () => null})}));
  assert.ok(html.includes('data-primary="overlay"'));
  assert.ok(html.includes('No editor is open.'));
  assert.ok(html.includes('data-empty="true"'));
  const hidden = renderToStaticMarkup(h(api.WorkbenchShell, {label: 'Compact', layout: 'compact', primarySidebar: 'Explorer',
    primarySidebarVisible: false, editor: 'x'}));
  assert.ok(hidden.includes('data-primary="hidden"'));
});

test('overlay containers stay closed on the server and the menu bar renders a roving menubar', () => {
  assert.equal(renderToStaticMarkup(h(api.ContextMenu, {open: false, label: 'Edit', items: [], opener: null, onSelect() {}, onClose() {}})), '');
  assert.equal(renderToStaticMarkup(h(api.QuickPick, {open: false, items: [], triggerRef: {current: null}, onClose() {}, onAccept() {}})), '');
  const bar = renderToStaticMarkup(h(api.MenuBar, {menus: [{id: 0, label: 'File', items: []}, {id: 1, label: 'Edit', items: []}], onSelect() {}}));
  assert.ok(bar.includes('role="menubar"'));
  assert.equal((bar.match(/tabindex="0"/g) ?? []).length, 1);
  assert.equal((bar.match(/aria-haspopup="menu"/g) ?? []).length, 2);
});
