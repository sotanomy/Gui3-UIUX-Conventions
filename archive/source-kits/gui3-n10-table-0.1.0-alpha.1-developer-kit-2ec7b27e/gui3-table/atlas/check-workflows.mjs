import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
import {chromium} from 'playwright-core';
import {createRecipe} from './recipes.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const file=process.argv[2] || path.join(root,'artifacts/GUI3-N10-Table-Atlas-0.1.0-alpha.1.html');
const browser=await chromium.launch({executablePath:process.env.GUI3_CHROMIUM_PATH || process.env.GUI3_BROWSER_PATH || undefined,
  headless:true,args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:1440,height:900}});
page.setDefaultTimeout(5000);
const requests=[],errors=[],routes=[],retries=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
const name={local:'Local',server:'Server',browse:'Browse',edit:'Edit',single:'Single row',bulk:'Bulk'};
const row=id=>page.locator('[data-row-id="'+id+'"]');
try {
  await page.goto(pathToFileURL(file).href);
  for (const mode of ['local','server']) for (const intent of ['browse','edit']) for (const action of ['single','bulk']) {
    for (const part of [mode,intent,action]) await page.getByRole('radio',{name:name[part],exact:true}).check();
    await page.getByRole('button',{name:'Open example'}).click();
    await row(0).waitFor();
    assert.ok(page.url().endsWith('#'+[mode,intent,action].join('-')));
    await page.getByRole('tab',{name:'React source'}).click();
    assert.equal(await page.getByLabel('RegisterMap.tsx contents').innerText(),createRecipe({mode,intent,action}).trimEnd()+'\n');
    await page.getByRole('tab',{name:'Live example'}).click();
    if(intent==='edit') {
      const cell=row(0).locator('[data-column-id=value]');
      await cell.focus();await page.keyboard.press('Enter');
      await page.getByLabel('Edit Value').fill('123');await page.keyboard.press('Enter');
      await page.waitForFunction(()=>document.querySelector('[data-row-id="0"] [data-column-id=value]')?.textContent==='123');
    }
    if(action==='bulk') {
      await page.getByRole('button',{name:'Select all 128 matching rows'}).click();
      await page.getByLabel('Select row 0',{exact:true}).uncheck();
      await page.getByRole('button',{name:'Next page'}).click();
      await row(32).waitFor();
      assert.equal(await page.getByLabel('Select row 32',{exact:true}).isChecked(),true);
      const downloaded=page.waitForEvent('download');
      await page.getByRole('button',{name:'Export 127 selected'}).click();
      const download=await downloaded,downloadedCsv=await readFile(await download.path(),'utf8');
      const ids=downloadedCsv.split('\r\n').slice(1).map(line=>Number(line.split(',')[0]));
      assert.deepEqual(ids,Array.from({length:127},(_,i)=>i+1));
    }
    routes.push({mode,intent,action,copySourceMatches:true,edit:intent==='edit'?'committed unsigned value 123':undefined,
      exportedIds:action==='bulk'?'1–127 inclusive, row 0 excluded':undefined});
  }
  for(const mode of ['local','server']) {
    await page.goto(pathToFileURL(file).href+'#'+mode+'-browse-single');
    await row(0).waitFor();
    const select=page.getByLabel('Preview state');
    await select.selectOption('empty');await page.getByText('No matching rows',{exact:true}).waitFor();
    await select.selectOption('loading');
    await page.getByText(mode==='server'?'Loading rows…':'Loading the local register map…',{exact:true}).waitFor();
    await select.selectOption('error');await page.getByRole('button',{name:'Retry'}).click();
    await row(0).waitFor();
    assert.equal(await select.inputValue(),'ready');retries.push({mode,empty:true,loading:true,errorRetry:true});
  }
  await page.getByLabel('Select row 0',{exact:true}).check();
  const historyCell=row(1).locator('[data-column-id=samples]');
  await historyCell.focus();await page.keyboard.press('Enter');
  await page.getByRole('dialog',{name:'Chart detail'}).waitFor();
  assert.ok(await page.getByRole('region',{name:'Register samples'}).innerText().then(s=>s.includes('SYS_STATUS')));
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Open chart detail for History');
  assert.equal(await page.getByLabel('Select row 0',{exact:true}).isChecked(),true);
  await page.getByRole('tab',{name:'React source'}).click();
  await page.getByRole('tab',{name:'Live example'}).click();
  assert.equal(await page.getByLabel('Select row 0',{exact:true}).isChecked(),true);
  await page.getByLabel('Preview width').selectOption('320');
  await page.locator('.gt-toolbar[data-width-mode=icons]').waitFor();
  const geom=await page.locator('.gt-toolbar').evaluate(el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height,scrollWidth:el.scrollWidth}));
  assert.equal(geom.width,320);assert.ok(geom.scrollWidth<=320);assert.equal(geom.height,40);
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  const report={htmlSha256:createHash('sha256').update(await readFile(file)).digest('hex'),browser:browser.version(),
    fixture:'standalone file://, 1440 × 900; no network',routes,retries,compact320:geom,chartKeyboard:{triggerRow:1,triggerLabel:"Open chart detail for History",returnedFocus:true,selectedId0Retained:true},errors,httpRequests:requests};
  await mkdir(path.join(root,'evidence'),{recursive:true});
  await writeFile(path.join(root,'evidence/atlas-workflows.json'),JSON.stringify(report,null,2)+'\n');
  console.log('8 routes, 4 edit commits, 4 cross-page CSV exports, 2 error recoveries, 320px toolbar passed.');
} finally {await browser.close();}
