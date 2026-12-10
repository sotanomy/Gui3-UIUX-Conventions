import { createRequire } from 'node:module'; const { chromium } = createRequire('/opt/node-tools/')('playwright');
const [,, html] = process.argv; const b = await chromium.launch(); const p = await (await b.newContext({offline:true})).newPage();
await p.goto('file://'+html); await p.waitForTimeout(400);
console.log(await p.evaluate(()=>[...document.querySelectorAll('nav[aria-label="Activity bar"] button, button[aria-label]')].slice(0,6).map(b=>({label:b.getAttribute('aria-label'), html:b.innerHTML.slice(0,220), before:getComputedStyle(b,'::before').content, font:getComputedStyle(b).fontFamily.slice(0,50)}))));
console.log(await p.evaluate(()=>{const faces=[];for(const sh of document.styleSheets){for(const r of sh.cssRules) if(r.constructor.name==='CSSFontFaceRule') faces.push(r.style.getPropertyValue('font-family')+' '+r.style.getPropertyValue('src').slice(0,40));} return faces;}));
await b.close();
