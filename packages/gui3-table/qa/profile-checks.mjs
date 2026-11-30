import {createRequire} from 'node:module';
import {writeFile,mkdir,readFile} from 'node:fs/promises';
import path from 'node:path';
import {runAxeAudit,attachQaHarnessToPage,captureAndCompareVisual} from '@gui3/qa/browser';
import {contrastRatio} from '@gui3/qa/contrast';
import {settle} from './performance.mjs';
const require=createRequire(import.meta.url);
export async function profiles(page,engine,evidence,base) {
  const results=[];
  const axe=require.resolve('axe-core/axe.min.js');
  const harness=await attachQaHarnessToPage(page);
  const capture=path.join(evidence,'captures');
  await mkdir(capture,{recursive:true});
  const densities={compact:[32,28,40],comfortable:[36,36,44],touch:[44,44,52]};
  for(const theme of ['light','dark','hc-light','hc-dark'])for(const density of Object.keys(densities)){
    await page.evaluate(({theme,density})=>{document.body.dataset.gui3Theme=theme;document.body.dataset.gui3Density=density;},{theme,density});
    await settle(page);
    const data=await page.evaluate(()=>{
      const first=document.querySelector('[data-row-id="0"]'),head=document.querySelector('thead'),bar=document.querySelector('[role=toolbar]');
      const numeric=[...first.querySelectorAll('[data-column-id="value"],[data-column-id="price"]')].map(el=>{
        let node=el,bg=null;
        while(node && !bg){const v=getComputedStyle(node).backgroundColor;if(v && v!=='transparent'&&v!=='rgba(0, 0, 0, 0)')bg=v;node=node.parentElement;}
        const style=getComputedStyle(el);
        return {id:el.dataset.columnId,fg:style.color,bg:bg||'rgb(255, 255, 255)',align:style.textAlign,fontVariant:style.fontVariantNumeric};
      });
      return {geometry:[first,head,bar].map(e=>e.getBoundingClientRect().height),numeric,
        live:!!document.querySelector('[aria-live=polite]'),semanticGrid:!!document.querySelector('table[role=grid] tbody tr[aria-selected]')};
    });
    data.numeric.forEach(x=>{x.contrast=contrastRatio(x.fg,x.bg);});
    const result={theme,density,...data,expectedGeometry:densities[density]};
    result.geometryGate=data.geometry.every((x,i)=>x===densities[density][i])?'passed':'failed';
    result.numericGate=data.numeric.length===2&&data.numeric.every(x=>x.contrast>=4.5&&['right','end'].includes(x.align)&&x.fontVariant.includes('tabular-nums'))?'passed':'failed';
    result.axe=await runAxeAudit(page,axe,engine+'-'+theme+'-'+density);
    result.n13=await harness.auditA11yTree();
    if(density==='compact'){
      await page.mouse.move(0,0);await settle(page);
      const filename=engine+'-'+theme+'.png';
      const first=await page.screenshot({animations:'disabled',caret:'hide'});
      await writeFile(path.join(capture,filename),first);
      // Compare a separately reloaded fixture rather than grabbing a second unchanged framebuffer.
      const other=await page.context().newPage();
      try{
        await other.goto(base);await other.locator('[data-row-id="0"]').waitFor();
        await other.evaluate(({theme,density})=>{document.body.dataset.gui3Theme=theme;document.body.dataset.gui3Density=density;},{theme,density});
        await settle(other);
        result.sameCandidateReplay=await captureAndCompareVisual(other,first);
      }finally{await other.close();}
    }
    results.push(result);
  }
  return results;
}
export async function auditAtlas(page,label){
  return runAxeAudit(page,require.resolve('axe-core/axe.min.js'),label);
}
