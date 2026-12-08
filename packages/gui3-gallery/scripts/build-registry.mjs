#!/usr/bin/env node
// Writes registry/index.registry.json, llms-full.txt and tokens.figma.dtcg.json; `--check` fails when any is stale.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildLlmsFull, exportDtcg, federateRegistries } from '../src/index.js';

const here = new URL('../', import.meta.url);
const root = fileURLToPath(new URL('../../', here));
const index = federateRegistries(root);
const outputs = {
  'registry/index.registry.json': JSON.stringify(index, null, 2) + '\n',
  'llms-full.txt': buildLlmsFull(root, index),
  'tokens.figma.dtcg.json': JSON.stringify(exportDtcg(JSON.parse(readFileSync(new URL('../gui3-tokens/registry/tokens.registry.json', here), 'utf8'))), null, 2) + '\n',
};
const check = process.argv.includes('--check');
const stale = [];
for (const [rel, text] of Object.entries(outputs)) {
  const file = new URL(rel, here);
  if (check) { if (!existsSync(file) || readFileSync(file, 'utf8') !== text) stale.push(rel); } else writeFileSync(file, text);
}
if (stale.length) { console.error(`stale gallery outputs (run node packages/gui3-gallery/scripts/build-registry.mjs): ${stale.join(', ')}`); process.exit(1); }
console.log(`gallery: ${index.counts.packages} packages, ${index.counts.items} items${check ? ' (up to date)' : ' written'}`);
