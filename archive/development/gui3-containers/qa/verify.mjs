import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {chromium,firefox} from 'playwright-core';
import {cases} from './checks.mjs';
import * as containers from '@gui3/containers';
const require=createRequire(import.meta.url);
const fileUrl=pathToFileURL(resolve('dist/fixture.html')).href;
const manifest=JSON.parse(await readFile(require.resolve('@gui3/containers/package.json')));
const registry=JSON.parse(await readFile(require.resolve('@gui3/containers/registry')));
const registryFile=JSON.parse(await readFile(require.resolve('@gui3/containers/registry/containers.registry.json')));
const stylesCss=await readFile(require.resolve('@gui3/containers/styles.css'),'utf8');
assert.equal(manifest.name,'@gui3/containers');
assert.equal(manifest.version,'0.1.0');
assert.equal(registry.version,manifest.version);
assert.deepEqual(registryFile,registry);
assert.ok(stylesCss.includes('.g3-section-header'), 'styles.css includes container rules');
assert.equal(manifest.types,'./dist/index.d.ts');
assert.deepEqual(manifest.peerDependencies,{
  '@gui3/primitives':'0.1.0-alpha.1 || 0.1.0-alpha.2',
  '@gui3/tokens':'^0.4.0',
  '@gui3/ux-core':'^0.1.0',
  'react':'^18.2.0 || ^19.0.0',
  'react-dom':'^18.2.0 || ^19.0.0'
});
for(const name of ['SidebarViewFrame','SplitPane','Toolbar','ActionBar','CollapsibleSection','Tabs','Card','ScrollArea','Modal','Drawer','PreviewModal','CommandPalette','NestedActivityBar']){
  assert.ok(containers[name], 'public export '+name);
  assert.ok(registry.entries.some(entry=>entry.name===name),'registry entry '+name);
}
const peers={};
for(const name of ['@gui3/primitives','@gui3/tokens','@gui3/ux-core','react','react-dom']){
  peers[name]=JSON.parse(await readFile(require.resolve(name+'/package.json'))).version;
}
const artifact=await readFile('../vendor/gui3-containers-0.1.0.tgz');
const record={package:manifest.name,version:manifest.version,sha256:createHash('sha256').update(artifact).digest('hex'),peers,
  scope:'Real browser consumer of npm tarballs. Secondary document is a browser popup mounted with a React portal. M5 native Code-OSS, assistive technology, visual signoff and N08/N09 integration remain open.',
  browsers:{}};
const names=(process.env.BROWSERS??'chromium,firefox').split(',');
let failed=false;
for(const name of names){
  const entry=record.browsers[name]={cases:[],axe:[],errors:[]};
  const engine={chromium,firefox}[name];
  const browser=await engine.launch({headless:true,executablePath:name==='chromium'?process.env.CHROMIUM_EXECUTABLE:undefined});
  try{
    entry.version=browser.version();
    const context=await browser.newContext({viewport:{width:1100,height:760},offline:true});
    const uncaught=[];const remote=[];
    context.on('page',page=>page.on('pageerror',error=>uncaught.push(error.message)));
    context.on('request',r=>{if(/^https?:/.test(r.url()))remote.push(r.url())});
    for(const [title,check] of Object.entries(cases)){
      const page=await context.newPage();page.setDefaultTimeout(3500);
      try{
        await page.goto(fileUrl);await page.getByRole('heading',{name:'N07 isolated consumer'}).waitFor();
        await check(page,entry);
        entry.cases.push({title,outcome:'pass'});console.log(name+' PASS '+title);
      }catch(e){failed=true;entry.cases.push({title,outcome:'fail',error:e.message});console.error(name+' FAIL '+title+': '+e.message)}
      finally{await page.close();}
    }
    for(const profile of ['light','dark','hc-light','hc-dark']){
      const page=await context.newPage();page.setDefaultTimeout(3500);await page.goto(fileUrl);
      try{
        await page.getByLabel('Profile').selectOption(profile);
        await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
        for(const surface of ['shell','drawer','palette']){
          if(surface==='drawer')await page.getByRole('button',{name:'Show drawer'}).click();
          if(surface==='palette')await page.getByRole('button',{name:'Open palette'}).click();
          const violations=await page.evaluate(async()=>{const r=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});return r.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,failure:n.failureSummary}))}));});
          entry.axe.push({profile,surface,violations});if(violations.length)failed=true;
        }
      }catch(e){entry.errors.push(e.message);failed=true;}finally{await page.close();}
    }
    await context.close();
    entry.uncaught=uncaught;entry.externalRequests=remote;if(uncaught.length||remote.length)failed=true;
  }finally{await browser.close();}
}
await mkdir('evidence',{recursive:true});await writeFile('evidence/packed-acceptance.json',JSON.stringify(record,null,2)+'\n');
if(failed)process.exitCode=1;
