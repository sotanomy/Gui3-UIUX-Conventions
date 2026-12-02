// Targeted replay preserves measurements for the exact package and original full run.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium,firefox} from 'playwright-core';
import {atlasTests} from './atlas-checks.mjs';
import {digest,project} from './packed.mjs';
const reportFile=path.join(project,'evidence/browser.json');
const base=JSON.parse(await readFile(reportFile));
const atlas=path.join(project,'artifacts/GUI3-N10-Table-Atlas-0.1.0-alpha.1.html');
const pkg=path.join(project,'artifacts/gui3-table-0.1.0-alpha.1.tgz');
assert.equal(digest(await readFile(atlas)),base.atlasSha256);assert.equal(digest(await readFile(pkg)),base.candidateSha256);
const result={candidateSha256:base.candidateSha256,atlasSha256:base.atlasSha256,
  reason:'The original copy-paste test issued Paste before the asynchronous clipboard writer had completed. Replay waits for the actual N06 copied state before pressing Paste. Package, Atlas and recorded performance measurements are unchanged.',engines:{}};
for(const [name,engine] of Object.entries({chromium,firefox})){
  const original=base.engines[name].atlas;
  const b=await engine.launch({executablePath:process.env[name.toUpperCase()+'_EXECUTABLE']||undefined,headless:true});
  const ctx=await b.newContext({viewport:{width:1000,height:720},deviceScaleFactor:1,offline:true,locale:'en-US',timezoneId:'UTC',reducedMotion:'reduce'});
  const page=await ctx.newPage();page.setDefaultTimeout(4000);const errors=[],externalRequests=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>{if(/^https?:/.test(r.url()))externalRequests.push(r.url());});
  try {await page.goto(pathToFileURL(atlas).href);const current=await atlasTests(page,name);
    result.engines[name]={initial:original,current,version:b.version(),errors,externalRequests};
    base.engines[name].atlas=current;
    const failure=name+' atlas';base.failures=base.failures.filter(f=>f!==failure);
    if(current.status!=='passed'||errors.length||externalRequests.length)base.failures.push(failure);
    console.log(name,current.status,JSON.stringify(Object.entries(current.checks).filter(([,c])=>c.status!=='passed')));
  }finally{await b.close();}
}
await writeFile(path.join(project,'evidence/atlas-replay.json'),JSON.stringify(result,null,2)+'\n');
base.atlasReplay='atlas-replay.json';
await writeFile(reportFile,JSON.stringify(base,null,2)+'\n');
