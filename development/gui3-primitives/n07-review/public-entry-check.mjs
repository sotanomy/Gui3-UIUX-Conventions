import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const cwd=fileURLToPath(new URL('.',import.meta.url));
const require=createRequire(import.meta.url);
const pkg=JSON.parse(await readFile(require.resolve('@gui3/primitives/package.json'),'utf8'));
const registry=JSON.parse(await readFile(require.resolve('@gui3/primitives/registry'),'utf8'));
const api=await import('@gui3/primitives');
assert.equal(registry.entries.length,18);
for (const {name,entry} of registry.entries) {
  assert.equal(api[name],(await import(pkg.name+entry.slice(1)))[name]);
  assert.ok(import.meta.resolve(pkg.name+entry.slice(1)).endsWith("/"+name+".js"));
}
for (const entry of ['@gui3/primitives','@gui3/primitives/Button']) {
  const result=await build({absWorkingDir:cwd, stdin:{contents:'export {Button} from '+JSON.stringify(entry),resolveDir:cwd},
    bundle:true, write:false, metafile:true, treeShaking:true, format:'esm', external:['react','react-dom','react/jsx-runtime']});
  const outputs=Object.values(result.metafile.outputs);
  const live=Object.entries(outputs[0].inputs).filter(([,info])=>info.bytesInOutput>0).map(([p])=>p);
  assert.ok(live.some(p=>p.endsWith('/primitives/dist/Button.js')));
  assert.ok(live.every(p=>!p.includes('AnchoredLayer') && !p.includes('icon-data') && !p.includes('Combobox') && !p.includes('commands.css')));
  console.log(entry+' Button bundle: '+outputs[0].bytes+' bytes with React external; '+live.join(', '));
}
console.log('All 18 root and per-control entries resolve from the packed consumer.');
