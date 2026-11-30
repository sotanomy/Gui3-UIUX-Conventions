import {after, before, test} from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {resolve,dirname} from 'node:path';
import {chromium,firefox,webkit} from 'playwright';

const url=pathToFileURL(resolve(dirname(fileURLToPath(import.meta.url)),'../index.html')).href;
const family=process.env.GUI3_BROWSER || 'chromium';
let browser;
before(async()=>{
  const type={chromium,firefox,webkit}[family];
  if(!type) throw new Error('Choose chromium, firefox or webkit.');
  browser=await type.launch({executablePath:process.env.GUI3_BROWSER_PATH||undefined,headless:true});
  console.log('Engine '+family+' '+browser.version()+'; offline file URL.');
});
after(async()=>browser?.close());
async function withPage(fn,options={}) {
  const ctx=await browser.newContext({viewport:{width:1120,height:760},offline:family!=='webkit',...options});
  // WebKit's offline emulation also rejects local file navigation. Block HTTP(S) explicitly.
  if(family==='webkit') await ctx.route(/^https?:/,route=>route.abort('internetdisconnected'));
  const page=await ctx.newPage();page.setDefaultTimeout(4000);
  const errors=[], network=[];
  function observe(p) {
    p.on('pageerror',e=>errors.push(String(e)));
    p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
  }
  observe(page);ctx.on('page',observe);
  try {
    await page.goto(url);await page.getByRole('heading',{name:'GUI3 UX Core Reviewer'}).waitFor();
    await fn(page,ctx);
    assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  }finally{await ctx.close();}
}
const btn=(page,name)=>page.getByRole('button',{name,exact:true});
const obj=(page,title)=>page.getByRole('toolbar').getByRole('button',{name:new RegExp(title)});
const focused=loc=>loc.evaluate(e=>e===e.ownerDocument.activeElement);
const waitFrame=page=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));

test('Roving focus, selection and acknowledgement stay independent across a duplicate pending press',()=>withPage(async page=>{
  const first=obj(page,'Input channel'), second=obj(page,'Trigger filter');
  assert.equal(await first.getAttribute('aria-current'),'true');
  assert.equal(await btn(page,'Apply selection').isDisabled(),true);
  await first.focus(); await page.keyboard.press('ArrowDown');
  assert.equal(await focused(second),true);
  assert.equal(await first.getAttribute('aria-pressed'),'true');
  await page.keyboard.press('Space');
  assert.equal(await second.getAttribute('aria-pressed'),'true');
  assert.equal(await first.getAttribute('aria-current'),'true');
  const apply=btn(page,'Apply selection');await apply.focus();await page.keyboard.press('Enter');
  const pending=btn(page,'Applying…');
  assert.equal(await pending.isDisabled(),true);
  await pending.evaluate(e=>{e.click();e.click();});
  await obj(page,'Capture buffer').click();
  await page.waitForFunction(()=>document.querySelector('[aria-current=true]')?.textContent.includes('Trigger filter'));
  assert.equal(await obj(page,'Capture buffer').getAttribute('aria-pressed'),'true');
  assert.equal(await page.getByRole('list',{name:'Session history'}).getByText('Applied Trigger filter.',{exact:true}).count(),1);
}));

test('Follow output and follow input preserve the edge and original applied object',()=>withPage(async page=>{
  for(const title of ['Trigger filter','Capture buffer','Record output']) {
    await btn(page,'Follow output → '+title).click();
    await page.getByRole('heading',{name:title,exact:true}).waitFor();
  }
  await btn(page,'Follow input → Capture buffer').click();
  await page.getByRole('heading',{name:'Capture buffer',exact:true}).waitFor();
  assert.equal(await obj(page,'Capture buffer').getAttribute('aria-pressed'),'true');
  assert.equal(await obj(page,'Input channel').getAttribute('aria-current'),'true');
  await page.getByRole('list',{name:'Session history'}).getByText('Followed Record output → Capture buffer.').waitFor();
}));

test('Geometric pointer transit keeps preview open; pointer can leave and dismiss it',()=>withPage(async page=>{
  const anchor=btn(page,'Quick inspect');await anchor.hover();
  const preview=page.getByRole('dialog',{name:'Preview Input channel'});await preview.waitFor();
  const a=await anchor.boundingBox(), b=await preview.boundingBox();
  const y=a.y+a.height*.6, x=a.x+a.width;
  assert.ok(b.x>x,'wide reviewer must leave a pointer transit gap');
  await page.mouse.move(x-1,y);
  await page.mouse.move(x+1,y+1);
  await preview.evaluate(panel=>{
    const original=panel.getBoundingClientRect;
    let reads=0;
    panel.getBoundingClientRect=function(){reads++;return original.call(this);};
    panel.finishMeasuring=()=>{delete panel.getBoundingClientRect;delete panel.finishMeasuring;return reads;};
  });
  await page.mouse.move((x+b.x)/2,y+4,{steps:4});
  assert.equal(await preview.evaluate(panel=>panel.finishMeasuring()),0,'pointer transit synchronously measured the panel');
  await page.waitForTimeout(240);
  assert.equal(await preview.isVisible(),true);
  await page.mouse.move(b.x+15,b.y+b.height*.55);
  await page.waitForTimeout(240);
  assert.equal(await preview.isVisible(),true);
  await page.mouse.move(5,5);await preview.waitFor({state:'hidden'});
  await anchor.hover();await preview.waitFor();await page.mouse.click(5,5);
  await preview.waitFor({state:'hidden'});
}));

