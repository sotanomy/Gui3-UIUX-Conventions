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
const exportsByGroup = { shell:5, layout:27, icon:3, type:7, density:6, motion:4, layer:7, palette:47 };
const namesOf = iterable => [...new Set(iterable)].sort();

test('DTCG, public CSS, sorted ESM names, declarations and registry export identical roles', () => {
  const counts = {};
  for (const token of tokens) counts[token.group] = (counts[token.group] || 0) + 1;
  assert.deepEqual(counts, exportsByGroup);
  assert.equal(authoredNames.length, 106);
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
  assert.equal(manifest.exports['./profiles'], './tokens/theme-profiles.json');
  assert.equal(manifest.exports['./registry'], manifest.exports['./registry/tokens.registry.json']);
});

test('every selector targets the GUI3 root and every CSS declaration is owned by the package', () => {
  const root='.gui3-root';
  const auto=root+'[data-gui3-theme="auto"]';
  const inferred=root+':is(:not([data-gui3-theme]), [data-gui3-theme="auto"])';
  const targets=new Set([root,root+root,auto]);
  for (const [attr,values] of Object.entries({theme:['dark','hc-dark','hc-light'],density:['dense','comfortable','touch'],chrome:['compact'],tabs:['compact']})) {
    for (const value of values) targets.add(root+'[data-gui3-'+attr+'="'+value+'"]');
  }
  for (const [classes,scope] of [
    ['.vscode-light, .vs',auto],['.vscode-dark, .vs-dark',inferred],
    ['.vscode-high-contrast, .hc-black',inferred],['.vscode-high-contrast-light, .hc-light',inferred],
  ]) {
    const host=':where('+classes+')';
    targets.add(host+' '+scope); targets.add(scope+host);
  }
  const headers = [...stylesheet.matchAll(/([^{}]+)\{/g)].map(m => m[1].trim());
  for (const header of headers) {
    if (header.startsWith('@')) {
      assert.ok(['@media (forced-colors: active)', '@media (prefers-reduced-motion: reduce)', '@media (prefers-color-scheme: dark)'].includes(header), header);
      continue;
    }
    for (const selector of header.split(',\n')) assert.ok(targets.has(selector.trim()),selector);
  }
  for (const {body} of leafBlocks) {
    for (const decl of body.trim().split(';').map(s => s.trim()).filter(Boolean)) {
      assert.match(decl, /^(?:color-scheme|--(?:gui3-|_g-)[\w-]+):/);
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
  assert.equal(tokens.filter(t => t.type === 'color' && t.host.length).length, 47);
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
    const baseFallback = role.type === 'color' ? 'var(--_g-'+role.name+')' : role.fallback;
    const expected = role.host.reduceRight((next,host) => 'var(' + host + ', ' + next + ')',baseFallback);
    assert.ok(themeBlocks.light.body.includes(role.css + ': ' + expected + ';'),role.name);
    if (role.type !== 'color') continue;
    for (const [mode,block] of Object.entries(themeBlocks)) {
      assert.ok(block.body.includes('--_g-'+role.name+': '+(role.modes[mode] ?? role.fallback)+';'),role.name+' / '+mode);
    }
  }
});

test('uncompressed and compressed payload and variable fallback depth stay inside their budgets', t => {
  const bytes = Buffer.byteLength(css);
  const gzip = gzipSync(css,{level:9}).length;
  assert.ok(bytes <= 20_000, bytes + ' CSS bytes');
  assert.ok(gzip <= 4_000, gzip + ' gzip bytes');
  const allDecls = [...stylesheet.matchAll(/^\s*(--(?:_g-|gui3-)[\w-]+):\s*([^;]+);\s*$/gm)].map(m=>[m[1],m[2]]);
  const hostDepth = Math.max(...declarations.map(([,value]) => (value.match(/var\(--vscode-/g) || []).length));
  assert.ok(hostDepth <= 2);
  const valuesByName = new Map();
  for (const [name,value] of allDecls) {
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
      return names.length + Math.max(0,...names.filter(n => !n.startsWith('--vscode-')).map(n => chainDepth(n,nextSeen)));
    }));
  }
  const totalDepth = Math.max(...[...valuesByName.keys()].map(name => chainDepth(name)));
  assert.ok(totalDepth <= 3, 'Reference chain exceeds 3 hops: ' + totalDepth);
  t.diagnostic(`CSS ${bytes}/20000 bytes, gzip -9 ${gzip}/4000 bytes, max host chain ${hostDepth}/2 and transitive chain ${totalDepth}/3.`);
});
