import { openBrowser } from './lib.mjs';
const [file, expJson] = process.argv.slice(2); const EXP = JSON.parse(expJson);
const COLORS = ['#0969da', '#1a7f37'];
const out = [];
for (const bname of ['chromium', 'firefox']) {
  const b = await openBrowser(bname);
  for (const sp of ['auto', 'never']) {
    const p = await b.newPage({ width: 1280, height: 900 });
    await p.goto('file://' + file + '?renderer=canvas&theme=light&showPoints=' + sp); await p.wait(900);
    const r = await p.eval(({ exp, colors }) => {
      const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
      return exp.map(({ id, pts }) => {
        const cv = document.querySelector(`section[data-case="${id}"] .gui3-chart-echarts-mount canvas`);
        const ctx = cv.getContext('2d', { willReadFrequently: true }); const sx = cv.width / cv.clientWidth;
        return { id, pts: pts.map((q) => { const want = hex(colors[q.s]); let best = 1e9, hits = 0; const R = 4;
          const d = ctx.getImageData(Math.round((q.x - R) * sx), Math.round((q.y - R) * sx), Math.round(2 * R * sx) + 1, Math.round(2 * R * sx) + 1).data;
          for (let k = 0; k < d.length; k += 4) { if (d[k + 3] < 128) continue; const dist = Math.abs(d[k] - want[0]) + Math.abs(d[k + 1] - want[1]) + Math.abs(d[k + 2] - want[2]); best = Math.min(best, dist); if (dist < 90) hits++; }
          return { ...q, seriesColorPixels: hits, bestDist: best, painted: hits >= 3 }; }) };
      });
    }, { exp: EXP[bname], colors: COLORS });
    out.push({ browser: b.name, version: b.version, showPoints: sp, cases: r, console: p.log.console.length, errors: p.log.pageErrors.length, blocked: p.log.blocked.length });
    await p.close();
  }
  await b.close();
}
console.log(JSON.stringify(out));
