// Check host-owned extension renders against a clean install of the packed candidate.
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { chromium, firefox } from 'playwright-core';

const project = fileURLToPath(new URL('../', import.meta.url));
const tar = path.resolve(process.argv[2] ?? path.join(project, 'artifacts/gui3-table-0.1.0-alpha.1.tgz'));
const temp = await mkdtemp(path.join(os.tmpdir(), 'gui3-table-extension-'));
const file = path.join(temp, 'host.tsx');
const fixture = `import {createRoot} from 'react-dom/client';
import {DataGrid, type TableColumn, type TableExtension} from '@gui3/table';
import '@gui3/tokens/tokens.css';
import '@gui3/table/styles.css';
interface Row {id:number; bank:string; value:number}
const rows:Row[]=[{id:0,bank:'Core',value:10},{id:1,bank:'IO',value:11},{id:2,bank:'Core',value:12}];
const columns:TableColumn<Row>[]=[{id:'bank',label:'Bank',value:r=>r.bank},{id:'value',label:'Value',value:r=>r.value,kind:'number'}];
const aggregate:TableExtension<Row,'aggregation'>={id:'host.pageSum',point:'aggregation',
  render:({rows,query})=><output data-host="sum">{JSON.stringify({ids:rows.map(r=>r.id),total:rows.reduce((sum,r)=>sum+r.value,0),page:query.pageIndex,search:query.search})}</output>};
const preview:TableExtension<Row,'batchEditing'>={id:'host.batchPreview',point:'batchEditing',
  render:({selection})=><output data-host="selection">{JSON.stringify(selection.mode==='explicit'
    ? {mode:selection.mode,ids:[...selection.ids]} : {mode:selection.mode,excluded:[...selection.excluded],search:selection.query.search})}</output>};
createRoot(document.querySelector('main')!).render(<DataGrid label="Extension check" getRowId={r=>r.id} columns={columns}
  source={{mode:'client',rows}} initialQuery={{pageSize:2}} extensions={[aggregate,preview]}/>);`;

const report = {
  candidate: path.basename(tar),
  candidateSha256: createHash('sha256').update(await readFile(tar)).digest('hex'),
  fixtureSourceSha256: createHash('sha256').update(fixture).digest('hex'),
  scope: 'Two host extensions use the public packed API. The aggregation and batchEditing entries are integration fixtures.',
  browsers: {}
};
try {
  execFileSync(process.execPath, [path.join(project, 'scripts/install-consumer.mjs'), temp, tar], {stdio:'pipe'});
  await writeFile(file, fixture);
  // The runtime install intentionally includes no development dependencies. Supply only the
  // project's pinned TypeScript declarations for this extra compilation of a host application.
  for (const name of ['@types/react', '@types/react-dom', 'csstype']) {
    const dest = path.join(temp, 'node_modules', name);
    await mkdir(path.dirname(dest), {recursive:true});
    await cp(path.join(project, 'node_modules', name), dest, {recursive:true});
  }
  execFileSync(process.execPath, [path.join(project,'node_modules/typescript/bin/tsc'), '--noEmit','--strict',
    '--skipLibCheck','--target','ES2022','--module','ESNext','--moduleResolution','Bundler','--jsx','react-jsx','host.tsx'], {cwd:temp});
  report.hostTypecheck = 'passed';
  await build({entryPoints:[file],outfile:path.join(temp,'host.js'),bundle:true,jsx:'automatic',target:'es2022',minify:true,define:{'process.env.NODE_ENV':'"production"'}});
  await writeFile(path.join(temp,'host.html'), '<!doctype html><html lang="en"><head><title>Extension check</title><link rel="stylesheet" href="host.css"></head><body class="gui3-root"><main style="height:500px"></main><script src="host.js"></script></body></html>');
  for (const [name, engine] of Object.entries({chromium,firefox})) {
    const browser = await engine.launch({headless:true,executablePath:process.env[name.toUpperCase()+'_EXECUTABLE']||undefined});
    const results = report.browsers[name] = {version:browser.version(), observations:[], externalRequests:[]};
    try {
      const context=await browser.newContext({offline:true});
      context.on('request',req=>{if(/^https?:/.test(req.url()))results.externalRequests.push(req.url());});
      const page=await context.newPage();page.setDefaultTimeout(4000);
      await page.goto(pathToFileURL(path.join(temp,'host.html')).href);
      async function snapshot(action, sum, selection) {
        await page.waitForFunction(({sum,selection})=>
          document.querySelector('[data-host=sum]')?.textContent===JSON.stringify(sum)
          && document.querySelector('[data-host=selection]')?.textContent===JSON.stringify(selection),{sum,selection},{timeout:4000});
        const actual=await page.locator('[data-host]').evaluateAll(nodes=>Object.fromEntries(nodes.map(el=>[el.dataset.host,JSON.parse(el.textContent)])));
        results.observations.push({action,...actual});
      }
      const empty={mode:'explicit',ids:[]}, zero={mode:'explicit',ids:[0]}, initial={ids:[0,1],total:21,page:0,search:''};
      await snapshot('Initial page',initial,empty);
      await page.getByRole('checkbox',{name:'Select row 0',exact:true}).click();
      await snapshot('Select numeric ID 0',initial,zero);
      await page.getByRole('button',{name:'Next page'}).click();
      await snapshot('Next page',{ids:[2],total:12,page:1,search:''},zero);
      await page.getByRole('searchbox',{name:'Search rows'}).fill('Core');
      const filtered={ids:[0,2],total:22,page:0,search:'Core'};
      await snapshot('Search across the dataset',filtered,zero);
      await page.getByRole('button',{name:'Select all 2 matching rows'}).click();
      await snapshot('Select matching query',filtered,{mode:'matching',excluded:[],search:'Core'});
      await page.getByRole('checkbox',{name:'Select row 0',exact:true}).click();
      await snapshot('Exclude numeric ID 0',filtered,{mode:'matching',excluded:[0],search:'Core'});
      assert.deepEqual(results.externalRequests,[]);
      results.status='passed';
    } finally { await browser.close(); }
  }
  report.status='passed';
} catch(error) {
  report.status='failed';report.error=String(error);process.exitCode=1;
} finally {
  const output=path.join(project,'evidence','extension.json');
  await mkdir(path.dirname(output),{recursive:true});
  await writeFile(output, JSON.stringify(report,null,2)+'\n');
  await rm(temp,{recursive:true,force:true});
  console.log(report.status,report.candidateSha256,report.error??'');
}
