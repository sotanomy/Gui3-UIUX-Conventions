import { createRequire } from 'node:module'; const { chromium, firefox } = createRequire('/opt/node-tools/')('playwright');
const [,, html, ffbin] = process.argv;
for (const [n, bt, o] of [['chromium', chromium, {}], ['firefox', firefox, {executablePath: ffbin}]]) {
  const b = await bt.launch(o); const p = await (await b.newContext({viewport:{width:1440,height:900}, offline:true})).newPage();
  await p.goto('file://'+html+'#case=dialog-return&state=ready'); await p.waitForTimeout(300); await p.getByRole('button',{name:'TSX source'}).click();
  await p.evaluate(() => { const s = document.createElement('span'); s.tabIndex = -1; document.body.prepend(s); s.focus(); s.remove(); });
  const stops = []; for (let i=0;i<5;i++){ await p.keyboard.press('Shift+Tab'); stops.push(await p.evaluate(()=>{const a=document.activeElement; return a.tagName+(a.getAttribute('aria-label')?'['+a.getAttribute('aria-label')+']':'')+(a.tabIndex>=0&&!['A','BUTTON','INPUT','SELECT','TEXTAREA'].includes(a.tagName)?'{tabindex='+a.getAttribute('tabindex')+' class='+a.className+'}':'');})); }
  console.log(n, stops.join('  <-  ')); await b.close();
}
