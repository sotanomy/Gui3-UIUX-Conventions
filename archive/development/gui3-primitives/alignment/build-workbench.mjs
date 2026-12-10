import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile, writeFile} from 'node:fs/promises';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root = dirname(fileURLToPath(import.meta.url));
const atlasTools = createRequire(new URL('../atlas/package.json', import.meta.url));
const build = atlasTools('esbuild').build;
const result = await build({absWorkingDir:root, entryPoints:['joint-workbench.mjs'], outdir:'dist',
  format:'iife', bundle:true, write:false, minify:true, legalComments:'inline', define:{'process.env.NODE_ENV':'"production"'}});
const runtime = result.outputFiles.find(f => f.path.endsWith('.js')).text.replace(/<\/script/gi, '<\\/script');
const css = result.outputFiles.find(f => f.path.endsWith('.css')).text;
const notices = [];
for (const file of [
  '@gui3/tokens/licenses/GitHub-Light-Default-LICENSE.txt', '@gui3/tokens/licenses/One-Dark-Pro-LICENSE.txt',
  '@gui3/ux-core/THIRD-PARTY-NOTICES.md', '@gui3/ux-core/notices/ATLAS-NOTICES.md',
  '@gui3/ux-core/notices/Codicons-CC-BY-4.0.txt', '@gui3/primitives/notices/close-icon.txt',
  'react/LICENSE', 'react-dom/LICENSE', 'scheduler/LICENSE', '@tanstack/react-table/LICENSE',
  '@tanstack/table-core/LICENSE', '@tanstack/react-store/LICENSE', '@tanstack/store/LICENSE',
  'use-sync-external-store/LICENSE', '@table-atlas/configured-table/THIRD-PARTY-NOTICES.txt',
]) notices.push(file + '\n' + await readFile(join(root, 'node_modules', file), 'utf8'));
const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Capture review · GUI3 package alignment</title><style>' +
  css + '</style></head><body style="margin:0"><div id="root"></div><script>' + runtime +
  '</script><script type="text/plain" id="notices">' + notices.join('\n\n').replace(/<\/script/gi, '<\\/script') + '</script></body></html>\n';
assert.ok(html.includes('Capture review'));
await writeFile(join(root,'GUI3-Capture-Review.html'),html);
