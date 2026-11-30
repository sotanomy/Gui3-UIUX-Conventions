// F-1 probe runner: open an offline host payload, enter row N History by keyboard,
// read the SVG series geometry, markers and accessible table, press Escape, check focus return.
// Usage: node f1-chart-probe.mjs <file.html> [rowIndex...]
import { openBrowser } from './lib.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';

const file = process.argv[2];
const rows = process.argv.slice(3).map(Number);
if (!rows.length) rows.push(0, 1);
const sha = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const out = { file, sha256: sha, runs: [] };

// Executed in page: find History triggers (button or focusable cell) in DOM order.
const findTriggers = () => {
  const els = [...document.querySelectorAll('button, [role="button"], [role="gridcell"], td, [tabindex]')]
    .filter((e) => /History/i.test((e.getAttribute('aria-label') || '') + ' ' + e.textContent) && e.children.length < 4);
  // keep innermost
  const inner = els.filter((e) => !els.some((o) => o !== e && e.contains(o)));
  window.__triggers = inner;
  return inner.map((e) => ({ tag: e.tagName, role: e.getAttribute('role'), label: e.getAttribute('aria-label'), text: e.textContent.trim().slice(0, 60) }));
};

const readChart = () => {
  const dlg = document.querySelector('dialog[open]');
  if (!dlg) return { dialog: false };
  const svg = dlg.querySelector('.gui3-chart-echarts-mount svg');
  if (!svg) return { dialog: true, svg: false, html: dlg.innerHTML.slice(0, 400) };
  const paths = [...svg.querySelectorAll('path')].map((p) => {
    const cs = getComputedStyle(p);
    const bb = (() => { try { const b = p.getBBox(); return [b.x, b.y, b.width, b.height].map((v) => +v.toFixed(1)); } catch { return null; } })();
    return { d: p.getAttribute('d'), stroke: p.getAttribute('stroke') || cs.stroke, fill: p.getAttribute('fill') || cs.fill,
      strokeWidth: p.getAttribute('stroke-width') || cs.strokeWidth, linecap: p.getAttribute('stroke-linecap') || cs.strokeLinecap,
      opacity: p.getAttribute('opacity') || p.getAttribute('stroke-opacity') || cs.opacity, bbox: bb, cls: p.getAttribute('class') };
  });
  const circles = [...svg.querySelectorAll('circle, ellipse, use, rect, symbol')].map((c) => ({ tag: c.tagName, attrs: Object.fromEntries([...c.attributes].map((a) => [a.name, a.value])) }));
  const table = [...dlg.querySelectorAll('table')].map((t) => [...t.querySelectorAll('tr')].map((tr) => [...tr.children].map((c) => c.textContent.trim())));
  return { dialog: true, svg: true, viewBox: svg.getAttribute('viewBox'), w: svg.getAttribute('width'), h: svg.getAttribute('height'), paths, circles, table,
    title: (dlg.querySelector('h1,h2,h3,[id*="title"]') || {}).textContent };
};

for (const bname of ['chromium', 'firefox']) {
  const b = await openBrowser(bname);
  for (const vp of [{ width: 1280, height: 800 }]) {
    for (const row of rows) {
      const p = await b.newPage(vp);
      await p.goto('file://' + file);
      await p.wait(600);
      // Keyboard entry: focus the grid's roving cell (tabindex=0), then arrows to row/History.
      await p.eval(() => document.querySelector('[role=grid] tbody [role=gridcell][tabindex="0"]').focus());
      for (let i = 0; i < row; i++) await p.press('ArrowDown');
      await p.press('ArrowRight');
      const trig = await p.eval(() => { const a = document.activeElement; window.__t = a; return [{ tag: a.tagName, role: a.getAttribute('role'), label: a.getAttribute('aria-label'), text: a.textContent.trim().slice(0, 40), rowId: a.closest('tr') && a.closest('tr').dataset.rowId, col: a.closest('td') && a.closest('td').dataset.columnId }]; });
      const focusedBefore = trig[0].col === 'samples' && trig[0].rowId === String(row);
      await p.press('Enter');
      await p.waitFor(() => !!document.querySelector('dialog[open] .gui3-chart-echarts-mount svg path'), null, 6000).catch(() => null);
      await p.wait(400);
      const chart = await p.eval(readChart);
      await p.press('Escape');
      await p.wait(250);
      const focus = await p.eval(() => ({ exact: window.__t.ownerDocument.activeElement === window.__t, hasFocus: window.__t.ownerDocument.hasFocus(), dialogOpen: !!document.querySelector('dialog[open]'), active: document.activeElement && (document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim().slice(0, 40)) }));
      out.runs.push({ browser: b.name, version: b.version, engine: b.engine, viewport: vp, row, triggers: trig.length, trigger: trig[0], focusedBefore, chart, escape: focus, log: p.log });
      await p.close();
    }
  }
  await b.close();
}
console.log(JSON.stringify(out, null, 1));
