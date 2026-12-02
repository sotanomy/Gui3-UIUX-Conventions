// Serve slot 04's staged Site output from 127.0.0.1 and check hosted routes offline.
// Usage: node site.mjs <site-config.json> <out.json>
// site-config: {siteDir, browsers, manifest: {"/path": sha256}, routes: [{path, marker, expectLocalAssets?: ["/x.js"]}]}
import {createServer} from 'node:http';
import {readFile, writeFile} from 'node:fs/promises';
import {join, normalize, extname} from 'node:path';
import {sha256, launch, freshContext} from './lib.mjs';

const [configPath, outPath] = process.argv.slice(2);
const cfg = JSON.parse(await readFile(configPath, 'utf8'));
const types = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'};
const served = [];
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = normalize(join(cfg.siteDir, path === '/' ? '/index.html' : path));
  if (!file.startsWith(normalize(cfg.siteDir))) { res.writeHead(403).end(); return; }
  try { const bytes = await readFile(file); served.push({path, status: 200, sha256: sha256(bytes), bytes: bytes.length});
    res.writeHead(200, {'content-type': types[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store'}).end(bytes); }
  catch { served.push({path, status: 404}); res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const results = [];
try {
  for (const name of cfg.browsers ?? ['chromium', 'firefox']) {
    const {browser, version, blocked} = await launch(name);
    if (!browser) { results.push({browser: name, status: 'blocked', observed: blocked}); continue; }
    try {
      for (const route of cfg.routes) {
        served.length = 0;
        const {context, page, log} = await freshContext(browser, {origin});
        try {
          await page.goto(origin + route.path);
          const marker = typeof route.marker === 'string' ? page.getByText(route.marker, {exact: true}).first() : page.getByRole(route.marker.role, {name: route.marker.name}).first();
          await marker.waitFor();
          await page.reload(); await marker.waitFor();
          const localAssets = [...new Map(served.map(s => [s.path, s])).values()];
          const missing = (route.expectLocalAssets ?? []).filter(p => !localAssets.some(a => a.path === p && a.status === 200));
          const manifestMismatch = localAssets.filter(a => cfg.manifest?.[a.path] && cfg.manifest[a.path] !== a.sha256).map(a => a.path);
          const ok = !missing.length && !manifestMismatch.length && !localAssets.some(a => a.status !== 200) && !log.external.length && !log.pageErrors.length && !log.consoleErrors.length;
          results.push({browser: name, version, route: route.path, status: ok ? 'passed' : 'failed', observed: {title: await page.title(), expectedLocalAssets: route.expectLocalAssets ?? [], localAssets, missingExpectedAssets: missing, manifestMismatch,
            externalRequests: log.external, pageErrors: log.pageErrors, consoleErrors: log.consoleErrors}});
        } catch (error) { results.push({browser: name, version, route: route.path, status: 'failed', observed: {error: String(error.message).split('\n')[0], externalRequests: log.external, pageErrors: log.pageErrors}}); }
        finally { await context.close(); }
      }
    } finally { await browser.close(); }
  }
} finally { server.close(); }
await writeFile(outPath, JSON.stringify({origin: '127.0.0.1 (ephemeral port)', siteDir: cfg.siteDir, results}, null, 2) + '\n');
for (const r of results) console.log(r.status, r.browser, r.route ?? '', r.status === 'passed' ? '' : JSON.stringify(r.observed).slice(0, 300));
