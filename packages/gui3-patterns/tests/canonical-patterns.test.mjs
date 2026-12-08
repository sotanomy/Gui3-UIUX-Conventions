// N12 v0.10.0: all 8 canonical patterns render real @gui3/primitives controls and keep ID 0 valid.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as p from '../dist/index.js';

const render = (C, props, ...children) => renderToStaticMarkup(h(C, props, ...children));

test('the package exports exactly the 8 canonical patterns', () => {
  assert.deepEqual([...p.CANONICAL_PATTERNS].sort(), ['DiffViewerShell', 'EmptyState', 'ErrorBoundary', 'FilterBarLayout', 'LogStreamViewer', 'MasterDetail', 'SettingsShell', 'ToastCenter']);
  for (const name of p.CANONICAL_PATTERNS) assert.equal(typeof p[name], 'function', name);
});

test('FilterBarLayout: one toolbar, search and every command; pane breakpoints 735/530', () => {
  const html = render(p.FilterBarLayout, { title: 'Registers', query: '', commands: [{ id: 'filter', label: 'Filter', glyph: 'filter', active: 2 }, { id: 'sort', label: 'Sort', glyph: 'sort-precedence' }], onQuery() {}, onCommand() {} });
  assert.equal((html.match(/role="toolbar"/g) ?? []).length, 1);
  assert.match(html, /type="search"/);
  assert.match(html, /data-command="filter"/);
  assert.equal(p.filterBarMode(736), 'wide');
  assert.equal(p.filterBarMode(735), 'medium');
  assert.equal(p.filterBarMode(530), 'narrow');
});

test('DiffViewerShell: LCS diff and a side-by-side table', () => {
  const lines = p.diffLines('a\nb\nc', 'a\nc\nd');
  assert.deepEqual(lines.map(l => l.kind), ['same', 'removed', 'same', 'added']);
  const html = render(p.DiffViewerShell, { title: 'regs.rdl', before: 'a\nb', after: 'a\nc' });
  assert.match(html, /2 changes/);
  assert.match(html, /data-kind="removed"/);
});

test('LogStreamViewer: entry 0 is shown; level filter and query apply', () => {
  const entries = [{ id: 0, time: 0, level: 'info', source: 'phy', text: 'link up' }, { id: 1, time: 1, level: 'error', source: 'fec', text: 'uncorrectable' }];
  assert.deepEqual(p.filterLog(entries, 'warning', '').map(e => e.id), [1]);
  assert.deepEqual(p.filterLog(entries, 'trace', 'LINK').map(e => e.id), [0]);
  const html = render(p.LogStreamViewer, { title: 'Output', entries });
  assert.match(html, /data-entry-id="0"/);
  assert.match(html, /2 of 2/);
  assert.equal(p.formatLogTime(0), '00:00:00.000');
});

test('SettingsShell: section 0 is selectable and a modified setting offers Reset', () => {
  const html = render(p.SettingsShell, { sections: [{ id: 0, title: 'Editor' }], settings: [{ id: 0, section: 0, key: 'gui3.density', label: 'Density', description: 'Row density', defaultValue: 'compact' }], values: { 0: 'comfortable' }, onChange() {} });
  assert.match(html, /data-section-id="0"/);
  assert.match(html, /aria-selected="true"/);
  assert.match(html, /Reset Density/);
  assert.equal(p.searchSettings([{ id: 0, section: 0, key: 'a.b', label: 'X', description: 'density', defaultValue: '' }], 'DENS').length, 1);
});

test('EmptyState, ErrorBoundary and ToastCenter render named, glyph+word states', () => {
  assert.match(render(p.EmptyState, { title: 'No registers', actionLabel: 'Import', onAction() {} }), /No registers/);
  assert.match(render(p.ErrorBoundary, { region: 'Inspector' }, h('span', null, 'ok')), /ok/);
  const toasts = [{ id: 0, severity: 'error', message: 'Write failed' }];
  const html = render(p.ToastCenter, { toasts, onDismiss() {}, timeoutMs: 0 });
  assert.match(html, /data-toast-id="0"/);
  assert.match(html, /role="alert"/);
  assert.match(html, /<strong>Error<\/strong>/);
  let q = [];
  for (let i = 0; i < 5; i++) q = p.enqueueToast(q, { id: i, severity: i === 0 ? 'error' : 'info', message: String(i) }, 3);
  assert.equal(q.length, 3);
  assert.ok(q.some(t => t.id === 0), 'the error toast with ID 0 is not evicted');
});
