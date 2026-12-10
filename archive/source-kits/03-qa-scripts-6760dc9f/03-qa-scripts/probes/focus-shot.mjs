import { createRequire } from 'node:module'; const { chromium } = createRequire('/opt/node-tools/')('playwright');
const [,, html, out] = process.argv; const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:1440,height:900}, offline:true, deviceScaleFactor:2})).newPage();
await p.goto('file://'+html+'#case=register-draft&state=stored'); await p.waitForTimeout(300);
const box = p.getByRole('searchbox', {name:/Filter cases and states/}); for (let i=0;i<12 && !(await box.evaluate(e=>e===document.activeElement)); i++) await p.keyboard.press('Tab');
const wrap = box.locator('xpath=..'); const bb = await wrap.boundingBox(); await p.screenshot({path: out+'/preview-search-wrapper-focused.png', clip:{x:bb.x-6,y:bb.y-6,width:bb.width+12,height:bb.height+12}});
await b.close();
