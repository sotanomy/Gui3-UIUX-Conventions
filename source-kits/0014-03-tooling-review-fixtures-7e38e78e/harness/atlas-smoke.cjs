// Executor 03 browser smoke: open each routed Atlas offline in headless Chromium.
// Usage: node atlas-smoke.cjs <routes.json> <dev-dir> <out.json>
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
(async () => {
  const [routesPath, dev, out] = process.argv.slice(2);
  const routes = JSON.parse(fs.readFileSync(routesPath, 'utf8'));
  const browser = await chromium.launch();
  const results = [];
  for (const p of routes.packages) {
    // copy under the registered filename so the page sees its own name; served via file:// only
    const dir = fs.mkdtempSync(path.join(path.dirname(out), 'atlas-'));
    const file = path.join(dir, p.atlas.devFilename);
    fs.copyFileSync(path.join(dev, p.atlas.devFileId), file);
    const sha = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    const consoleErrors = [], pageErrors = [], blocked = [];
    page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 160)); });
    page.on('pageerror', e => pageErrors.push(String(e).slice(0, 160)));
    await page.route('**/*', r => { const u = r.request().url(); if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); blocked.push(u.slice(0, 120)); return r.abort(); });
    const t0 = Date.now(); let loadOk = true;
    try { await page.goto('file://' + file, { waitUntil: 'load', timeout: 30000 }); await page.waitForTimeout(1500); } catch (e) { loadOk = false; pageErrors.push('goto: ' + e.message.slice(0, 120)); }
    const title = await page.title().catch(() => null);
    const textLen = await page.evaluate(() => document.body ? document.body.innerText.length : 0).catch(() => -1);
    const mentionsVersion = await page.evaluate(v => document.documentElement.outerHTML.includes(v), p.version).catch(() => false);
    results.push({ package: p.name, version: p.version, atlas: p.atlas.devFilename, sha256: sha, sha256MatchesRoute: sha === p.atlas.sha256,
      loadOk, ms: Date.now() - t0, title, visibleTextChars: textLen, domMentionsPackageVersion: mentionsVersion,
      consoleErrors, pageErrors, blockedNetworkRequests: blocked });
    await ctx.close();
  }
  const version = browser.version(); await browser.close();
  fs.writeFileSync(out, JSON.stringify({ browser: 'chromium ' + version, offline: 'all non-file requests aborted', results }, null, 1));
  for (const r of results) console.log(`${r.loadOk ? 'LOAD' : 'FAIL'} ${r.package}@${r.version} title=${JSON.stringify(r.title)} text=${r.visibleTextChars} verInDom=${r.domMentionsPackageVersion} consoleErr=${r.consoleErrors.length} pageErr=${r.pageErrors.length} blocked=${r.blockedNetworkRequests.length}`);
  console.log('chromium', version);
})();
