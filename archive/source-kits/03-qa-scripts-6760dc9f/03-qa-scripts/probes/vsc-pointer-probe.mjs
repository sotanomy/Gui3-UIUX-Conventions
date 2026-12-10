import { chromium, firefoxContext, corpus, vscOnboard, activeEditorState, VSC } from './vsc-lib.mjs';
import { readFileSync } from 'node:fs';
const [,, demoDir, outDir, ffbin, tpl] = process.argv;
const want = readFileSync(demoDir+'/FocusCase.tsx','utf8');
{ const b = await chromium.launch(); const ctx = await b.newContext({viewport:{width:1440,height:900}});
  const {page:p} = await vscOnboard(ctx, corpus(demoDir));
  await p.getByRole('treeitem', {name:'FocusCase.tsx'}).click(); await p.waitForTimeout(1200);
  await p.evaluate(()=>navigator.clipboard.writeText('SENTINEL')); await p.evaluate(()=>document.activeElement?.blur());
  await p.getByRole('menuitem', {name:'Application Menu'}).click(); await p.waitForTimeout(400);
  console.log('appmenu', (await p.locator('.monaco-menu .action-label').allInnerTexts()).filter(Boolean).slice(0,14));
  await p.locator('.monaco-menu').getByRole('menuitem', {name:'Selection'}).click(); await p.waitForTimeout(400);
  console.log('selmenu', (await p.locator('.monaco-menu .action-label').allInnerTexts()).filter(Boolean).slice(0,6));
  await p.locator('.monaco-menu').getByRole('menuitem', {name:/^Select All Ctrl/}).click(); await p.waitForTimeout(400);
  const box = await p.locator('.editor-instance .monaco-editor .view-lines').boundingBox();
  await p.mouse.click(box.x+60, box.y+30, {button:'right'}); await p.waitForTimeout(500);
  console.log('ctxmenu', (await p.locator('.monaco-menu .action-label').allInnerTexts()).filter(Boolean));
  await p.locator('.monaco-menu').getByRole('menuitem', {name:/^Copy/}).first().click(); await p.waitForTimeout(500);
  const clip = await p.evaluate(()=>navigator.clipboard.readText()); console.log('T2 pointer 5-click equal', clip===want, clip.length);
  await p.screenshot({path: outDir+'/vsc-t2-pointer.png'}); await b.close(); }
// Firefox: single-file Open File... path for T2
{ const {ctx} = await firefoxContext(ffbin, tpl, {viewport:{width:1440,height:900}, firefoxUserPrefs:{'dom.events.testing.asyncClipboard':true, 'dom.events.asyncClipboard.readText':true}});
  const p = ctx.pages()[0] ?? await ctx.newPage();
  await p.goto(VSC, {waitUntil:'domcontentloaded'}); await p.waitForSelector('.monaco-workbench'); await p.waitForLoadState('networkidle').catch(()=>{}); await p.waitForTimeout(2000);
  const ch = p.waitForEvent('filechooser');
  await p.getByRole('button', {name:/Open File/}).first().click();
  const fc = await ch; console.log('ff filechooser multiple', fc.isMultiple()); await fc.setFiles(demoDir+'/FocusCase.tsx'); await p.waitForTimeout(2500);
  console.log('ff dialog', await p.locator('.monaco-dialog-box').allInnerTexts());
  const st = await activeEditorState(p); console.log('ff state', {...st, lines: st.lines.length});
  await p.evaluate(()=>navigator.clipboard.writeText('SENTINEL')).catch(e=>console.log('ff seed err', String(e).slice(0,120)));
  await p.evaluate(()=>document.activeElement?.blur());
  await p.keyboard.press('Control+A'); await p.keyboard.press('Control+C'); await p.waitForTimeout(600);
  const clip = await p.evaluate(()=>navigator.clipboard.readText()).catch(e=>'ERR '+e); console.log('ff T2 kb equal', clip===want, clip.length, JSON.stringify(clip.slice(0,40)));
  await p.screenshot({path: outDir+'/vsc-firefox-t2.png'}); await ctx.close(); }
