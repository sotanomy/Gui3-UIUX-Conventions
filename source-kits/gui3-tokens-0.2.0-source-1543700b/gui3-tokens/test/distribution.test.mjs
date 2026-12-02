import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { tokenNames } from '@gui3/tokens';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const [css, types, registryText, packageText, geometryText, paletteText] = await Promise.all([
  'dist/tokens.css','dist/index.d.ts','registry/tokens.registry.json','package.json',
  'tokens/geometry.dtcg.json','tokens/palette.dtcg.json',
].map(read));
const { tokens } = JSON.parse(registryText);
const manifest = JSON.parse(packageText);
const sources = [JSON.parse(geometryText), JSON.parse(paletteText)];
const authoredNames = sources.flatMap(input => Object.entries(input)
  .filter(([group]) => !group.startsWith('$')).flatMap(([,entries]) => Object.keys(entries))).sort();
const stylesheet = css.replace(/\/\*[\s\S]*?\*\//g,'');
const declarations = Array.from(stylesheet.matchAll(/^\s*(--gui3-[\w-]+):\s*([^;]+);\s*$/gm), m => [m[1],m[2]]);
const leafBlocks = Array.from(stylesheet.matchAll(/([^{}]+)\{([^{}]*)\}/g), m => ({
  selector: m[1].trim(), body: m[2],
}));
const exportsByGroup = { shell:5, layout:22, icon:3, type:6, density:6, motion:3, layer:7, palette:42 };
const namesOf = iterable => [...new Set(iterable)].sort();

test('DTCG, public CSS, sorted ESM names, declarations and registry export identical roles', () => {
  const counts = {};
  for (const token of tokens) counts[token.group] = (counts[token.group] || 0) + 1;
  assert.deepEqual(counts, exportsByGroup);
  assert.equal(authoredNames.length, 94);
  const cssNames = namesOf(declarations.map(([name]) => name.slice('--gui3-'.length)));
  const union = types.match(/export type TokenName =([\s\S]+?);/)[1];
  const typeNames = [...union.matchAll(/"([a-z][a-z0-9-]*)"/g)].map(match => match[1]);
  for (const names of [cssNames, typeNames, tokenNames, tokens.map(t => t.name).sort()]) {
    assert.deepEqual([...names], authoredNames);
  }
  const base = leafBlocks[0];
  assert.equal(base.selector, '.gui3-root');
  const baseNames = [...base.body.matchAll(/--gui3-([a-z][a-z0-9-]*):/g)].map(m => m[1]).sort();
  assert.deepEqual(baseNames, authoredNames);
  assert.deepEqual(manifest.sideEffects, ['**/*.css']);
  for (const kind of ['dependencies','peerDependencies','optionalDependencies']) {
    assert.deepEqual(Object.keys(manifest[kind] || {}), []);
  }
  assert.equal(manifest.exports['.'].types, './dist/index.d.ts');
  assert.equal(manifest.exports['.'].default, './dist/index.mjs');
  assert.equal(manifest.exports['./registry'], manifest.exports['./registry/tokens.registry.json']);
});

test('every selector targets the GUI3 root and every CSS declaration is owned by the package', () => {
  // The compiler emits a flat rule vocabulary with two media wrappers. Splitting at
  // top-level commas keeps comma-separated arguments of a :where(...) intact.
  const allowedSelector = /^(?:\.gui3-root(?:\.gui3-root|\[data-gui3-(?:theme|density|chrome|tabs)="[a-z-]+"\])?|(?::where\(\.[\w-]+, \.[\w-]+\) )?\.gui3-root:not\(\[data-gui3-theme\]\)(?::where\(\.[\w-]+, \.[\w-]+\))?)$/;
  const headers = [...stylesheet.matchAll(/([^{}]+)\{/g)].map(m => m[1].trim());
  for (const header of headers) {
    if (header.startsWith('@')) {
      assert.ok(['@media (forced-colors: active)', '@media (prefers-reduced-motion: reduce)'].includes(header), header);
      continue;
    }
    for (const selector of header.split(/,(?![^()]*\))/)) assert.match(selector.trim(), allowedSelector);
  }
  for (const {body} of leafBlocks) {
    for (const decl of body.trim().split(';').map(s => s.trim()).filter(Boolean)) {
      assert.match(decl, /^(?:color-scheme|--gui3-[\w-]+):/);
    }
  }
  assert.doesNotMatch(css, /@import\b|url\(/);
});

test('all host mappings take precedence inside the relevant theme blocks', () => {
  const themeBlocks = {
    light: leafBlocks[0],
    dark: leafBlocks.find(b => b.selector.startsWith('.gui3-root[data-gui3-theme="dark"]')),
    hcDark: leafBlocks.find(b => b.selector.startsWith('.gui3-root[data-gui3-theme="hc-dark"]')),
    hcLight: leafBlocks.find(b => b.selector.startsWith('.gui3-root[data-gui3-theme="hc-light"]')),
  };
  const typography = tokens.filter(t => t.group === 'type' && t.host.length);
  assert.deepEqual(typography.map(t => t.name).sort(), ['font-mono','font-size','font-size-small','font-size-status','font-ui']);
  assert.equal(tokens.filter(t => t.type === 'color' && t.host.length).length, 42);
  const coreMappings = {
    'font-mono':['editor-font-family'], 'font-ui':['font-family'], 'font-size':['font-size'],
    'font-size-small':['fontSize-label1'], 'font-size-status':['fontSize-label1'],
    'sidebar-fg':['sideBar-foreground','foreground'], 'border':['contrastBorder','panel-border'],
    'input-border':['contrastBorder','input-border'], 'widget-border':['contrastBorder','widget-border'],
    'selection-bg':['list-activeSelectionBackground'], 'activity-bg':['activityBar-background'],
    'status-focus-ring':['statusBar-focusBorder','focusBorder'],
  };
  for (const [name,hosts] of Object.entries(coreMappings)) {
    assert.deepEqual(tokens.find(t => t.name === name).host, hosts.map(h => '--vscode-' + h));
  }
  for (const role of tokens.filter(t => t.host.length)) {
    const modes = role.type === 'color' ? Object.keys(themeBlocks) : ['light'];
    for (const mode of modes) {
      const expected = role.host.reduceRight((next,host) => 'var(' + host + ', ' + next + ')', role.modes[mode] ?? role.fallback);
      assert.ok(themeBlocks[mode].body.includes(role.css + ': ' + expected + ';'), role.name + ' / ' + mode);
    }
  }
});

test('uncompressed and compressed payload and variable fallback depth stay inside their budgets', t => {
  const bytes = Buffer.byteLength(css);
  const gzip = gzipSync(css,{level:9}).length;
  assert.ok(bytes <= 20_000, bytes + ' CSS bytes');
  assert.ok(gzip <= 4_000, gzip + ' gzip bytes');
  const hostDepth = Math.max(...declarations.map(([,value]) => (value.match(/var\(--vscode-/g) || []).length));
  assert.ok(hostDepth <= 2);
  const valuesByName = new Map();
  for (const [name,value] of declarations) {
    if (!valuesByName.has(name)) valuesByName.set(name,[]);
    valuesByName.get(name).push(value);
  }
  // Include both branches of external fallback chains and follow GUI3-to-GUI3
  // references such as elevation -> shadow color -> host widget shadow.
  function chainDepth(name, seen = new Set()) {
    assert.ok(!seen.has(name), 'Custom property cycle at ' + name);
    const nextSeen = new Set(seen).add(name);
    const values = valuesByName.get(name);
    assert.ok(values?.length, 'Missing declaration ' + name);
    return Math.max(...values.map(value => {
      const names = [...value.matchAll(/var\((--[\w-]+)/g)].map(m => m[1]);
      return names.length + Math.max(0,...names.filter(n => n.startsWith('--gui3-')).map(n => chainDepth(n,nextSeen)));
    }));
  }
  const totalDepth = Math.max(...[...valuesByName.keys()].map(name => chainDepth(name)));
  assert.ok(totalDepth <= 3, 'Reference chain exceeds 3 hops: ' + totalDepth);
  t.diagnostic(`CSS ${bytes}/20000 bytes, gzip -9 ${gzip}/4000 bytes, max host chain ${hostDepth}/2 and transitive chain ${totalDepth}/3.`);
});
