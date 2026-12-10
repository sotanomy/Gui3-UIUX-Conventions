import { openBrowser } from './lib.mjs';
const file = process.argv[2]; const out = [];
for (const bname of ['chromium', 'firefox']) {
  const b = await openBrowser(bname);
  for (const q of ['', '?view=candidate', '?view=baseline', '?renderer=canvas&view=candidate']) {
    const p = await b.newPage({ width: 1280, height: 900 }); await p.goto('file://' + file + q); await p.wait(1200);
    const r = await p.eval(() => {
      const svgs = [...document.querySelectorAll('.gui3-chart-echarts-mount svg')];
      const iso = [...document.querySelectorAll('[data-isolated="true"]')].length;
      const runtime = [...document.querySelectorAll('.fixture-runtime,.fixture-engine-tag')].map((e) => e.textContent.trim()).slice(0, 4);
      return { title: document.title, svgs: svgs.length, canvases: document.querySelectorAll('.gui3-chart-echarts-mount canvas').length, isolatedMarks: iso, winEcharts: typeof window.echarts, hook: typeof window.__GUI3_F1_FIXTURE__, runtime, overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    out.push({ browser: b.name, version: b.version, query: q, ...r, blocked: p.log.blocked.length, failed: p.log.failed.length, errors: p.log.pageErrors.length, console: p.log.console.map((m) => m.text.slice(0, 80)) });
    await p.close();
  }
  await b.close();
}
console.log(JSON.stringify(out, null, 1));
