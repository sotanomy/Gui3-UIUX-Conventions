import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const [directory, archive] = process.argv.slice(2);
assert.ok(directory, 'Usage: npm run check:atlas -- PATH_TO_UNPACKED_N02 [PATH_TO_SOURCE_ZIP]');
const { tokens, upstream } = JSON.parse(await readFile(new URL('../registry/tokens.registry.json',import.meta.url),'utf8'));
const lock = upstream.iconAtlas;
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
assert.equal((await readFile(resolve(directory,'VERSION'),'utf8')).trim(),lock.version);
if (archive) assert.equal(digest(await readFile(resolve(archive))),lock.archiveSha256,'Wrong source archive');

const files = new Map();
for (const [path,sha] of Object.entries(lock.fileSha256)) {
  const bytes = await readFile(resolve(directory,path));
  assert.equal(digest(bytes),sha,'Upstream file changed: ' + path);
  files.set(path,bytes.toString('utf8'));
}
const dtcg = JSON.parse(files.get(lock.dtcgFile));
const bindings = tokens.filter(t => t.atlasPath || t.atlasFixture);
for (const token of bindings) {
  assert.equal(token.source,lock.source);
  if (token.atlasPath) {
    const leaf = token.atlasPath.split('.').reduce((node,key) => node?.[key],dtcg);
    assert.equal(leaf?.$type,token.type,'Incorrect source or type for ' + token.name);
    const value = leaf.$value;
    const css = token.type === 'fontFamily' ? value.join(', ') : value.value + value.unit;
    assert.equal(css,token.fallback,token.name);
  } else {
    const {file,id,field,excerpt} = token.atlasFixture;
    // N02 parts/states are flat literal objects. Examine only the named object.
    const blocks = files.get(file).match(/\{[^{}]*\}/g) || [];
    const item = blocks.find(block => new RegExp('"?id"?\\s*:\\s*"' + id + '"').test(block));
    assert.ok(item,'Missing fixture item ' + id);
    const value = new RegExp('"?'+field+'"?\\s*:\\s*"([^"]*)"').exec(item)?.[1];
    assert.ok(value?.includes(excerpt),'Missing fixture evidence for ' + token.name);
    assert.equal(excerpt.match(/\b(\d+)px\b/)?.[0],token.fallback,token.name);
  }
}

// The atlas styles are the source of Light+ and Dark+ for the 40 atlas-owned colors.
// Check each original host alias in order, skipping unassigned ("initial") values.
const cssThemes = files.get('src/styles/themes/codeoss-colors.css').split(':root[data-theme="dark"] {');
assert.equal(cssThemes.length,2);
const hostColors = cssThemes.map(sheet => new Map([...sheet.matchAll(/(--vscode-[\w-]+):\s*([^;]+);/g)].map(m => [m[1],m[2].trim()])));
function cssHex(value) {
  if (/^#[a-f\d]{6}$/i.test(value)) return value.toLowerCase();
  const channels = /^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/.exec(value);
  assert.ok(channels,'Unsupported pinned CSS color: ' + value);
  const [r,g,b,a] = channels.slice(1).map(Number);
  return '#' + [r,g,b,...(a===1?[]:[Math.round(a*255)])].map(n=>n.toString(16).padStart(2,'0')).join('');
}
const colors = tokens.filter(t => t.source === lock.source && t.type === 'color');
for (const role of colors) {
  for (const [i,palette] of hostColors.entries()) {
    const literal = role.host.map(key => palette.get(key)).find(value => value && value !== 'initial');
    assert.equal(cssHex(literal),i===0 ? role.fallback : role.modes.dark,role.name);
  }
}
const foundations = files.get('src/styles/foundations.css').replaceAll('"','');
for (const name of ['font-ui','font-mono']) {
  const role = tokens.find(t => t.name === name);
  assert.ok(foundations.includes('font-family: ' + role.fallback.replaceAll('"','') + ';'),name);
}
assert.ok(foundations.includes('--radius: ' + tokens.find(t => t.name === 'radius-widget').fallback + ';'));

const glyph = dtcg.gui3.icon.glyph['register-database'];
assert.equal([...glyph.$value].length,1);
assert.equal(glyph.$value.codePointAt(0),Number(glyph.$extensions.gui3.codepointHex));
const fontCss = files.get('public/fonts/custom-icons.css');
for (const name of dtcg.gui3.icon.fontFamily.$value) assert.ok(fontCss.includes('font-family: "' + name + '";'));
assert.ok(fontCss.includes('.' + glyph.$extensions.gui3.cssClass + '::before'));
console.log('Verified N02 ' + lock.version + ': ' + files.size + ' pinned files, ' + bindings.length +
  ' DTCG/fixture bindings, ' + colors.length * 2 + ' Light+/Dark+ source colors and the font-backed register glyph.' +
  (archive ? ' Source ZIP SHA-256 matched.' : ''));
