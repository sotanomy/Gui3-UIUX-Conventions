import { chromium, corpus, vscOnboard, activeEditorState } from './vsc-lib.mjs';
import { readFileSync } from 'node:fs';
const [,, demoDir, outDir] = process.argv;
const files = corpus(demoDir);
const b = await chromium.launch();
async function fresh(){ const ctx = await b.newContext({viewport:{width:1440,height:900}}); const o = await vscOnboard(ctx, files); return {ctx, ...o}; }
// T1 keyboard via Quick Open
{ const {ctx, page:p, onboarding, onboard_ms} = await fresh(); console.log('onboarding', onboarding, onboard_ms);
  await p.evaluate(()=>document.activeElement?.blur()); console.log('start focus', await p.evaluate(()=>document.activeElement?.tagName));
  await p.keyboard.press('Control+P'); await p.waitForTimeout(600);
  await p.keyboard.type('RegisterCase'); await p.waitForTimeout(1200);
  console.log('quickopen', (await p.locator('.quick-input-widget .monaco-list-row').allInnerTexts()).slice(0,5));
  await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  const st = await activeEditorState(p); console.log('T1kb', {...st, lines: undefined}); 
  const src = readFileSync(demoDir+'/RegisterCase.tsx','utf8').split('\n');
  console.log('rendered-match-prefix', st.lines.every((l,i)=>l===src[i]), 'file lines', src.length-1);
  await p.screenshot({path: outDir+'/vsc-t1-kb.png'});
  await ctx.close(); }
// T2 keyboard from body: try Ctrl+A, Ctrl+C first
{ const {ctx, page:p} = await fresh();
  await p.getByRole('treeitem', {name:'FocusCase.tsx'}).click(); await p.waitForTimeout(1200);
  await p.evaluate(()=>navigator.clipboard.writeText('SENTINEL')); await p.evaluate(()=>document.activeElement?.blur());
  console.log('T2 start', {...(await activeEditorState(p)), lines: undefined});
  await p.keyboard.press('Control+A'); await p.keyboard.press('Control+C'); await p.waitForTimeout(500);
  const clip = await p.evaluate(()=>navigator.clipboard.readText()); console.log('T2 body Ctrl+A,Ctrl+C clip len', clip.length, JSON.stringify(clip.slice(0,60)));
  await p.evaluate(()=>navigator.clipboard.writeText('SENTINEL')); await p.evaluate(()=>document.activeElement?.blur());
  await p.keyboard.press('Control+1'); await p.keyboard.press('Control+A'); await p.keyboard.press('Control+C'); await p.waitForTimeout(500);
  const clip2 = await p.evaluate(()=>navigator.clipboard.readText()); const want = readFileSync(demoDir+'/FocusCase.tsx','utf8');
  console.log('T2 Ctrl+1,Ctrl+A,Ctrl+C equal', clip2===want, clip2.length, want.length);
  await ctx.close(); }
await b.close();
