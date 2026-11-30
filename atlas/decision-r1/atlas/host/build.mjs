import {build} from 'esbuild';
import {writeFileSync} from 'node:fs';
const {outputFiles} = await build({entryPoints:['main.tsx'],outfile:'host.js',jsx:'automatic',bundle:true,minify:true,write:false,define:{'process.env.NODE_ENV':'"production"'}});
const content = ext => outputFiles.find(f=>f.path.endsWith(ext)).text;
writeFileSync('../embedded/n10-n11.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Signal history · GUI3</title><style>'+content('.css')+'.gui3-root main .g3-table{block-size:320px}main{max-width:860px;margin:24px auto;padding:12px;font:14px system-ui}h1{font-size:20px}</style><body class="gui3-root" data-gui3-theme="light" data-gui3-density="compact"><div id="root"></div><script>'+content('.js').replace(/<\/script/gi,'<\\/script')+'</script></body></html>');
