// GUI3 v0.8.0 · GitHub Pages bundle: build `_site/` into a temp dir, serve it offline from a GitHub Pages-style
// sub-path, and load every route in headless Chromium and Firefox with 0 console errors, 0 failed local requests,
// 0 external requests and 0 broken local links. The playground's five-journey self-test must pass in both engines.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtempSync, readFileSync, rmSync, existsSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { extname, join, normalize, sep } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { ROUTES, buildPages } from "../../tools/pages/build-pages-bundle.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const require = createRequire(join(root, "package.json"));
const BASE = "/Gui3-UIUX-Conventions/";
const TYPES = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".txt": "text/plain", ".woff2": "font/woff2", ".ttf": "font/ttf" };
const ENGINES = (process.env.GUI3_PAGES_ENGINES || "chromium,firefox").split(",").map(s => s.trim()).filter(Boolean);

let out;
let server;
let origin;

function serve(dir) {
  return new Promise(resolve => {
    const srv = createServer((req, res) => {
      const url = new URL(req.url, "http://127.0.0.1");
      if (!url.pathname.startsWith(BASE)) { res.writeHead(404).end(); return; }
      let file = normalize(join(dir, decodeURIComponent(url.pathname.slice(BASE.length))));
      if (!file.startsWith(dir + sep) && file !== dir) { res.writeHead(403).end(); return; }
      if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
      if (!existsSync(file)) { res.writeHead(404).end(); return; }
      res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
    });
    srv.listen(0, "127.0.0.1", () => resolve(srv));
  });
}

before(async () => {
  out = mkdtempSync(join(tmpdir(), "gui3-pages-"));
  await buildPages(out);
  server = await serve(out);
  origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise(done => server?.close(done));
  if (out) rmSync(out, { recursive: true, force: true });
});

test("bundle shape: .nojekyll, every route entry and the playground data", () => {
  assert.ok(existsSync(join(out, ".nojekyll")));
  for (const r of ROUTES) assert.ok(existsSync(join(out, r.entry)), `missing ${r.entry}`);
  const atlas = JSON.parse(readFileSync(join(out, "data/atlas.json"), "utf8"));
  assert.equal(atlas.records.length, 16);
  assert.equal(atlas.records.reduce((n, r) => n + r.states.length, 0), 50);
  assert.ok(JSON.parse(readFileSync(join(out, "data/packages.json"), "utf8")).packages.length >= 13);
  const shell = readFileSync(join(out, "component-atlas/shell/main.mjs"), "utf8");
  assert.ok(!shell.includes('"/pkg-src/'), "absolute /pkg-src/ import left in the Component Atlas");
  assert.ok(existsSync(join(out, "qa-conformance/receipts")));
});

for (const engineName of ENGINES) {
  test(`${engineName}: every route loads offline with 0 errors and 0 broken links`, { timeout: 180_000 }, async () => {
    const playwright = require("playwright");
    const browser = await playwright[engineName].launch();
    const external = new Set();
    try {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      await context.route("**/*", route => {
        const url = route.request().url();
        if (url.startsWith(origin) || url.startsWith("data:") || url.startsWith("blob:") || url.startsWith("about:")) return route.continue();
        external.add(url);
        return route.abort();
      });
      const links = new Set();
      for (const r of [...ROUTES, { route: "component-atlas/shell/index.html#component=hex-address-field&state=invalid-draft&theme=hc-dark" }]) {
        const page = await context.newPage();
        const errors = [];
        page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()); });
        page.on("pageerror", err => errors.push(String(err)));
        page.on("response", res => { if (res.url().startsWith(origin) && res.status() >= 400) errors.push(`${res.status()} ${res.url()}`); });
        page.on("requestfailed", req => { if (req.url().startsWith(origin)) errors.push(`failed ${req.url()}`); });
        const url = origin + BASE + r.route;
        await page.goto(url, { waitUntil: "load" });
        if (r.route === "") {
          await page.waitForSelector('body[data-ready="true"]');
          await page.click("#selftest-run");
          await page.waitForSelector("body[data-selftest]");
          const result = await page.evaluate(() => [document.body.dataset.selftest, document.body.dataset.selftestCount,
            document.getElementById("selftest-results").innerText]);
          assert.equal(result[0], "pass", `${engineName} self-test: ${result[2]}`);
          assert.equal(result[1], "5");
          await page.keyboard.press("Control+k");
          assert.equal(await page.evaluate(() => document.getElementById("palette").open), true, "Ctrl+K opens the palette");
          assert.equal(await page.evaluate(() => document.activeElement?.id), "palette-input");
          await page.keyboard.press("Escape");
          assert.equal(await page.evaluate(() => document.getElementById("palette").open), false, "Escape closes the palette");
          await page.goto(url + "#component=numeric-field&state=invalid-draft&theme=hc-light");
          await page.waitForFunction(() => document.getElementById("status-route").textContent === "numeric-field · invalid-draft");
          assert.ok(await page.evaluate(() => document.body.classList.contains("theme-hc-light")));
          await page.frameLocator("#live").locator("section.atlas-component").waitFor();
        }
        if (r.route.startsWith("component-atlas/shell/")) await page.waitForSelector("section.atlas-component");
        await page.waitForTimeout(300);
        for (const href of await page.$$eval("a[href]", as => as.map(a => a.href))) {
          if (href.startsWith(origin)) links.add(href.split("#")[0]);
        }
        assert.deepEqual(errors, [], `${engineName} ${url}`);
        await page.close();
      }
      const broken = [];
      for (const link of links) {
        const res = await fetch(link);
        if (res.status !== 200) broken.push(`${res.status} ${link}`);
      }
      assert.deepEqual(broken, [], `${engineName}: broken local links`);
      assert.ok(links.size >= 20, `only ${links.size} local links crawled`);
    } finally {
      await browser.close();
    }
    assert.deepEqual([...external], [], `${engineName}: external requests attempted`);
  });
}
