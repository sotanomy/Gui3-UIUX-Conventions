import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const read = async path => JSON.parse(await readFile(new URL('../' + path,import.meta.url),'utf8'));
const registry = await read('registry/tokens.registry.json');
const lock = await read('tokens/icon-atlas.lock.json');

test('0.3 preserves every runtime value, theme/size override and host chain in the 0.2.0 distribution', () => {
  // Frozen from the shipped 0.2.0 registry, excluding descriptions and source links.
  const baseline = registry.tokens.filter(t => t.name !== 'font-icon')
    .map(({name,group,type,css,fallback,host,modes,forcedColor}) => ({name,group,type,css,fallback,host,modes,forcedColor}))
    .sort((a,b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
  assert.equal(baseline.length,94);
  assert.equal(createHash('sha256').update(JSON.stringify(baseline)).digest('hex'),
    '868d0b726eaf38797454da6b01b77beb249ae0dc116661f2ce22fd88b8af1d0b');
  const fontIcon = registry.tokens.find(t => t.name === 'font-icon');
  assert.equal(fontIcon.fallback,'AtlasCustomIcons, codicon');
  assert.deepEqual(fontIcon.host,[]);
});

test('N02 bindings distinguish current DTCG leaves, retained template measurements and historical paths', () => {
  assert.deepEqual(registry.upstream.iconAtlas,lock);
  assert.equal(registry.sources[lock.source],lock.archiveUrl);
  assert.equal(lock.version, '6.5.0');
  for (const digest of [lock.archiveSha256,...Object.values(lock.fileSha256)]) assert.match(digest,/^[a-f\d]{64}$/);
  const dtcg = Object.fromEntries(registry.tokens.filter(t => t.atlasPath).map(t => [t.name,t.atlasPath]));
  assert.deepEqual(dtcg, {
    'icon-size':'gui3.icon.grid.standard', 'icon-compact-size':'gui3.icon.grid.compact',
    'toolbar-height':'gui3.icon.grid.toolbarRow', 'font-icon':'gui3.icon.fontFamily',
  });
  const parts = registry.tokens.filter(t => t.atlasFixture);
  assert.deepEqual(parts.map(t => t.name).sort(),['activity-icon-size','control-height','icon-status-size','popover-header-shift']);
  for (const t of parts) {
    assert.ok(t.previousAtlasPath && !t.atlasPath);
    assert.equal(t.source,lock.source);
    assert.ok(Object.hasOwn(lock.fileSha256,t.atlasFixture.file));
  }
  assert.ok(registry.tokens.every(t => !t.atlasPath?.includes('.glyph.')));
});
