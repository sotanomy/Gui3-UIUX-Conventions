import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const manifest=JSON.parse(await readFile('MEMBERS-SHA256.json','utf8'));
for(const {file,bytes,sha256} of manifest){
  const data=await readFile(file);
  if(data.length!==bytes||createHash('sha256').update(data).digest('hex')!==sha256) throw Error('Mismatch: '+file);
}
console.log(manifest.length+' package members matched bytes and SHA-256.');
