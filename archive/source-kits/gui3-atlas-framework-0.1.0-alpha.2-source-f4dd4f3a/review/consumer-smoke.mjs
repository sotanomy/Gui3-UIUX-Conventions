#!/usr/bin/env node
// A15-OFFLINE portable package check. Requires Node 22+ and an already installed consumer.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const id = '@gui3/atlas-framework';
const contract = {
  'register-draft': { source: 'demo/RegisterCase.tsx', states: ['stored', 'pending', 'applied'] },
  'dialog-return': { source: 'demo/FocusCase.tsx', states: ['ready', 'confirm', 'cleared'] },
  'track-settings': { source: 'demo/track-settings/TrackSettings.tsx', states: ['closed', 'open', 'invalid', 'committed', 'cancelled'] },
};
const suffixes = ['.', './styles.css', './registry', './package.json', './casebook'];
const opts = { consumer: { type: 'string' }, offline: { type: 'string' }, source: { type: 'string' },
  output: { type: 'string' }, version: { type: 'string' }, 'allow-alpha1-pack-live-gap': { type: 'boolean' } };
const usage = 'node consumer-smoke.mjs --consumer <folder> [--offline <extracted demo>] [--source <Atlas source root>] [--version <version>] [--allow-alpha1-pack-live-gap] [--output <json>]';
const json = async (path) => JSON.parse(await readFile(path, 'utf8'));
const sum = (data) => createHash('sha256').update(data).digest('hex');
const posix = (path) => path.replace(/\\/g, '/');
const sameSet = (actual, expected, description) =>
  assert.deepEqual([...actual].sort(), [...expected].sort(), description);
const isFile = async (path) => {
  try { return (await stat(path)).isFile(); }
  catch (e) { if (e.code === 'ENOENT') return false; throw e; }
};
const isInside = (root, path) => {
  const where = relative(root, path);
  return !isAbsolute(where) && where !== '..' && !posix(where).startsWith('../');
};
const archivePath = (root, path) => {
  assert.ok(isInside(root, path), 'archive-relative link escapes the archive: ' + path);
  return posix(relative(root, path));
};
const requiredText = async (path, label) => {
  assert.ok(await isFile(path), 'missing ' + label + ': ' + path);
  return readFile(path, 'utf8');
};
const decode = (value) => value.replaceAll('&amp;', '&').replaceAll('&#x26;', '&').replaceAll('&#38;', '&');
// The casebook renderer emits quoted attributes in generated HTML. CSS is inline in its sheets.
const attr = (tag, field) => [...tag.matchAll(new RegExp('\\s' + field + '\\s*=\\s*(?:"([^"]*)"|\\x27([^\\x27]*)\\x27)', 'gi'))]
  .map((m) => decode(m[1] ?? m[2]));
const refs = (html) => [...html.matchAll(/<(a|link|img|use|source|object|embed|iframe|audio|video)\b[^>]*>/gi)]
  .flatMap(([tag]) => ['href', 'src', 'data', 'poster'].flatMap((key) => attr(tag, key)));
const scriptFree = (html, label) => {
  assert.ok(!/<(?:script|iframe|object|embed)\b/i.test(html), label + ' embeds executable markup');
  assert.ok(!/<[a-z]+\b[^>]*\son[a-z]+\s*=/i.test(html), label + ' embeds an event handler');
};
function checkFixture(html, caseId, state, label) {
  const data = state.data;
  const tags = [...html.matchAll(/<[a-z][\w:-]*\b[^>]*>/gi)].map(([tag]) => tag);
  const part = (name) => tags.find((tag) => attr(tag, 'data-part').includes(name));
  if (caseId === 'register-draft') {
    assert.equal(data.registerId, 0, label + ' seed register identity');
    assert.equal(attr(part('draft-byte') ?? '', 'value')[0], data.draft, label + ' draft byte');
    assert.equal(attr(part('stored-bits') ?? '', 'aria-label')[0], 'Stored value 0x' + data.stored, label + ' stored byte');
  } else if (caseId === 'dialog-return') {
    const dialog = part('confirmation-dialog');
    const body = html.match(/<tbody\b[^>]*>([\s\S]*?)<\/tbody>/i)?.[1];
    assert.ok(dialog && body, label + ' dialog or runs missing');
    assert.equal(/\sopen(?:\s|=|>)/i.test(dialog), data.open, label + ' dialog initial open state');
    assert.equal([...body.matchAll(/<tr\b/gi)].length, data.totalRuns, label + ' run count');
  } else if (caseId === 'track-settings') {
    const scale = part('scale');
    assert.ok(scale, label + ' committed scale missing');
    assert.ok(html.slice(html.indexOf(scale) + scale.length).startsWith(data.committed + ' mV/div'), label + ' committed scale');
    assert.equal(Boolean(part('panel')), data.expanded, label + ' settings visibility');
    assert.equal(Boolean(part('error')), data.invalid, label + ' validation visibility');
    if (data.expanded) assert.equal(attr(part('field') ?? '', 'value')[0], data.draft, label + ' scale draft');
  }
}

