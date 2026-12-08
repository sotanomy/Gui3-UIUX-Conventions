// GUI3 v0.9.0 · GitHub Pages bundle: build `_site/` into a temp dir, serve it offline from a GitHub Pages-style sub-path and
// crawl every route and every local html link in headless Chromium and Firefox: 0 HTTP 404s, 0 external requests,
// 0 console errors, 0 page errors. GOV-COV-001: the same checkers must flag deliberate faults (CDN link, dead link, external request).
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { extname, join, normalize, sep } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { ATLASES, ROUTES, auditBundle, buildPages, findDeadLocalLinks, findForbiddenHosts, findLoadTimeExternalRefs } from "../../tools/pages/build-pages-bundle.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const require = createRequire(join(root, "package.json"));
const BASE = "/Gui3-UIUX-Conventions/";
const TYPES = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".txt": "text/plain", ".woff2": "font/woff2", ".ttf": "font/ttf" };
const ENGINES = (process.env.GUI3_PAGES_ENGINES || "chromium,firefox").split(",").map(s => s.trim()).filter(Boolean);
const MAX_CRAWLED = 80;

let out, server, origin, tmp;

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
  tmp = mkdtempSync(join(tmpdir(), "gui3-pages-"));
  out = join(tmp, "site");
  await buildPages(out);
  server = await serve(out);
  origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise(done => server?.close(done));
  if (tmp) rmSync(tmp, { recursive: true, force: true });
});

// One network-instrumented browser context: aborts and records every non-local request.
async function instrumentedContext(browser, allowed) {
  const external = new Set();
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await context.route("**/*", route => {
    const url = route.request().url();
    if (url.startsWith(allowed) || /^(?:data|blob|about):/.test(url)) return route.continue();
    external.add(url);
    return route.abort();
  });
  return { context, external };
}

// Load a URL and return console errors, page errors, HTTP >= 400 and failed local requests, plus its same-origin links.
async function visit(context, url, allowed, prepare) {
  const page = await context.newPage();
  const errors = [];
  page.on("console", msg => { if (msg.type() === "error") errors.push(`console: ${msg.text()}`); });
  page.on("pageerror", err => errors.push(`pageerror: ${err}`));
  page.on("response", res => { if (res.url().startsWith(allowed) && res.status() >= 400) errors.push(`${res.status()} ${res.url()}`); });
  page.on("requestfailed", req => { if (req.url().startsWith(allowed)) errors.push(`failed ${req.url()}`); });
  try {
    await page.goto(url, { waitUntil: "load" });
    if (prepare) await prepare(page);
    await page.waitForTimeout(250);
    const links = await page.$$eval("a[href]", as => as.map(a => a.href));
    return { errors, links: links.filter(h => h.startsWith(allowed)) };
  } finally {
    await page.close();
  }
}

test("bundle shape: .nojekyll, the ten Atlas routes, receipts, portal data", () => {
  assert.ok(existsSync(join(out, ".nojekyll")));
  assert.equal(ATLASES.length, 10);
  for (const r of ROUTES) assert.ok(existsSync(join(out, r.entry)), `missing ${r.entry}`);
  for (const route of ["component-atlas", "workbench-reviewer", "containers", "forms-atlas", "table-atlas", "charts-atlas", "tree-atlas", "primitives-atlas", "tokens-atlas", "qa-conformance"]) {
    assert.ok(ROUTES.some(r => r.route === route + "/"), `route /${route}/ is not declared`);
    assert.ok(statSync(join(out, route, "index.html")).size > 500, `/${route}/ landing is empty`);
  }
  for (const a of ATLASES) for (const [src, , name = src.split("/").pop()] of a.files ?? []) assert.ok(existsSync(join(out, a.route, name)), `missing atlas file ${src}`);
  assert.ok(existsSync(join(out, "containers/START-HERE.html")));
  assert.ok(existsSync(join(out, "assets/custom-icons.woff2")), "AtlasCustomIcons font missing");
  assert.ok(existsSync(join(out, "qa-conformance/receipts")));
  const atlas = JSON.parse(readFileSync(join(out, "data/atlas.json"), "utf8"));
  assert.equal(atlas.records.length, 16);
  assert.equal(atlas.records.reduce((n, r) => n + r.states.length, 0), 50);
  const portal = readFileSync(join(out, "index.html"), "utf8");
  assert.ok(!portal.includes("@@") && portal.includes("--_g-editor-bg"), "portal placeholders were not inlined");
  assert.ok(!readFileSync(join(out, "component-atlas/shell/main.mjs"), "utf8").includes('"/pkg-src/'), "absolute /pkg-src/ import left in the Component Atlas");
});

