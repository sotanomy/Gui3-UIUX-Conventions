import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const bin = fileURLToPath(new URL('../bin/gui3-lint.mjs', import.meta.url));
const run = (cwd,...args) => spawnSync(process.execPath, [bin,'--cwd',cwd,'--format','json',...args], {encoding:'utf8'});

test('single offline CLI pass across N05–N16 positive and negative consumer fixtures', t => {
  const root=mkdtempSync(join(tmpdir(),'gui3-conformance-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const denyNetwork=join(root,'offline.mjs');
  writeFileSync(denyNetwork,`import net from 'node:net';import dgram from 'node:dgram'; const fail=()=>{throw Error('Networking is disabled in this test')};net.Socket.prototype.connect=fail; dgram.Socket.prototype.send=fail;globalThis.fetch=fail;`);
  const packages=['ux-core','primitives','containers','tree','forms','table','charts','patterns','qa','gallery','codeoss-bridge','codeoss-app'];
  for (const [index,pkg] of packages.entries()) {
    const folder=join(root,pkg), id='N'+String(index+5).padStart(2,'0'); mkdirSync(folder);
    const name='@gui3/'+pkg;
    writeFileSync(join(folder,'package.json'),JSON.stringify({name,type:'module'}));
    writeFileSync(join(folder,'node.graph.json'),JSON.stringify({package:name,id}));
    writeFileSync(join(folder,'accepted.tsx'),`import {Icon} from '@gui3/ux-core';const good = <Icon name="inspect"/>;`);
    writeFileSync(join(folder,'accepted.css'),'.gui3-root .row { height: var(--gui3-row-height); }');
    writeFileSync(join(folder,'rejected.tsx'),`const x = <Icon name="gui3-misspelled"/>;createPortal(x, document.body);`);
    writeFileSync(join(folder,'rejected.css'),'body {color: #abc;}');
  }
  const result=spawnSync(process.execPath,['--import',denyNetwork,bin,'--cwd',root,'--format','json',...packages],{encoding:'utf8'});
  assert.equal(result.status,1,result.stdout+result.stderr);
  const report=JSON.parse(result.stdout);
  assert.equal(report.files,48); assert.equal(report.errors,48); assert.equal(report.warnings,0);
  assert.ok(report.diagnostics.every(item=>item.file.includes('rejected.') && item.line===1 && item.column>=1));
  for (const pkg of packages) assert.equal(report.diagnostics.filter(item=>item.file.startsWith(pkg+'/')).length,4);
});

test('CLI warnings remain nonfatal unless explicitly promoted, usage errors exit 2', t => {
  const root=mkdtempSync(join(tmpdir(),'gui3-lint-status-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  writeFileSync(join(root,'registry.json'),JSON.stringify({tokens:[{css:'--gui3-old',deprecated:true}]}));
  writeFileSync(join(root,'view.css'),'.gui3-root {color:var(--gui3-old)}');
  const paths=['--tokens','registry.json','view.css'];
  const pass=run(root,...paths);
  assert.equal(pass.status,0,pass.stderr);
  assert.equal(JSON.parse(pass.stdout).warnings,1);
  assert.equal(run(root,'--max-warnings','0',...paths).status,1);
  assert.equal(run(root,'--format','bad').status,2);
  assert.equal(run(root,'missing.css').status,2);
});
