import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile, writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {chromium, firefox} from '../atlas/node_modules/playwright/index.mjs';

const chooserUrl = process.argv[2] ? pathToFileURL(process.argv[2]) :
  new URL('../atlas/GUI3-N06-Scenario-Atlas.html', import.meta.url);
const reportPath = process.argv[3] ?? new URL('./offline-preflight.json', import.meta.url);
const chartKey = 'n11-0.1.0';
const hostKey = 'n10-alpha.2-n11-0.1.0';
const historical = ['n07','n07-review','n13','n08','n09','n08-n09','n08-n09-review','n10','n11','n10-n11'];
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const read = (path, options) => readFile(new URL(path, import.meta.url), options);
const stable = {
  [chartKey]: {
    path: '../atlas/embedded/n11-0.1.0.html',
    sha256: '67be13b8b0ce627792349a787274d5df0d6f60cb03b1e5c66c1ac5074fe0a1b4',
  },
  [hostKey]: {
    path: '../atlas/embedded/n10-alpha.2-n11-0.1.0.html',
    sha256: '9aa76f319b0c7299bf63421b12a029e9739d7dce645c4eaf8af8d6d562626ff7',
  },
};
const chooser = await readFile(chooserUrl);
const oldChooser = await read('../inputs/v11-chooser.html','utf8');
const report = {
  purpose:'Executor 04 engineering preflight only. Not Agent 03 acceptance.',
  chooserSha256: hash(chooser),
  portableByteParity:{},
  browsers:{},
};
const payloads = {};
function extract(html,key) {
  const escaped = key.replaceAll('.','\\.');
  const m=html.match(new RegExp('<script[^>]*id="embedded-'+escaped+'"[^>]*>([A-Za-z0-9+/=]+)</script>'));
  assert.ok(m, 'Embedded payload missing for: '+key);
  return Buffer.from(m[1],'base64');
}
for (const key of [...historical,...Object.keys(stable)]) {
  const actual = extract(chooser.toString(),key);
  const expected = stable[key] ? await read(stable[key].path) : extract(oldChooser,key);
  assert.equal(hash(actual),hash(expected),key+' payload bytes differ');
  if (stable[key]) assert.equal(hash(actual),stable[key].sha256,key+' release checksum differs');
  report.portableByteParity[key] = {bytes:actual.length,sha256:hash(actual)};
  payloads[key] = actual.toString();
}
await writeFile(reportPath, JSON.stringify(report,null,2)+'\n');

function locate(suffix) { return chooserUrl.href+suffix; }
const routeLabel = { [chartKey]: /Released Charts Atlas/, [hostKey]: /Table\s*→\s*Chart detail/ };
const entryPoints = ['#package=N11','#decision=chart-data'];
const themes = ['light','dark','hc-light','hc-dark'];
const width = [1280,320];
async function checkCharts(page) {
  await page.getByText('@gui3/charts 0.1.0',{exact:true}).first().waitFor();
  assert.match(await page.title(), /0\.1\.0\)/);
}
async function checkHost(page) {
  await page.getByRole('heading',{name:'Signal history',exact:true}).waitFor();
  const runtime=await page.getByTestId('host-runtime').textContent();
  assert.match(runtime,/@gui3\/table 0\.1\.0-alpha\.2/);
  assert.match(runtime,/@gui3\/charts 0\.1\.0/);
  assert.match(runtime,/5\.6\.0-gui3-offline-bridge/);
}
async function checkHistory(page,key) {
  await page.goto(locate('?atlas='+key));
  const expectedTitle=payloads[key].match(/<title>([\s\S]*?)<\/title>/i)?.[1];
  if (expectedTitle && !expectedTitle.includes('&')) assert.equal(await page.title(),expectedTitle,key+' title');
  await page.locator('body').waitFor();
  await page.waitForFunction(() => document.body.innerText.trim().length > 0);
}
async function checkRows(page,width,theme) {
  await page.getByRole('combobox',{name:'Theme',exact:true}).selectOption(theme);
  await page.waitForFunction(theme => document.body.getAttribute('data-gui3-theme')===theme,theme);
  const rows=[];
  for (const [id,title] of ['Core clock','Bus clock'].entries()) {
    const row=page.locator('[data-row-id="'+id+'"]');
    const button=row.getByRole('button',{name:'Open chart detail for History',exact:true});
    const handle=await button.elementHandle();
    const cell=button.locator('..');
    await cell.focus();
    await cell.press('Enter');
    const dialog=page.getByRole('dialog');
    await dialog.getByText(title+' samples',{exact:true}).first().waitFor();
    const svg=dialog.locator('svg[data-zr-dom-id]');
    await svg.locator('path[fill="none"]').first().waitFor({state:'attached'});
    const plot=await svg.evaluate((el,id)=>{
      const points=d=>[...d.matchAll(/([ML])([-\d.]+)\s+([-\d.]+)/g)].map(([,op,x,y])=>[op,+x,+y]);
      const expectedSequence=id===0?'MLLML':'MLLLLL';
      const path=[...el.querySelectorAll('path[fill="none"][d]')]
        .map(p=>points(p.getAttribute('d')))
        .find(path=>path.map(([op])=>op).join('')===expectedSequence);
      if (!path) return {actualD:[...el.querySelectorAll('path')].map(p=>p.getAttribute('d'))};
      const ticks=[...el.querySelectorAll('text[dominant-baseline="middle"]')]
        .map(tick=>[Number(tick.textContent),Number(tick.getAttribute('y'))])
        .filter(pair=>pair.every(Number.isFinite));
      const [[min,minY],[max,maxY]]=[ticks.at(0)??[NaN,NaN],ticks.at(-1)??[NaN,NaN]];
      const zeroY=minY+(0-min)*(maxY-minY)/(max-min);
      return {path,zeroY, actualD:[...el.querySelectorAll('path')].map(p=>p.getAttribute('d'))};
    },id);
    assert.ok(plot.path, 'No expected segmented plot for row '+id+' '+JSON.stringify(plot));
    if (id===0) {
      assert.ok(Math.abs(plot.path[0][2]-plot.zeroY)<=1,'0.00 is not on the plotted scale at y=0');
      assert.ok(plot.path[3][1]-plot.path[2][1] > (plot.path[1][1]-plot.path[0][1])*1.7,'Expected an actual missing x vertex');
    }
    await dialog.getByRole('button',{name:'Toggle accessible data table',exact:true}).press('Enter');
    const table=dialog.getByRole('table');
    await table.waitFor();
    const samples=await table.getByRole('row').allTextContents();
    assert.equal(samples.length,7,'Expected six table rows plus heading');
    if (id===0) {
      assert.equal(await table.getByRole('row').nth(1).getByRole('cell').last().textContent(),'0.00');
      assert.equal(await table.getByRole('row').nth(4).getByRole('cell').last().textContent(),'Missing sample');
    }
    await page.keyboard.press('Escape');
    await dialog.waitFor({state:'hidden'});
    await page.waitForFunction(el=>el.ownerDocument.activeElement===el && el.ownerDocument.hasFocus(),handle);
    assert.equal(await handle.evaluate(el=>el.closest('[data-row-id]').getAttribute('data-row-id')),String(id));
    rows.push({id,fixture:title,vertices:plot.path.length,tableSamples:samples,escapeRestoredOrigin:true});
  }
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  if (overflow>1) throw new Error('Page overflow '+overflow+' px at '+width+' in '+theme);
  return rows;
}