async function checkBook(root, dir, label, registry, expectedVersion, allowPackLiveGap) {
  assert.equal(registry.package, id, label + ' registry package');
  assert.equal(registry.version, expectedVersion, label + ' registry version');
  sameSet(registry.cases.map((c) => c.id), Object.keys(contract), label + ' case IDs');
  const indexPath = resolve(dir, 'index.html');
  const index = await requiredText(indexPath, label + ' casebook index');
  scriptFree(index, label + ' index');
  const indexIds = new Set(attr(index, 'id'));
  const indexRefs = refs(index);
  const pages = [];
  const htmlByPath = new Map([[indexPath, index]]);
  const liveUrls = new Set();
  for (const c of registry.cases) {
    const entry = contract[c.id];
    assert.equal(c.source, entry.source, c.id + ' editable source path');
    sameSet(c.states.map((s) => s.id), entry.states, c.id + ' state IDs');
    for (const s of c.states) {
      const key = c.id + '--' + s.id;
      const route = '#case=' + c.id + '&state=' + s.id;
      const pageRel = 'pages/' + key + '.html';
      const pagePath = resolve(dir, pageRel);
      assert.equal(s.url, pageRel, key + ' page path');
      assert.equal(new URL(s.live).hash, route, key + ' registered live route');
      assert.ok(indexIds.has(key) && indexRefs.includes('#' + key) && indexRefs.includes(pageRel), key + ' missing index navigation');
      assert.ok(indexRefs.includes('../gui3-atlas-framework.html' + route), key + ' missing index live link');
      const html = await requiredText(pagePath, label + ' casebook page ' + key);
      scriptFree(html, label + ' ' + key);
      const pageRefs = refs(html);
      assert.ok(pageRefs.includes('../index.html#' + key), key + ' missing index backlink');
      assert.ok(pageRefs.includes('../../gui3-atlas-framework.html' + route), key + ' missing relative live link');
      assert.ok(html.includes('aria-label="' + c.title + ' · ' + s.title + '"'), key + ' rendered state identity');
      checkFixture(html, c.id, s, label + ' ' + key);
      htmlByPath.set(pagePath, html);
      liveUrls.add(route);
      pages.push({ caseId: c.id, stateId: s.id, title: s.title, source: c.source, fixture: s.data, focus: s.focus,
        relativePath: archivePath(root, pagePath), route, bytes: Buffer.byteLength(html), sha256: sum(html) });
    }
  }
  sameSet(
    (await readdir(resolve(dir, 'pages'))).filter((path) => path.endsWith('.html')),
    pages.map((p) => p.caseId + '--' + p.stateId + '.html'), label + ' page inventory'
  );
  const linkTargets = new Set();
  const missingLiveLinks = [];
  let archiveRelativeLinks = 0, externalReferences = 0;
  for (const [file, html] of htmlByPath) {
    for (const href of refs(html)) {
      if (/^https?:/i.test(href)) { externalReferences++; continue; }
      assert.ok(!/^(?:[a-z][a-z\d+.-]*:|\/)/i.test(href), label + ' unexpected non-relative link: ' + href);
      const url = new URL(href, pathToFileURL(file));
      const target = fileURLToPath(url);
      const targetRel = archivePath(root, target);
      const live = /(?:^|\/)gui3-atlas-framework\.html$/.test(targetRel);
      const from = archivePath(root, file);
      archiveRelativeLinks++;
      if (!await isFile(target)) {
        assert.ok(live && allowPackLiveGap, label + ' missing archive-relative target from ' + from + ': ' + href);
        missingLiveLinks.push({ from, href, target: targetRel });
        continue;
      }
      const anchor = decodeURIComponent(url.hash.slice(1));
      if (live) assert.ok(liveUrls.has(url.hash), from + ' links to an undeclared live route: ' + url.hash);
      else if (anchor) {
        const targetHtml = htmlByPath.get(target);
        assert.ok(targetHtml && attr(targetHtml, 'id').includes(anchor), from + ' links to a missing fragment: ' + href);
      }
      linkTargets.add(targetRel);
    }
  }
  return { pages, indexSha256: sum(index), archiveRelativeLinks, resolvedLinks: archiveRelativeLinks - missingLiveLinks.length,
    uniqueResolvedTargets: [...linkTargets].sort(), missingLiveLinks, externalReferencesNotFetched: externalReferences };
}

