// Host (N10 grid + N11 chartDetail) replay: keyboard entry, painted-sample analysis,
// accessible table via keyboard, Escape sequence and exact focus return.
// Usage: node host-chart-replay.mjs <file.html> '<json {row: samples}>' [viewports]
import { openBrowser } from './lib.mjs';
import { analyseChartInPage, classify } from './svg-analysis.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';

const file = process.argv[2];
const rowsSpec = JSON.parse(process.argv[3]); // {"0":[0,2,4,null,3,null],"1":[1,3,2,4,3,5]}
const vps = (process.argv[4] || '1280x800').split(',').map((s) => { const [w, h] = s.split('x').map(Number); return { width: w, height: h }; });
const sha = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const out = { file, sha256: sha, startedAt: new Date().toISOString(), runs: [] };

for (const bname of ['chromium', 'firefox']) {
  const b = await openBrowser(bname);
  const themes = (process.argv[5] || 'GitHub Light Default').split(',');
  for (const theme of themes) for (const vp of vps) for (const [rowStr, samples] of Object.entries(rowsSpec)) {
    const row = Number(rowStr);
    const p = await b.newPage(vp);
    await p.goto('file://' + file); await p.wait(600);
    const themeSet = await p.eval((label) => { const sel = [...document.querySelectorAll('select')].find((s) => [...s.options].some((o) => o.textContent === label)); if (!sel) return null; const opt = [...sel.options].find((o) => o.textContent === label); sel.value = opt.value; sel.dispatchEvent(new Event('change', { bubbles: true })); return opt.value; }, theme);
    await p.wait(300);
    const themeAttr = await p.eval(() => [...document.querySelectorAll('[data-gui3-theme]')].map((e) => e.getAttribute('data-gui3-theme')).join(','));
    const runtime = await p.eval(() => (document.querySelector('[data-testid="host-runtime"]') || {}).textContent || null);
    await p.eval(() => document.querySelector('[role=grid] tbody [role=gridcell][tabindex="0"]').focus());
    for (let i = 0; i < row; i++) await p.press('ArrowDown');
    await p.press('ArrowRight');
    const trig = await p.eval(() => { const a = document.activeElement; window.__cell = a; window.__btn = a.querySelector('button'); return { tag: a.tagName, rowId: a.closest('tr')?.dataset.rowId, col: a.closest('td')?.dataset.columnId, text: a.textContent.trim() }; });
    await p.press('Enter');
    await p.waitFor(() => !!document.querySelector('dialog[open] .gui3-chart-echarts-mount svg path'), null, 6000).catch(() => null);
    await p.wait(400);
    const a = await p.eval(analyseChartInPage, samples);
    const verdict = classify(a, samples);
    const title = await p.eval(() => document.querySelector('dialog[open] .gui3-chart-title')?.textContent);
    // Accessible table via keyboard: focus its toggle and press Enter.
    await p.eval(() => document.querySelector('dialog[open] [aria-label="Toggle accessible data table"]').focus());
    await p.press('Enter'); await p.wait(250);
    const table = await p.eval(() => [...document.querySelectorAll('dialog[open] table')].map((t) => [...t.querySelectorAll('tr')].map((tr) => [...tr.children].map((c) => c.textContent.trim()))));
    // Escape until dialog closes (max 3 presses).
    const esc = [];
    for (let k = 0; k < 3; k++) {
      await p.press('Escape'); await p.wait(200);
      const s = await p.eval(() => ({ dialogOpen: !!document.querySelector('dialog[open]'), tableOpen: !!document.querySelector('dialog[open] table'), active: document.activeElement?.getAttribute('aria-label') || document.activeElement?.tagName }));
      esc.push(s); if (!s.dialogOpen) break;
    }
    const focus = await p.eval(() => ({ exactCell: window.__cell.ownerDocument.activeElement === window.__cell, exactCellButton: window.__btn ? window.__btn.ownerDocument.activeElement === window.__btn : null, hasFocus: window.__cell.ownerDocument.hasFocus(), sameDocument: document.activeElement.ownerDocument === window.__cell.ownerDocument }));
    const overflow = await p.eval(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const winEcharts = await p.eval(() => typeof window.echarts);
    out.runs.push({ browser: b.name, version: b.version, engine: b.engine, theme, themeSet, themeAttr, winEcharts, viewport: vp, row, samples, runtime, trigger: trig, title, paths: a.parsed?.map((s) => ({ d: s.d, stroke: s.stroke, w: s.strokeWidth, cap: s.linecap })), marks: a.marks, verdict, table, escape: esc, focus, overflow, log: p.log });
    await p.close();
  }
  await b.close();
}
console.log(JSON.stringify(out, null, 1));
