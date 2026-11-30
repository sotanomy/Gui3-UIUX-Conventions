import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createElement as h, version } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SidebarViewFrame } from '@gui3/containers';
import { Button } from '@gui3/primitives';
import { Icon, iconNameById } from '@gui3/ux-core';
import ConfiguredTable from '@table-atlas/configured-table';

// Compact reference digests come from the canonical 6.5.2 Icon Atlas source.
// Each numeric ID/name pair or sorted name/vector pair is one UTF-8 JSON line.
const upstream = {
  names: '8d8bf543875990fa795f9c78a8bb7e03e680b2da6d95072c980725f724be18a8',
  workbench: '9d9d64946cc9575933fdb130b466f436922f32c0dbb67db7d5b381d656fc30aa',
  commercial: '690e013b55a409abba7e93524ac1b6d281778dade9442e37aa952aa0d6b4a041',
  credits: '0f67f2af2d59a97fcd950331d7c1ee0d1443af3b2193b49a37417462ddf8aca6',
  notice: '71e0f97265850cbd7f275957c4ba8f567467b27d312cdfb210c973a565289b37',
};
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const rowsDigest = rows => digest(rows.map(row => JSON.stringify(row) + '\n').join(''));

export async function checkComposition() {
  const names = Array.from({length:1300}, (_, id) => [id, iconNameById(id)]);
  assert.equal(rowsDigest(names), upstream.names, 'Official icon IDs and names');
  assert.equal(iconNameById(names.length), undefined);
  const core = new URL('./node_modules/@gui3/ux-core/', import.meta.url);
  const {workbenchPaths} = await import(new URL('src/icon-data/workbench-paths.js', core));
  const {commercialPaths} = await import(new URL('src/icon-data/commercial-paths.js', core));
  for (const [kind, paths] of Object.entries({workbench:workbenchPaths, commercial:commercialPaths})) {
    const pairs = Object.keys(paths).sort().map(name => [name, paths[name]]);
    assert.equal(rowsDigest(pairs), upstream[kind], kind + ' SVG vectors');
  }
  assert.equal(digest(readFileSync(new URL('notices/atlas-credits.tsv', core))), upstream.credits, 'Icon credits');
  assert.equal(digest(readFileSync(new URL('notices/ATLAS-NOTICES.md', core))), upstream.notice, 'Icon notice');
  console.log('N05 matches official 6.5.2 source on 1,300 ID/name pairs, 8 workbench paths, 1,228 commercial paths, credits and notice.');

  const require = createRequire(import.meta.url);
  for (const name of ['@gui3/primitives', '@gui3/containers', '@gui3/ux-core', '@table-atlas/configured-table', '@tanstack/react-table', 'react-dom']) {
    const resolveFromPackage = createRequire(new URL('./node_modules/' + name + '/package.json', import.meta.url));
    assert.equal(resolveFromPackage.resolve('react'), require.resolve('react'), name + ' must share the React host');
  }
  const html = renderToStaticMarkup(h(SidebarViewFrame, {
    title: 'Capture',
    actions: h(Button, {children: 'Inspect capture'}),
  }, h(Icon, {name: 'inspect'}), h(ConfiguredTable, {theme: 'dark', density: 'compact', injectStyles: false})));
  assert.match(html, /<h2[^>]*>Capture<\/h2>/);
  assert.match(html, /<button[^>]+>Inspect capture<\/button>/);
  assert.match(html, /data-gui3-icon="inspect"/);
  assert.match(html, /data-gui3-theme="dark" data-gui3-density="compact"/);
  assert.match(html, /<table\b/);
  assert.match(html, /<tbody\b/);
  console.log('N07 frame, N06 command, N05 icon and Table Atlas table rendered together on React ' + version + '.');
}
