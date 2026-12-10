import {build} from 'esbuild';
import {mkdir,writeFile} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
const bundle=await build({entryPoints:['fixture.tsx'],jsx:'automatic',bundle:true,write:false,outdir:'dist',loader:{'.woff':'dataurl','.woff2':'dataurl','.ttf':'dataurl'},define:{'process.env.NODE_ENV':'"development"'}});
const js=bundle.outputFiles.find(f=>f.path.endsWith('.js')).text.replaceAll('</script','<\\/script');
const css=bundle.outputFiles.find(f=>f.path.endsWith('.css')).text;
await writeFile('dist/fixture.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>N07 package acceptance fixture</title><style>'+css+'\n*{box-sizing:border-box}body{margin:0}main{font:var(--gui3-font-size)/1.45 var(--gui3-font-ui);background:var(--gui3-editor-bg);color:var(--gui3-editor-fg)}[data-harness-control]{min-height:1.5rem}h1{margin:0}main>p{margin:.25rem}label{display:inline-block}</style></head><body><div id="root"></div><script>'+js+'</script></body></html>');
