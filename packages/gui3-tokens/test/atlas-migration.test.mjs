import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const read = async path => JSON.parse(await readFile(new URL('../' + path,import.meta.url),'utf8'));
const registry = await read('registry/tokens.registry.json');
const lock = await read('tokens/icon-atlas.lock.json');

test('0.4 retains the 95 prior public names, host mappings, geometry, high-contrast and forced-color behavior', () => {
  const additions = ['success-fg','disabled-fg','syntax-keyword-fg','syntax-string-fg','syntax-comment-fg',
    // 0.13 inside-page geometry (Atlas 19).
    'label-column-width','dialog-button-min-width','menu-min-width','tooltip-max-width','ruler-size','tooltip-delay'];
  // The dense page density is an additive mode; the prior modes keep their values.
  const priorModes = ({dense, ...rest}) => rest;
  const baseline = registry.tokens.filter(t => !additions.includes(t.name))
    .map(({name,group,type,css,fallback,host,modes,forcedColor}) => ({
      name,group,type,css,host,...(type === 'color' ? { modes:{hcLight:modes.hcLight,hcDark:modes.hcDark},forcedColor } : {fallback,modes:priorModes(modes)}),
    })).sort((a,b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
  assert.equal(baseline.length,95);
  // Independently derived from the published 0.3.0 registry. Light/dark colors
  // intentionally change in 0.4; the four-mode numeric and HC contracts do not.
  // The one numeric change since: radius-control 3 -> 4 px and radius-widget 5 -> 8 px move onto the
  // Code-OSS 1.140 corner-radius ramp (cornerRadius-small and -large; docs/aesthetics.md).
  assert.equal(createHash('sha256').update(JSON.stringify(baseline)).digest('hex'),
    '77907c12895ee7c36bc531188eeaa06f781d426aafac6bdea11a5d99e52a7197');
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
