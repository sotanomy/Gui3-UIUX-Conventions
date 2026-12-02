// Iteration 0002 · Executor 03 · hosted keyboard pass on the staged Site output served from 127.0.0.1.
import {createServer} from 'node:http';
import {readFile, writeFile} from 'node:fs/promises';
import {join, normalize, extname} from 'node:path';
import {sha256, launch, freshContext, tabTo} from './lib.mjs';
import {rowPass} from './rowpass.mjs';
const [configPath, outPath] = process.argv.slice(2);
const cfg = JSON.parse(await readFile(configPath, 'utf8'));
const types = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png'};
const served = [];
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = normalize(join(cfg.siteDir, path === '/' ? '/index.html' : path));
  if (!file.startsWith(normalize(cfg.siteDir))) { res.writeHead(403).end(); return; }
  try { const b = await readFile(file); served.push({path, status: 200, sha256: sha256(b)}); res.writeHead(200, {'content-type': types[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store'}).end(b); }
  catch { served.push({path, status: 404}); res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const HOST = '@gui3/table 0.1.0-alpha.2 · @gui3/charts 0.1.0 · SVG renderer · React 19.2.0 · offline ECharts bridge (5.6.0-gui3-offline-bridge)';
const X = [0,1,2,3,4,5];
const fixture = [{rowId: 0, title: 'Core clock samples', series: 'Core clock', renderer: 'svg', x: X, pointIds: X, values: [0,2,4,null,3,1]},
                 {rowId: 1, title: 'Bus clock samples', series: 'Bus clock', renderer: 'svg', x: X, pointIds: X, values: [1,3,2,4,3,5]}];
const links = {charts: 'Released Charts Atlas · @gui3/charts 0.1.0', host: 'Table → Chart detail · N10 0.1.0-alpha.2 + N11 0.1.0'};
const clean = log => !log.external.length && !log.pageErrors.length && !log.consoleErrors.length && !log.failed.length;
const strip = u => u.replace(origin, '');
const out = {origin: '127.0.0.1 (ephemeral port)', browsers: {}, results: []};
try {
  for (const name of cfg.browsers) {
    const {browser, version, blocked} = await launch(name); out.browsers[name] = {version, blocked: blocked ?? null};
    if (!browser) continue;
    try {
      for (const entry of ['#decision=chart-data', '#package=N11']) {
        // entry -> stable Charts link by keyboard
        { served.length = 0; const {context, page, log} = await freshContext(browser, {origin});
          try { await page.goto(origin + '/package-decision-atlas.html' + entry);
            const hrefs = {}; for (const [k, l] of Object.entries(links)) hrefs[k] = await page.getByRole('link', {name: l, exact: true}).first().getAttribute('href');
            const link = page.getByRole('link', {name: links.charts, exact: true}).first(); await tabTo(page, link); await page.keyboard.press('Enter');
            await page.getByText('@gui3/charts 0.1.0', {exact: true}).first().waitFor(); const landed = strip(page.url()); const title = await page.title();
            await page.reload(); await page.getByText('@gui3/charts 0.1.0', {exact: true}).first().waitFor();
            const forbid = await page.getByText('@gui3/charts 0.1.0-alpha.1', {exact: true}).count();
            const ok = landed.startsWith('/n11-charts-atlas-0.1.0.html') && !forbid && clean(log);
            out.results.push({id: `SITE-ENTRY-CHARTS ${entry}`, browser: name, version, status: ok ? 'passed' : 'failed', observed: {hrefs, landed, title, alphaLabelVisible: forbid, external: log.external, pageErrors: log.pageErrors, consoleErrors: log.consoleErrors, localAssets: [...new Set(served.map(s => `${s.path} ${s.status}`))]}});
          } catch (e) { out.results.push({id: `SITE-ENTRY-CHARTS ${entry}`, browser: name, status: 'failed', observed: {error: String(e.message).split('\n')[0]}}); } finally { await context.close(); } }
        // entry -> stable host link by keyboard, rows 0 and 1 (plot + table), reload, row 0
        { served.length = 0; const {context, page, log} = await freshContext(browser, {origin});
          try { await page.goto(origin + '/package-decision-atlas.html' + entry);
            const link = page.getByRole('link', {name: links.host, exact: true}).first(); await tabTo(page, link); await page.keyboard.press('Enter');
            await page.getByRole('grid').first().waitFor(); await page.getByText(HOST, {exact: true}).first().waitFor(); const landed = strip(page.url());
            const passes = []; for (const row of fixture) for (const mode of ['plot', 'table']) passes.push(await rowPass(page, row, mode, `site-${name}`));
            await page.reload(); await page.getByRole('grid').first().waitFor(); passes.push({...(await rowPass(page, fixture[0], 'plot', `site-${name}-reload`)), afterReload: true});
            const ok = landed.startsWith('/n10-n11-chart-detail-0.1.0.html') && passes.every(p => p.ok) && clean(log);
            out.results.push({id: `SITE-ENTRY-HOST ${entry}`, browser: name, version, status: ok ? 'passed' : 'failed', observed: {landed,
              passes: passes.map(p => ({rowId: p.rowId, mode: p.mode, afterReload: !!p.afterReload, ok: p.ok, invisible: p.plot?.invisibleSamples ?? null, table: p.data?.rows?.map(r => r[2]) ?? null, focusExact: p.focusAfterEscape.exact, hasFocus: p.focusAfterEscape.ownerDocumentHasFocus})),
              external: log.external, pageErrors: log.pageErrors, consoleErrors: log.consoleErrors, localAssets: [...new Set(served.map(s => `${s.path} ${s.status}`))]}});
          } catch (e) { out.results.push({id: `SITE-ENTRY-HOST ${entry}`, browser: name, status: 'failed', observed: {error: String(e.message).split('\n')[0]}}); } finally { await context.close(); } }
      }
      // chooser query keys on the hosted chooser: where does each ?atlas= land
      for (const [key, marker] of [['n11-0.1.0', '@gui3/charts 0.1.0'], ['n10-alpha.2-n11-0.1.0', HOST], ['n11', '@gui3/charts 0.1.0-alpha.1'], ['n10-n11', 'N10 Table alpha.2 · N11 Charts alpha.1 · offline ECharts bridge'], ['n09', null]]) {
        served.length = 0; const {context, page, log} = await freshContext(browser, {origin});
        try { await page.goto(origin + `/package-decision-atlas.html?atlas=${key}#keep`);
          if (marker) await page.getByText(marker, {exact: true}).first().waitFor(); else await page.getByRole('heading', {name: /@gui3\/forms 0\.1\.0-alpha\.1/}).first().waitFor();
          const landed = strip(page.url());
          out.results.push({id: `SITE-QUERY ?atlas=${key}`, browser: name, version, status: clean(log) ? 'passed' : 'failed', observed: {landed, hashKept: landed.includes('#keep'), external: log.external, pageErrors: log.pageErrors, consoleErrors: log.consoleErrors}});
        } catch (e) { out.results.push({id: `SITE-QUERY ?atlas=${key}`, browser: name, status: 'failed', observed: {error: String(e.message).split('\n')[0], landed: strip(page.url())}}); } finally { await context.close(); }
      }
    } finally { await browser.close(); }
  }
} finally { server.close(); }
await writeFile(outPath, JSON.stringify(out, null, 2) + '\n');
for (const r of out.results) console.log(r.status.padEnd(7), r.browser, r.id, JSON.stringify({landed: r.observed.landed, hrefs: r.observed.hrefs, hashKept: r.observed.hashKept, err: r.observed.error, passes: r.observed.passes?.map(p => `${p.rowId}/${p.mode}${p.afterReload ? '/reload' : ''}:${p.ok}:f=${p.focusExact}`)}).slice(0, 330));
