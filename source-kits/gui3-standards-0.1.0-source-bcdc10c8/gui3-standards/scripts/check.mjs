// Run without arguments for N01. Pass the sibling's geometry DTCG path for joint verification.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const load = async (name) => JSON.parse(await readFile(new URL(name, import.meta.url), 'utf8'));
const contract = await load('../contracts/workbench.json');
const node = await load('../node.graph.json');
const pkg = await load('../package.json');
assert.equal(node.id, 'N01');
assert.equal(node.package, pkg.name);
assert.deepEqual(node.links, { runtime: [], peer: [], dev: [] });
assert.equal(contract.version, pkg.version);
assert.equal(contract.node, node.id);
for (const [name, metric] of Object.entries(contract.metrics)) {
  assert.match(name, /^[a-z][a-z0-9-]*$/);
  assert.ok(Object.hasOwn(contract.sources, metric.source), name + ' source missing');
  assert.ok(Number.isFinite(metric.default) && metric.default >= 0, name + ' default');
  for (const mode of ['comfortable', 'touch']) {
    if (metric[mode] !== undefined) assert.ok(metric[mode] >= metric.default, name + ' ' + mode);
  }
}
const { minimumFixture, glyphLabelsAt, shortenIdentityAt } = contract.tableToolbar.paneWidths;
assert.ok(minimumFixture < glyphLabelsAt && glyphLabelsAt < shortenIdentityAt);
assert.equal(contract.metrics['popover-header-shift'].default, 0);
assert.equal(Object.keys(contract.tableToolbar.glyphs).length, 8);

const [geometryFile, atlasDirectory] = process.argv.slice(2);
if (geometryFile) {
  const groups = JSON.parse(await readFile(resolve(geometryFile), 'utf8'));
  const tokens = Object.assign({}, ...Object.values(groups).filter(group => typeof group === 'object'));
  for (const [name, metric] of Object.entries(contract.metrics)) {
    const token = tokens[name];
    assert.equal(token?.$type, 'dimension', name + ' must exist in N03');
    const variants = { default: token.$value, ...token.$extensions?.['org.gui3']?.modes };
    for (const [mode, expected] of Object.entries(metric)) {
      if (mode === 'source') continue;
      assert.deepEqual(variants[mode], { value: expected, unit: 'px' }, [name, mode].join(' '));
    }
  }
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
