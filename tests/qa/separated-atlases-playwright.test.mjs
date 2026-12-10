// v0.12.0 · Separated Domain Atlases + Suite Hub (Track 04 promotion) in the Pages bundle, served at the GitHub Pages sub-path.
// Per route (hub + 6 atlases) in Chromium and Firefox at 320/960/1440 CSS px: HTTP 200, 0 external requests, 0 console/page errors,
// one .gui3-root.g3af-frame, no horizontal overflow, capture-phase Ctrl+K opens the Quick Open dialog (Escape closes it) and
// axe WCAG 2.2 A/AA stays inside config/separated-atlases-axe-baseline.json (a ratchet over the known Carbon-source limitations:
// it may only shrink). GUI3_WRITE_BASELINE=1 rewrites the baseline; GUI3_WRITE_RECEIPT=1 writes receipts/separated-atlases-v<version>.json.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { extname, join, normalize, sep } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { SEPARATED_ATLASES, buildPages } from "../../tools/pages/build-pages-bundle.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const require = createRequire(join(root, "package.json"));
const playwright = require("@playwright/test");
const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const BASE = "/Gui3-UIUX-Conventions/";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2", ".txt": "text/plain", ".svg": "image/svg+xml", ".png": "image/png" };
const ENGINES = (process.env.GUI3_ATLAS_ENGINES || "chromium,firefox").split(",").map(s => s.trim()).filter(Boolean);
const VERSION = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
const BASELINE_FILE = join(root, "config/separated-atlases-axe-baseline.json");
const ROUTES = [{ route: "atlases/", name: "hub" }, ...SEPARATED_ATLASES.map(a => ({ route: `atlases/${a.slug}/`, name: a.slug }))];
const WIDTHS = [320, 960, 1440];

let tmp, out, server, origin;
const found = {}; // name -> Set of "rule" ids seen across engines/widths
const receipt = {};

before(async () => {
  tmp = mkdtempSync(join(tmpdir(), "gui3-atlases-"));
  out = join(tmp, "site");
  await buildPages(out);
  server = await new Promise(resolve => {
    const srv = createServer((req, res) => {
      const url = new URL(req.url, "http://127.0.0.1");
      if (!url.pathname.startsWith(BASE)) { res.writeHead(404).end(); return; }
      let file = normalize(join(out, decodeURIComponent(url.pathname.slice(BASE.length))));
      if (!file.startsWith(out + sep) && file !== out) { res.writeHead(403).end(); return; }
      if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
      if (!existsSync(file)) { res.writeHead(404).end(); return; }
      res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
    });
    srv.listen(0, "127.0.0.1", () => resolve(srv));
  });
  origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise(done => server?.close(done));
  if (tmp) rmSync(tmp, { recursive: true, force: true });
  const names = Object.fromEntries(Object.entries(found).map(([k, v]) => [k, [...v].sort()]));
  if (process.env.GUI3_WRITE_BASELINE === "1") writeFileSync(BASELINE_FILE, JSON.stringify({ schema: "gui3/separated-atlases-axe-baseline/v1", note: "Known axe WCAG 2.2 A/AA rules per route in the verified Carbon v0.12.0-rc1 builds; the test fails on any rule not listed. Shrink only.", routes: names }, null, 2) + "\n");
  if (process.env.GUI3_WRITE_RECEIPT === "1" && Object.keys(receipt).length)
    writeFileSync(join(root, `receipts/separated-atlases-v${VERSION}.json`), JSON.stringify({ schema: "gui3/separated-atlases-receipt/v1", release: `v${VERSION}`, mount: BASE, widths: WIDTHS, engines: receipt, axe_known_rules: names }, null, 2) + "\n");
});

for (const engine of ENGINES) {
  test(`Separated atlases (${engine}): hub + 6 atlases offline, Ctrl+K quick open, axe ratchet`, { timeout: 300000 }, async () => {
    const browser = await playwright[engine].launch();
    const rows = [];
    try {
      for (const { route, name } of ROUTES) {
        for (const width of WIDTHS) {
          const page = await browser.newPage({ viewport: { width, height: 900 } });
          const problems = [];
          page.on("pageerror", e => problems.push(`page error: ${e}`));
          page.on("console", m => { if (m.type() === "error") problems.push(`console error: ${m.text()}`); });
          page.on("request", q => { if (!q.url().startsWith(origin) && !q.url().startsWith("data:")) problems.push(`external request ${q.url()}`); });
          const res = await page.goto(`${origin}${BASE}${route}`);
          if (res.status() !== 200) problems.push(`HTTP ${res.status()}`);
          await page.waitForSelector(".g3af-frame *", { timeout: 15000 });
          const frames = await page.locator(".gui3-root.g3af-frame").count();
          if (frames !== 1) problems.push(`${frames} .gui3-root.g3af-frame mounts`);
          if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push("horizontal overflow");
          await page.keyboard.press("Control+k");
          try { await page.waitForSelector('[role="dialog"][aria-modal="true"]', { timeout: 3000 }); } catch { problems.push("Ctrl+K did not open the Quick Open dialog"); }
          await page.waitForFunction(() => document.activeElement?.closest('[role="dialog"]'), null, { timeout: 3000 }).catch(() => problems.push("Quick Open did not take focus"));
          await page.keyboard.press("Escape");
          try { await page.waitForSelector('[role="dialog"][aria-modal="true"]', { state: "detached", timeout: 3000 }); } catch { problems.push("Escape did not close Quick Open"); }
          await page.addScriptTag({ content: AXE });
          const rules = await page.evaluate(() => axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] }).then(r => r.violations.map(v => v.id)));
          (found[name] ??= new Set());
          rules.forEach(r => found[name].add(r));
          rows.push({ route: "/" + route, width, problems, axe_rules: rules });
          await page.close();
        }
      }
    } finally { await browser.close(); }
    receipt[engine] = { browser_version: playwright[engine].name(), checks: rows.length, passed: rows.filter(r => !r.problems.length).length, rows };
    const failed = rows.filter(r => r.problems.length);
    assert.deepEqual(failed, [], JSON.stringify(failed.slice(0, 3)));
    if (process.env.GUI3_WRITE_BASELINE !== "1") {
      const base = JSON.parse(readFileSync(BASELINE_FILE, "utf8")).routes;
      for (const r of rows) for (const rule of r.axe_rules) assert.ok((base[ROUTES.find(x => "/" + x.route === r.route).name] ?? []).includes(rule), `${r.route} @${r.width}: new axe rule ${rule}`);
    }
  });
}
