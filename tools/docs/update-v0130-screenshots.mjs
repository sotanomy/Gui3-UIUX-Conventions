#!/usr/bin/env node
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const repoRoot = process.cwd();
const verifyOnly = process.argv.includes('--verify');
const shotsDir = path.join(repoRoot, 'docs/assets/screenshots');
const readmePath = path.join(repoRoot, 'README.md');

const EXPECTED_SHOTS = [
  { file: 'v0130-atlas-00-suite-hub-dark-2026.png', route: '/', pressCtrlK: false },
  { file: 'v0130-atlas-00-suite-hub-light-2026.png', route: '/?theme=light-2026', pressCtrlK: false },
  { file: 'v0130-atlas-01-icons-1300-dark-2026.png', route: '/atlases/icons/', pressCtrlK: false },
  { file: 'v0130-atlas-01-quick-open-ctrl-k.png', route: '/atlases/icons/?quickopen=1&q=pam6', pressCtrlK: false },
  { file: 'v0130-atlas-02-table-csr-1024-dark-2026.png', route: '/atlases/table/', pressCtrlK: false },
  { file: 'v0130-atlas-03-containers-727-dark-2026.png', route: '/atlases/ui-containers/', pressCtrlK: false },
  { file: 'v0130-atlas-04-primitives-forms-dark-2026.png', route: '/atlases/primitives/', pressCtrlK: false },
  { file: 'v0130-atlas-05-charts-50k-lttb-dark-2026.png', route: '/atlases/charts/', pressCtrlK: false },
  { file: 'v0130-atlas-06-tree-10k-dag-dark-2026.png', route: '/atlases/tree/', pressCtrlK: false },
];

if (!verifyOnly) {
  const { chromium } = await import('playwright');
  const siteDir = path.join(repoRoot, '_site');
  assert.ok(fs.existsSync(path.join(siteDir, 'index.html')), 'Run npm run build:pages before capturing screenshots');
  fs.mkdirSync(shotsDir, { recursive: true });

  const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png' };
  const srv = http.createServer((req, res) => {
    const clean = (req.url || '/').split('?')[0];
    let fp = path.join(siteDir, clean);
    if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, 'index.html');
    if (!fs.existsSync(fp)) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': mime[path.extname(fp)] || 'application/octet-stream' });
    res.end(fs.readFileSync(fp));
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  for (const s of EXPECTED_SHOTS) {
    const page = await ctx.newPage();
    const resp = await page.goto(`http://127.0.0.1:${port}${s.route}`, { waitUntil: 'networkidle' });
    assert.equal(resp?.status(), 200, `Expected HTTP 200 for ${s.route}, got ${resp?.status()}`);
    if (s.pressCtrlK) await page.keyboard.press('Control+k');
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(shotsDir, s.file), fullPage: false });
    await page.close();
  }
  await browser.close();
  srv.close();
}

const readme = fs.readFileSync(readmePath, 'utf8');
for (const s of EXPECTED_SHOTS) {
  const p = path.join(shotsDir, s.file);
  assert.ok(fs.existsSync(p), `Missing screenshot ${p}`);
  const buf = fs.readFileSync(p);
  assert.ok(buf.length > 50000, `Screenshot unexpectedly small: ${s.file} (${buf.length} B)`);
  assert.ok(readme.includes(`./docs/assets/screenshots/${s.file}`), `README.md missing embed for ${s.file}`);
  const sha = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16);
  console.log(`[README PNG VERIFIED] ${s.file.padEnd(46)} ${String(buf.length).padStart(8)} B  sha256:${sha}…`);
}
