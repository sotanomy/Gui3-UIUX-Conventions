import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ESLint } from 'eslint';
import stylelint from 'stylelint';
import config from '../src/eslint-config.mjs';
import { styleConfig } from '../src/stylelint-config.mjs';
import { loadRegistries } from '../src/registry.mjs';

const workspace = mkdtempSync(join(tmpdir(), 'gui3-rules-'));
after(() => rmSync(workspace, {recursive:true,force:true}));
const write = (path, data) => writeFileSync(path, JSON.stringify(data));
write(join(workspace, 'package.json'), {name:'consumer'});
const tokens = join(workspace, 'tokens.json'), icons = join(workspace, 'icons.json');
write(tokens,{tokens:[{css:'--gui3-fg'}, {css:'--gui3-old',deprecated:true,replacement:'--gui3-fg'}]});
write(icons,{icons:[{slug:'search'}, {slug:'old',deprecated:true,replacedBy:'search'}]});
const options = {tokens, icons, cwd:workspace};
const engine = new ESLint({cwd:workspace, overrideConfigFile:true,overrideConfig:[...config,{settings:{gui3:options}}]});
const lintJS = async (code,file='view.tsx') => (await engine.lintText(code,{filePath:join(workspace,file)}))[0].messages;
const lintCSS = async (code,file='view.css') => (await stylelint.lint({code,codeFilename:join(workspace,file),config:styleConfig(options)})).results[0].warnings;
const ids = rows => rows.map(row=>row.ruleId || row.rule);

