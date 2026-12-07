import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync, readdirSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {records} from './records.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../../..');
const publicIndex = {'@gui3/primitives': 'packages/gui3-primitives/src/index.ts', '@gui3/containers': 'packages/gui3-containers/src/index.ts'};

const EXPECTED = {
  'icon-button': ['ready', 'focused', 'disabled'], 'toggle-button': ['off', 'on', 'restored'],
  'split-button': ['ready', 'menu-open', 'chosen'], combobox: ['closed', 'filtered', 'empty', 'committed'],
  tooltip: ['hidden', 'focused-visible', 'dismissed'], popover: ['closed', 'open', 'returned'],
  tabs: ['first-active', 'second-focused', 'second-active'], 'command-palette': ['open', 'filtered', 'invoked', 'cancelled'],
};

test('A2: 8 records, 26 states, unique stable ids, every state field present', () => {
  assert.equal(records.length, 8);
  assert.equal(records.flatMap(r => r.states).length, 26);
  assert.equal(new Set(records.map(r => r.id)).size, 8);
  for (const r of records) {
    for (const f of ['id', 'title', 'package', 'exportName', 'region', 'tsx', 'source']) assert.ok(r[f] !== undefined && r[f] !== '', `${r.id}.${f}`);
    assert.deepEqual(r.states.map(s => s.id), EXPECTED[r.id], r.id);
    assert.equal(new Set(r.states.map(s => s.id)).size, r.states.length);
    assert.ok(r.region.startsWith('codeoss.'));
    for (const s of r.states) for (const f of ['id', 'selector', 'action', 'expected', 'focusBefore', 'focusAfter']) {
      assert.equal(typeof s[f], 'string', `${r.id}/${s.id}.${f}`);
      assert.ok(s[f].length > 0, `${r.id}/${s.id}.${f}`);
    }
  }
});

test('ids are looked up with === so a numeric 0 is valid', () => {
  const find = (list, id) => list.find(x => x.id === id);
  assert.equal(find([{id: 0, v: 'zero'}, {id: '0', v: 'string'}], 0).v, 'zero');
  assert.equal(find(records, 'tabs').exportName, 'Tabs');
  assert.equal(find(records, 0), undefined);
});

// A4: resolve a public export name by following `export *`, `export {X} from` and `export {X as Y}`.
const stripComments = text => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const sourceFor = (fromFile, spec) => {
  const base = resolve(dirname(fromFile), spec.replace(/\.js$/, ''));
  return ['.ts', '.tsx', '/index.ts'].map(ext => base + ext).find(existsSync);
};
export function resolveExport(file, name, seen = new Set()) {
  if (seen.has(file)) return null;
  seen.add(file);
  const text = stripComments(readFileSync(file, 'utf8'));
  for (const m of text.matchAll(/export\s+(?!type\b)\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/g)) {
    for (const part of m[1].split(',').map(p => p.trim()).filter(Boolean)) {
      if (/^type\s/.test(part)) continue;
      const [orig, alias] = part.split(/\s+as\s+/);
      if ((alias ?? orig) === name) {
        const target = sourceFor(file, m[2]);
        return target ? resolveExport(target, orig, seen) : null;
      }
    }
  }
  const declared = new RegExp(`export\\s+(?:const|function|class)\\s+${name}\\b`);
  if (declared.test(text)) return file;
  for (const m of text.matchAll(/export\s+\*\s+from\s*['"]([^'"]+)['"]/g)) {
    const target = sourceFor(file, m[1]);
    const found = target && resolveExport(target, name, seen);
    if (found) return found;
  }
  return null;
}

test('A4: every record exportName resolves from the package public index and its source', () => {
  for (const r of records) {
    const file = resolveExport(join(root, publicIndex[r.package]), r.exportName);
    assert.ok(file, `${r.exportName} is not exported by ${r.package}`);
    assert.equal(file, join(root, r.source), `${r.exportName} source path`);
    assert.match(r.tsx, new RegExp(`import\\s*\\{[^}]*\\b${r.exportName}\\b[^}]*\\}\\s*from\\s*"${r.package}"`));
    assert.match(r.tsx, new RegExp(`<${r.exportName}\\b`));
  }
});

test('A4 negative: a fake export name and an alias-only miss are rejected', () => {
  const primitives = join(root, publicIndex['@gui3/primitives']);
  assert.equal(resolveExport(primitives, 'NotARealWorkbenchComponent'), null);
  assert.equal(resolveExport(join(root, publicIndex['@gui3/containers']), 'IconButton'), null);
  assert.ok(resolveExport(join(root, publicIndex['@gui3/primitives']), 'IconButton'), 'export { X } from chain');
  assert.ok(resolveExport(join(root, publicIndex['@gui3/containers']), 'ActionBar'), 'export { X as Y } chain');
});

test('CSS in this cone uses only --vscode-* or --gui3-* tokens (no raw colors or pixel values)', () => {
  const css = readdirSync(here).filter(f => f.endsWith('.css'));
  for (const file of css) {
    const text = stripComments(readFileSync(join(here, file), 'utf8'));
    assert.doesNotMatch(text, /#[0-9a-fA-F]{3,8}\b/, `${file} raw color`);
    assert.doesNotMatch(text, /\b(?:rgb|rgba|hsl|hsla)\(/, `${file} raw color function`);
    assert.doesNotMatch(text, /\d(?:px)\b/, `${file} pixel value`);
    for (const m of text.matchAll(/var\(\s*(--[\w-]+)/g)) assert.match(m[1], /^--(?:vscode|gui3)-/, `${file} token ${m[1]}`);
  }
});
