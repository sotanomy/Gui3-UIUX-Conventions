import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const read=name=>readFile(path.join(here,name));
const data=async name=>JSON.parse(await read(name));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const entries=await data('checksums.json');
for(const [name,expected] of Object.entries(entries))assert.equal(hash(await read(name)),expected,name);
const f=await data('fixture.json');
assert.equal(f.layers[0].id,0);assert.equal(f.diagnostics.length,2);
for(const item of f.diagnostics){const line=f.files.find(file=>file.id===item.fileId)?.lines[item.line-1];assert.ok(line&&item.column>=1&&item.column<=line.length+1,item.id);}
const matrix=await data('case-matrix.json');
assert.equal(new Set(matrix.cases.map(c=>c.id)).size,matrix.cases.length);
assert.equal(matrix.cases.filter(c=>c.host==='standalone').length,9);
const obs=await data('evidence/baseline.json');assert.equal(obs.rows.length,8);
assert.equal(new Set(obs.rows.map(r=>[r.build,r.engine,r.width].join('/'))).size,8);
for(const row of obs.rows){
  assert.equal(row.status,'PASS');assert.equal(row.footerActionCount,0);
  for(const image of row.regions)assert.equal(hash(await read('evidence/'+image.file)),image.sha256,image.file);
}
console.log(Object.keys(entries).length+' start-kit files verified; 9 standalone work items, 1 native scope, 8 baseline profiles.');
