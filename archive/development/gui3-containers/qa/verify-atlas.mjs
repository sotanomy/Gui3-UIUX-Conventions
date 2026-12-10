import {chromium,firefox} from 'playwright-core';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const require=createRequire(import.meta.url);
const filepath=process.argv[2];
if (!filepath) throw new Error('Pass the path to n07-container-atlas.html');
const record={file:'n07-container-atlas.html',sha256:createHash('sha256').update(await readFile(filepath)).digest('hex'),browsers:{}};
const fileUrl=pathToFileURL(resolve(filepath)).href;
const btn=(page,name)=>page.getByRole('button',{name,exact:true});
const dialog=(page,name)=>page.getByRole('dialog',{name,exact:true});
const scopes={
 preview:async page=>{
  const open=btn(page,'Preview capture');await open.click();await btn(page,'Pin preview').click();await btn(page,'Select CAP-B Link training').click();
  assert.equal(await page.getByTestId('editor-subject').textContent(),'CAP-B');
  assert.equal(await page.getByTestId('preview-subject').textContent(),'CAP-A');
  await btn(page,'Expand preview').click();await btn(page,'Close preview').click();
  assert.equal(await open.evaluate(e=>e===e.ownerDocument.activeElement),true);
 },
 panes:async page=>{
  const size=page.getByLabel('Workspace width'),sash=page.getByRole('separator',{name:'Capture explorer width'});
  await sash.focus();const original=Number(await sash.getAttribute('aria-valuenow'));await sash.press('ArrowRight');
  assert.ok(Number(await sash.getAttribute('aria-valuenow'))>original);
  for(const width of ['736','735','531','530','320']){
    await size.selectOption(width);const toolbar=page.getByRole('toolbar',{name:'Capture actions'});
    const mode=Number(width)>735?'full':Number(width)>530?'short':'icons';
    await page.waitForFunction(m=>document.querySelector('[role="toolbar"]').dataset.mode===m,mode);
    assert.equal(await toolbar.getAttribute('data-mode'),mode);
  }
  await size.selectOption('Full');await btn(page,'Next capture').click();assert.equal(await page.getByTestId('editor-subject').textContent(),'CAP-B');
 },
 tabs:async page=>{
  const input=page.getByRole('textbox',{name:'Review note'});await input.fill('Timing confirmed');
  const section=btn(page,'Capture metadata');await section.click();
  const summary=page.getByRole('tab',{name:'Summary'}),activity=page.getByRole('tab',{name:'Activity'});
  await summary.focus();await summary.press('ArrowRight');await activity.press('Enter');await page.getByRole('region',{name:'Session activity'}).waitFor();
  await summary.click();await section.click();assert.equal(await input.inputValue(),'Timing confirmed');
 },
 commands:async page=>{
  await btn(page,'Next capture').click();assert.equal(await page.getByTestId('editor-subject').textContent(),'CAP-B');
  await btn(page,'Command palette').click();const search=page.getByRole('combobox',{name:'Search commands'});await search.fill('next');await search.press('Enter');
  assert.equal(await page.getByTestId('editor-subject').textContent(),'CAP-C');
  await btn(page,'Capture information').click();await dialog(page,'Capture information').waitFor();await page.keyboard.press('Escape');
 },
 layers:async page=>{
  const settings=btn(page,'Capture settings');await settings.click();
  const nested=btn(page,'Open command palette');await nested.click();await dialog(page,'Command palette').waitFor();
  await page.keyboard.press('Escape');await dialog(page,'Command palette').waitFor({state:'hidden'});assert.ok(await nested.evaluate(e=>e===e.ownerDocument.activeElement));
  await page.keyboard.press('Escape');await dialog(page,'Capture settings').waitFor({state:'hidden'});assert.ok(await settings.evaluate(e=>e===e.ownerDocument.activeElement));
 },
 windows:async page=>{
  const opened=page.waitForEvent('popup');await btn(page,'Open companion window').click();const popup=await opened;
  try{await btn(popup,'Select CAP-B Link training').click();await btn(popup,'Capture settings').click();await dialog(popup,'Capture settings').waitFor();await popup.keyboard.press('Escape');
  assert.equal(await popup.getByTestId('editor-subject').textContent(),'CAP-B');assert.equal(await page.getByTestId('editor-subject').textContent(),'CAP-A');}finally{await popup.close();}
 }
};
let failed=false;
for (const name of (process.env.BROWSERS??'chromium,firefox').split(',')){
 const browser=await ({chromium,firefox})[name].launch({executablePath:name==='chromium'?process.env.CHROMIUM_EXECUTABLE:undefined});
 const report=record.browsers[name]={version:browser.version(),scenarios:[],axe:[],errors:[]};
 try{
 const context=await browser.newContext({offline:true,viewport:{width:1200,height:820}});context.on('page',p=>p.on('pageerror',e=>report.errors.push(e.message)));
 for(const [id,check] of Object.entries(scopes)){
  const page=await context.newPage();page.setDefaultTimeout(4000);
  try{await page.goto(fileUrl+'#'+id);assert.equal(await page.getByLabel('Review scenario').inputValue(),id);
   await check(page);report.scenarios.push({id,outcome:'pass'});console.log(name+' PASS '+id);
  }catch(e){failed=true;report.scenarios.push({id,outcome:'fail',error:e.message});console.error(name+' FAIL '+id+': '+e.message);}finally{await page.close();}
 }
 const page=await context.newPage();await page.goto(fileUrl);await page.getByRole('heading',{name:'Container workbench'}).waitFor();await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
 for(const width of [1200,320]){
  await page.setViewportSize({width,height:820});
  const violations=await page.evaluate(async()=>{const r=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});return r.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,failure:n.failureSummary}))}));});
  if(violations.length)failed=true;report.axe.push({width,violations});
 }
 await context.close();if(report.errors.length)failed=true;
 }finally{await browser.close();}
}
await writeFile('evidence/atlas-acceptance.json',JSON.stringify(record,null,2)+'\n');if(failed)process.exitCode=1;
