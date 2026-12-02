import { build } from 'esbuild-wasm';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
const here = new URL('.', import.meta.url);
const at = rel => new URL(rel, here);
const raw = { name:'fixture-source',setup(api){
  api.onResolve({filter:/\?source$/},args=>({path:resolve(args.resolveDir,args.path.slice(0,-7)),namespace:'source-text'}));
  api.onLoad({filter:/.*/,namespace:'source-text'},async args=>({contents:await readFile(args.path,'utf8'),loader:'text'}));
}};
const result = await build({entryPoints:['Workbench.tsx'],bundle:true,format:'iife',target:'es2022',minify:true,jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'},outfile:'workbench.js',write:false,plugins:[raw],legalComments:'inline'});
const font=(await readFile(at('icons/public/fonts/custom-icons.woff2'))).toString('base64');
let iconCss=await readFile(at('icons/public/fonts/custom-icons.css'),'utf8');
iconCss=iconCss.replace(/url\("\.\/custom-icons\.woff2"\) format\("woff2"\),\s*url\("\.\/custom-icons\.ttf"\) format\("truetype"\)/g,'url("data:font/woff2;base64,'+font+'") format("woff2")');
if(iconCss.includes('./custom-icons.')) throw Error('Relative icon URL in portable build');
const selectors={'.gui3-nested-more':'chevron-down','.gui3-nested-pin':'pin','.gui3-nested-pin[aria-pressed=true]':'pinned','[data-part="trigger"]':'settings-gear'};
let adapters='';
for (const [target,slug] of Object.entries(selectors)){
  const signature='.codicon-'+slug+'::before { content: "';
  if(!iconCss.includes(signature)) throw Error('Missing glyph '+slug);
  const code=iconCss.split(signature)[1].split('"')[0];
  adapters+='.study '+target+' > svg{display:none}.study '+target+'::before{font:normal 16px/1 AtlasCustomIcons;content:"'+code+'"}\n';
}
const css=result.outputFiles.find(f=>f.path.endsWith('.css')).text;
const js=result.outputFiles.find(f=>f.path.endsWith('.js')).text.replace(/<\/script/gi,'<\\/script');
const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Atlas Framework · State workbench</title><style>'+iconCss+css+adapters+'</style></head><body><div id="root"></div><script>'+js+'</script></body></html>';
await writeFile(at('START-HERE.html'),html);
