import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Icon, createIconAdapter, iconNameById, isIconName, fromThemeIcon, toThemeIcon } from '../src/Icon.js';
import { CommercialIcon } from '../src/commercial-icons.js';
import { commercialPaths } from '../src/icon-data/commercial-paths.js';
import { atlasNames } from '../src/icon-data/names.js';
import { workbenchPaths } from '../src/icon-data/workbench-paths.js';

const render = (Component, props) => renderToStaticMarkup(createElement(Component, props));

test('all eight N01 command IDs render unchanged currentColor SVG paths without a font or network', () => {
  assert.deepEqual(Object.keys(workbenchPaths).sort(), ['copy','ellipsis','filter','inspect','list-tree','search','settings','sort-precedence']);
  for (const [name, path] of Object.entries(workbenchPaths)) {
    const svg = render(Icon, {name});
    assert.ok(svg.includes('d="' + path + '"'));
    assert.match(svg, /viewBox="0 0 1200 1200"/);
    assert.match(svg, /fill="currentColor"/);
    assert.match(svg, /aria-hidden="true"/);
    assert.match(svg, /focusable="false"/);
    assert.doesNotMatch(svg, /aria-label=|href=/);
  }
});

test('semantic labels and dimensions preserve the meaning of the control', () => {
  const svg = render(Icon, {name:'inspect', size:'activity', label:'  Inspect signal  '});
  assert.match(svg, /role="img"/);
  assert.match(svg, /aria-label="Inspect signal"/);
  assert.doesNotMatch(svg, /aria-hidden/);
  assert.match(svg, /--gui3-activity-icon-size/);
  assert.match(render(Icon, {name:'copy', size:20}), /width="20"/);
  assert.throws(() => render(Icon, {name:'copy', label:'  '}), /nonblank/);
  assert.throws(() => render(Icon, {name:'copy', size:13}), /size/);
});

test('the optional atlas includes every commercial-OSS name and preserves the intentionally blank glyph', () => {
  // Independent digests of the upstream sequence and the public tier's slug → SVG path mapping.
  const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
  assert.equal(digest(atlasNames), '7277a81619cd06fa98fba5f93cb141cdc48ef7def50430083761e0ec33c9dd50');
  assert.equal(digest(commercialPaths), 'eb6cc2df3ec9440de47db822951f2b9832253897bf10d895c3a152567534ee2b');
  assert.equal(Object.keys(commercialPaths).length, 1228);
  assert.equal(atlasNames.length, 1300);
  assert.equal(new Set(atlasNames).size, atlasNames.length);
  assert.equal(Object.hasOwn(commercialPaths,'marvell'), false);
  for (const [name,path] of Object.entries(commercialPaths)) {
    const svg = render(CommercialIcon, {name});
    assert.ok(name === 'blank' ? !svg.includes('<path') : svg.includes('d="' + path + '"'), name);
  }
  assert.equal(iconNameById(1236), 'register-database');
  assert.equal(iconNameById(1239), 'systemrdl-spec');
  assert.equal(iconNameById(1238), 'address-map-table');
  assert.equal(iconNameById(-1), undefined);
  assert.equal(iconNameById(1300), undefined);
  assert.equal(iconNameById('0'), undefined);
  assert.equal(createHash('sha256').update(commercialPaths['register-database']).digest('hex'), 'c970d12c18f432fbfb07c01f2f381f7b1efedcf610838a13a2e7397f8b0b198d');
  assert.throws(() => render(CommercialIcon, {name:'marvell'}), /no vector/);
});

test('host subsets bind a stable typed map and fail explicitly for unavailable vectors', () => {
  const mutable = { search: workbenchPaths.search };
  const SearchIcon = createIconAdapter(mutable);
  const markup = render(SearchIcon, { name: 'search' });
  mutable.search = '';
  assert.equal(render(SearchIcon, {name: 'search'}), markup);
  assert.throws(() => render(Icon, {name:'register-database'}), /no vector/);
  assert.throws(() => render(SearchIcon, {name:'constructor'}), /no vector/);
  assert.throws(() => createIconAdapter({typo:'M0 0'}), /Unknown/);
  assert.throws(() => createIconAdapter({search:' '}), /Missing/);
  assert.match(render(createIconAdapter({marvell:'M0 0'}), {name:'marvell'}), /d="M0 0"/);
});

test('Code-OSS ThemeIcon bridge validates all canonical IDs and supports an actual host constructor', () => {
  class ThemeIcon { constructor(id) { this.id = id; } }
  for (const name of ['copy', 'chip', 'marvell']) {
    assert.equal(isIconName(name), true);
    assert.deepEqual(toThemeIcon(name), {id:name});
    const host = toThemeIcon(name, id => new ThemeIcon(id));
    assert.ok(host instanceof ThemeIcon);
    assert.equal(fromThemeIcon(host), name);
  }
  for (const id of ['typo', 'constructor', 'toString', '$(copy)', 'loading~spin', undefined]) {
    assert.equal(isIconName(id), false);
    assert.equal(fromThemeIcon({id}), undefined);
  }
  assert.equal(fromThemeIcon(null), undefined);
  assert.throws(() => toThemeIcon('typo'), /Unknown/);
});
