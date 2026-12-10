import { createRequire } from 'node:module'; const { chromium, firefox } = createRequire('/opt/node-tools/')('playwright');
const [,, html, ffbin] = process.argv;
for (const [n, bt, o] of [['chromium', chromium, {}], ['firefox', firefox, {executablePath: ffbin}]]) {
  const b = await bt.launch(o); const delays = [];
  for (let i = 0; i < 10; i++) {
    const p = await (await b.newContext({viewport:{width:1440,height:900}, offline:true})).newPage();
    await p.goto('file://'+html+'#case=register-draft&state=stored'); await p.waitForLoadState('load'); await p.waitForTimeout(250);
    await p.getByRole('button', {name:'Find state'}).focus();
    // in-page observer: timestamp keydown(Enter) and the first focusin on the search box
    await p.evaluate(() => { window.__t = {}; addEventListener('keydown', e => { if (e.key === 'Enter' && !window.__t.down) window.__t.down = performance.now(); }, true);
      addEventListener('focusin', e => { if (e.target.matches?.('input[type=search], input') && !window.__t.focus) window.__t.focus = performance.now(); }, true); });
    await p.keyboard.press('Enter'); await p.waitForTimeout(600);
    const t = await p.evaluate(() => window.__t); delays.push(t.focus ? +(t.focus - t.down).toFixed(1) : null);
    await p.context().close();
  }
  console.log(n, b.version(), 'Enter->searchbox focus ms:', JSON.stringify(delays)); await b.close();
}