test('N01,N02,N03 pinned contracts resolve offline', () => {
  const data = loadRegistries(workspace);
  assert.equal(data.tokens.size,100); assert.equal(data.icons.size,1300);
  assert.ok(data.tokens.has('--gui3-row-height'));
  for (const slug of ['register-database','systemrdl-spec','sort-precedence']) assert.ok(data.icons.has(slug));
});
test('invalid explicit registry is an error', () => {
  const path = join(workspace, 'bad.json');
  write(path,{});
  assert.throws(()=>loadRegistries(workspace,{icons:path}), /No icon entries/);
  assert.throws(()=>loadRegistries(workspace,{icons:join(workspace,'absent.json')}), /ENOENT/);
});
test('live installed registries take precedence over snapshots', () => {
  const root = join(workspace,'live');
  for (const [name, data, exp] of [
    ['tokens',{tokens:[{css:'--gui3-live'}]},'./registry'],
    ['icons-meta',{icons:[{slug:'live-icon'}]},'./registry'],
    ['standards',{version:'test',tableToolbar:{glyphs:{test:'live-icon'}},iconAtlas:{placements:{}}},'./workbench.json']
  ]) {
    const path=join(root,'node_modules','@gui3',name);
    mkdirSync(path,{recursive:true}); write(join(path,'package.json'),{name:'@gui3/'+name,exports:{[exp]:'./registry.json'}});
    write(join(path,'registry.json'),data);
  }
  const live=loadRegistries(root);
  assert.deepEqual([...live.tokens.keys()],['--gui3-live']); assert.deepEqual([...live.icons.keys()],['live-icon']);
});
test('ESLint normal TSX entry: alias, typed expression, conditional icon, deprecation', async () => {
  const rows=await lintJS(`import { Icon as Glyph } from '@gui3/ux-core';
    const name: string = 'search';
    const good = <Glyph name={name} />;
    const bad = <Glyph name={condition ? 'old' : 'not-in-registry'} />;`);
  assert.deepEqual(rows.map(row=>row.messageId), ['deprecated','unknown']);
  assert.deepEqual(rows.map(row=>row.line), [4,4]);
});
test('ThemeIcon constructor, aliases, formatted IDs and N05 conversion', async () => {
  const rows=await lintJS(`import { ThemeIcon as T } from 'vscode';
    import { toThemeIcon as make } from '@gui3/ux-core';
    new T('unknown'); T.fromId('old'); T.fromString('$(search~spin)'); make('typo');`);
  assert.deepEqual(rows.map(row=>row.messageId),['unknown','deprecated','unknown']);
});
test('dynamic slugs need a validated use or a typed registry union', async () => {
  const rows=await lintJS(`import { isIconName as known } from '@gui3/ux-core';
    const condition = true; let id = input;
    const a = known(id) && <Icon name={id}/>;
    const b = known(id) ? <Icon name={id}/> : null;
    const c = <Icon name={condition ? 'search' : id}/>;
    const d = <Icon name={id}/>;
    if (known(id)) { id = other; const e = <Icon name={id}/>; }`);
  assert.deepEqual(rows.map(row=>row.line), [5,6,7]);
  assert.ok(rows.every(row=>row.messageId==='dynamic'));
});
test('scope-sensitive body portal and private host imports', async () => {
  const rows=await lintJS(`import {createPortal as mount} from 'react-dom';
    const doc = document; const body = doc.body; mount(view, body);
    const {body: target} = globalThis.document; mount(view, target);
    mount(view, window.document['body']); mount(view, condition ? trigger.ownerDocument.body : document.body);
    function safe(document){ const doc = document; mount(view, doc.body); }
    mount(view, trigger.ownerDocument.body);
    export {x} from 'vs/workbench/actions'; const p=import('vs/platform/registry');
    require('vs/base/common'); require('vscode');`);
  assert.equal(ids(rows).filter(x=>x==='gui3/owner-document-portal').length,4);
  assert.equal(ids(rows).filter(x=>x==='gui3/public-host-imports').length,3);
});
test('raw button, React.createElement and JSX factories reject direct consumers', async () => {
  const rows=await lintJS("const a=<button/>;React.createElement('button');jsx('button',{}); const b=<Button/>;");
  assert.deepEqual(ids(rows),Array(3).fill('gui3/primitive-button'));
});
test('only N06 and exact N05 BasePressable implementation own the native button', async () => {
  for (const [dir,id,name] of [['primitive','N06','@gui3/primitives'],['core','N05','@gui3/ux-core']]) {
    mkdirSync(join(workspace,dir,'src'),{recursive:true});
    write(join(workspace,dir,'package.json'),{name});
    write(join(workspace,dir,'node.graph.json'),{id,package:name});
  }
  assert.deepEqual(await lintJS("h.createElement('button')", 'primitive/src/Button.js'), []);
  assert.deepEqual(await lintJS("h.createElement('button')", 'core/src/BasePressable.js'), []);
  assert.deepEqual(ids(await lintJS("h.createElement('button')", 'core/src/Button.js')),['gui3/primitive-button']);
  assert.deepEqual(ids(await lintJS("h.createElement('button')", 'src/BasePressable.js')),['gui3/primitive-button']);
});
test('CSS grammar checks nested values while preserving quoted strings, comments, URLs and identifiers', async () => {
  const rows=await lintCSS(`.gui3-root .item {
    color: rgba(1,1,1,0.4); outline: 1px solid #efefef;
    margin: calc(var(--gui3-fg) + -2.5px);
    background-image: url("#abcd"); content: "8px #fff"; /* #f00 */
  }`);
  assert.equal(rows.length,4); assert.ok(rows.every(row=>row.rule==='gui3/no-raw-values'));
});
test('exact token registry lint, location and deprecated warning severity', async () => {
  const rows=await lintCSS('.gui3-root { color: var(--gui3-fg, var(--gui3-old)); gap: var(--gui3-typo) }');
  const warning=rows.find(row=>row.severity==='warning');
  assert.equal(warning.rule,'gui3/deprecated-token');assert.match(warning.text,/Use --gui3-fg/);
  assert.equal(warning.column,40);
  assert.deepEqual(ids(rows).sort(),['gui3/deprecated-token','gui3/known-token']);
});
test('every selector branch stays inside the GUI3 root, including CSS nesting', async () => {
  const good='.gui3-root, :where(.gui3-root, .gui3-root.app) { & .item, .other { color: inherit } } @media print { .gui3-root .a + .b { color: inherit } } @keyframes pulse { from {opacity:0} to {opacity:1} }';
  assert.deepEqual(await lintCSS(good), []);
  const bad='*, body, :root, .gui3-root-fake, [data-x=".gui3-root"], :not(.gui3-root), :is(.gui3-root,.outside), .gui3-root + .outside {color:inherit} .gui3-root { & + .next {opacity:0} }';
  const rows=await lintCSS(bad);
  assert.equal(rows.length,9); assert.ok(rows.every(row=>row.rule==='gui3/root-scope'));
});
test('N03 generated token CSS exemption requires package identity and exact file', async () => {
  const root=join(workspace,'tokens-package'); mkdirSync(root);
  write(join(root,'package.json'),{name:'@gui3/tokens'});write(join(root,'node.graph.json'),{id:'N03',package:'@gui3/tokens'});
  const raw='.gui3-root { --gui3-fg: #eee }';
  assert.deepEqual(await lintCSS(raw,'tokens-package/dist/tokens.css'),[]);
  assert.deepEqual(ids(await lintCSS(raw,'tokens-package/examples/demo.css')),['gui3/no-raw-values']);
  assert.deepEqual(ids(await lintCSS(raw,'dist/tokens.css')),['gui3/no-raw-values']);
});

test('geometric media and container conditions reject px without suggesting invalid var() syntax', async () => {
  const css = '@media (min-width: 531px) { .gui3-root {opacity:1} } @container pane (430px<inline-size<=540px) { .gui3-root {opacity:1} }';
  const failures = await lintCSS(css);
  assert.equal(failures.length,3);
  assert.ok(failures.every(row=>row.rule==='gui3/no-raw-values' && row.text.includes('em breakpoint')));
  for (const hit of failures) assert.match(css.slice(hit.column-1), /^\d+px/);
  const valid = '@media (min-width: 33.125em) and (prefers-reduced-motion: reduce) { .gui3-root {opacity:1} } @media (--pane-wide) { .gui3-root {opacity:1} } @container style(--label: "531px") { .gui3-root {opacity:1} }';
  assert.deepEqual(await lintCSS(valid), []);
});
