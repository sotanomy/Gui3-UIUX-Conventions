import { createRequire } from 'node:module'; const { chromium } = createRequire('/opt/node-tools/')('playwright');
const [,, html, out] = process.argv; const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:1440,height:900}, offline:true})).newPage();
await p.goto('file://'+html+'#case=register-draft&state=stored'); await p.waitForTimeout(400);
const box = p.getByRole('searchbox', {name:/Filter cases and states/});
const st = async () => box.evaluate(e=>{const c=getComputedStyle(e); return {outline:c.outlineStyle+' '+c.outlineWidth+' '+c.outlineColor, shadow:c.boxShadow, border:c.borderTopColor+' '+c.borderTopWidth, bg:c.backgroundColor, parentShadow:getComputedStyle(e.parentElement).boxShadow, parentOutline:getComputedStyle(e.parentElement).outlineStyle, parentBorder:getComputedStyle(e.parentElement).borderTopColor, fv:e.matches(':focus-visible')};});
const before = await st(); await p.keyboard.press('Tab'); for (let i=0;i<10 && !(await box.evaluate(e=>e===document.activeElement)); i++) await p.keyboard.press('Tab');
console.log('focused?', await box.evaluate(e=>e===document.activeElement)); console.log('before', before); console.log('after ', await st());
await box.screenshot({path: out+'/preview-search-focused.png'});
await p.evaluate(()=>document.activeElement.blur()); await box.screenshot({path: out+'/preview-search-blurred.png'});
// chooser
const ch = p.getByRole('button', {name:/^Choose .* view/}).first(); console.log('chooser attrs', await ch.evaluate(e=>({expanded:e.getAttribute('aria-expanded'), haspopup:e.getAttribute('aria-haspopup'), controls:e.getAttribute('aria-controls')})));
await ch.focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(250);
console.log('after Enter focus', await p.evaluate(()=>{const a=document.activeElement; return a.outerHTML.slice(0,200)+' | parent role='+a.parentElement?.getAttribute('role')+' '+a.parentElement?.className;}));
console.log('chooser attrs after', await ch.evaluate(e=>({expanded:e.getAttribute('aria-expanded')})));
console.log('popups', await p.evaluate(()=>[...document.querySelectorAll('[role=menu],[role=listbox],[popover],dialog,[role=dialog]')].map(e=>e.tagName+' '+e.getAttribute('role')+' vis='+!!e.offsetParent+' '+e.outerHTML.slice(0,160))));
await p.screenshot({path: out+'/preview-chooser-open.png'});
await p.keyboard.press('ArrowDown'); await p.waitForTimeout(80); console.log('arrow ->', await p.evaluate(()=>document.activeElement.getAttribute('aria-label')||document.activeElement.textContent.trim().slice(0,30)));
await p.keyboard.press('Escape'); await p.waitForTimeout(150); console.log('esc ->', await p.evaluate(()=>document.activeElement.getAttribute('aria-label')||document.activeElement.textContent.trim().slice(0,30)), 'expanded', await ch.getAttribute('aria-expanded'));
await b.close();
