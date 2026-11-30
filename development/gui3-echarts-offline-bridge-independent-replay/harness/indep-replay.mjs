// Executor 03 independent replay of the public LineChart path for original (5.6.0) vs candidate (5.6.1).
// Usage: node indep-replay.mjs <html> <label> <configs-json>
//   configs: [{renderer:'svg'|'canvas', theme, density, showPoints, width, height}]
import { openBrowser } from './lib.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';

const [file, label, cfgJson] = process.argv.slice(2);
const configs = JSON.parse(cfgJson);
const sha = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const out = { file, label, sha256: sha, startedAt: new Date().toISOString(), runs: [] };

// ---------- in-page: collect geometry for every case section ----------
const collect = () => {
  const lum = (c) => { const m = c.match(/\d+(\.\d+)?/g); if (!m) return null; const [r, g, b] = m.slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const toRgb = (c) => { const d = document.createElement('div'); d.style.color = c; document.body.appendChild(d); const v = getComputedStyle(d).color; d.remove(); return v; };
  const contrast = (a, b) => { const la = lum(toRgb(a)), lb = lum(toRgb(b)); if (la == null || lb == null) return null; return +((Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)).toFixed(2); };
  const vis = (el) => { const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0; };
  return [...document.querySelectorAll('section[data-case]')].map((sec) => {
    const values = JSON.parse(sec.dataset.values);
    const svg = sec.querySelector('.gui3-chart-echarts-mount svg');
    const canvas = sec.querySelector('.gui3-chart-echarts-mount canvas');
    const status = sec.querySelector('[role=status]')?.textContent || null;
    const tables = [...sec.querySelectorAll('table')].map((t) => [...t.querySelectorAll('tr')].map((tr) => [...tr.children].map((c) => c.textContent.trim())));
    const res = { id: sec.dataset.case, values, status, tables, hasSvg: !!svg, hasCanvas: !!canvas, chartText: sec.querySelector('.gui3-chart-stage')?.textContent?.trim().slice(0, 120) };
    if (!svg) return res;
    const num = (s) => (s.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
    const allPaths = [...svg.querySelectorAll('path')];
    const axis = allPaths.find((p) => /^M[\d. ]+V[\d. ]+H[\d. ]+$/.test((p.getAttribute('d') || '').trim()));
    if (axis) { const [x0, yTop, yBot, x1] = num(axis.getAttribute('d')); res.frame = { x0, x1, yTop, yBot }; }
    res.texts = [...svg.querySelectorAll('text')].map((t) => ({ v: Number(t.textContent), x: +t.getAttribute('x'), y: +t.getAttribute('y') }));
    res.svgBg = getComputedStyle(svg.parentElement).backgroundColor;
    res.paths = allPaths.filter((p) => p !== axis && !p.closest('clippath') && !p.getAttribute('transform')).map((p) => {
      const d = p.getAttribute('d'); const toks = d.match(/[MLZ]|-?\d+(?:\.\d+)?/gi) || []; const subs = []; let cur = null, cmd = null, buf = [];
      for (const t of toks) { if (/[MLZ]/i.test(t)) { cmd = t.toUpperCase(); if (cmd === 'Z' && cur) cur.closed = true; continue; } buf.push(+t); if (buf.length === 2) { const pt = { x: buf[0], y: buf[1] }; buf = []; if (cmd === 'M') { cur = { pts: [pt] }; subs.push(cur); cmd = 'L'; } else if (cur) cur.pts.push(pt); } }
      const cs = getComputedStyle(p);
      return { d, stroke: p.getAttribute('stroke'), fill: p.getAttribute('fill'), w: +(p.getAttribute('stroke-width') || 0), cap: p.getAttribute('stroke-linecap') || cs.strokeLinecap, dash: p.getAttribute('stroke-dasharray'), visible: vis(p), subs };
    });
    res.marks = [...svg.querySelectorAll('circle, rect, path[transform], ellipse, use')].filter((e) => !e.closest('clippath') && !e.closest('defs')).map((e) => {
      const b = e.getBBox(); const m = e.getCTM(); const pt = svg.createSVGPoint(); pt.x = b.x + b.width / 2; pt.y = b.y + b.height / 2; const c = m ? pt.matrixTransform(m) : pt;
      const g = e.closest('g[clip-path]'); const clipId = g ? (g.getAttribute('clip-path').match(/#([^)]+)/) || [])[1] : null; const clipRect = clipId ? svg.querySelector('#' + CSS.escape(clipId) + ' rect') : null;
      const cr = clipRect ? { x: +clipRect.getAttribute('x'), y: +clipRect.getAttribute('y'), w: +clipRect.getAttribute('width'), h: +clipRect.getAttribute('height') } : null;
      const stroke = e.getAttribute('stroke'), fill = e.getAttribute('fill');
      return { tag: e.tagName, cx: +c.x.toFixed(1), cy: +c.y.toFixed(1), w: +b.width.toFixed(2), h: +b.height.toFixed(2), stroke, fill, sw: +(e.getAttribute('stroke-width') || 0), visible: vis(e),
        insideClip: cr ? (c.x - b.width / 2 >= cr.x - 0.01 && c.x + b.width / 2 <= cr.x + cr.w + 0.01 && c.y - b.height / 2 >= cr.y - 0.01 && c.y + b.height / 2 <= cr.y + cr.h + 0.01) : null,
        data: { ...e.dataset }, contrastVsBg: stroke ? contrast(stroke, getComputedStyle(svg.parentElement).backgroundColor || '#fff') : null };
    });
    return res;
  });
};

// ---------- node-side classification ----------
function classify(r, tol = 1.6) {
  if (!r.hasSvg || !r.frame) return null;
  const fr = r.frame;
  const xl = r.texts.filter((t) => Number.isFinite(t.v) && t.y > fr.yBot + 2).sort((a, b) => a.v - b.v);
  const yl = r.texts.filter((t) => Number.isFinite(t.v) && t.x < fr.x0 && t.y >= fr.yTop - 1 && t.y <= fr.yBot + 1).sort((a, b) => a.v - b.v);
  if (xl.length < 2 || yl.length < 2) return { error: 'axis labels insufficient', xl: xl.length, yl: yl.length };
  const X = (i) => xl[0].x + ((i - xl[0].v) / (xl.at(-1).v - xl[0].v)) * (xl.at(-1).x - xl[0].x);
  const Y = (v) => yl[0].y + ((v - yl[0].v) / (yl.at(-1).v - yl[0].v)) * (yl.at(-1).y - yl[0].y);
  const near = (p, q) => Math.abs(p.x - q.x) <= tol && Math.abs(p.y - q.y) <= tol;
  const linePaths = r.paths.filter((p) => p.fill === 'none' && p.stroke && p.stroke !== 'none' && p.w > 0);
  const series = r.values.map((vals, sIdx) => {
    const path = linePaths[sIdx] && !r.values.every((v) => v.every((x) => x == null)) ? linePaths[sIdx] : null;
    const color = path?.stroke ?? null;
    const myMarks = r.marks.filter((m) => m.visible && (color ? m.stroke === color : true) && (m.data.seriesIndex == null || +m.data.seriesIndex === sIdx));
    const expected = vals.map((v, i) => (v == null ? null : { x: +X(i).toFixed(1), y: +Y(v).toFixed(1) }));
    const per = vals.map((v, i) => {
      if (v == null) {
        const xi = X(i);
        const vertexAtX = !!path && path.subs.some((u) => u.pts.some((p) => Math.abs(p.x - xi) <= tol));
        const crossing = !!path && path.subs.some((u) => u.pts.some((p, k) => k > 0 && Math.min(u.pts[k - 1].x, p.x) < xi - tol && Math.max(u.pts[k - 1].x, p.x) > xi + tol));
        const markAtX = myMarks.some((m) => Math.abs(m.cx - xi) <= tol);
        return { i, v: null, gap: !vertexAtX && !crossing && !markAtX, vertexAtX, crossing, markAtX, pass: !vertexAtX && !crossing && !markAtX };
      }
      const e = expected[i]; let geom = 'none';
      if (path) for (const u of path.subs) { if (!u.pts.some((p) => near(p, e))) continue; const distinct = u.pts.some((p) => !near(p, u.pts[0])); if (u.pts.length >= 2 && distinct) geom = 'stroke'; else if (u.pts.length >= 2 && (path.cap === 'round' || path.cap === 'square')) geom = geom === 'stroke' ? geom : 'capped-dot'; else if (geom === 'none') geom = 'bare-moveto'; }
      const mark = myMarks.find((m) => near({ x: m.cx, y: m.cy }, e) && m.w >= 4 && ((m.fill && m.fill !== 'none') || (m.stroke && m.stroke !== 'none' && m.sw > 0)));
      const painted = geom === 'stroke' || geom === 'capped-dot' || !!mark;
      return { i, v, expect: e, geometry: geom, mark: mark ? { tag: mark.tag, w: mark.w, stroke: mark.stroke, fill: mark.fill, contrast: mark.contrastVsBg, insideClip: mark.insideClip, pointId: mark.data.pointId, dataIndex: mark.data.dataIndex, isolated: mark.data.isolated } : null, painted, pass: painted && (!mark || mark.insideClip !== false) };
    });
    const fabricated = myMarks.filter((m) => !expected.some((e) => e && near({ x: m.cx, y: m.cy }, e))).map((m) => ({ cx: m.cx, cy: m.cy, data: m.data }));
    return { sIdx, color, d: path?.d ?? null, per, fabricatedMarks: fabricated, marksForSeries: myMarks.length, pass: per.every((p) => p.pass) && fabricated.length === 0 };
  });
  return { axes: { x: [xl[0].v, xl.at(-1).v], y: [yl[0].v, yl.at(-1).v] }, series, pass: series.every((s) => s.pass) };
}
function tableCheck(r) {
  const t = r.tables[0]; if (!t) return { present: false };
  const rows = t.slice(1);
  const mism = [];
  r.values.forEach((vals, sIdx) => vals.forEach((v, i) => { const want = v == null ? 'Missing sample' : v.toFixed(2); const got = rows[i]?.[2 + sIdx]; if (got !== want) mism.push({ sIdx, i, want, got }); }));
  return { present: true, header: t[0], rows: rows.length, mismatches: mism, pass: mism.length === 0 && rows.length === Math.max(...r.values.map((v) => v.length)) };
}

for (const bname of ['chromium', 'firefox']) {
  const b = await openBrowser(bname);
  for (const cfg of configs) {
    const p = await b.newPage({ width: cfg.width || 1280, height: cfg.height || 900 });
    const q = new URLSearchParams({ renderer: cfg.renderer || 'svg', theme: cfg.theme || 'light', density: cfg.density || 'compact', showPoints: cfg.showPoints || 'auto', ...(cfg.case ? { case: cfg.case } : {}) });
    await p.goto('file://' + file + '?' + q); await p.wait(900);
    const env = await p.eval(() => ({ bridgeVersion: document.body.dataset.bridgeVersion, reactVersion: document.body.dataset.reactVersion, windowEcharts: typeof window.echarts, overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth, theme: document.body.dataset.gui3Theme }));
    const sections = await p.eval(collect);
    let canvasProbe = null;
    if ((cfg.renderer || 'svg') === 'canvas') {
      const exp = (cfg.canvasExpect && cfg.canvasExpect[b.name]) || [...new Set(sections.map((s) => s.id))].map((id) => ({ id, pts: [] }));
      canvasProbe = await p.eval((exp) => exp.map(({ id, pts }) => {
        const sec = document.querySelector(`section[data-case="${id}"]`); const cvs = [...sec.querySelectorAll('.gui3-chart-echarts-mount canvas')]; const cv = cvs[0]; if (!cv) return { id, error: 'no canvas' };
        const djb = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(16) + ':' + s.length; };
        const hashes = cvs.map((c) => djb(c.toDataURL('image/png')));
        const ctx = cv.getContext('2d'); const sx = cv.width / cv.clientWidth, sy = cv.height / cv.clientHeight;
        const px = (x, y) => Array.from(ctx.getImageData(Math.round(x * sx), Math.round(y * sy), 1, 1).data);
        const bg = px(4, 4);
        return { id, dpr: sx, canvases: cvs.length, hashes, bg, pts: pts.map((q) => { let maxd = 0; for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) { const c = px(q.x + dx, q.y + dy); maxd = Math.max(maxd, Math.abs(c[0] - bg[0]) + Math.abs(c[1] - bg[1]) + Math.abs(c[2] - bg[2])); } return { ...q, maxColorDelta: maxd, painted: maxd > 60 }; }) };
      }), exp);
    }
    const cases = sections.map((r) => ({ id: r.id, values: r.values, status: r.status, hasSvg: r.hasSvg, hasCanvas: r.hasCanvas, chartText: r.hasSvg ? undefined : r.chartText, svgBg: r.svgBg, verdict: classify(r), table: tableCheck(r), rawMarks: r.marks?.length ?? 0 }));
    out.runs.push({ browser: b.name, version: b.version, engine: b.engine, cfg, env, cases, canvasProbe, log: p.log });
    await p.close();
  }
  await b.close();
}
console.log(JSON.stringify(out));
