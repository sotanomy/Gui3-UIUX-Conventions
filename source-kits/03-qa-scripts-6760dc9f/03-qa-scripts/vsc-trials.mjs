// GUI3 Iteration 0015 · Executor 03 · vscode.dev T1/T2 baseline runner.
// usage: node vsc-trials.mjs <demoDir> <outDir> <firefoxBin> <firefoxProfileTemplate>
// One fresh browser profile per trial. Onboarding (folder open, trust) is logged separately and
// never counted. Start focus = document body (activeElement blurred) in every trial. Clipboard is
// the browser's own headless clipboard, seeded with a per-trial sentinel before each T2 trial.
import { chromium, corpus, vscOnboard, activeEditorState, firefoxContext, fileChooserShim, VSC } from './vsc-lib.mjs';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [,, demoDir, outDir, ffbin, tpl] = process.argv;
mkdirSync(outDir, { recursive: true });
const files = corpus(demoDir);
const REG = readFileSync(demoDir + '/RegisterCase.tsx', 'utf8');
const FOC = readFileSync(demoDir + '/FocusCase.tsx', 'utf8');
const sha = s => createHash('sha256').update(Buffer.from(s, 'utf8')).digest('hex');
const rows = [], onboard = [];
const CELLS = (process.env.CELLS || '').split(',').filter(Boolean); const want = id => !CELLS.length || CELLS.some(c => id.startsWith(c));
let vscodeCommit = null;
const now = () => Number(process.hrtime.bigint() / 1000n) / 1000; // ms
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function poll(fn, timeout = 15000) { const t = now(); for (;;) { const v = await fn().catch(() => false); if (v) return v; if (now() - t > timeout) return false; await sleep(20); } }

