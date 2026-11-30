// In-page analysis helpers (serialised into the page via evaluate).
// paintedSamples(svgRoot, seriesStroke, samples, plot) -> per-index verdicts.
export const analyseChartInPage = (samples) => {
  const dlg = document.querySelector('dialog[open]') || document;
  const svg = dlg.querySelector('.gui3-chart-echarts-mount svg');
  if (!svg) return { svg: false };
  const num = (s) => s.match(/-?\d+(?:\.\d+)?(?:e-?\d+)?/gi).map(Number);
  // Plot frame from the axis path "M x0 y0 V y1 H x1" and tick label extents.
  const allPaths = [...svg.querySelectorAll('path')];
  const axis = allPaths.find((p) => /^M[\d. ]+V[\d. ]+H[\d. ]+$/.test((p.getAttribute('d') || '').trim()));
  let frame = null;
  if (axis) { const [x0, yTop, yBot, x1] = num(axis.getAttribute('d')); frame = { x0, x1, yTop, yBot }; }
  const texts = [...svg.querySelectorAll('text')].map((t) => ({ v: Number(t.textContent), x: +t.getAttribute('x') || 0, y: +t.getAttribute('y') || 0, anchor: t.getAttribute('text-anchor'), tr: t.getAttribute('transform') }));
  const vis = (el) => { const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0; };
  const series = allPaths.filter((p) => p !== axis && p.closest('clippath') === null && !p.getAttribute('transform') && /^M/.test((p.getAttribute('d') || '').trim()));
  const parsed = series.map((p) => {
    const d = p.getAttribute('d');
    const toks = d.match(/[MLZ]|-?\d+(?:\.\d+)?/gi);
    const subs = []; let cur = null; let cmd = null; let buf = [];
    for (const t of toks) {
      if (/[MLZ]/i.test(t)) { cmd = t.toUpperCase(); if (cmd === 'Z' && cur) cur.closed = true; continue; }
      buf.push(Number(t));
      if (buf.length === 2) { const pt = { x: buf[0], y: buf[1] }; buf = [];
        if (cmd === 'M') { cur = { pts: [pt] }; subs.push(cur); cmd = 'L'; } else if (cur) cur.pts.push(pt); }
    }
    const cs = getComputedStyle(p);
    return { d, stroke: p.getAttribute('stroke') || cs.stroke, fill: p.getAttribute('fill') || cs.fill, strokeWidth: Number(p.getAttribute('stroke-width') || parseFloat(cs.strokeWidth) || 0), linecap: p.getAttribute('stroke-linecap') || cs.strokeLinecap, visible: vis(p), subs };
  });
  const marks = [...svg.querySelectorAll('circle, ellipse, use, rect, image, path[transform]')].filter((e) => !e.closest('clippath') && !e.closest('defs')).map((e) => {
    const b = e.getBBox(); const cs = getComputedStyle(e);
    const pt = svg.createSVGPoint(); pt.x = b.x + b.width / 2; pt.y = b.y + b.height / 2; const m = e.getCTM(); const c = m ? pt.matrixTransform(m) : pt;
    return { tag: e.tagName, cx: c.x, cy: c.y, w: b.width, h: b.height, fill: e.getAttribute('fill') || cs.fill, stroke: e.getAttribute('stroke') || cs.stroke, visible: vis(e), data: { ...e.dataset } };
  });
  // symbol paths: small closed paths (bbox <= 20px) other than series lines
  const symbolPaths = parsed.filter((s) => s.subs.length && s.subs.every((u) => u.closed));
  return { svg: true, frame, texts, parsed, marks, symbolCount: symbolPaths.length, samples };
};

