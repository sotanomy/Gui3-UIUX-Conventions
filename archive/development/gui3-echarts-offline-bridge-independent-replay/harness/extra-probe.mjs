import { openBrowser } from './lib.mjs';
const out = [];
for (const bname of ['chromium', 'firefox']) { const b = await openBrowser(bname);
  for (const f of process.argv.slice(2)) { const p = await b.newPage({ width: 1280, height: 1100 }); await p.goto('file://' + f); await p.wait(900);
    const r = await p.eval(() => ({ v: document.body.dataset.bridgeVersion, winE: typeof window.echarts, cases: [...document.querySelectorAll('section[data-case]')].map((s) => { const svg = s.querySelector('.gui3-chart-echarts-mount svg');
      return { id: s.dataset.case, paths: [...svg.querySelectorAll('g[clip-path] > path')].map((p) => ({ d: p.getAttribute('d'), fill: p.getAttribute('fill'), stroke: p.getAttribute('stroke'), dash: p.getAttribute('stroke-dasharray') })), marks: svg.querySelectorAll('g[clip-path] circle, g[clip-path] rect, g[clip-path] path[transform]').length }; }) }));
    out.push({ browser: b.name, file: f.split('/').pop(), ...r, ext: p.log.blocked.length, err: p.log.pageErrors.length + p.log.console.length }); await p.close(); }
  await b.close(); }
console.log(JSON.stringify(out));
