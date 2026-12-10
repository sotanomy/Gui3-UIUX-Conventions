import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { createRequire } from 'node:module';

const req=createRequire(import.meta.url);
const rootOf=name=>dirname(req.resolve(name+'/package.json'));
const out=resolve('dist');
await mkdir(out,{recursive:true});
const result=await build({entryPoints:['main.tsx'],bundle:true,write:false,format:'iife',jsx:'automatic',outdir:out,minify:true,legalComments:'inline',define:{'process.env.NODE_ENV':'"production"'}});
const js=result.outputFiles.find(f=>f.path.endsWith('.js')).text.replaceAll('</script','<\\/script');
const css=result.outputFiles.find(f=>f.path.endsWith('.css')).text;
const notices=[];
for(const [pkg,file] of [['react','LICENSE'],['react-dom','LICENSE'],['scheduler','LICENSE'],['@gui3/ux-core','THIRD-PARTY-NOTICES.md'],['@gui3/ux-core','notices/Codicons-CC-BY-4.0.txt'],['@gui3/tokens','licenses/GitHub-Light-Default-LICENSE.txt'],['@gui3/tokens','licenses/One-Dark-Pro-LICENSE.txt']]){
  const text=await readFile(resolve(rootOf(pkg),file),'utf8');
  notices.push(pkg+' / '+file+'\n'+text);
}
const info=notices.join('\n\n').replaceAll('<','\\u003c');
const html='<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Signal inspector · GUI3 package review</title><style>'+css+'</style></head><body><div id="review"></div><script>'+js+'</script><script type="application/json" id="third-party-notices">'+JSON.stringify(info)+'</script></body></html>\n';
await writeFile(resolve(out,'GUI3-N07-Signal-Inspector-0.1.0-alpha.2.html'),html);
await build({entryPoints:['app.tsx'],bundle:true,platform:'node',packages:'external',format:'esm',jsx:'automatic',outfile:resolve(out,'app.mjs')});
console.log('Built offline preview from package entry points ('+Buffer.byteLength(html)+' bytes).');