function watchCommit(p) { p.on('request', r => { const m = r.url().match(/vscode-cdn\.net\/(stable|insider)\/([0-9a-f]{40})\//); if (m) vscodeCommit = m[1] + '/' + m[2]; }); }

async function t1Success(p) {
  return poll(async () => { const st = await activeEditorState(p); return st.tab?.startsWith('RegisterCase.tsx') && st.lines[0] === REG.split('\n')[0] ? st : false; });
}
async function verifyEditorContent(p) { // after the clock stops; not counted
  const box = await p.locator('.editor-instance .monaco-editor .view-lines').first().boundingBox();
  await p.mouse.click(box.x + 200, box.y + 5); await p.keyboard.press('Control+A'); await p.keyboard.press('Control+C'); await sleep(300);
  return p.evaluate(() => navigator.clipboard.readText());
}
async function clipboardChanged(p, sentinel) { return poll(async () => { const t = await p.evaluate(() => navigator.clipboard.readText()); return t !== sentinel ? t : false; }); }

const PATHS = {
  T1: {
    keyboard: { desc: ['Ctrl+P (Quick Open)', 'type "RegisterCase"', 'Enter'],
      run: async p => { await p.keyboard.press('Control+P'); await p.locator('.quick-input-widget input').waitFor(); await p.keyboard.type('RegisterCase');
        await p.locator('.quick-input-widget .monaco-list-row', { hasText: 'RegisterCase.tsx' }).first().waitFor(); await p.keyboard.press('Enter'); } },
    pointer: { desc: ['click Explorer item RegisterCase.tsx'],
      run: async p => { await p.getByRole('treeitem', { name: 'RegisterCase.tsx' }).click(); } },
  },
  T2: {
    keyboard: { desc: ['Ctrl+A', 'Ctrl+C'],
      run: async p => { await p.keyboard.press('Control+A'); await p.keyboard.press('Control+C'); } },
    pointer: { desc: ['click Application Menu', 'click Selection', 'click Select All', 'right-click editor text', 'click Copy'], dwellMs: 900,
      // VS Code menus ignore a mouse-up that lands immediately after a menu opens, so each click that opens a
      // menu is followed by a fixed 300 ms dwell (human-scale pause, included in elapsed time, not an action).
      run: async p => { const menu = p.locator('.monaco-menu'); const dwell = () => sleep(300);
        await p.getByRole('menuitem', { name: 'Application Menu' }).click(); await dwell();
        await menu.getByRole('menuitem', { name: 'Selection' }).click(); await dwell();
        const sa = menu.getByRole('menuitem', { name: /^Select All Ctrl/ }); await sa.click();
        await sa.waitFor({ state: 'hidden' });
        const box = await p.locator('.editor-instance .monaco-editor .view-lines').first().boundingBox();
        await p.mouse.click(box.x + 60, box.y + 30, { button: 'right' }); await dwell();
        const cp = menu.getByRole('menuitem', { name: /^Copy/ }).first(); await cp.click(); } },
  },
};

function flush() { writeFileSync(`${outDir}/${process.env.OUTNAME || 'vscode-trials.json'}`, JSON.stringify({ vscodeCommit, generated: new Date().toISOString(), rows, onboard }, null, 2)); }
async function safe(fn, meta) { try { await fn(); } catch (e) { rows.push({ ...meta, ok: false, actions: '', ms: '', notes: 'HARNESS/RUN ERROR: ' + String(e.message || e).split('\n')[0].slice(0, 200), ts: new Date().toISOString() }); } flush(); }
async function chromiumTrial(b, task, mode, trial, vp) {
  const ctx = await b.newContext({ viewport: vp });
  const tag = `chromium-${vp.width}x${vp.height}-${task}-${mode}-${trial}`;
  try {
    const { page: p, onboarding, onboard_ms } = await (async () => { const o = await vscOnboard(ctx, files); watchCommit(o.page); return o; })();
    onboard.push({ tag, browser: 'chromium', onboarding, onboard_ms });
    const sentinel = `SENTINEL-${tag}-${Date.now()}`;
    if (task === 'T2') { // setup: FocusCase.tsx fully loaded in the editor (not counted)
      await p.getByRole('treeitem', { name: 'FocusCase.tsx' }).click();
      await poll(async () => (await activeEditorState(p)).tab?.startsWith('FocusCase.tsx'));
      await sleep(800); await p.evaluate(s => navigator.clipboard.writeText(s), sentinel);
    }
    await p.evaluate(() => document.activeElement?.blur()); await sleep(300);
    const start_focus = await p.evaluate(() => document.activeElement === document.body ? 'body' : document.activeElement?.tagName);
    const path = PATHS[task][mode];
    const t0 = now(); await path.run(p);
    let ok, notes = '', identity = '', onscreen = '';
    if (task === 'T1') {
      const st = await t1Success(p); const ms = now() - t0;
      const content = st ? await verifyEditorContent(p) : '';
      ok = !!st && content === REG;
      onscreen = st ? `lines ${st.lineNums?.join('-')} of ${REG.split('\n').length - 1} on screen` : '';
      identity = content ? `${Buffer.byteLength(content)}B sha256:${sha(content).slice(0, 16)} finalNL:${content.endsWith('\n')}` : '';
      rows.push({ ms, ok, onscreen, identity, notes, start_focus });
    } else {
      const clip = await clipboardChanged(p, sentinel); const ms = now() - t0;
      const norm = clip ? clip.replace(/\r\n/g, '\n') : '';
      ok = norm === FOC;
      identity = clip ? `${Buffer.byteLength(clip)}B raw-sha256:${sha(clip).slice(0, 16)} finalNL:${clip.endsWith('\n')} exact:${clip === FOC}` : 'clipboard unchanged';
      const st = await activeEditorState(p); onscreen = `lines ${st.lineNums?.join('-')} of ${FOC.split('\n').length - 1} on screen`;
      rows.push({ ms, ok, onscreen, identity, notes, start_focus });
    }
    const r = rows.at(-1);
    Object.assign(r, { task, product: 'vscode.dev', browser: 'chromium', browser_version: b.version(), viewport: `${vp.width}x${vp.height}`, modality: mode, trial,
      actions: path.desc.length, action_path: path.desc.join(' > '), evidence: `${tag}.png`, ts: new Date().toISOString() });
    await p.screenshot({ path: `${outDir}/${tag}.png` });
  } finally { await ctx.close(); }
}

async function firefoxT1Block(mode) {
  const { ctx } = await firefoxContext(ffbin, tpl, { viewport: { width: 1440, height: 900 } });
  const p = ctx.pages()[0] ?? await ctx.newPage(); watchCommit(p);
  await p.goto(VSC, { waitUntil: 'domcontentloaded' }); await p.waitForSelector('.monaco-workbench'); await p.waitForLoadState('networkidle').catch(() => {}); await sleep(1500);
  await p.getByRole('button', { name: 'Open Folder' }).first().click();
  const dlg = p.locator('.monaco-dialog-box'); await dlg.waitFor({ timeout: 15000 });
  const text = (await dlg.innerText()).replace(/\s*\n\s*/g, ' | ');
  const caps = await p.evaluate(() => ({ showDirectoryPicker: 'showDirectoryPicker' in window }));
  const tag = `firefox-1440x900-T1-${mode}-block`; await p.screenshot({ path: `${outDir}/${tag}.png` });
  rows.push({ task: 'T1', product: 'vscode.dev', browser: 'firefox', browser_version: ctx.browser()?.version() ?? '155.0', viewport: '1440x900', modality: mode, trial: 0,
    start_focus: 'n/a', actions: '', action_path: 'onboarding: click Explorer "Open Folder"', ms: '', ok: 'unmeasured', onscreen: '', identity: '',
    notes: `BLOCKED: workspace cannot load; showDirectoryPicker=${caps.showDirectoryPicker}; dialog: ${text}`, evidence: `${tag}.png`, ts: new Date().toISOString() });
  await ctx.close();
}

async function firefoxT2Trial(mode, trial) {
  const { ctx } = await firefoxContext(ffbin, tpl, { viewport: { width: 1440, height: 900 }, firefoxUserPrefs: { 'dom.events.testing.asyncClipboard': true } });
  const tag = `firefox-1440x900-T2-${mode}-${trial}`;
  try {
    await ctx.addInitScript(fileChooserShim);
    const p = ctx.pages()[0] ?? await ctx.newPage(); watchCommit(p);
    const t0o = now();
    await p.goto(VSC, { waitUntil: 'domcontentloaded' }); await p.waitForSelector('.monaco-workbench'); await p.waitForLoadState('networkidle').catch(() => {}); await sleep(1500);
    // setup (not counted): Welcome "Open File..." -> unsupported-folder dialog -> "Open Files..." -> chooser (substituted) with exact FocusCase.tsx bytes
    await p.evaluate(b64 => { window.__pendingFiles = [{ name: 'FocusCase.tsx', b64 }]; }, readFileSync(demoDir + '/FocusCase.tsx').toString('base64'));
    await p.getByRole('button', { name: /Open File/ }).first().click();
    await p.locator('.monaco-dialog-box').getByRole('button', { name: 'Open Files...' }).click();
    await poll(async () => (await activeEditorState(p)).lines[0] === FOC.split('\n')[0]); await sleep(800);
    onboard.push({ tag, browser: 'firefox', onboarding: ['click Welcome "Open File..."', 'dialog "Opening Local Folders is Unsupported": click "Open Files..."', 'native file chooser: substituted (exact FocusCase.tsx bytes)'], onboard_ms: now() - t0o });
    const sentinel = `SENTINEL-${tag}-${Date.now()}`; await p.evaluate(s => navigator.clipboard.writeText(s), sentinel);
    await p.evaluate(() => document.activeElement?.blur()); await sleep(300);
    const start_focus = await p.evaluate(() => document.activeElement === document.body ? 'body' : document.activeElement?.tagName);
    const path = PATHS.T2[mode];
    const t0 = now(); await path.run(p);
    const clip = await clipboardChanged(p, sentinel); const ms = now() - t0;
    const norm = clip ? clip.replace(/\r\n/g, '\n') : '';
    const st = await activeEditorState(p);
    rows.push({ task: 'T2', product: 'vscode.dev', browser: 'firefox', browser_version: ctx.browser()?.version() ?? '155.0', viewport: '1440x900', modality: mode, trial, start_focus,
      actions: path.desc.length, action_path: path.desc.join(' > '), ms, ok: norm === FOC, onscreen: `lines ${st.lineNums?.join('-')} of ${FOC.split('\n').length - 1} on screen`,
      identity: clip ? `${Buffer.byteLength(clip)}B raw-sha256:${sha(clip).slice(0, 16)} finalNL:${clip.endsWith('\n')} exact:${clip === FOC}` : 'clipboard unchanged',
      notes: 'single-file path: Firefox cannot open the demo folder; file opened via Open Files... (tab shows untitled-style title)', evidence: `${tag}.png`, ts: new Date().toISOString() });
    await p.screenshot({ path: `${outDir}/${tag}.png` });
  } finally { await ctx.close(); }
}

const OUTNAME = process.env.OUTNAME || 'vscode-trials.json';
const b = await chromium.launch();
for (const task of ['T1', 'T2']) for (const mode of ['keyboard', 'pointer']) for (let t = 1; t <= 3; t++) { if (!want(`chromium-1440x900-${task}-${mode}`)) continue;
  await safe(() => chromiumTrial(b, task, mode, t, { width: 1440, height: 900 }), { task, product: 'vscode.dev', browser: 'chromium', viewport: '1440x900', modality: mode, trial: t }); console.error('done', task, mode, t, rows.at(-1).ok, rows.at(-1).ms?.toFixed?.(0));
}
for (const mode of ['keyboard', 'pointer']) for (let t = 1; t <= 3; t++) { if (!want(`chromium-1440x1200-T1-${mode}`)) continue; // T1 on-screen sensitivity
  await safe(() => chromiumTrial(b, 'T1', mode, t, { width: 1440, height: 1200 }), { task: 'T1', product: 'vscode.dev', browser: 'chromium', viewport: '1440x1200', modality: mode, trial: t }); console.error('done 1200 T1', mode, t, rows.at(-1).ok, rows.at(-1).onscreen);
}
await b.close();
for (const mode of ['keyboard', 'pointer']) { if (!want(`firefox-1440x900-T1-${mode}`)) continue; await safe(() => firefoxT1Block(mode), { task: 'T1', product: 'vscode.dev', browser: 'firefox', viewport: '1440x900', modality: mode, trial: 0 }); console.error('ff T1 block', mode); }
for (const mode of ['keyboard', 'pointer']) for (let t = 1; t <= 3; t++) { if (!want(`firefox-1440x900-T2-${mode}`)) continue; await safe(() => firefoxT2Trial(mode, t), { task: 'T2', product: 'vscode.dev', browser: 'firefox', viewport: '1440x900', modality: mode, trial: t }); console.error('ff T2', mode, t, rows.at(-1).ok, rows.at(-1).ms?.toFixed?.(0)); }

writeFileSync(`${outDir}/${process.env.OUTNAME || 'vscode-trials.json'}`, JSON.stringify({ vscodeCommit, generated: new Date().toISOString(), rows, onboard }, null, 2));
console.log(JSON.stringify({ vscodeCommit, n: rows.length }));
