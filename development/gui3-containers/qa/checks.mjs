import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
const button=(page,name)=>page.getByRole('button',{name,exact:true});
const tab=(page,name)=>page.getByRole('tab',{name,exact:true});
const dialog=(page,name)=>page.getByRole('dialog',{name,exact:true});
async function expect(read,wanted,description) {
  const end=Date.now()+3000;
  let actual;
  do { actual=await read();if(Object.is(actual,wanted))return;await delay(20); } while (Date.now()<end);
  assert.equal(actual,wanted,description);
}
const focus=locator=>expect(()=>locator.evaluate(el=>el.ownerDocument.activeElement===el),true,'focus should move to '+locator);
async function setScroll(locator,amount) {
  return locator.evaluate((el,y)=>{el.scrollTop=y;return el.scrollTop},amount);
}
export const cases = {
  'Sections and tabs preserve drafts through collapse and keyboard navigation': async(page)=>{
    const draft=page.getByRole('textbox',{name:'Draft value'});
    await draft.fill('retained across tabs');
    const overview=tab(page,'Overview'),history=tab(page,'History');
    await overview.focus();await overview.press('ArrowRight');await focus(history);
    assert.equal(await overview.getAttribute('aria-selected'),'true');
    assert.equal(await page.getByTestId('tab').textContent(),'Current overview');
    await history.press('Enter');await expect(()=>history.getAttribute('aria-selected'),'true');
    await history.press('ArrowRight');await focus(overview);
    await overview.press('Space');await expect(()=>draft.inputValue(),'retained across tabs');
    await button(page,'Change tab orientation').click();
    await overview.focus();await overview.press('ArrowDown');await focus(history);
    await history.press('Home');await focus(overview);await overview.press('End');await focus(history);
    const labels=button(page,'Labels'),label=page.getByRole('textbox',{name:'Draft label'});
    await label.fill('retained across collapse');
    await labels.focus();await labels.press('Space');assert.equal(await labels.getAttribute('aria-expanded'),'false');
    assert.equal(await label.isVisible(),false);
    await labels.press('Enter');assert.equal(await label.inputValue(),'retained across collapse');
  },
  'Card action preserves keyboard-scrollable content':async(page)=>{
    const card=page.getByRole('region',{name:'Controls',exact:true});
    const area=card.getByRole('region',{name:'Scrollable notes'});
    await area.focus();await area.press('PageDown');
    await expect(()=>area.evaluate(el=>el.scrollTop>0),true);
    const before=await area.evaluate(el=>el.scrollTop);
    await card.getByRole('button',{name:'Expand notes'}).click();
    assert.ok((await area.evaluate(el=>el.scrollTop))>=before);
  },
  'Preview pins A across selection B and expansion and restores focus':async(page)=>{
    const trigger=button(page,'Show preview'),scroll=page.locator('[data-preview-scroll]');
    await trigger.focus();await trigger.press('Enter');
    await page.getByRole('heading',{name:'Preview subject A'}).waitFor();
    await button(page,'Pin preview').click();
    const pos=await setScroll(scroll,96);assert.ok(pos>0,'test needs scrollable preview body');
    await button(page,'Select B').click();assert.equal(await page.getByTestId('selection').textContent(),'Selected B');
    assert.equal(await page.getByRole('heading',{name:'Preview subject A'}).count(),1);
    await button(page,'Expand preview').click();
    await page.getByRole('dialog').waitFor();
    await expect(()=>scroll.evaluate(el=>el.scrollTop),pos,'promotion retains preview scroll');
    await expect(()=>page.getByRole('dialog').evaluate(el=>el.contains(el.ownerDocument.activeElement)),true,'expanded preview owns focus');
    await page.keyboard.press('Escape');await scroll.waitFor({state:'hidden'});
    await focus(trigger);assert.equal(await page.getByTestId('selection').textContent(),'Selected B');
  },
  'Pinned virtualized row restores focus to live fallback after removal':async(page)=>{
    const original=button(page,'Show preview'),fallback=button(page,'Toggle preview row');
    await original.click();await button(page,'Pin preview').click();await fallback.click();
    assert.equal(await original.count(),0);await button(page,'Expand preview').click();
    await page.getByRole('heading',{name:'Preview subject A'}).waitFor();await page.keyboard.press('Escape');
    await page.locator('[data-preview-scroll]').waitFor({state:'hidden'});await focus(fallback);
  },
  'Unpinned hover preview closes on Escape without stealing editor focus':async(page)=>{
    const trigger=button(page,'Show preview'),draft=page.getByRole('textbox',{name:'Draft value'});
    await draft.focus();await trigger.hover();await page.getByRole('heading',{name:'Preview subject A'}).waitFor();
    await page.keyboard.press('Escape');await page.locator('[data-preview-scroll]').waitFor({state:'hidden'});await focus(draft);
  },
  'Nested modal traps Tab and Escape restores one layer at a time':async(page)=>{
    const trigger=button(page,'Show drawer');await trigger.click();
    const outer=dialog(page,'Preferences');await outer.waitFor();
    const launch=button(page,'Open modal');await launch.click();
    const inner=dialog(page,'Options');await inner.waitFor();
    for(const key of ['Tab','Tab','Shift+Tab','Shift+Tab']){
      await page.keyboard.press(key);assert.equal(await inner.evaluate(el=>el.contains(el.ownerDocument.activeElement)),true);
    }
    await page.keyboard.press('Escape');await inner.waitFor({state:'hidden'});assert.equal(await outer.isVisible(),true);
    await focus(launch);await page.keyboard.press('Escape');await outer.waitFor({state:'hidden'});await focus(trigger);
  },
  'Toolbar and palette share commands; empty and keyboard selection are safe':async(page)=>{
    await button(page,'Apply command').click();await expect(()=>page.getByTestId('calls').textContent(),'Calls 1');
    await button(page,'Show drawer').click();const opener=button(page,'Open palette');await opener.click();
    const search=page.getByRole('combobox',{name:'Search commands'});await focus(search);
    await search.fill('unknown keyword');await page.getByText('No matching commands').waitFor();
    await search.press('Enter');assert.equal(await search.isVisible(),true);
    await search.fill('');await search.press('End');const id=await search.getAttribute('aria-activedescendant');
    assert.equal(await page.locator('[role="option"][aria-selected="true"]').getAttribute('id'),id);
    assert.equal(await page.locator('[role="option"][aria-selected="true"]').textContent(),'Other command');
    await search.fill('save');await search.press('Enter');await dialog(page,'Search commands').waitFor({state:'hidden'});
    await focus(opener);await page.keyboard.press('Escape');await expect(()=>page.getByTestId('calls').textContent(),'Calls 2');
  },
  'Toolbar modes and compact/comfortable/touch heights follow the host':async(page,record)=>{
    const toolbar=page.getByRole('toolbar',{name:'Feature commands'}),apply=button(page,'Apply command');
    for(const width of [736,735,531,530,320]){
      const mode=width>735?'full':width>530?'short':'icons';
      await page.setViewportSize({width,height:760});
      await expect(()=>toolbar.getAttribute('data-mode'),mode);
      assert.equal(await toolbar.evaluate(el=>el.clientWidth),width);
      assert.equal(await apply.getAttribute('aria-label'),'Apply command');
      const badge=await apply.getAttribute('aria-describedby');assert.equal(await page.locator('[id="'+badge+'"]').textContent(),'2');
    }
    const heights={};
    for(const [density,expected] of [['compact',40],['comfortable',44],['touch',52]]){
      await page.getByLabel('Density').selectOption(density);
      heights[density]=(await toolbar.boundingBox()).height;
      assert.ok(Math.abs(heights[density]-expected)<0.1,'toolbar height rounding tolerance');
    }
    record.toolbarHeightAt320=heights;
  },
  'Sash clamps, cancels, persists and preserves the feature draft':async(page,record)=>{
    const sash=page.getByRole('separator',{name:'Explorer width'}),value=async()=>Number(await sash.getAttribute('aria-valuenow'));
    await page.getByRole('textbox',{name:'Local note'}).fill('keep me');
    await sash.focus();const initial=await value();await sash.press('ArrowRight');
    await expect(value,initial+8);
    await sash.press('End');await expect(value,Number(await sash.getAttribute('aria-valuemax')));
    await sash.press('Home');await expect(value,Number(await sash.getAttribute('aria-valuemin')));
    const min=await value();
    const box=await sash.boundingBox(), x=box.x+box.width/2,y=box.y+box.height/2;
    await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+35,y,{steps:5});
    await expect(value,min+35);await page.keyboard.press('Escape');await page.mouse.up();await expect(value,min);
    await page.evaluate(()=>{window.n07Commits=0;window.n07Ticks=[];window.n07Trace=true;const tick=t=>{window.n07Ticks.push(t);if(window.n07Trace)requestAnimationFrame(tick)};requestAnimationFrame(tick)});
    await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+180,y,{steps:18});await page.mouse.up();await expect(value,min+180);
    const trace=await page.evaluate(()=>{window.n07Trace=false;const times=window.n07Ticks;return {reactPaneCommits:window.n07Commits,rafIntervalsMs:times.slice(1).map((n,i)=>Math.round((n-times[i])*100)/100)}});
    record.resizeTrace={viewport:page.viewportSize(),dataset:'two panes, one uncontrolled text input, one paragraph',input:'18 pointer moves over 180 CSS px',...trace};
    assert.equal(await page.getByRole('textbox',{name:'Local note'}).inputValue(),'keep me');
    const committed=await value();
    await page.setViewportSize({width:320,height:760});
    await expect(()=>sash.evaluate(el=>Number(el.getAttribute('aria-valuenow'))<Number(el.getAttribute('aria-valuemax'))+1&&Number(el.getAttribute('aria-valuenow'))<250),true);
    await page.setViewportSize({width:1100,height:760});
    await expect(value,committed);
    await page.reload();await sash.waitFor();await expect(value,committed);
  },
  'Secondary browser document isolates stacked overlays and restores its own focus':async(page)=>{
    const opened=page.waitForEvent('popup');await button(page,'Open auxiliary window').click();
    const aux=await opened;
    try{
      await button(aux,'Show drawer').waitFor();
      await aux.getByLabel('Profile').selectOption('dark');await aux.getByLabel('Density').selectOption('touch');
      await button(page,'Show drawer').click();
      await button(aux,'Show drawer').click();await button(aux,'Open palette').click();
      const search=aux.getByRole('combobox',{name:'Search commands'});await focus(search);
      const portal=dialog(aux,'Search commands').locator('xpath=ancestor::*[@data-gui3-portal][1]');
      assert.equal(await portal.getAttribute('data-gui3-theme'),'dark');assert.equal(await portal.getAttribute('data-gui3-density'),'touch');
      await aux.keyboard.press('Escape');await dialog(aux,'Search commands').waitFor({state:'hidden'});
      await focus(button(aux,'Open palette'));assert.equal(await dialog(page,'Preferences').isVisible(),true);
      await aux.keyboard.press('Escape');await dialog(aux,'Preferences').waitFor({state:'hidden'});await focus(button(aux,'Show drawer'));
      await button(page,'Open modal').click();await dialog(page,'Options').waitFor();await page.keyboard.press('Escape');
      await dialog(page,'Options').waitFor({state:'hidden'});assert.equal(await dialog(page,'Preferences').isVisible(),true);
    }finally{await aux.close();}
  },
  'Controlled and repeated sections isolate IDs, actions, tab stops and external-close focus':async(page)=>{
    const triggers=page.getByRole('button',{name:'Capture metadata',exact:true});
    assert.equal(await triggers.count(),2);
    const controlled=triggers.nth(0),duplicate=triggers.nth(1);
    const idCheck=await page.evaluate(()=>{
      const all=[...document.querySelectorAll('[id]')].map(el=>el.id);
      const controls=[...document.querySelectorAll('.g3-disclosure[aria-controls]')].map(el=>el.getAttribute('aria-controls'));
      return {
        uniqueIds:new Set(all).size===all.length,
        distinctControls:new Set(controls).size===controls.length,
        resolved:controls.every(id=>document.querySelectorAll('[id="'+CSS.escape(id)+'"]').length===1)
      };
    });
    assert.deepEqual(idCheck,{uniqueIds:true,distinctControls:true,resolved:true});
    const note=page.getByRole('textbox',{name:'Controlled note'});
    const reset=button(page,'Reset metadata');
    await reset.click();
    await expect(()=>page.getByTestId('header-calls').textContent(),'Header calls 1');
    assert.equal(await controlled.getAttribute('aria-expanded'),'true');
    await controlled.click();
    assert.equal(await controlled.getAttribute('aria-expanded'),'false');
    assert.equal(await duplicate.getAttribute('aria-expanded'),'true');
    assert.equal(await note.isVisible(),false);
    await controlled.focus();await page.keyboard.press('Tab');
    await focus(reset);
    await controlled.focus();await controlled.press('Space');
    assert.equal(await controlled.getAttribute('aria-expanded'),'true');
    await controlled.press('Enter');
    assert.equal(await controlled.getAttribute('aria-expanded'),'false');
    await controlled.press('Enter');
    assert.equal(await controlled.getAttribute('aria-expanded'),'true');
    await button(page,'Reject toggle').click();
    await expect(()=>page.getByTestId('open-requests').textContent(),'Open requests false,true,false,true');
    await controlled.click();
    await expect(()=>page.getByTestId('open-requests').textContent(),'Open requests false,true,false,true,false');
    assert.equal(await controlled.getAttribute('aria-expanded'),'true');
    assert.equal(await note.isVisible(),true);
    await focus(controlled);
    await button(page,'Reject toggle').click();
    await note.fill('retained after parent close');
    await note.focus();
    await button(page,'Parent close metadata').click();
    assert.equal(await controlled.getAttribute('aria-expanded'),'false');
    await focus(controlled);
    await button(page,'Parent open metadata').click();
    assert.equal(await note.inputValue(),'retained after parent close');
    const outside=page.getByRole('textbox',{name:'Local note'});
    await note.focus();await outside.focus();
    await button(page,'Parent close metadata').click();
    assert.equal(await controlled.getAttribute('aria-expanded'),'false');
    await focus(outside);
    await button(page,'Parent open metadata').click();
    await note.focus();
    await page.getByTestId('outside-static').click();
    await expect(()=>page.evaluate(()=>document.activeElement===document.body),true,'pointer press on static text leaves focus on body');
    await button(page,'Parent close metadata').click();
    assert.equal(await controlled.getAttribute('aria-expanded'),'false');
    assert.equal(await page.evaluate(()=>document.activeElement===document.body),true,'external close after pointer blur keeps focus on body');
  },
  'Constrained 320px section wraps long headings, mirrors chevrons in RTL and shows focus across themes':async(page)=>{
    const longTitle='Capture timing diagnostics and extended recovery interval summary header';
    const trigger=button(page,longTitle),action=button(page,'Clear filter');
    await page.setViewportSize({width:320,height:760});
    const geom=await trigger.evaluate((btn)=>{
      const header=btn.closest('.g3-section-header');
      const act=header.querySelector(':scope > button');
      const hb=header.getBoundingClientRect(),ab=act.getBoundingClientRect(),bb=btn.getBoundingClientRect();
      return {
        scrollWidth:header.scrollWidth,
        clientWidth:header.clientWidth,
        actionInside:ab.left>=hb.left-0.5&&ab.right<=hb.right+0.5&&ab.top>=hb.top-0.5&&ab.bottom<=hb.bottom+0.5,
        wrappedHeight:bb.height
      };
    });
    assert.ok(geom.scrollWidth<=geom.clientWidth,`320px header overflowed: ${geom.scrollWidth} > ${geom.clientWidth}`);
    assert.equal(geom.actionInside,true);
    assert.ok(geom.wrappedHeight>32,'long 320px title wraps to multiple lines');
    assert.equal((await trigger.textContent()).trim(),longTitle);
    const readChevron=()=>trigger.evaluate(btn=>{
      const cs=getComputedStyle(btn.querySelector('.g3-disclosure-mark'));
      return {
        transform:cs.transform,
        rightBorder:parseFloat(cs.borderRightWidth)>0,
        leftBorder:parseFloat(cs.borderLeftWidth)>0,
        bottomBorder:parseFloat(cs.borderBottomWidth)>0
      };
    });
    const ltrExpanded=await readChevron();
    assert.equal(ltrExpanded.rightBorder&&ltrExpanded.bottomBorder&&!ltrExpanded.leftBorder,true);
    await trigger.click();
    const ltrCollapsed=await readChevron();
    assert.notEqual(ltrCollapsed.transform,ltrExpanded.transform);
    const lMat=ltrCollapsed.transform.match(/-?\d+(\.\d+)?/g).map(Number);
    assert.ok(lMat[1]<0,'LTR collapsed rotates -45deg toward right inline-end');
    await page.evaluate(()=>{document.documentElement.dir='rtl';});
    const rtlCollapsed=await readChevron();
    assert.equal(rtlCollapsed.leftBorder&&rtlCollapsed.bottomBorder&&!rtlCollapsed.rightBorder,true);
    const rColMat=rtlCollapsed.transform.match(/-?\d+(\.\d+)?/g).map(Number);
    assert.ok(rColMat[1]>0,'RTL collapsed rotates +45deg toward left inline-end');
    await trigger.click();
    const rtlExpanded=await readChevron();
    const rExpMat=rtlExpanded.transform.match(/-?\d+(\.\d+)?/g).map(Number);
    assert.ok(rExpMat[1]<0,'RTL expanded rotates -45deg downward');
    await page.evaluate(()=>{document.documentElement.dir='ltr';});
    for(const profile of ['light','dark','hc-light','hc-dark']){
      await page.getByLabel('Profile').selectOption(profile);
      for(const target of [trigger,action]){
        await target.focus();
        await target.press('Tab');await page.keyboard.press('Shift+Tab');
        const ring=await target.evaluate(el=>{
          const cs=getComputedStyle(el),rect=el.getBoundingClientRect();
          const width=parseFloat(cs.outlineWidth),offset=parseFloat(cs.outlineOffset);
          return {style:cs.outlineStyle,width,offset,left:rect.left,right:rect.right};
        });
        assert.equal(ring.style,'solid',`missing focus outline in ${profile}`);
        assert.ok(ring.width>=2,`thin focus outline in ${profile}: ${ring.width}`);
        assert.ok(ring.offset<=0&&ring.left>=0&&ring.right<=320.5,`focus ring clipped in ${profile}`);
      }
    }
  }
};
