// GUI3 Iteration 0001 · Executor 03 · offline replay harness helpers.
// Reads untrusted HTML only through the browser; never evals payloads in Node.
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {chromium, firefox} from 'playwright';

export const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
export const sha256File = async path => sha256(await readFile(path));

// ---------- payload extraction (route extraction resolves to the same bytes) ----------
export async function extractEmbedded(path) {
  const html = await readFile(path, 'utf8');
  const out = {};
  const re = /<script type="application\/octet-stream" id="embedded-([a-z0-9-.]+)">([A-Za-z0-9+/=\s]*)<\/script>/g;
  for (const m of html.matchAll(re)) {
    const bytes = Buffer.from(m[2].replace(/\s+/g, ''), 'base64');
    const text = bytes.toString('utf8');
    out[m[1]] = {
      sha256: sha256(bytes), bytes: bytes.length,
      title: (text.match(/<title>([^<]*)<\/title>/i) || [])[1] ?? null,
      runtime: detectRuntime(text),
    };
  }
  return {payloads: out, chooserSha256: sha256(Buffer.from(html, 'utf8')), chooserBytes: Buffer.byteLength(html)};
}

export function detectRuntime(text) {
  const pick = (re) => [...new Set([...text.matchAll(re)].map(m => m[1]))];
  return {
    // ECharts bundles expose `version = "x.y.z"` beside zrender's dependency record.
    echarts: pick(/(?:echarts[^"']{0,40}|var version\s*=\s*|version:\s*)["'](5\.\d+\.\d+|6\.\d+\.\d+)["']/g).slice(0, 4),
    zrender: pick(/zrender:\s*["'](\d+\.\d+\.\d+)["']/g),
    react: pick(/["'](19\.\d+\.\d+|18\.\d+\.\d+)["']/g).slice(0, 4),
    bridgeMentions: pick(/(echarts-offline-bridge[^"'<\s]{0,24}|offline ECharts bridge)/g).slice(0, 4),
    engineTag: pick(/["'](\d+\.\d+\.\d+-gui3-offline-bridge)["']/g),
    gui3Labels: pick(/@gui3\/(charts|table) (0\.1\.0(?:-alpha\.\d+)?)/g),
  };
}

// ---------- browsers ----------
// chromium = Playwright headless shell; chromium-full = full Chromium binary in new-headless mode.
export const ENGINES = {chromium, 'chromium-full': chromium, firefox};
export async function launch(name) {
  const executablePath = process.env[name.toUpperCase().replace('-', '_') + '_EXECUTABLE'] || undefined;
  try {
    const browser = await ENGINES[name].launch({executablePath, ...(name === 'chromium-full' && !executablePath ? {channel: 'chromium'} : {})});
    return {browser, version: browser.version()};
  } catch (error) {
    return {browser: null, version: null, blocked: String(error.message || error).split('\n')[0]};
  }
}

// A fresh context per scenario, external networking blocked, every request recorded.
export async function freshContext(browser, {width = 1280, height = 900, origin = null} = {}) {
  const context = await browser.newContext({offline: origin === null, viewport: {width, height}});
  const log = {external: [], local: [], failed: [], pageErrors: [], consoleErrors: []};
  await context.route('**/*', route => {
    const url = route.request().url();
    const isLocal = url.startsWith('file:') || url.startsWith('data:') || url.startsWith('blob:') ||
      url.startsWith('about:') || (origin && url.startsWith(origin));
    if (isLocal) return route.continue();
    log.external.push(url);
    return route.abort('blockedbyclient');
  });
  context.on('request', r => {
    const url = r.url();
    if (url.startsWith('file:') || (origin && url.startsWith(origin))) log.local.push(url);
  });
  context.on('requestfailed', r => {
    const url = r.url();
    if (!log.external.includes(url)) log.failed.push(url + ' :: ' + (r.failure()?.errorText ?? ''));
  });
  const watch = page => {
    page.on('pageerror', e => log.pageErrors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') log.consoleErrors.push(m.text()); });
  };
  context.on('page', watch);
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  return {context, page, log};
}

// ---------- keyboard ----------
// Real keyboard entry: Tab from the document start until the exact element has focus.
export async function tabTo(page, locator, {max = 250, shift = false} = {}) {
  const target = await locator.elementHandle();
  if (!target) throw new Error('tabTo: target not found');
  // v2: start sequential navigation at the document start in every engine. Firefox resumes Tab from a
  // blurred element and Playwright's Firefox never wraps past the last tabbable element, so a temporary
  // non-tabbable sentinel (tabindex=-1, first child of the target's ownerDocument body) is focused first
  // and removed once the walk ends. It never receives Tab focus itself.
  await target.evaluate(el => { const doc = el.ownerDocument; window.getSelection()?.removeAllRanges();
    doc.getElementById('__e03_tab_start')?.remove();
    const s = doc.createElement('span'); s.id = '__e03_tab_start'; s.tabIndex = -1; s.setAttribute('aria-hidden', 'true');
    s.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;overflow:hidden';
    doc.body.prepend(s); s.focus(); });
  const cleanup = () => target.evaluate(el => el.ownerDocument.getElementById('__e03_tab_start')?.remove()).catch(() => {});
  for (let i = 1; i <= max; i++) {
    await page.keyboard.press(shift ? 'Shift+Tab' : 'Tab');
    if (await target.evaluate(el => el.ownerDocument.activeElement === el)) { await cleanup(); return {presses: i, target}; }
  }
  await cleanup();
  throw new Error(`tabTo: target not reached in ${max} Tab presses`);
}

export async function describeActive(page) {
  return page.evaluate(() => {
    const d = el => el ? {tag: el.tagName.toLowerCase(), role: el.getAttribute('role'),
      label: el.getAttribute('aria-label') ?? (el.textContent || '').trim().slice(0, 80),
      href: el.getAttribute('href'), inDialog: !!el.closest('dialog')} : null;
    return {element: d(document.activeElement), documentURL: document.URL, hasFocus: document.hasFocus()};
  });
}

// Exact identity assertion in the trigger's own ownerDocument.
export async function focusIdentity(handle) {
  return handle.evaluate(el => {
    const doc = el.ownerDocument, active = doc.activeElement;
    const row = el.closest('[role="row"]');
    const rowLabel = row?.querySelector('[role="checkbox"],input[type="checkbox"]')?.getAttribute('aria-label') ?? null;
    let topIsOwner = null; try { topIsOwner = doc === window.top.document; } catch { topIsOwner = 'cross-origin'; }
    return {
      exact: active === el, connected: el.isConnected, ownerDocumentHasFocus: doc.hasFocus(),
      ownerDocumentURL: doc.URL, ownerIsTopDocument: topIsOwner,
      active: active ? {tag: active.tagName.toLowerCase(), label: active.getAttribute('aria-label'),
        rowLabel: active.closest('[role="row"]')?.querySelector('[role="checkbox"],input[type="checkbox"]')?.getAttribute('aria-label') ?? null} : null,
      trigger: {tag: el.tagName.toLowerCase(), label: el.getAttribute('aria-label'), rowLabel},
    };
  });
}

// Move grid focus with arrow keys to the target cell (row/column found by DOM position).
export async function arrowToCell(page, cellHandle, {max = 60} = {}) {
  const path = [];
  for (let i = 0; i < max; i++) {
    const state = await cellHandle.evaluate(target => {
      const pos = el => { const cell = el?.closest('[role="gridcell"],[role="columnheader"]'); const row = cell?.closest('[role="row"]');
        const grid = row?.closest('[role="grid"]'); if (!cell || !row || !grid) return null;
        const rows = [...grid.querySelectorAll('[role="row"]')]; const cells = [...row.querySelectorAll('[role="gridcell"],[role="columnheader"]')];
        return {r: rows.indexOf(row), c: cells.indexOf(cell), cell}; };
      const a = pos(target.ownerDocument.activeElement), t = pos(target);
      return {at: a && {r: a.r, c: a.c}, to: t && {r: t.r, c: t.c}, done: a?.cell === target};
    });
    if (state.done) return {presses: path.length, path};
    if (!state.at || !state.to) throw new Error('arrowToCell: focus is not inside the grid ' + JSON.stringify(state));
    const key = state.at.r < state.to.r ? 'ArrowDown' : state.at.r > state.to.r ? 'ArrowUp' : state.at.c < state.to.c ? 'ArrowRight' : 'ArrowLeft';
    path.push(key); await page.keyboard.press(key);
  }
  throw new Error('arrowToCell: target cell not reached');
}

// ---------- chart verification ----------
export const formatChartNumber = (value, unit) => {
  if (value === null || value === undefined || !Number.isFinite(value)) return 'Missing sample';
  const abs = Math.abs(value); let text;
  if (abs === 0) text = '0.00'; else if (abs >= 10000) text = value.toLocaleString('en-US', {maximumFractionDigits: 1});
  else if (abs >= 100) text = value.toFixed(1); else if (abs >= 1) text = value.toFixed(2); else text = value.toFixed(3);
  return unit ? `${text} ${unit}` : text;
};

// Geometry of the plotted SVG series: line vertices, gaps and the zero baseline, read from the DOM.
export async function readSvgPlot(scope) {
  return scope.evaluate(root => {
    const svg = root.querySelector('.gui3-chart-echarts-mount svg, svg[data-zr-dom-id]'); if (!svg) return {svg: false};
    const nums = s => (s.match(/-?\d*\.?\d+(?:e-?\d+)?/gi) || []).map(Number);
    const translate = el => { const t = el.getAttribute('transform') || ''; const m = t.match(/matrix\(([^)]+)\)|translate\(([^)]+)\)/);
      if (!m) return [Number(el.getAttribute('x') || 0), Number(el.getAttribute('y') || 0)];
      const v = nums(m[1] || m[2]); return m[1] ? [v[4], v[5]] : [v[0], v[1] ?? 0]; };
    const texts = [...svg.querySelectorAll('text')].map(t => ({s: t.textContent.trim(), p: translate(t)}))
      .filter(t => /^-?\d+(\.\d+)?$/.test(t.s));
    // y-axis labels share an x position; x-axis labels share a y position.
    const groupBy = (arr, k) => arr.reduce((m, t) => { const key = Math.round(t.p[k]); (m[key] ||= []).push(t); return m; }, {});
    const pickAxis = g => Object.values(g).sort((a, b) => b.length - a.length)[0] || [];
    const yTicks = pickAxis(groupBy(texts, 0)).map(t => ({v: Number(t.s), px: t.p[1]}));
    const xTicks = pickAxis(groupBy(texts, 1)).map(t => ({v: Number(t.s), px: t.p[0]}));
    const fit = ticks => { if (ticks.length < 2) return null; const n = ticks.length;
      const mx = ticks.reduce((a, t) => a + t.v, 0) / n, my = ticks.reduce((a, t) => a + t.px, 0) / n;
      const sxx = ticks.reduce((a, t) => a + (t.v - mx) ** 2, 0); if (!sxx) return null;
      const k = ticks.reduce((a, t) => a + (t.v - mx) * (t.px - my), 0) / sxx; return {k, b: my - k * mx}; };
    const paths = [...svg.querySelectorAll('path')].map(p => ({d: p.getAttribute('d') || '', fill: p.getAttribute('fill'),
      stroke: p.getAttribute('stroke'), sw: Number(p.getAttribute('stroke-width') || 0), dash: p.getAttribute('stroke-dasharray')}));
    const parse = d => { const segs = []; let cur = null;
      for (const m of d.matchAll(/([MLCQZ])([^MLCQZ]*)/gi)) { const c = m[1].toUpperCase(), v = nums(m[2]);
        if (c === 'M') { cur = [[v[0], v[1]]]; segs.push(cur); for (let i = 2; i + 1 < v.length; i += 2) cur.push([v[i], v[i + 1]]); }
        else if (c === 'L' && cur) for (let i = 0; i + 1 < v.length; i += 2) cur.push([v[i], v[i + 1]]);
        else if (c === 'C' && cur) for (let i = 4; i + 1 < v.length; i += 6) cur.push([v[i], v[i + 1]]); }
      return segs; };
    const lines = paths.filter(p => (p.fill === 'none' || p.fill === 'transparent') && p.stroke && p.stroke !== 'none' && p.sw >= 1.5)
      .map(p => ({...p, segments: parse(p.d)})).filter(p => p.segments.some(s => s.length >= 2));
    // symbol markers: translated shapes with a fill (ECharts draws symbols at their data point via transform)
    const markers = [...svg.querySelectorAll('path[transform], circle, rect[transform]')].filter(el => {
      const f = el.getAttribute('fill'); return f && f !== 'none' && f !== 'transparent'; })
      .map(el => { if (el.tagName === 'circle') return {x: +el.getAttribute('cx'), y: +el.getAttribute('cy'), fill: el.getAttribute('fill')};
        const [x, y] = translate(el); return {x, y, fill: el.getAttribute('fill')}; });
    return {svg: true, yTicks, xTicks, yFit: fit(yTicks), xFit: fit(xTicks), markers,
      lines: lines.map(l => ({stroke: l.stroke, dash: l.dash, d: l.d.slice(0, 400), segments: l.segments}))};
  });
}

// Compare a plotted line against the fixture values (x = index domain).
export function checkPlot(plot, x, values) {
  const r = {pass: false, notes: []};
  if (!plot.svg) { r.notes.push('no SVG renderer output'); return r; }
  if (!plot.yFit || !plot.xFit) { r.notes.push('axis ticks could not be fitted'); return r; }
  const expectX = v => plot.xFit.k * v + plot.xFit.b, expectY = v => plot.yFit.k * v + plot.yFit.b;
  const runs = []; let run = [];
  values.forEach((v, i) => { if (typeof v === 'number' && Number.isFinite(v)) run.push(i); else if (run.length) { runs.push(run); run = []; } });
  if (run.length) runs.push(run);
  const candidates = plot.lines.map(line => {
    const pts = line.segments.flat();
    const matched = values.map((v, i) => (typeof v === 'number' && Number.isFinite(v))
      ? pts.some(([px, py]) => Math.abs(px - expectX(x[i])) < 2 && Math.abs(py - expectY(v)) < 2) : null);
    const missingClear = values.map((v, i) => (typeof v === 'number' && Number.isFinite(v)) ? null
      : !pts.some(([px]) => Math.abs(px - expectX(x[i])) < 2));
    // a segment containing points on both sides of a gap would mean the gap was bridged
    const multiPointSegs = line.segments.filter(s => s.length >= 2).length;
    return {line, matched, missingClear, multiPointSegs};
  });
  const best = candidates.find(c => c.matched.every(m => m !== false) && c.missingClear.every(m => m !== false));
  const zeroIdx = values.findIndex(v => v === 0);
  r.zeroBaselinePx = expectY(0);
  r.zeroLabelPresent = plot.yTicks.some(t => t.v === 0);
  if (!best) { r.notes.push('no plotted line matches every fixture sample', JSON.stringify(candidates.map(c => ({m: c.matched, g: c.missingClear})))); return r; }
  r.stroke = best.line.stroke; r.matchedSamples = best.matched.filter(Boolean).length;
  r.zeroPlotted = zeroIdx < 0 ? null : best.matched[zeroIdx] === true;
  r.missingNotPlotted = best.missingClear.filter(m => m !== null);
  r.segments = best.multiPointSegs; r.expectedSegments = runs.filter(rn => rn.length >= 2).length;
  r.gapPreserved = runs.length <= 1 ? null : r.segments >= r.expectedSegments;
  // a sample is visible if it sits on a drawn line segment (≥2 vertices) or carries a symbol marker
  const segPts = best.line.segments.filter(s => s.length >= 2).flat();
  const near = (pts, i, v) => pts.some(p => Math.abs((p.x ?? p[0]) - expectX(x[i])) < 3 && Math.abs((p.y ?? p[1]) - expectY(v)) < 3);
  r.sampleVisibility = values.map((v, i) => (typeof v === 'number' && Number.isFinite(v))
    ? {index: i, onSegment: near(segPts, i, v), marker: near(plot.markers || [], i, v)} : null).filter(Boolean);
  r.invisibleSamples = r.sampleVisibility.filter(s => !s.onSegment && !s.marker).map(s => s.index);
  r.markerCount = (plot.markers || []).length;
  r.lineD = best.line.d;
  r.pass = r.zeroPlotted !== false && r.missingNotPlotted.every(Boolean) && r.gapPreserved !== false && r.invisibleSamples.length === 0;
  return r;
}

// ---------- palettes ----------
export const PALETTES = [
  {id: 'light', label: 'GitHub Light Default'}, {id: 'dark', label: 'One Dark Pro'},
  {id: 'hc-light', label: 'High Contrast Light'}, {id: 'hc-dark', label: 'High Contrast Dark'},
];
export async function applyPalette(page, palette) {
  const select = page.getByRole('combobox', {name: 'Theme', exact: true});
  if (await select.count() && await select.first().isVisible()) {
    const tag = await select.first().evaluate(el => el.tagName.toLowerCase());
    if (tag === 'select') { await select.first().selectOption({label: palette.label}); return 'page Theme control'; }
  }
  const roots = await page.evaluate(id => { const r = [...document.querySelectorAll('.gui3-root')]; r.forEach(el => el.setAttribute('data-gui3-theme', id)); return r.length; }, palette.id);
  if (roots) return `data-gui3-theme on ${roots} .gui3-root`;
  return 'none';
}

// Contrast and focus-indicator measurements for one element.
export async function measureElement(handle) {
  return handle.evaluate(el => {
    const parse = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return {r: v[0], g: v[1], b: v[2], a: v[3] ?? 1}; };
    const lum = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
    const bgOf = node => { for (let n = node; n && n.nodeType === 1; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c && c.a > 0.5) return c; } return {r: 255, g: 255, b: 255, a: 1}; };
    const cs = getComputedStyle(el), fg = parse(cs.color), bg = bgOf(el);
    const rect = el.getBoundingClientRect();
    const outline = {style: cs.outlineStyle, width: parseFloat(cs.outlineWidth) || 0, color: cs.outlineColor, shadow: cs.boxShadow};
    const oc = parse(cs.outlineColor);
    return {fg: cs.color, bg: `rgb(${bg.r}, ${bg.g}, ${bg.b})`, textContrast: fg ? +ratio(fg, bg).toFixed(2) : null,
      focused: el.ownerDocument.activeElement === el, focusVisible: el.matches(':focus-visible'), outline,
      outlineContrast: oc && outline.style !== 'none' ? +ratio(oc, bg).toFixed(2) : null,
      rect: {x: Math.round(rect.x), y: Math.round(rect.y), w: Math.round(rect.width), h: Math.round(rect.height)},
      inViewport: rect.left >= 0 && rect.right <= innerWidth + 0.5 && rect.width > 0};
  });
}

export async function pageOverflow(page) {
  return page.evaluate(() => { const se = document.scrollingElement || document.documentElement;
    return {scrollWidth: se.scrollWidth, clientWidth: se.clientWidth, innerWidth, horizontalOverflow: se.scrollWidth > se.clientWidth + 1}; });
}
