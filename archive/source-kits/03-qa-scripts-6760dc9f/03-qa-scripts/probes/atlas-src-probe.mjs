import { createRequire } from 'node:module'; const { chromium } = createRequire('/opt/node-tools/')('playwright');
import { readFileSync } from 'node:fs';
const [,, kit] = process.argv;
const b = await chromium.launch(); const ctx = await b.newContext({viewport:{width:1440,height:900}, offline:true});
const p = await ctx.newPage();
// Released alpha.1
await p.goto('file://'+kit+'/reference/released/gui3-atlas-framework.html'); await p.waitForTimeout(500);
await p.getByRole('tab', {name:'React source'}).click(); await p.waitForTimeout(300);
console.log('REL source panel:', (await p.getByRole('tabpanel').ariaSnapshot()).slice(0,1500));
const pre = await p.evaluate(()=>{ const c=[...document.querySelectorAll('[role=tabpanel] pre, [role=tabpanel] code')].filter(e=>e.offsetParent); const e=c.sort((a,b)=>b.textContent.length-a.textContent.length)[0]; if(!e) return null; const r=e.getBoundingClientRect(); return {tag:e.tagName, len:e.textContent.length, h:r.height, top:r.top, sh:e.scrollHeight, ch:e.clientHeight, txt:e.textContent}; });
const want = readFileSync(kit+'/demo/RegisterCase.tsx','utf8');
console.log('REL pre', pre && {...pre, txt:undefined, exact: pre.txt===want, noFinalNL: pre.txt===want.slice(0,-1)});
console.log('REL url', p.url());
// Planner preview
await p.goto('file://'+kit+'/START-HERE.html'); await p.waitForTimeout(500);
await p.getByRole('button', {name:'TSX source'}).click(); await p.waitForTimeout(300);
console.log('PREV article:', (await p.locator('article').ariaSnapshot()).slice(0,1200));
const pre2 = await p.evaluate(()=>{ const c=[...document.querySelectorAll('article pre, article code, article textarea')].filter(e=>e.offsetParent); const e=c.sort((a,b)=>(b.value??b.textContent).length-(a.value??a.textContent).length)[0]; if(!e) return null; const r=e.getBoundingClientRect(); return {tag:e.tagName, len:(e.value??e.textContent).length, h:r.height, top:r.top, bottom:r.bottom, sh:e.scrollHeight, ch:e.clientHeight, txt:e.value??e.textContent}; });
console.log('PREV pre', pre2 && {...pre2, txt:undefined, exact: pre2.txt===want}, 'URL', p.url());
await b.close();
