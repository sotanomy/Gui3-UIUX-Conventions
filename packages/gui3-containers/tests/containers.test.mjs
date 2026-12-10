import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import * as api from '../dist/index.js';
import { toolbarMode } from '../dist/Toolbar.js';
import { fitSize, keyboardSize, paneBounds } from '../dist/pane-model.js';

test('bounds reserve the sash and content at 320px; layout survives smaller parents', () => {
  assert.deepEqual(paneBounds(320, 6, 170, 24, Infinity), {min:170, max:290});
  assert.deepEqual(paneBounds(140, 6, 170, 44, 600), {min:90, max:90});
  assert.deepEqual(paneBounds(0, 6, 170, 44, 600), {min:0, max:0});
  assert.equal(fitSize(252.6, {min:170, max:300}),253);
});
test('keyboard supports fine and coarse steps, end stops and logical right-to-left resizing', () => {
  const b = {min:170,max:400};
  assert.equal(keyboardSize('ArrowLeft',200,b,false,false),192);
  assert.equal(keyboardSize('ArrowLeft',200,b,true,true),232);
  assert.equal(keyboardSize('ArrowRight',175,b,true,true),170);
  assert.equal(keyboardSize('Home',200,b,false,false),170);
  assert.equal(keyboardSize('End',200,b,false,false),400);
  assert.equal(keyboardSize('PageDown',200,b,false,false),undefined);
});
test('action labels respond at exact container boundaries', () => {
  assert.deepEqual([736,735,531,530,320].map(toolbarMode),['full','short','short','icons','icons']);
});
test('registry names match public exports, package 0.13.0 metadata and the action bar alias', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
  const manifest = JSON.parse(readFileSync(new URL('../registry/containers.registry.json', import.meta.url)));
  assert.equal(pkg.name, '@gui3/containers');
  assert.equal(pkg.version, '0.13.0');
  assert.equal(manifest.package, pkg.name);
  assert.equal(manifest.version, pkg.version);
  assert.deepEqual(Object.keys(pkg.exports).sort(), [
    '.',
    './package.json',
    './registry',
    './registry/containers.registry.json',
    './styles.css'
  ]);
  assert.equal(manifest.entries.length, 29);
  assert.deepEqual(Object.keys(api).sort(), manifest.entries.flatMap(e=>[e.name, ...(e.members ?? [])]).sort());
  assert.equal(api.Toolbar, api.ActionBar);
});
test('packed workbench semantics render on the server without a window', () => {
  const toolbar = createElement(api.Toolbar, {label:'Register actions', actions:[
    {id:1,label:'Find register',shortLabel:'Find',icon:'search',badge:0},
    {id:2,label:'Filter registers',icon:'filter',disabled:true}
  ], onCommand() {}});
  const primary = createElement(api.SidebarViewFrame, {title:'Registers',actions:toolbar}, 'Register A');
  const html = renderToStaticMarkup(createElement(api.SplitPane,
    {primaryLabel:'Registers width',primary,defaultSize:220}, 'Properties'));
  for (const attribute of ['aria-label="Register actions"','aria-label="Find register"',
    'role="separator"','aria-orientation="vertical"','aria-controls=','>0</span>','aria-describedby=', 'Properties']) assert.ok(html.includes(attribute), attribute);
});
test('collapsible sections mount hidden bodies, isolate header actions and scope repeated IDs', () => {
  const html = renderToStaticMarkup(createElement('div', null,
    createElement(api.CollapsibleSection, {
      title: 'Capture metadata',
      defaultOpen: false,
      actions: createElement('button', {type: 'button'}, 'Clear filter')
    }, createElement('input', {defaultValue: 'draft-a'})),
    createElement(api.CollapsibleSection, {
      title: 'Capture metadata',
      open: true
    }, createElement('input', {defaultValue: 'draft-b'}))
  ));
  const controls = [...html.matchAll(/aria-controls="([^"]+)"/g)].map(match => match[1]);
  assert.equal(controls.length, 2);
  assert.notEqual(controls[0], controls[1]);
  assert.ok(html.includes(`id="${controls[0]}" hidden=""`), 'collapsed section keeps mounted hidden panel');
  assert.ok(html.includes('value="draft-a"'), 'collapsed section retains mounted child markup');
  assert.ok(html.includes(`id="${controls[1]}"`), 'controlled open section links its panel');
  assert.ok(!html.includes(`id="${controls[1]}" hidden`), 'controlled open section exposes panel');
  assert.ok(html.includes('</h3><button type="button">Clear filter</button></header>'), 'header action sits beside heading');
});
