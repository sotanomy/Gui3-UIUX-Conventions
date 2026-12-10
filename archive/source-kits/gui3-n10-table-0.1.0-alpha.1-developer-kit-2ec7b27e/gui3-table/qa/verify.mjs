import path from 'node:path';
import os from 'node:os';
import {readFile,writeFile,mkdir,readdir,rm} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {chromium,firefox} from 'playwright-core';
import {packCheck,project,digest,npmOutput} from './packed.mjs';
import {measure,settle} from './performance.mjs';
import {tests} from './fixture-checks.mjs';
import {profiles} from './profile-checks.mjs';
import {atlasTests} from './atlas-checks.mjs';
const require=createRequire(import.meta.url);
const output=process.env.QA_OUTPUT_DIR||path.join(project,'evidence');
await mkdir(output,{recursive:true});
const tar=path.resolve(process.argv[2]||path.join(project,'artifacts/gui3-table-0.1.0-alpha.1.tgz'));
const atlasArg=process.argv[3] || (await readdir(path.join(project,'artifacts'))).find(v=>v.endsWith('.html'));
const atlas=atlasArg?path.resolve(process.argv[3]?'.':path.join(project,'artifacts'),atlasArg):null;
const json=(name,value)=>writeFile(path.join(output,name),JSON.stringify(value,null,2)+'\n');
const fixture=await packCheck(tar);await json('packed.json',fixture.report);console.log('packed',fixture.report.budget.jsGzipBytes,'gzip bytes');
const args=(process.env.QA_SECTIONS||'functional,profiles,performance,atlas').split(',');
const report={
  candidateSha256:fixture.report.archiveSha256,atlasSha256:atlas?digest(await readFile(atlas)):null,
  sections:args,platform:{platform:process.platform,arch:process.arch,os:os.release(),cpu:os.cpus()[0]?.model,availableThreads:os.availableParallelism(),logicalCPUs:os.cpus().length,
    memoryBytes:os.totalmem(),node:process.version,npm:npmOutput(['--version'],project).trim(),esbuild:require('esbuild/package.json').version,
    n13:require('@gui3/qa/package.json').version,axe:require('axe-core/package.json').version,playwright:require('playwright-core/package.json').version,
    viewport:[1000,720],devicePixelRatio:1,locale:'en-US',timezone:'UTC',headless:true,offline:true},engines:{}};
for(const name of (process.env.BROWSERS||'chromium,firefox').split(',')){
  const engine={chromium,firefox}[name];
  const browser=await engine.launch({executablePath:process.env[name.toUpperCase()+'_EXECUTABLE']||undefined,headless:true});
  const out=report.engines[name]={version:browser.version(),externalRequests:[],errors:[]};
  const ctx=await browser.newContext({viewport:{width:1000,height:720},deviceScaleFactor:1,locale:'en-US',timezoneId:'UTC',offline:true,reducedMotion:'reduce'});
  ctx.on('request',req=>{if(/^https?:/.test(req.url()))out.externalRequests.push(req.url());});
  ctx.on('page',p=>p.on('pageerror',e=>out.errors.push(String(e))));
  try{
    for(const task of args){
      const p=await ctx.newPage();p.setDefaultTimeout(4000);
      try {
        if(task==='atlas' && !atlas){out.atlas={status:'untested',reason:'Atlas not supplied'};continue;}
        await p.goto(task==='atlas'?pathToFileURL(atlas).href:fixture.fixture);
        if(task!=='atlas'){await p.locator('[data-row-id="0"]').waitFor();await settle(p);}
        if(task==='functional')out.functional=await tests(p);
        if(task==='profiles')out.profiles=await profiles(p,name,output,fixture.fixture);
        if(task==='performance')out.performance=await measure(p);
        if(task==='atlas')out.atlas=await atlasTests(p,name);
        console.log(name,task,'recorded');
      }catch(e){out[task]={status:'failed',error:String(e).slice(0,1500)};console.error(name,task,String(e).slice(0,700));}
      finally{await p.close();await json('browser.json',report);}
    }
  }finally{await ctx.close();await browser.close();}
}
const failures=[];
for(const [name,r] of Object.entries(report.engines)){
  if(r.errors.length||r.externalRequests.length)failures.push(name+' runtime');
  if(args.includes('functional')&&(!r.functional?.isolatedRenders||Object.values(r.functional).some(x=>x.status==='failed')))failures.push(name+' workflows');
  if(args.includes('profiles')&&(!Array.isArray(r.profiles)||r.profiles.length!==12||r.profiles.some(x=>x.geometryGate!=='passed'||x.numericGate!=='passed'||!x.axe.ok||!x.n13.ok||x.sameCandidateReplay?.ok===false)))failures.push(name+' profiles');
  if(args.includes('performance')&&(!r.performance?.trajectories||Object.values(r.performance.query).some(x=>x.gate!=='passed')||Object.values(r.performance.trajectories).some(x=>x.frameGate!=='passed')))failures.push(name+' performance');
  if(args.includes('atlas')&&(!r.atlas||r.atlas.status!=='passed'))failures.push(name+' atlas');
}
if(fixture.report.budget.gate!=='passed')failures.push('Tier 1 bundle budget');
report.failures=failures;await json('browser.json',report);
if(!process.env.QA_KEEP_CONSUMER)await rm(fixture.consumer,{recursive:true,force:true});
if(failures.length){console.error('Open gates:',failures.join(', '));process.exitCode=1;}
