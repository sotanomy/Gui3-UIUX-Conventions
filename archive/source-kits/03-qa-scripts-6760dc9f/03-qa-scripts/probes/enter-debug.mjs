import { createRequire } from 'node:module'; const { chromium, firefox } = createRequire('/opt/node-tools/')('playwright');
const [,, html, ffbin] = process.argv;
for (const [n, bt, o] of [['chromium', chromium, {}], ['firefox', firefox, {executablePath: ffbin}]]) {
  const b = await bt.launch(o); const res = [];
  for (let i = 0; i < 8; i++) {
    const p = await (await b.newContext({viewport:{width:1440,height:900}, offline:true})).newPage();
    await p.goto('file://'+html+'#case=register-draft&state=stored'); await p.waitForLoadState('load'); await p.waitForTimeout(250);
    await p.evaluate(() => { const s = document.createElement('span'); s.tabIndex = -1; document.body.prepend(s); s.focus(); s.remove(); });
    await p.keyboard.press('Tab'); const f1 = await p.evaluate(()=>document.activeElement.getAttribute('aria-label')||document.activeElement.textContent.trim().slice(0,20));
    await p.keyboard.press('Enter'); const f2 = await p.evaluate(()=>document.activeElement.getAttribute('aria-label')||document.activeElement.tagName);
    await p.keyboard.type('Preserved draft');
    const region = p.getByRole('region', {name:'Find a state'}); const t0 = Date.now(); while ((await region.getByRole('button').count()) !== 1 && Date.now()-t0 < 3000) await p.waitForTimeout(15);
    const val = await p.evaluate(()=>document.activeElement.value);
    await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    res.push({ f1, f2, val, hash: new URL(p.url()).hash.slice(0,40), h1: await p.locator('article h1').innerText(), focus: await p.evaluate(()=>document.activeElement.tagName+' '+(document.activeElement.getAttribute('aria-label')||document.activeElement.textContent.trim().slice(0,20))) });
    await p.context().close();
  }
  console.log(n, JSON.stringify(res.map(r=>[r.f1,r.f2,r.val,r.h1,r.focus].join(' | ')), null, 1)); await b.close();
}