test("bundle audit: no forbidden CDN host, no external load-time reference, no dead local link", () => {
  assert.deepEqual(auditBundle(out), { forbidden: [], external: [], dead: [] });
});

test("repository blob links were rewritten to local routes", () => {
  const bad = [];
  for (const f of ["containers/START-HERE.html", "table-atlas/index.html", "workbench-reviewer/index.html"]) {
    for (const m of readFileSync(join(out, f), "utf8").matchAll(/href="(https:\/\/github\.com\/[^"]*\/blob\/main\/[^"]*\.html)"/g)) bad.push(`${f}: ${m[1]}`);
  }
  assert.deepEqual(bad, []);
});

test("GOV-COV-001 deliberate faults: the audit checkers flag a CDN link, a web font, an @import, a dead link and pass a clean page", () => {
  const faults = {
    "tailwind.html": '<script src="https://cdn.tailwindcss.com"></script>',
    "font.html": '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter">',
    "import.css": '@import url("//unpkg.com/x/y.css"); a { background: url(https://example.com/a.png) }',
    "module.mjs": 'import x from "https://esm.sh/react";',
  };
  for (const [name, text] of Object.entries(faults)) {
    assert.ok(findLoadTimeExternalRefs(text).length > 0, `${name} not flagged as an external load-time reference`);
    if (!name.startsWith("import.css")) assert.ok(findForbiddenHosts(text).length > 0 || name === "module.mjs", `${name} not flagged as a forbidden host`);
  }
  assert.ok(findForbiddenHosts("see cdn.jsdelivr.net/npm/x").length > 0);
  const clean = '<a href="https://github.com/o/r/blob/main/x.md">doc</a> <svg xmlns="http://www.w3.org/2000/svg"></svg> <img src="./a.png">';
  assert.deepEqual([findLoadTimeExternalRefs(clean), findForbiddenHosts(clean)], [[], []], "navigation links and xmlns must not be flagged");
  const dir = join(tmp, "dead-fixture");
  mkdirSync(join(dir, "sub"), { recursive: true });
  writeFileSync(join(dir, "index.html"), '<a href="sub/">ok</a><a href="gone.html">dead</a><img src="sub/missing.png"><a href="https://example.com/">ext</a>');
  writeFileSync(join(dir, "sub/index.html"), '<a href="../">up</a>');
  assert.deepEqual(findDeadLocalLinks(dir).map(d => d.split(": ")[1]).sort(), ["gone.html", "sub/missing.png"]);
  writeFileSync(join(dir, "fonts.html"), faults["font.html"]);
  const audit = auditBundle(dir);
  assert.ok(audit.forbidden.length === 1 && audit.external.length === 1 && audit.dead.length === 2);
});

