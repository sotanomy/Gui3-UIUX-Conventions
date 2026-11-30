import {build} from 'esbuild';
import {readFile, writeFile} from 'node:fs/promises';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';

const base = dirname(fileURLToPath(import.meta.url));
const {outputFiles} = await build({
  absWorkingDir:base, entryPoints:['src/main.tsx'], bundle:true, write:false, outdir:'dist',
  format:'iife', target:['es2022'], jsx:'automatic', minify:true, legalComments:'inline',
  define:{'process.env.NODE_ENV':'"production"'}, loader:{'.woff2':'dataurl'}
});
const js = outputFiles.find(f=>f.path.endsWith('.js')).text.replace(/<\/script/gi,'<\\/script');
const css = outputFiles.find(f=>f.path.endsWith('.css')).text;
const notices=[];
for (const file of [
  '@gui3/tokens/licenses/GitHub-Light-Default-LICENSE.txt','@gui3/tokens/licenses/One-Dark-Pro-LICENSE.txt',
  '@gui3/ux-core/THIRD-PARTY-NOTICES.md','@gui3/ux-core/notices/ATLAS-NOTICES.md',
  '@gui3/ux-core/notices/Codicons-CC-BY-4.0.txt','@gui3/ux-core/notices/atlas-credits.tsv',
  '@gui3/primitives/notices/close-icon.txt',
  'react/LICENSE','react-dom/LICENSE','scheduler/LICENSE'
]) notices.push(file+'\n'+await readFile(join(base,'node_modules',file),'utf8'));
const html='<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hierarchy explorer · GUI3 Tree Atlas</title><style>'+css+'</style></head><body style="margin:0"><div id="root"></div><script>'+js+'</script><script type="text/plain" id="third-party-notices">'+notices.join('\n\n').replace(/<\/script/gi,'<\\/script')+'</script></body></html>\n';
await writeFile(join(base,'../GUI3-N08-Tree-Atlas.html'),html);
console.log('Built standalone N08 Tree Atlas ('+Buffer.byteLength(html)+' bytes).');
