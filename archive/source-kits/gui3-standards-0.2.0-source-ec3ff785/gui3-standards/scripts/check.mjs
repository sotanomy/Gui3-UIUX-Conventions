// Run without arguments for N01. Pass the sibling's geometry DTCG path for joint verification.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { checkStandards, checkGeometry } from './contract-checks.mjs';

const load = async (name) => JSON.parse(await readFile(new URL(name, import.meta.url), 'utf8'));
const contract = await load('../contracts/workbench.json');
const node = await load('../node.graph.json');
const pkg = await load('../package.json');
checkStandards(contract, node, pkg);

const [geometryFile, atlasDirectory] = process.argv.slice(2);
if (geometryFile) {
  const groups = JSON.parse(await readFile(resolve(geometryFile), 'utf8'));
  checkGeometry(contract, groups);
  console.log('N03 geometry agrees with the N01 workbench contract.');
}
if (atlasDirectory) {
  const readAtlas = async path => JSON.parse(await readFile(resolve(atlasDirectory, path), 'utf8'));
  const catalog = await readAtlas('src/catalog/glyphs.json');
  const slugs = new Set(catalog.map(glyph => glyph.n));
  for (const slug of Object.values(contract.tableToolbar.glyphs)) {
    assert.ok(slugs.has(slug), 'Missing N02 toolbar glyph: ' + slug);
  }
  const { gui3: { icon } } = await readAtlas('tokens/gui3-icon-tokens.dtcg.json');
  const atlasSlots = {
    'icon-size': icon.size.canonical,
    'icon-compact-size': icon.size.compact,
    'icon-status-size': icon.size.statusbar,
    'activity-icon-size': icon.size.activityRail,
    'toolbar-height': icon.toolbar.restingHeight,
    'control-height': icon.toolbar.controlHeight,
    'popover-header-shift': icon.toolbar.headerShiftOnPopover
  };
  for (const [role, atlasToken] of Object.entries(atlasSlots)) {
    assert.deepEqual(atlasToken.$value, { value: contract.metrics[role].default, unit: 'px' }, role);
  }
  console.log('Seven N02 atlas values and eight command glyphs agree with N01.');
}
console.log('N01 package identity, metric definitions and table action map verified.');
