// Exercise actual v6.5 artwork, identifiers and optical fixtures against common release mismatches.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {checkAtlas,loadAtlas} from './check-atlas.mjs';

const directory = process.argv[2];
assert.ok(directory,'Usage: node scripts/check-atlas-regressions.mjs <N02 source root>');
const contract = JSON.parse(await readFile(new URL('../contracts/workbench.json',import.meta.url),'utf8'));
const source = await loadAtlas(directory);
checkAtlas(contract,source);

const cases = [
  ['obsolete release', sample => {sample.version='6.4.0'}, /N02 source version/],
  ['wrong canonical grid', sample => {sample.iconTokens.grid.standard.$value.value=20}, /icon-size/],
  ['enlarged optical glyph', sample => {sample.slots.find(slot=>slot.id==='slot-status').grid='16px dense'}, /status fixture/],
  ['popover shifts by ten pixels', sample => {sample.toolbar=sample.toolbar.replace('0px header shift','10px header shift')}, /popover fixture/],
  ['old composite path', sample => {sample.catalog.find(g=>g.n==='register-database').p=sample.catalog.find(g=>g.n==='database').p}, /register-database path hash/],
  ['swapped codepoint', sample => {sample.iconTokens.glyph['systemrdl-spec'].$extensions.gui3.codepointHex='0xF6D0'}, /systemrdl-spec DTCG codepoint/],
  ['hard-coded vector color', sample => {sample.vector.icons['address-map-table'].body=sample.vector.icons['address-map-table'].body.replace('currentColor','red')}, /address-map-table Iconify body/],
  ['substituted warning glyph', sample => {sample.vector.icons.warning.body=sample.vector.icons.info.body}, /warning severity glyph source/]
];
for (const [label,mutate,expected] of cases) {
  const sample = structuredClone(source);
  mutate(sample);
  assert.throws(() => checkAtlas(contract,sample),expected,label);
}
console.log(cases.length + ' source mutations rejected.');