test('Keyboard preview pins the object, traps modal focus and unwinds both overlays',()=>withPage(async page=>{
  const quick=btn(page,'Quick inspect');await quick.focus();await page.keyboard.press('Enter');
  const pin=btn(page,'Pin this preview');assert.equal(await focused(pin),true);
  await page.keyboard.press('Enter');
  const dialog=page.getByRole('dialog',{name:'Inspect Input channel'});await dialog.waitFor();
  assert.equal(await dialog.evaluate(e=>e.matches(':modal')),true);
  const mark=btn(page,'Mark reviewed…');await mark.focus();await page.keyboard.press('Enter');
  const child=page.getByRole('dialog',{name:'Mark object reviewed'});await child.waitFor();
  assert.equal(await child.evaluate(e=>{
    e.ownerDocument.querySelector('.desk button').focus();
    return e.contains(e.ownerDocument.activeElement);
  }),true);
  await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');
  assert.equal(await child.evaluate(e=>e.contains(e.ownerDocument.activeElement)),true);
  await page.keyboard.press('Escape');await child.waitFor({state:'hidden'});
  assert.equal(await focused(mark),true);assert.equal(await dialog.isVisible(),true);
  await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
  assert.equal(await focused(quick),true);
}));

test('Owner document, context and overlay stacks are isolated in a real auxiliary window',()=>withPage(async page=>{
  await page.getByLabel('Theme').selectOption('dark');await page.getByLabel('Density').selectOption('comfortable');
  const [aux]=await Promise.all([page.waitForEvent('popup'),btn(page,'Open window').click()]);
  aux.setDefaultTimeout(4000);
  await aux.getByRole('heading',{name:'Input channel'}).waitFor();
  await obj(page,'Capture buffer').click();await aux.getByRole('heading',{name:'Capture buffer'}).waitFor();
  await btn(aux,'Pin inspector').click();
  const ad=aux.getByRole('dialog',{name:'Inspect Capture buffer'});await ad.waitFor();
  await obj(page,'Record output').click();
  assert.equal(await ad.isVisible(),true);
  const mainPin=btn(page,'Pin inspector');await mainPin.click();
  const md=page.getByRole('dialog',{name:'Inspect Record output'});await md.waitFor();
  const ctx=await ad.evaluate(e=>{const h=e.closest('[data-gui3-portal]');return [h.dataset.gui3Theme,h.dataset.gui3Density,h.ownerDocument===document];});
  assert.deepEqual(ctx,['dark','comfortable',true]);
  await aux.keyboard.press('Escape');await ad.waitFor({state:'hidden'});
  assert.equal(await md.isVisible(),true);assert.equal(await focused(btn(aux,'Pin inspector')),true);
  await page.keyboard.press('Escape');await md.waitFor({state:'hidden'});assert.equal(await focused(mainPin),true);
  await aux.close();
}));

test('Palette, density and narrow layouts remain usable with standalone token styles',()=>withPage(async page=>{
  const swatches=new Map();
  for(const theme of ['light','dark','hc-light','hc-dark']) {
    await page.getByLabel('Theme').selectOption(theme);
    const editor=page.locator('.desk');
    const color=await editor.evaluate(e=>getComputedStyle(e).backgroundColor);
    swatches.set(theme,color);
    for(const [density,height] of [['compact',28],['comfortable',32],['touch',44]]) {
      await page.getByLabel('Density').selectOption(density);await waitFrame(page);
      const size=await btn(page,'Pin inspector').boundingBox();
      assert.ok(size.height>=height,theme+' '+density+' hit target');
    }
  }
  assert.notEqual(swatches.get('light'),swatches.get('dark'));
  assert.notEqual(swatches.get('hc-dark'),swatches.get('dark'));
  for (const width of [768,520,360,320]) {
    await page.setViewportSize({width,height:720});
    await btn(page,'Pin inspector').scrollIntoViewIfNeeded();
    assert.equal(await page.locator('.desk').evaluate(e=>e.scrollWidth<=e.clientWidth),true,'outer overflow at '+width);
    assert.equal(await page.locator('.editor').evaluate(e=>e.scrollWidth<=e.clientWidth),true,'editor overflow at '+width);
    await btn(page,'Pin inspector').click();
    const dialog=page.getByRole('dialog',{name:'Inspect Input channel'});
    const b=await dialog.boundingBox();assert.ok(b.x>=0 && b.x+b.width<=width+.5);
    await page.keyboard.press('Escape');
  }
}));

test('Touch activation opens the same contextual preview and pin action',()=>withPage(async page=>{
  await page.getByLabel('Density').selectOption('touch');
  await btn(page,'Quick inspect').tap();
  await btn(page,'Pin this preview').tap();
  const d=page.getByRole('dialog',{name:'Inspect Input channel'});await d.waitFor();
  await btn(page,'Close inspector').tap();await d.waitFor({state:'hidden'});
},{hasTouch:true,viewport:{width:390,height:844}}));
