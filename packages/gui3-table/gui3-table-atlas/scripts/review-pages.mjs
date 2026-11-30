import fs from 'node:fs';
import {transform} from 'esbuild';
const compiled=await transform(fs.readFileSync('src/workbench/catalog.ts','utf8'),{loader:'ts',format:'esm'});
const {recipes}=await import('data:text/javascript;base64,'+Buffer.from(compiled.code).toString('base64'));
const snapshots=JSON.parse(fs.readFileSync('review/states.json','utf8'));
const htmlEscape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const links=[];
for(const r of recipes){
 const dir='review/pages/'+r.id;
 fs.mkdirSync(dir,{recursive:true});
 for(const [state,item] of Object.entries(snapshots[r.id])){
  for(const theme of ['light','dark']){
   const file=state.toLowerCase()+'-'+theme+'.html',title=r.name+' · '+state;
   const body='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><link rel="stylesheet" href="../../../src/shared/table-skins.css"><style>body{margin:18px auto;padding:0 12px;max-width:1120px;font:14px/1.45 "Segoe UI",sans-serif;background:'+(theme==='dark'?'#1e1e1e;color:#cccccc':'#ffffff;color:#333333')+'}h1{font-size:22px;font-weight:500}a{color:inherit}.ta-example{border:1px solid #808080}</style><p><a href="../../index.html">All review states</a></p><h1>'+title+'</h1><p>'+htmlEscape(item.caption)+'</p><section inert class="ta-example" data-look="'+r.look+'" data-density="default" data-night="'+(theme==='dark')+'">'+item.html+'</section></html>';
   fs.writeFileSync(dir+'/'+file,body);
   links.push('<tr><td>'+r.name+'</td><td>'+state+'</td><td><a href="pages/'+r.id+'/'+file+'">'+theme+'</a></td></tr>');
  }
 }
}
fs.writeFileSync('review/index.html','<!doctype html><html lang="en"><meta charset="utf-8"><title>Table Atlas · Review states</title><style>body{font:15px system-ui;max-width:820px;margin:2rem auto;color:#333333}table{width:100%;border-collapse:collapse;text-align:left}td,th{padding:6px;border-bottom:1px solid #d4d4d4}a{color:#006ab1}</style><h1>Table Atlas · Review states</h1><table><thead><tr><th>Recipe</th><th>State</th><th>Theme</th></tr></thead><tbody>'+links.join('')+'</tbody></table></html>');
