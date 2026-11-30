// Verify the N02 export that providers use. DTCG v6.5 exposes three grid dimensions;
// four other placements are specified by the atlas's actual view fixtures.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export async function loadAtlas(directory) {
  const text = name => readFile(resolve(directory, name), 'utf8');
  const json = async name => JSON.parse(await text(name));
  const [version,catalog,dtcg,vector,slots,toolbar] = await Promise.all([
    text('VERSION'), json('src/catalog/glyphs.json'), json('tokens/gui3-icon-tokens.dtcg.json'),
    json('public/fonts/iconify-atlas.json'), text('src/templates/slot-density-inspector/parts.ts'),
    text('src/templates/codeoss-compact-40px-toolbar/metadata.ts')
  ]);
  // The slot fixture assigns a literal JSON array to its typed export.
  const literal = slots.match(/export const parts:[^=]+=[\s\S]*?(\[[\s\S]*\])\s*;/);
  assert.ok(literal, 'Cannot read the N02 slot fixture');
  return {version:version.trim(), catalog, iconTokens:dtcg.gui3.icon, vector, slots:JSON.parse(literal[1]), toolbar};
}

const namedPlacements = {
  chipWorkspace: ['register-database','activity-icon-size'],
  registerSpec: ['systemrdl-spec','icon-size'],
  addressMap: ['address-map-table','icon-size']
};

export function checkAtlasPin(contract) {
  const {iconAtlas: pin} = contract;
  assert.match(pin.version,/^\d+\.\d+\.\d+$/);
  assert.match(pin.folder,/^https:\/\/drive\.google\.com\/drive\/folders\//);
  assert.match(pin.sourceArchiveSha256,/^[a-f0-9]{64}$/);
  assert.deepEqual(pin.viewBox,[0,0,1200,1200]);
  for (const [placement, [slug,metric]] of Object.entries(namedPlacements)) {
    const role = pin.placements[placement];
    assert.ok(role, 'Missing icon placement ' + placement);
    assert.equal(role.slug,slug,placement + ' slug');
    assert.equal(role.metric,metric,placement + ' metric');
  }
  for (const [label,role] of Object.entries(pin.placements)) {
    assert.ok(Number.isInteger(role.id) && role.id >= 0,label + ' numeric ID');
    assert.match(role.codepoint,/^0x[0-9A-F]+$/);
    assert.match(role.pathSha256,/^[0-9a-f]{64}$/);
    assert.ok(role.license && contract.metrics[role.metric],label + ' license and slot');
  }
}

export function checkAtlas(contract, source) {
  const {iconAtlas: pin, metrics} = contract;
  const {version,catalog,iconTokens,vector,slots,toolbar} = source;
  assert.equal(version,pin.version,'N02 source version');
  assert.equal(vector.info.version,pin.version,'N02 Iconify version');
  assert.deepEqual([0,0,vector.width,vector.height],pin.viewBox,'Iconify viewBox');
  const gridRoles = {'icon-size':'standard','icon-compact-size':'compact','toolbar-height':'toolbarRow'};
  for (const [metric,field] of Object.entries(gridRoles)) {
    assert.deepEqual(iconTokens.grid[field].$value, {value:metrics[metric].default,unit:'px'}, metric);
  }
  const slotGrid = id => slots.find(slot => slot.id === id)?.grid;
  assert.equal(slotGrid('slot-activity'), metrics['activity-icon-size'].default + 'px on ' + metrics['activity-bar-width'].default + 'px rail','activity fixture');
  assert.equal(slotGrid('slot-status'), metrics['icon-status-size'].default + 'px dense','status fixture');
  assert.equal(Number(toolbar.match(/\b(\d+)px controls\b/)?.[1]),metrics['control-height'].default,'toolbar control fixture');
  assert.equal(Number(toolbar.match(/\b(\d+)px header shift on Filter open\b/)?.[1]),metrics['popover-header-shift'].default,'popover fixture');
  assert.deepEqual(iconTokens.fontFamily.$value,['AtlasCustomIcons','codicon'],'icon font aliases');
  const lookup = new Map(catalog.map(glyph => [glyph.n,glyph]));
  for (const slug of Object.values(contract.tableToolbar.glyphs)) {
    assert.ok(lookup.has(slug) && vector.icons[slug]?.body,'Missing N02 command glyph: ' + slug);
  }
  for (const {glyph: slug} of Object.values(contract.interactionStates.messages)) {
    assert.ok(lookup.get(slug)?.p, 'Missing N02 severity glyph: ' + slug);
    const body = '<path fill="currentColor" d="' + lookup.get(slug).p + '"/>';
    assert.equal(vector.icons[slug]?.body, body, slug + ' severity glyph source');
  }
  for (const role of Object.values(pin.placements)) {
    const glyph = lookup.get(role.slug);
    assert.ok(glyph, 'Missing N02 glyph: ' + role.slug);
    assert.deepEqual([glyph.id,glyph.h,glyph.l],[role.id,role.codepoint,role.license],role.slug + ' identity');
    const token = iconTokens.glyph[role.slug];
    assert.equal(token.$extensions.gui3.codepointHex,role.codepoint,role.slug + ' DTCG codepoint');
    assert.equal(token.$extensions.gui3.iconId,role.id,role.slug + ' DTCG id');
    assert.equal(token.$value,String.fromCodePoint(Number.parseInt(role.codepoint,16)),role.slug + ' PUA character');
    assert.equal(createHash('sha256').update(glyph.p).digest('hex'),role.pathSha256,role.slug + ' path hash');
    assert.equal(vector.icons[role.slug].body,'<path fill="currentColor" d="' + glyph.p + '"/>',role.slug + ' Iconify body');
  }
}
