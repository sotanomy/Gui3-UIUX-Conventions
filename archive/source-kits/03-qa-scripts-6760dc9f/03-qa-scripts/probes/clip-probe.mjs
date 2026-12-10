import { createRequire } from 'node:module'; const { chromium, firefox } = createRequire('/opt/node-tools/')('playwright');
import { readFileSync } from 'node:fs';
const [,, kit, ffbin] = process.argv; const want = readFileSync(kit+'/demo/FocusCase.tsx','utf8');
for (const [name, bt, opts] of [['chromium', chromium, {}], ['firefox', firefox, {executablePath: ffbin, firefoxUserPrefs:{'dom.events.testing.asyncClipboard':true}}]]) {
  const b = await bt.launch(opts); const ctx = await b.newContext({viewport:{width:1440,height:900}, offline:true});
  if (name==='chromium') await ctx.grantPermissions(['clipboard-read','clipboard-write']);
  const p = await ctx.newPage(); await p.goto('file://'+kit+'/START-HERE.html#case=dialog-return&state=ready'); await p.waitForTimeout(400);
  await p.getByRole('button', {name:'TSX source'}).click();
  const seed = await p.evaluate(()=>navigator.clipboard.writeText('SENTINEL').then(()=>'ok',e=>'ERR '+e.name));
  await p.getByRole('button', {name:'Copy TSX'}).click(); await p.waitForTimeout(400);
  const got = await p.evaluate(()=>navigator.clipboard.readText().catch(e=>'ERR '+e.name));
  console.log(name, b.version(), 'seed', seed, 'copy exact', got===want, got.length, JSON.stringify(got.slice(0,30)), 'status', await p.getByRole('status').allInnerTexts());
  await b.close();
}
