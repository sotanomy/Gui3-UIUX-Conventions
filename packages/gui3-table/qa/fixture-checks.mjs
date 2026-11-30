import assert from 'node:assert/strict';
import {settle} from './performance.mjs';
import {auditAtlas} from './profile-checks.mjs';
export async function tests(page) {
  const res={};
  const cell=(id,key)=>page.locator('[data-row-id="'+id+'"] [data-column-id="'+key+'"]').first();
  const row=id=>page.locator('[data-row-id="'+id+'"]').first();
  const scroll=page.locator('.g3-table-scroll');
  async function test(name,fn) {try{res[name]={status:'passed',observed:await fn()??true};}catch(e){res[name]={status:'failed',error:String(e).slice(0,1400)};}}
  const mount=async(mode='client',count=64,pageSize=12)=>{await page.evaluate(a=>window.qa.mount(...a),[mode,count,pageSize]);await settle(page);await row(0).waitFor();await settle(page);};
  await test('isolatedRenders',async()=>{
    await mount();
    await page.evaluate(()=>window.qa.reset());await cell(0,'name').hover();await settle(page);
    const hover=await page.evaluate(()=>window.qa.counts());
    await page.evaluate(()=>window.qa.reset());await page.getByRole('checkbox',{name:'Select row 0',exact:true}).check();
    await settle(page);const toggle=await page.evaluate(()=>window.qa.counts());
    const sibling=(v)=>Object.entries(v.rows).filter(([id])=>id!=='0').reduce((s,[,n])=>s+n,0);
    const measured={hover,toggle,hoverSiblings:sibling(hover),toggleSiblings:sibling(toggle)};
    res.renderMeasurements=measured;
    assert.ok(toggle.rows[0]>0 && sibling(hover)===0 && sibling(toggle)===0 && hover.toolbar===0 && toggle.toolbar===0,JSON.stringify(measured));return measured;
  });
  await test('crossPageSelection',async()=>{
    await mount('server',64,12);
    const check=id=>page.getByRole('checkbox',{name:'Select row '+id,exact:true});
    await check(0).check();
    const next=page.getByRole('button',{name:/next page|^next$/i});const previous=page.getByRole('button',{name:/previous page|^previous$/i});
    await next.click();await check(12).waitFor();await check(12).check();
    await previous.click();await check(0).waitFor();assert.ok(await check(0).isChecked());
    await page.getByRole('checkbox',{name:'Select this page'}).check();
    const all=page.getByRole('button',{name:/select all 64 matching/i});await all.click();
    await next.click();await check(12).waitFor();assert.ok(await check(13).isChecked());
    await check(13).uncheck();await previous.click();await check(0).waitFor();assert.ok(await check(0).isChecked());
    await next.click();await check(13).waitFor();assert.ok(!await check(13).isChecked());
    const calls=await page.evaluate(()=>window.qa.calls());assert.ok(calls.some(c=>c.query.pageIndex===1));return {idZeroRetained:true,excludedId:13,matchedCount:64,serverPages:calls.map(c=>c.query.pageIndex)};
  });
  await test('serverRaceAndSelectionScope',async()=>{
    await mount('server',64,12);
    await page.getByRole('button',{name:/select all 64 matching rows/i}).click();
    const input=page.getByRole('searchbox',{name:'Search rows'});
    await input.fill('Core');await page.waitForFunction(()=>window.qa.calls().some(c=>c.query.search==='Core'));
    await input.fill('I/O');await page.waitForFunction(()=>window.qa.calls().some(c=>c.query.search==='I/O'));
    await page.waitForTimeout(230);
    const visible=await page.locator('[data-row-id]').evaluateAll(els=>els.map(e=>({id:Number(e.dataset.rowId),selected:e.getAttribute('aria-selected')})));
    assert.ok(visible.length && visible.every(r=>r.id%2===1&&r.selected==='false'),JSON.stringify(visible));return visible;
  });
  await test('narrowToolbarFacet',async()=>{
    await page.setViewportSize({width:320,height:690});await mount('server',64,12);
    const bar=page.getByRole('toolbar').first();
    const cmd=page.getByRole('button',{name:'Filter',exact:true});
    const p=await scroll.locator('thead').boundingBox();await cmd.click();
    const panel=page.getByRole('dialog',{name:'Filter rows'});
    await panel.getByRole('combobox',{name:'Filter column'}).selectOption('bank');
    await panel.getByRole('combobox',{name:'Filter value'}).selectOption('Core');
    const q=await scroll.locator('thead').boundingBox();
    const box=await bar.boundingBox();
    if(await panel.isVisible()){const apply=panel.getByRole('button',{name:/apply/i});if(await apply.count())await apply.click();else await page.keyboard.press('Escape');}
    await page.waitForFunction(()=>window.qa.calls().some(c=>c.query.filters.bank==='Core'));await settle(page);
    const labels=await row(0).locator('[data-column-id="bank"]').allTextContents();
    const ids=await page.locator('[data-row-id]').evaluateAll(els=>els.map(x=>Number(x.dataset.rowId)));
    const positions=await bar.locator('button:visible,input:visible').evaluateAll(els=>els.map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,name:el.getAttribute('aria-label')};}));
    assert.ok(ids.length>0 && ids.every(i=>i%2===0));
    assert.ok(box.width<=320&&box.height===40&&positions.every(v=>v.x>=0&&v.right<=320&&v.y>=box.y&&v.bottom<=box.y+40));
    assert.equal(q.y,p.y);return {toolbar:box,controls:positions,headerShiftPx:q.y-p.y,rows:ids,labels};
  });
  await page.setViewportSize({width:1000,height:720});
  await test('stickyAndVirtualized',async()=>{
    await mount('client',100000,100000);
    const head=scroll.locator('thead');const before=await head.boundingBox();const pin0=await cell(0,'id').boundingBox();const end0=await cell(0,'chart').boundingBox();
    const visible0=await scroll.locator('thead th').allTextContents();
    await scroll.evaluate(el=>{el.scrollTop=32*900;el.scrollLeft=800;});await settle(page);
    const after=await head.boundingBox();const visible1=await scroll.locator('thead th').allTextContents();
    const id=await page.locator('[data-row-id]').first().getAttribute('data-row-id');
    const pin1=await cell(id,'id').boundingBox();const end1=await cell(id,'chart').boundingBox();
    const n=await page.locator('[data-row-id]').count();assert.ok(n<100&&n>0&&Number(id)>100);
    assert.notDeepEqual(visible0,visible1);assert.ok(visible1.length<43&&visible1.length>0);
    assert.ok(Math.abs(before.y-after.y)<=1&&Math.abs(pin0.x-pin1.x)<=1&&Math.abs(end0.x-end1.x)<=1,JSON.stringify({before,after,pin0,pin1,end0,end1}));
    return {headerShift:after.y-before.y,startShift:pin1.x-pin0.x,endShift:end1.x-end0.x,mountedRows:n,headersAtStart:visible0.length,headersAfterScroll:visible1.length,firstMountedId:id};
  });
  await test('keyboardAndResize',async()=>{
    await mount();
    await cell(0,'id').focus();await page.keyboard.press('j');assert.equal(await page.locator(':focus').evaluate(e=>e.closest('tr').dataset.rowId),'1');
    await page.keyboard.press('k');await page.keyboard.press('x');assert.ok(await page.getByRole('checkbox',{name:'Select row 0',exact:true}).isChecked());
    await page.keyboard.press('ArrowRight');assert.equal(await page.locator(':focus').getAttribute('data-column-id'),'name');
    await page.keyboard.press('F2');await page.getByRole('textbox',{name:'Edit Register'}).fill('Edited local');await page.keyboard.press('Enter');
    assert.match(await cell(0,'name').innerText(),/Edited local/);
    await cell(0,'id').focus();await page.keyboard.press('/');assert.equal(await page.locator(':focus').getAttribute('aria-label'),'Search rows');
    await cell(0,'id').focus();await page.keyboard.press('f');const panel=page.getByRole('dialog',{name:'Filter rows'});await panel.waitFor();await page.keyboard.press('Escape');await panel.waitFor({state:'hidden'});
    await cell(0,'id').focus();await page.keyboard.press('End');assert.equal(await page.locator(':focus').getAttribute('data-column-id'),'chart');
    await page.keyboard.press('Enter');const dialog=page.getByRole('dialog');await dialog.waitFor();assert.ok(await dialog.getByRole('heading',{name:/History of Edited local/}).isVisible());
    await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});await settle(page);
    const returned=await page.locator(':focus').evaluate(e=>[e.closest('tr')?.dataset.rowId,e.closest('td')?.dataset.columnId]);assert.deepEqual(returned,['0','chart']);
    const h=page.locator('thead [data-column-id="id"]');const resize=page.getByRole('separator',{name:'Resize ID'});
    const original=(await h.boundingBox()).width;await resize.focus();await page.keyboard.press('ArrowRight');await settle(page);
    const keyed=(await h.boundingBox()).width;assert.equal(keyed,original+12);
    const box=await resize.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();
    await page.mouse.move(box.x+box.width/2+25,box.y+box.height/2,{steps:5});await page.mouse.up();await settle(page);
    const dragged=(await h.boundingBox()).width;assert.equal(dragged,keyed+25);
    await h.getByRole('button',{name:'ID',exact:true}).click();assert.equal(await h.getAttribute('aria-sort'),'ascending');
    await page.getByRole('checkbox',{name:'Select row 0',exact:true}).click();
    await page.getByRole('checkbox',{name:'Select row 3',exact:true}).click({modifiers:['Shift']});
    assert.ok(await page.getByRole('checkbox',{name:'Select row 1',exact:true}).isChecked());
    await cell(3,'name').focus();
    await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');
    const roving=await page.locator(':focus').evaluate(e=>({row:e.closest('tr')?.dataset.rowId,column:e.dataset.columnId,selected:e.getAttribute('aria-selected')}));
    assert.deepEqual(roving,{row:'3',column:'name',selected:'true'});
    assert.equal(await page.locator('td[data-column-id][tabindex="0"]').count(),1);
    return {roving,keys:['J','K','X','ArrowRight','F2','Enter','/','F','Escape','End','Shift+Click'],chartReturn:returned,widths:[original,keyed,dragged],ariaSort:'ascending'};
  });
  await test('overlayAccessibility',async()=>{
    await mount();
    const reports=[];
    for(const name of ['Filter','Sort','Display','More actions']){
      await page.getByRole('button',{name,exact:true}).click();
      await page.getByRole('dialog').waitFor();
      reports.push(await auditAtlas(page,'open-'+name));
      await page.keyboard.press('Escape');
      await page.getByRole('dialog').waitFor({state:'hidden'});
    }
    await cell(0,'chart').focus();await page.keyboard.press('Enter');await page.getByRole('dialog').waitFor();
    reports.push(await auditAtlas(page,'open-chart-detail'));await page.keyboard.press('Escape');
    res.overlayAudits=reports;
    assert.ok(reports.every(x=>x.ok),JSON.stringify(reports.filter(x=>!x.ok)));
    return reports.map(x=>({label:x.label,passedRules:x.passedRules}));
  });
  return res;
}
