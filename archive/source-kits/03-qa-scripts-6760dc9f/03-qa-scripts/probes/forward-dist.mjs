import { createRequire } from 'node:module'; const { chromium, firefox } = createRequire('/opt/node-tools/')('playwright');
const [,, kit, ffbin] = process.argv;
const cases = [
  ['released T1', kit+'/reference/released/gui3-atlas-framework.html#case=register-draft&state=stored', null, /^Live preview$/, '+ArrowRight'],
  ['released T2', kit+'/reference/released/gui3-atlas-framework.html#case=dialog-return&state=ready', ['tab','React source'], /^Copy source$/, '+Enter'],
  ['preview T1', kit+'/START-HERE.html#case=register-draft&state=stored', null, /^TSX source$/, '+Enter'],
  ['preview T2', kit+'/START-HERE.html#case=dialog-return&state=ready', ['button','TSX source'], /^Copy TSX$/, '+Enter'],
];
for (const [n, bt, o] of [['chromium', chromium, {}], ['firefox', firefox, {executablePath: ffbin}]]) {
  const b = await bt.launch(o); const out = [];
  for (const [label, url, setup, re, fin] of cases) { const p = await (await b.newContext({viewport:{width:1440,height:900}, offline:true})).newPage();
    await p.goto('file://'+url); await p.waitForTimeout(300); if (setup) await p.getByRole(setup[0], {name: setup[1]}).click();
    await p.evaluate(() => { const s = document.createElement('span'); s.tabIndex = -1; document.body.prepend(s); s.focus(); s.remove(); });
    let k = 0; for (; k < 90; ) { k++; await p.keyboard.press('Tab'); const nm = await p.evaluate(()=>{const a=document.activeElement; return (a.getAttribute('aria-label')||a.innerText||'').trim();}); if (re.test(nm)) break; }
    out.push(`${label}: Tab×${k} ${fin} = ${k+1} actions`); await p.context().close(); }
  console.log(n, '|', out.join(' ; ')); await b.close();
}
