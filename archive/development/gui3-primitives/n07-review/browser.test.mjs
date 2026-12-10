import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { chromium, firefox } from 'playwright';
const req=createRequire(import.meta.url);
const url=pathToFileURL(resolve(dirname(fileURLToPath(import.meta.url)),'dist','GUI3-N07-Signal-Inspector-0.1.0-alpha.2.html')).href;
const implementations={chromium,firefox};
for(const engine of (process.env.BROWSERS||'chromium,firefox').split(',')){
 test(engine+' offline consumer workflows',{timeout:150000},async(t)=>{
  const executablePath=engine==='chromium'?process.env.CHROMIUM_EXECUTABLE:undefined;
  const browser=await implementations[engine].launch({executablePath,headless:true});
  t.after(()=>browser.close());
  const context=await browser.newContext({offline:true,viewport:{width:1100,height:760}});
  const page=await context.newPage();
  page.setDefaultTimeout(4000);
  const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
  await page.goto(url);
  const actions=page.getByRole('toolbar',{name:'Signal actions'});
  const next=actions.getByRole('button',{name:'Inspect next signal'});
  const clear=actions.getByRole('button',{name:'Clear signal filter'});
  const sep=page.getByRole('separator',{name:'Signals pane width'});
  const pinned=page.getByRole('button',{name:'Pin subject',exact:true});
  const filter=page.getByLabel('Filter signals');
  const detail=page.getByRole('article',{name:'Signal properties'}).getByRole('heading');
  await next.waitFor();
  await t.test('keyboard commands, stable pinned subject, native labeled edits and contextual disable',async()=>{
   assert.equal(await clear.isDisabled(),true);
   await next.focus();await next.press('Enter');
   assert.equal(await detail.innerText(),'Stream ready');
   await pinned.focus();await pinned.press('Space');
   assert.equal(await pinned.getAttribute('aria-pressed'),'true');
   const sample=page.getByRole('button',{name:'Sample valid',exact:true});
   await sample.click();
   assert.equal(await sample.getAttribute('aria-pressed'),'true');
   assert.equal(await detail.innerText(),'Stream ready');
   await page.getByRole('button',{name:'Locate inspected signal'}).click();
   assert.equal(await page.getByRole('button',{name:'Stream ready',exact:true}).getAttribute('aria-pressed'),'true');
   await sample.click();
   await pinned.click();
   assert.equal(await detail.innerText(),'Sample valid');
   await filter.fill('Reset');
   assert.equal(await sample.count(),0);
   assert.equal(await clear.isEnabled(),true);
   await next.focus();await next.press('ArrowRight');
   assert.ok(await clear.evaluate(e=>e===e.ownerDocument.activeElement),'roving toolbar focus should reach the newly enabled command');
   await clear.press('Enter');
   assert.equal(await filter.inputValue(),'');
   assert.equal(await detail.innerText(),'Sample valid');
  });
  await t.test('keyboard resize and drag both change rendered width; width restores after reload',async()=>{
   const value=async()=>Number(await sep.getAttribute('aria-valuenow'));
   const width=async()=>sep.evaluate(e=>e.getBoundingClientRect().left);
   await sep.focus();const initial=await value(),a=await width();
   await sep.press('ArrowRight');
   assert.ok(await value()>initial);assert.ok(await width()>a);
   await sep.press('Home');
   assert.equal(await value(),Number(await sep.getAttribute('aria-valuemin')));
   await sep.press('End');
   assert.equal(await value(),Number(await sep.getAttribute('aria-valuemax')));
   const b=await sep.boundingBox(),from=await value(),x=b.x+b.width/2,y=b.y+b.height/2;
   await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-95,y,{steps:6});await page.mouse.up();
   const after=await value();
   assert.ok(Math.abs((from-after)-95)<4,'pointer drag should resize pane by 95 CSS px, change '+(from-after));
   await page.reload();
   await sep.waitFor();
   assert.equal(await value(),after);
  });
  await t.test('responsive toolbar keeps full names in 736/735/531/530/320 px layouts',async()=>{
   for(const w of [736,735,531,530,320]){
    await page.setViewportSize({width:w,height:760});
    const expectedMode=w>735?'full':w>530?'short':'icons';
    await actions.locator('xpath=self::*[@data-mode="'+expectedMode+'"]').waitFor();
    assert.ok(await next.isVisible());assert.ok(await clear.isVisible());
    const rect=await actions.boundingBox();
    assert.ok(rect.x+rect.width<=w+1,'toolbar bounds at '+w);
    const name=(await next.innerText()).replace(/\s+/g,' ').trim();
    if(w>=736)assert.match(name,/Inspect next signal/);
    else if(w>530)assert.match(name,/Next/);
    else assert.ok(!/Inspect next signal|Next/.test(name),'label should collapse at '+w+', got '+name);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'page overflow at '+w);
   }
  });
  await t.test('4 N03 profiles × 3 densities; measured target and toolbar heights',async()=>{
   await page.setViewportSize({width:1100,height:760});
   const pairs=new Set();
   for(const theme of ['light','dark','hc-light','hc-dark']){
    await page.getByRole('combobox',{name:'Theme',exact:true}).selectOption(theme);
    pairs.add(await page.locator('main').evaluate(e=>{const css=getComputedStyle(e);return css.color+' / '+css.backgroundColor;}));
    for(const [density,target,bar,control] of [['compact',24,40,28],['comfortable',32,44,32],['touch',44,52,44]]){
     await page.getByRole('combobox',{name:'Density',exact:true}).selectOption(density);
     assert.equal(await page.locator('main').getAttribute('data-gui3-theme'),theme);
     const icon=await page.getByRole('button',{name:'Locate inspected signal'}).boundingBox();
     assert.ok(icon.width>=target && icon.height>=target,theme+'/'+density+': icon '+JSON.stringify(icon));
     const toolbar=await actions.boundingBox();
     assert.ok(Math.abs(toolbar.height-bar)<2,theme+'/'+density+': toolbar '+toolbar.height);
     const measured=await filter.evaluate(e=>e.getBoundingClientRect().height);
     assert.ok(measured>=control-0.02,theme+'/'+density+': input expected '+control+', got '+measured);
    }
   }
   assert.equal(pairs.size,4,'all four profiles must render distinct editor foreground/background pairs');
  });
  await t.test('automated accessibility scan in every theme',async()=>{
   await page.addScriptTag({path:req.resolve('axe-core/axe.min.js')});
   for(const theme of ['light','dark','hc-light','hc-dark']){
    await page.getByRole('combobox',{name:'Theme',exact:true}).selectOption(theme);
    const vs=await page.evaluate(async()=>{const res=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});return res.violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])]);});
    assert.deepEqual(vs,[],theme+' scan');
   }
  });
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  t.diagnostic('Verified '+engine+' '+browser.version()+' offline. No uncaught errors or external requests.');
 });
}