for (const engineName of ENGINES) {
  test(`${engineName}: portal journeys work offline in all four themes`, { timeout: 120_000 }, async () => {
    const browser = await require("playwright")[engineName].launch();
    try {
      const { context, external } = await instrumentedContext(browser, origin);
      const { errors } = await visit(context, origin + BASE, origin, async page => {
        await page.waitForSelector('body[data-ready="true"]');
        assert.equal(await page.locator("#atlas-list a").count(), 10, "explorer lists the 10 atlases");
        assert.equal(await page.locator("#component-list a").count(), 16, "explorer lists the 16 Component Atlas components");
        for (const [id, name] of [["dark", "One Dark Pro"], ["light", "GitHub Light Default"], ["hc-dark", "High Contrast Dark"], ["hc-light", "High Contrast Light"]]) {
          await page.getByRole("radio", { name }).click();
          assert.equal(await page.evaluate(() => document.body.dataset.gui3Theme), id);
        }
        await page.locator('#atlas-list a[data-route="forms-atlas/"]').click();
        await page.waitForFunction(() => document.getElementById("frame").src.endsWith("/forms-atlas/"));
        await page.frameLocator("#frame").locator("h1").waitFor();
        assert.match(page.url(), /#open=forms-atlas%2F/);
        assert.equal(await page.getByRole("tab", { selected: true }).textContent(), "Forms Atlas");
        await page.keyboard.press("Control+b");
        assert.equal(await page.evaluate(() => document.body.dataset.sidebar), "hidden");
        const icon = await page.evaluate(() => document.fonts.check('16px AtlasCustomIcons'));
        assert.ok(icon, "AtlasCustomIcons font is not loaded");
        await page.getByRole("tab", { name: "Welcome" }).click();
        await page.locator("#welcome").waitFor();
      });
      assert.deepEqual(errors, [], `${engineName} portal`);
      assert.deepEqual([...external], [], `${engineName}: external requests from the portal`);
    } finally { await browser.close(); }
  });

  test(`${engineName}: crawl every route and local html link with 0 404s, 0 external requests and 0 console or page errors`, { timeout: 240_000 }, async () => {
    const browser = await require("playwright")[engineName].launch();
    try {
      const { context, external } = await instrumentedContext(browser, origin);
      const queue = [...ROUTES.map(r => origin + BASE + r.route), origin + BASE + "component-atlas/shell/index.html#component=hex-address-field&state=invalid-draft&theme=hc-dark"];
      const seen = new Set(), others = new Set(), failures = [];
      while (queue.length && seen.size < MAX_CRAWLED) {
        const url = queue.shift();
        const key = url.split("#")[0];
        if (seen.has(key)) continue;
        seen.add(key);
        const { errors, links } = await visit(context, url, origin);
        failures.push(...errors.map(e => `${url}: ${e}`));
        for (const link of links) {
          const target = link.split("#")[0];
          if (/\.html$|\/$/.test(target)) queue.push(link); else others.add(target);
        }
      }
      for (const link of others) {
        const res = await fetch(link);
        if (res.status !== 200) failures.push(`${res.status} ${link}`);
      }
      assert.deepEqual(failures, [], `${engineName}: errors while crawling`);
      assert.deepEqual([...external], [], `${engineName}: external requests attempted`);
      assert.ok(seen.size >= ROUTES.length + 14, `${engineName}: only ${seen.size} pages crawled`);
      assert.ok(queue.length === 0, `${engineName}: crawl cap ${MAX_CRAWLED} reached with ${queue.length} pages left`);
    } finally { await browser.close(); }
  });
}

test("GOV-COV-001 deliberate faults in the browser harness: an external request, a 404 and a console error are reported", { timeout: 60_000 }, async () => {
  const dir = join(tmp, "fault-site");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), '<!doctype html><title>fault</title><img src="https://example.invalid/x.png"><img src="missing.png"><script>console.error("boom")</script>');
  const srv = await serve(dir);
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await require("playwright")[ENGINES[0]].launch();
  try {
    const { context, external } = await instrumentedContext(browser, base);
    const { errors } = await visit(context, base + BASE, base);
    assert.deepEqual([...external], ["https://example.invalid/x.png"]);
    assert.ok(errors.some(e => e.startsWith("404 ")) && errors.some(e => e === "console: boom"), errors.join("\n"));
  } finally { await browser.close(); await new Promise(done => srv.close(done)); }
});
