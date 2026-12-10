import { firefoxContext, VSC } from './vsc-lib.mjs';
const [,, demoDir, outDir, ffbin, tpl] = process.argv;
const {ctx} = await firefoxContext(ffbin, tpl, {viewport:{width:1440,height:900}, firefoxUserPrefs:{'dom.events.testing.asyncClipboard':true}});
await ctx.addInitScript((await import('./vsc-lib.mjs')).fileChooserShim); const p = ctx.pages()[0] ?? await ctx.newPage();
p.on('filechooser', fc=>console.log('FILECHOOSER event', fc.isMultiple()));
await p.goto(VSC, {waitUntil:'domcontentloaded'}); await p.waitForSelector('.monaco-workbench'); await p.waitForLoadState('networkidle').catch(()=>{}); await p.waitForTimeout(2000);
for (const n of await p.getByRole('button', {name:/Open File/}).all()) console.log('btn', JSON.stringify(await n.innerText()), await n.isVisible());
await p.getByRole('button', {name:/Open File/}).first().click(); await p.waitForTimeout(2500);
console.log('quick', await p.locator('.quick-input-widget').evaluateAll(es=>es.filter(e=>e.offsetParent).map(e=>e.innerText.slice(0,300))));
console.log('dialog', await p.locator('.monaco-dialog-box').allInnerTexts());
console.log('inputs', await p.evaluate(()=>[...document.querySelectorAll('input[type=file]')].map(i=>i.outerHTML)));
await p.screenshot({path: outDir+'/vsc-firefox-openfile.png'});
await p.evaluate(b64=>{window.__pendingFiles=[{name:'FocusCase.tsx', b64}]}, (await import('node:fs')).readFileSync(demoDir+'/FocusCase.tsx').toString('base64'));
const ch = Promise.resolve(true);
await p.locator('.monaco-dialog-box').getByRole('button', {name:'Open Files...'}).click();
const fc = await ch; await p.waitForTimeout(3000); console.log('chooserCalls', await p.evaluate(()=>window.__chooserCalls));
if (fc) {
  const { activeEditorState } = await import('./vsc-lib.mjs'); const st = await activeEditorState(p); console.log('ff state', {...st, lines: st.lines.length});
  console.log('dialog after', await p.locator('.monaco-dialog-box').allInnerTexts());
  const want = (await import('node:fs')).readFileSync(demoDir+'/FocusCase.tsx','utf8');
  console.log('seed', await p.evaluate(()=>navigator.clipboard.writeText('SENTINEL').then(()=>'ok', e=>'ERR '+e)));
  await p.evaluate(()=>document.activeElement?.blur());
  await p.keyboard.press('Control+A'); await p.keyboard.press('Control+C'); await p.waitForTimeout(600);
  const clip = await p.evaluate(()=>navigator.clipboard.readText().catch(e=>'ERR '+e)); console.log('ff T2 kb equal', clip===want, clip.length, JSON.stringify(clip.slice(0,50)));
  await p.screenshot({path: outDir+'/vsc-firefox-t2.png'}); }
// Try the keybinding route
await p.keyboard.press('Escape'); await p.keyboard.press('Control+O'); await p.waitForTimeout(2500);
console.log('after Ctrl+O quick', await p.locator('.quick-input-widget').evaluateAll(es=>es.filter(e=>e.offsetParent).map(e=>e.innerText.slice(0,300))));
await ctx.close();