// Node-side classifier: given analysis + samples, decide per index.
export function classify(a, samples, tol = 1.6) {
  if (!a.svg) return { ok: false, reason: 'no svg' };
  const n = samples.length;
  const fr = a.frame;
  // Tick labels located by geometry: x-axis labels sit below the plot, y-axis labels left of it.
  const xLabels = a.texts.filter((t) => Number.isFinite(t.v) && t.y > fr.yBot + 2);
  const yLabels = a.texts.filter((t) => Number.isFinite(t.v) && t.x < fr.x0 && t.y >= fr.yTop - 1 && t.y <= fr.yBot + 1);
  const ext = (arr, key) => { const s = [...arr].sort((p, q) => p.v - q.v); return { vMin: s[0].v, pMin: s[0][key], vMax: s.at(-1).v, pMax: s.at(-1)[key] }; };
  const xe = ext(xLabels, 'x'), ye = ext(yLabels, 'y');
  const xMin = xe.vMin, xMax = xe.vMax, yMin = ye.vMin, yMax = ye.vMax;
  // Linear maps anchored on the rendered tick-label positions (independent of the series path).
  const X = (i) => xe.pMin + ((i - xe.vMin) / (xe.vMax - xe.vMin)) * (xe.pMax - xe.pMin);
  const Y = (v) => ye.pMin + ((v - ye.vMin) / (ye.vMax - ye.vMin)) * (ye.pMax - ye.pMin);
  const near = (p, q) => Math.abs(p.x - q.x) <= tol && Math.abs(p.y - q.y) <= tol;
  const visibleSeries = a.parsed.filter((s) => s.visible && s.stroke && s.stroke !== 'none' && s.strokeWidth > 0);
  const out = [];
  for (let i = 0; i < n; i++) {
    const v = samples[i];
    if (v === null || v === undefined || !Number.isFinite(v)) {
      // gap: no vertex at X(i); no segment crossing between neighbours
      const vertexAtX = visibleSeries.some((s) => s.subs.some((u) => u.pts.some((p) => Math.abs(p.x - X(i)) <= tol)));
      const crossing = visibleSeries.some((s) => s.subs.some((u) => u.pts.some((p, k) => k > 0 && u.pts[k - 1].x < X(i) - tol && p.x > X(i) + tol)));
      const markAtX = a.marks.some((m) => m.visible && Math.abs(m.cx - X(i)) <= tol && m.w < 30);
      out.push({ i, v: null, expect: 'gap', vertexAtX, crossing, markAtX, pass: !vertexAtX && !crossing && !markAtX });
      continue;
    }
    const exp = { x: +X(i).toFixed(1), y: +Y(v).toFixed(1) };
    let how = 'none';
    for (const s of visibleSeries) for (const u of s.subs) {
      const k = u.pts.findIndex((p) => near(p, exp));
      if (k < 0) continue;
      const len = u.pts.length;
      const zeroLen = len >= 2 && u.pts.every((p) => near(p, u.pts[0]));
      if (len >= 2 && !zeroLen) how = how === 'none' ? 'stroke' : how;
      else if (zeroLen && (s.linecap === 'round' || s.linecap === 'square')) how = how === 'none' ? 'capped-dot' : how;
      else if (how === 'none') how = 'bare-moveto';
    }
    const mark = a.marks.find((m) => m.visible && near({ x: m.cx, y: m.cy }, exp) && m.w > 0 && ((m.fill && m.fill !== 'none') || (m.stroke && m.stroke !== 'none')));
    const symbol = a.parsed.find((s) => s.visible && s.subs.length === 1 && s.subs[0].closed && (() => { const pts = s.subs[0].pts; const cx = pts.reduce((q, p) => q + p.x, 0) / pts.length, cy = pts.reduce((q, p) => q + p.y, 0) / pts.length; return near({ x: cx, y: cy }, exp); })());
    const painted = how === 'stroke' || how === 'capped-dot' || !!mark || !!symbol;
    out.push({ i, v, expect: exp, geometry: how, mark: mark ? mark.tag : symbol ? 'symbol-path' : null, painted, pass: painted });
  }
  const exps = out.filter((r) => r.v !== null).map((r) => r.expect);
  const fabricated = a.marks.filter((m) => m.visible && m.w > 0 && m.w < 30 && !exps.some((e) => near({ x: m.cx, y: m.cy }, e))).map((m) => ({ cx: m.cx, cy: m.cy, tag: m.tag, data: m.data }));
  return { ok: out.every((r) => r.pass) && fabricated.length === 0, axes: { xMin, xMax, yMin, yMax, frame: fr }, perIndex: out, fabricated, markCount: a.marks.filter((m) => m.visible && m.w > 0 && m.w < 30).length };
}