const requested=(process.env.GUI3_REPLAY_ENGINES??'chromium,firefox').split(',');
for (const [name,engine] of Object.entries({chromium,firefox})) {
  if (!requested.includes(name)) continue;
  const browserRun={status:'not-run',routes:[],historical:[],fixtures:[],network:[],errors:[]};
  report.browsers[name]=browserRun;
  let browser;
  try {
    const executablePath=process.env[name.toUpperCase()+'_EXECUTABLE'] || undefined;
    const extraArgs=name==='chromium' && process.env.GUI3_CHROMIUM_SERVERLESS==='1'
      ? ['--disable-dev-shm-usage','--no-sandbox','--disable-setuid-sandbox','--no-zygote','--single-process'] : [];
    browser=await engine.launch({executablePath,args:extraArgs});
    browserRun.version=browser.version();
    const context=await browser.newContext({offline:true,viewport:{width:1280,height:800}});
    const page=await context.newPage();
    page.setDefaultTimeout(6500);
    page.on('pageerror',err=>browserRun.errors.push(String(err)));
    page.on('console',msg=>{ if(msg.type()==='error') browserRun.errors.push(msg.text()); });
    page.on('request',request=>{if (/^https?:/.test(request.url())) browserRun.network.push(request.url())});
    for (const entry of entryPoints) {
      for (const [key,check] of [[chartKey,checkCharts],[hostKey,checkHost]]) {
        await page.goto(locate(entry));
        const link=page.getByRole('link',{name:routeLabel[key]});
        assert.equal(await link.count(),1,entry+' '+key);
        assert.equal(await link.getAttribute('href'),'?atlas='+key,entry+' '+key);
        await link.press('Enter');
        await check(page);
        assert.equal(new URL(page.url()).searchParams.get('atlas'),key);
        await page.reload();
        await check(page);
        browserRun.routes.push({entry,key,keyboardEntry:true,reloaded:true});
      }
    }
    for (const key of historical) {
      await checkHistory(page,key);
      browserRun.historical.push(key);
    }
    for (const w of width) {
      await page.setViewportSize({width:w,height:800});
      for (const theme of themes) {
        await page.goto(locate('?atlas='+hostKey));
        await checkHost(page);
        browserRun.fixtures.push({width:w,theme,rows:await checkRows(page,w,theme)});
      }
    }
    assert.deepEqual(browserRun.network,[]);
    assert.deepEqual(browserRun.errors,[]);
    browserRun.status='passed';
  } catch(error) {
    browserRun.status=browser ? 'failed' : 'blocked';
    browserRun.failure=error.stack ?? String(error);
  } finally {
    await browser?.close();
    await writeFile(reportPath, JSON.stringify(report,null,2)+'\n');
    console.log(name,browserRun.status,browserRun.failure??'');
  }
}
if (Object.values(report.browsers).some(engine=>engine.status!=='passed')) process.exitCode=1;
