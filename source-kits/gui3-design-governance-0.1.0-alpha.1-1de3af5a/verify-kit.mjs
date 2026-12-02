import {createHash} from 'node:crypto';
import {readFile, realpath} from 'node:fs/promises';
import {resolve,relative,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=await realpath(fileURLToPath(new URL('.',import.meta.url)));
const manifest=await readFile(resolve(root,'SHA256SUMS.txt'),'utf8');
const seen=new Set();
for(const line of manifest.trimEnd().split('\n')){
  const item=/^([0-9a-f]{64})  ([A-Za-z0-9._/@-]+)$/.exec(line);
  if(!item||seen.has(item[2]))throw new Error('Invalid or duplicate manifest line');
  const [ ,expected,name]=item;
  const p=await realpath(resolve(root,name)),inside=relative(root,p);
  if(!inside||inside==='..'||inside.startsWith('../')||inside.startsWith('..\\')||isAbsolute(inside))throw new Error('Invalid member '+name);
  if(createHash('sha256').update(await readFile(p)).digest('hex')!==expected)throw new Error('SHA-256 mismatch: '+name);
  seen.add(name);
}
if(!seen.size)throw new Error('Empty kit manifest');
console.log('Verified '+seen.size+' listed members against SHA256SUMS.txt.');
