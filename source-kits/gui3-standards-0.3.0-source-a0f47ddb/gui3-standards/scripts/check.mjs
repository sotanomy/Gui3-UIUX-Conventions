// Run without arguments for N01. Pass the sibling's geometry DTCG path for joint verification.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import {checkAtlas, loadAtlas} from './check-atlas.mjs';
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
  checkAtlas(contract, await loadAtlas(atlasDirectory));
  console.log('Verified N02 ' + contract.iconAtlas.version + ': three DTCG dimensions, four fixture dimensions, eight command glyphs, three placement identities and their exact artwork.');
}
console.log('N01 package identity, metric definitions and table action map verified.');
