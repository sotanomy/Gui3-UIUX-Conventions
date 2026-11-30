import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import * as playwright from 'playwright';

const bundle = await build({entryPoints:[fileURLToPath(new URL('browser-entry.jsx',import.meta.url))],bundle:true,
  format:'iife',write:false,define:{'process.env.NODE_ENV':'"production"'}});
const html = await readFile(new URL('host.html',import.meta.url));
const server = createServer((request,response) => {
  if (request.url === '/app.js') { response.setHeader('Content-Type','text/javascript'); response.end(bundle.outputFiles[0].contents); }
  else if (request.url === '/tokens.css') { response.setHeader('Content-Type','text/css'); response.end('.gui3-root[data-gui3-density="touch"] { --test-tokens-loaded: yes }'); }
  else { response.setHeader('Content-Type','text/html'); response.end(html); }
});
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
async function exercise(browser) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(origin);
  await page.evaluate(() => {
    const doc = document, byId = id => doc.getElementById(id);
    window.commands = [];
    fixture.renderPressables(byId('react'), cmd => commands.push(cmd));
    fixture.attachRovingFocus(byId('tools'));
  });
  const run = page.locator('#run');
  await run.click(); await run.press('Enter'); await run.press('Space');
  assert.deepEqual(await page.evaluate(()=>commands),Array(3).fill({type:'press',entityId:0}));
  assert(await page.locator('#pending').isDisabled()); assert(await page.locator('#disabled').isDisabled());
  await page.locator('#pending').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Space');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'pending');
  await page.evaluate(()=>{document.querySelector('#pending').click();document.querySelector('#disabled').click();});
  assert.equal(await page.evaluate(()=>commands.length),3);
  assert.equal(await run.locator('svg').getAttribute('aria-hidden'),'true');
  await page.locator('#a').focus(); await page.keyboard.press('ArrowRight');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'c');
  await page.keyboard.press('ArrowRight'); assert.equal(await page.evaluate(()=>document.activeElement.id),'a');
  await page.evaluate(()=>document.querySelector('#tools').dir='rtl');
  await page.keyboard.press('ArrowLeft'); assert.equal(await page.evaluate(()=>document.activeElement.id),'c');
  await page.keyboard.press('Home'); assert.equal(await page.evaluate(()=>document.activeElement.id),'a');
  await page.evaluate(()=>document.querySelector('#c').hidden=true);
  await page.waitForFunction(()=>document.querySelector('#c').tabIndex===-1);
  await page.keyboard.press('End'); assert.equal(await page.evaluate(()=>document.activeElement.id),'a');
  await page.evaluate(() => {
    const doc = document, trigger=doc.querySelector('#open');
    const host=fixture.createPortalHost(trigger,{tokensHref:'/tokens.css'}), second=fixture.createPortalHost(trigger,{tokensHref:'/tokens.css'});
    second.dispose();
    const panel=doc.createElement('div'); host.element.append(panel);
    panel.innerHTML='<button id="inspect">Inspect</button>';
    window.reasons=[];
    const layer=fixture.registerOverlay({trigger,element:panel,onDismiss(reason){reasons.push(reason);host.dispose();}});
    doc.querySelector('#inspect').onclick=e=>{
      const owner=e.currentTarget;
      const inner=fixture.createPortalHost(owner);
      const dialog=doc.createElement('dialog'); dialog.setAttribute('aria-label','Inspect');
      dialog.innerHTML='<button id="more">More</button><button>Done</button>';
      inner.element.append(dialog);
      fixture.registerOverlay({trigger:owner,element:dialog,modal:true,onDismiss(reason){reasons.push(reason);inner.dispose();}});
    };
    window.layer=layer;
  });
  assert.equal(await page.locator('link[data-gui3-tokens]').count(),1);
  await page.evaluate(()=>document.querySelector('#surface').dataset.gui3Density='touch');
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('[data-gui3-portal]')).getPropertyValue('--test-tokens-loaded').trim()==='yes');
  await page.locator('#inspect').click(); assert(await page.locator('dialog:modal').isVisible());
  await page.evaluate(()=>document.querySelector('#a').focus());
  assert.equal(await page.evaluate(()=>Boolean(document.activeElement.closest('dialog'))),true);
  await page.evaluate(()=>{
    const owner=document.querySelector('#more'), nested=fixture.createPortalHost(owner);
    const content=document.createElement('div'); content.innerHTML='<button id="menuitem">Menu</button>'; nested.element.append(content);
    fixture.registerOverlay({trigger:owner,element:content,onDismiss(reason){reasons.push(reason);nested.dispose();}});
    document.querySelector('#menuitem').focus();
  });
  assert.equal(await page.evaluate(()=>document.activeElement.id),'menuitem');
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'more'); assert(await page.locator('dialog:modal').isVisible());
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'inspect');
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'open'); assert.deepEqual(await page.evaluate(()=>reasons),['escape','escape','escape']);

  // Verify the item that owns tabindex when a toolbar contains a second managed group.
  assert.deepEqual(await page.evaluate(() => {
    const outer=document.createElement('div'); document.body.append(outer);
    outer.innerHTML='<button data-i>One</button><div><button data-i tabindex="2">Two</button><button data-i>Three</button></div>';
    const child=outer.querySelector('div'), two=child.firstElementChild;
    const a=fixture.attachRovingFocus(outer,{selector:'[data-i]'});
    const b=fixture.attachRovingFocus(child,{selector:'[data-i]'});
    const isolated=two.tabIndex; b.dispose(); const merged=two.tabIndex; a.dispose();
    const original=two.tabIndex; outer.remove(); return [isolated,merged,original];
  }),[0,-1,2]);
  assert.deepEqual(await page.evaluate(async () => {
    const trigger=document.querySelector('#open'), surface=trigger.closest('main');
    surface.style.setProperty('--gui3-focus-ring','teal');
    const host=fixture.createPortalHost(trigger);
    const before=host.element.style.getPropertyValue('--gui3-focus-ring').trim();
    surface.style.removeProperty('--gui3-focus-ring');
    await new Promise(resolve => setTimeout(resolve,0));
    const after=host.element.style.getPropertyValue('--gui3-focus-ring');
    host.dispose(); return [before,after];
  }),['teal','']);

  // The pointermove handler receives cached geometry only, even across a long event burst.
  assert.deepEqual(await page.evaluate(async () => {
    const trigger=document.querySelector('#open'), panel=document.createElement('div');
    document.body.append(panel);
    let reads=0, events=[];
    panel.getBoundingClientRect=()=>{ reads++; return {left:100,right:140,top:0,bottom:100}; };
    const hover=fixture.attachHoverIntent(trigger,{getPanel:()=>panel,openDelay:0,closeDelay:5,transitDelay:1000,
      onOpen:()=>events.push('open'),onClose:()=>events.push('close')});
    const move=(node,type,x,y,pointerType='mouse') => node.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerType,clientX:x,clientY:y}));
    move(trigger,'pointerenter',0,50,'touch'); await new Promise(resolve=>setTimeout(resolve,10));
    const touch=events.length;
    hover.open(); move(trigger,'pointerleave',0,50);
    const before=reads;
    for (let x=1;x<100;x+=1) move(document,'pointermove',x,50);
    const delta=reads-before;
    move(panel,'pointerenter',101,50);
    await new Promise(resolve=>setTimeout(resolve,12));
    const kept=events.join(',');
    window.dispatchEvent(new Event('resize')); const resized=reads-before;
    move(panel,'pointerleave',150,105); await new Promise(resolve=>setTimeout(resolve,20));
    hover.dispose(); panel.remove(); return [touch,delta,kept,resized,events.join(',')];
  }),[0,0,'open',1,'open,close']);

  // A pointer outside a nested layer consumes just its stack entry.
  assert.deepEqual(await page.evaluate(() => {
    const trigger=document.querySelector('#open'), a=document.createElement('div'),b=document.createElement('div');
    document.body.append(a,b);
    const reasons=[], oa=fixture.registerOverlay({trigger,element:a,onDismiss:r=>reasons.push('outer '+r)});
    fixture.registerOverlay({trigger:a,element:b,onDismiss:r=>reasons.push('inner '+r)});
    document.querySelector('main').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true,button:0}));
    oa.dispose(); a.remove(); b.remove(); return reasons;
  }), ['inner outside']);

  // Real auxiliary browsing context accessed through its trigger.
  const popupEvent = page.waitForEvent('popup');
  await page.locator('#aux').click();
  const aux=await popupEvent;
  await aux.locator('#open').waitFor();
  await page.evaluate(()=>{
    const trigger=window.auxiliary.document.querySelector('#open');
    window.unmountAux = fixture.renderPortal(document.querySelector('#portal-component'),trigger);
  });
  await aux.locator('#react-portalled').waitFor();
  assert.equal(await page.locator('#react-portalled').count(),0);
  await page.evaluate(()=>unmountAux()); assert.equal(await aux.locator('[data-gui3-portal]').count(),0);
  await aux.close();
  assert.deepEqual(errors,[]);
  await page.close();
}
try {
  for (const name of (process.env.GUI3_BROWSERS || 'chromium').split(',')) {
    const runner = playwright[name];
    if (!runner?.launch) throw Error('Unknown browser '+name);
    const executablePath = process.env['GUI3_'+name.toUpperCase()];
    const browser=await runner.launch({headless:true,executablePath});
    try { await exercise(browser); console.log(name+' '+browser.version()+': press, roving RTL, portal, LIFO, modal and popup passed'); }
    finally { await browser.close(); }
  }
} finally {await new Promise(resolve=>server.close(resolve));}