try {
  const { values } = parseArgs({ options: opts });
  assert.ok(values.consumer, usage);
  const consumer = resolve(values.consumer);
  assert.ok(await isFile(resolve(consumer, 'package.json')), 'missing consumer manifest');
  // Execute imports from the fresh external consumer, not from the GUI3 repository or this script's directory.
  const esm = spawnSync(process.execPath, ['--input-type=module', '--eval',
    'import * as api from "@gui3/atlas-framework";\n' +
    'const keys = JSON.parse(process.argv[1]);\n' +
    'console.log(JSON.stringify({exports: Object.fromEntries(keys.map(k => [k, import.meta.resolve("@gui3/atlas-framework" + (k === "." ? "" : k.slice(1)))])), api: Object.fromEntries(Object.keys(api).map(k => [k, typeof api[k]]))}));',
    JSON.stringify(suffixes)], { cwd: consumer, encoding: 'utf8' });
  assert.equal(esm.status, 0, 'ESM import failed: ' + (esm.stderr || esm.error || 'unknown error'));
  const inspected = JSON.parse(esm.stdout);
  const targets = Object.fromEntries(Object.entries(inspected.exports).map(([key, url]) => [key, fileURLToPath(url)]));
  const pkgRoot = dirname(targets['./package.json']);
  assert.equal(pkgRoot, resolve(consumer, 'node_modules', ...id.split('/')), 'export resolved outside the clean consumer');
  const pkg = await json(targets['./package.json']);
  assert.equal(pkg.name, id);
  if (values.version) assert.equal(pkg.version, values.version);
  sameSet(Object.keys(pkg.exports), suffixes, 'public export paths');
  const exports = [];
  for (const key of suffixes) {
    const path = targets[key];
    assert.ok(await isFile(path), 'missing resolved export: ' + key);
    exports.push({ key, path: archivePath(pkgRoot, path), sha256: sum(await readFile(path)) });
  }
  const typePath = resolve(pkgRoot, pkg.exports['.'].types);
  const declaration = await requiredText(typePath, 'root type declaration');
  for (const type of ['AtlasCase', 'AtlasState']) assert.match(declaration, new RegExp('\\btype\\s+' + type + '\\b'));
  const apiRegistry = await json(targets['./registry']);
  assert.equal(apiRegistry.package, id);
  assert.equal(apiRegistry.version, pkg.version);
  const required = ['AtlasFrame','ConventionAtlas'];
  if (pkg.version === '0.1.0-alpha.2') required.push('AtlasShell','useAtlasStateBrowser');
  const registered = apiRegistry.entries.map(e => e.name);
  for (const name of required) assert.ok(registered.includes(name), 'missing registered entry ' + name);
  assert.equal(new Set(registered).size, registered.length, 'duplicate registered name');
  const runtimeExports = Object.fromEntries(registered.map(name => {
    assert.equal(inspected.api[name], 'function', 'registered entry did not load as a function: ' + name);
    return [name, inspected.api[name]];
  }));
  assert.ok(apiRegistry.entries.every(e => e.entry === '.'), 'component registry points away from the root export');
  assert.equal(resolve(pkgRoot, apiRegistry.casebook), targets['./casebook'], 'casebook registry export mismatch');
  const registry = await json(targets['./casebook']);
  const allow = Boolean(values['allow-alpha1-pack-live-gap']);
  assert.ok(!allow || pkg.version === '0.1.0-alpha.1', 'alpha.1-only historical exception cannot apply to this package');
  assert.ok(!allow || values.offline, 'alpha.1 exception requires checking the separate offline ZIP');
  const books = { installed: await checkBook(pkgRoot, dirname(targets['./casebook']), 'installed', registry, pkg.version, allow) };
  if (values.offline) {
    const offline = resolve(values.offline);
    const dir = resolve(offline, 'atlas-casebook');
    const copiedRegistry = await json(resolve(dir, 'registry.json'));
    assert.deepEqual(copiedRegistry, registry, 'offline and packed casebooks have different registries');
    books.offline = await checkBook(offline, dir, 'offline demo', copiedRegistry, pkg.version, false);
    assert.equal(books.offline.indexSha256, books.installed.indexSha256, 'offline and packed casebook indexes differ');
    assert.deepEqual(books.offline.pages.map(p => p.sha256), books.installed.pages.map(p => p.sha256), 'offline and packed state pages differ');
  }
  const editableSources = [];
  if (values.source) {
    const sourceRoot = resolve(values.source);
    for (const { source } of Object.values(contract)) {
      const data = await requiredText(resolve(sourceRoot, source), 'editable source');
      editableSources.push({ path: source, bytes: Buffer.byteLength(data), sha256: sum(data) });
    }
  }
  const result = { schemaVersion: 1, package: id, version: pkg.version, exports,
    runtimeExports, types: { path: archivePath(pkgRoot, typePath), exports: ['AtlasCase','AtlasState'] },
    peers: pkg.peerDependencies, editableSources, books };
  if (values.output) await writeFile(values.output, JSON.stringify(result, null, 2) + '\n');
  console.log('PASS ' + id + '@' + pkg.version + ': ' + exports.length + ' exports, ' + books.installed.pages.length +
    ' script-free state pages, ' + Object.keys(books).length + ' checked payloads.');
  for (const [k, b] of Object.entries(books)) console.log(k + ': ' + b.resolvedLinks + '/' + b.archiveRelativeLinks + ' archive-relative links resolved');
  if (books.installed.missingLiveLinks.length) console.log('KNOWN ALPHA.1 PACKAGING GAP: interactive demo is distributed separately.');
} catch (e) {
  console.error('FAIL ' + id + ': ' + e.message);
  process.exitCode = 1;
}

