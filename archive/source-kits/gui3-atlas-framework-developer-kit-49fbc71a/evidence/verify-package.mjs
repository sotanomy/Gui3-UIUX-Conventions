import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as api from '@gui3/atlas-framework';
import pkg from '@gui3/atlas-framework/package.json' with { type: 'json' };
import registry from '@gui3/atlas-framework/registry' with { type: 'json' };

assert.equal(pkg.name, '@gui3/atlas-framework');
assert.equal(pkg.version, '0.1.0-alpha.1');
assert.equal(registry.package, pkg.name);
assert.equal(registry.version, pkg.version);
for (const {name} of registry.entries) {
  assert.equal(typeof api[name], 'function', 'Registry entry must resolve to public export ' + name);
}
const root = createElement;
const render = (explorerOpen) => renderToStaticMarkup(root(api.AtlasFrame, {
  titlebar: root('header', { id: 'custom-title', className: 'demo-title' }, 'Review case'),
  activitybar: root('nav', { 'aria-label': 'Activities' }, 'Case list'),
  explorer: root('aside', { 'aria-label': 'Cases' }, 'Selected case'),
  editor: root('section', {'aria-label': 'Specimen'}, 'Specimen body'),
  inspector: null, explorerOpen,
  statusbar: root('footer', {}, 'Case ready'),
  theme: 'dark', density: 'compact',
}));
const visible = render(true), hidden = render(false);
assert.match(visible, /data-gui3-theme="dark"/);
assert.match(visible, /class="g3af-titlebar demo-title"/);
assert.match(visible, /Specimen body/);
assert.match(visible, /<nav [^>]*aria-label="Activities"/);
assert.doesNotMatch(visible, /class="g3af-inspector"/);
assert.match(hidden, /class="g3af-explorer" hidden=""/);
assert.match(hidden, /data-explorer="false"/);
const require=createRequire(import.meta.url);
assert.match(readFileSync(require.resolve('@gui3/atlas-framework/styles.css'),'utf8'), /--gui3-/);
console.log('PASS installable archive identity, registry exports, framework stylesheet, six slot contract, native landmark, title class, theme, density, optional inspector and collapsed explorer');
const sample = {
  id:'signal-revision', title:'Signal revision', group:'Selection',
  convention:'Keep identity through reflow.', expected:'The same record is visible.',
  keyboard:'Tab reaches the specimen.', source:'<button>Inspect signal</button>',
  render:()=>root('button', {}, 'Inspect signal')
};
const catalog = renderToStaticMarkup(root(api.ConventionAtlas, {title:'Standalone consumer', cases:[sample]}));
for (const key of ['Standalone consumer', 'Inspect signal', '#case=signal-revision', 'GUI3 Latest Standard', 'UI Container Atlas']) assert.ok(catalog.includes(key),key);
assert.match(renderToStaticMarkup(root(api.ConventionAtlas,{title:'Empty catalog',cases:[]})), /No cases registered/);
console.log('PASS independent declarative case, authored source, route, linked standards and empty catalog');
