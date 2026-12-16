// GUI3 v0.10.0 · GitHub Pages bundle: build `_site/` into a temp dir, serve it offline from a GitHub Pages-style sub-path and
// crawl every route and every local html link in headless Chromium and Firefox: 0 HTTP 404s, 0 external requests,
// 0 console errors, 0 page errors. GUI3-LAW-001: every page is the single workbench (no card grids, breakout pages or
// iframes). GOV-COV-001: the same checkers must flag deliberate faults (CDN link, dead link, external request, breakout page).
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { extname, join, normalize, sep } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { LEGACY_ROUTES, ROUTES, auditBundle, buildPages, findBreakoutPages, findDeadLocalLinks, findForbiddenHosts, findLoadTimeExternalRefs } from "../../tools/pages/build-pages-bundle.mjs";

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

test("bundle shape: .nojekyll, one workbench build, every deep link (incl. the v0.9.0 atlas routes) mounts it", () => {
  assert.ok(existsSync(join(out, ".nojekyll")));
  for (const f of ["workbench/workbench.js", "workbench/workbench.css", "workbench/custom-icons.woff2", "data/bundle.json", "data/index.registry.json", "llms-full.txt"]) {
    assert.ok(existsSync(join(out, f)) && statSync(join(out, f)).size > 0, `missing ${f}`);
  }
  for (const route of LEGACY_ROUTES) assert.ok(ROUTES.some(r => r.route === route), `route /${route} is not declared`);
  for (const r of ROUTES) {
    const html = readFileSync(join(out, r.entry), "utf8");
    assert.match(html, /<div id="gui3-workbench" class="gui3-root g3af-frame" data-route="[^"]*"/, `/${r.route} mounts the workbench`);
    assert.ok(html.includes(`data-route="${r.route}"`), `/${r.route} data-route`);
    // the promoted Suite Hub at / is a verified bundled build (its own breakout audit runs in buildPages); only the generated workbench routes are checked for placeholders
    if (r.route !== "") assert.ok(!/<iframe|class="cards"|max-width:\s*960px|@@/i.test(html), `/${r.route} is a breakout page or has placeholders`);
  }
  const manifest = JSON.parse(readFileSync(join(out, "data/bundle.json"), "utf8"));
  assert.equal(manifest.shell, "single-workbench");
  assert.equal(manifest.routes.length, ROUTES.length);
  const html = [...walkFiles(out)].filter(f => f.endsWith(".html"));
  // v0.13.0: the Suite Hub is the primary / (its copy is /atlases/); plus the six separated atlases and /legacy-workbench/ (each mounts .gui3-root.g3af-frame, checked by the build)
  assert.equal(html.length, ROUTES.length + 22, "the only HTML pages are the workbench routes, the 21 /atlases/ pages (index + 20 separated atlases) and /legacy-workbench/");
});

function* walkFiles(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) yield* walkFiles(full); else yield full;
  }
}

test("bundle audit: no forbidden CDN host, no external load-time reference, no dead local link", () => {
  assert.deepEqual(auditBundle(out), { forbidden: [], external: [], dead: [], breakout: [] });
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
  // GUI3-LAW-001: a v0.9.0-style card-grid wrapper page and an iframe workbench are breakout pages.
  writeFileSync(join(dir, "sub/cards.html"), '<main style="max-width: 960px"><ul class="cards"><li>Atlas</li></ul></main>');
  writeFileSync(join(dir, "sub/frame.html"), '<div class="gui3-root g3af-frame"><iframe src="../index.html"></iframe></div>');
  const breakout = findBreakoutPages(dir).join("\n");
  assert.match(breakout, /sub\/cards.html: page does not mount/);
  assert.match(breakout, /sub\/cards.html: standalone card-grid page/);
  assert.match(breakout, /sub\/frame.html: page nests an <iframe>/);
});

for (const engineName of ENGINES) {
  test(`${engineName}: the legacy reviewer workbench works offline from the sub-path in all four themes`, { timeout: 120_000 }, async () => {
    const browser = await require("playwright")[engineName].launch();
    try {
      const { context, external } = await instrumentedContext(browser, origin);
      const { errors } = await visit(context, origin + BASE + "legacy-workbench/", origin, async page => {
        await page.waitForSelector('body[data-ready="true"]');
        assert.equal(await page.locator(".gui3-root.g3af-frame").count(), 1, "one live frame");
        assert.equal(await page.locator(".g3wb-explorer [role='treeitem']").count() >= 23, true, "explorer lists the 23 packages");
        for (const [id, name] of [["dark", "One Dark Pro"], ["light", "GitHub Light Default"], ["hc-dark", "High Contrast Dark"], ["hc-light", "High Contrast Light"]]) {
          await page.getByRole("combobox", { name: "Color theme" }).selectOption(id);
          assert.equal(await page.evaluate(() => document.querySelector(".g3af-frame").dataset.gui3Theme), id, name);
        }
        await page.locator(".g3wb-explorer").getByText("Forms", { exact: true }).click();
        assert.equal(await page.getByRole("tab", { selected: true }).first().getAttribute("data-tab"), "gui3-forms");
        assert.match(page.url(), /#pkg=gui3-forms/);
        await page.keyboard.press("Control+b");
        assert.equal(await page.evaluate(() => document.querySelector(".g3af-body").dataset.explorer), "false");
        assert.ok(await page.evaluate(() => document.fonts.check("16px codicon")), "the @gui3/icons font is not loaded");
      });
      assert.deepEqual(errors, [], `${engineName} workbench`);
      assert.deepEqual([...external], [], `${engineName}: external requests from the workbench`);
    } finally { await browser.close(); }
  });

  test(`${engineName}: crawl every route and local html link with 0 404s, 0 external requests and 0 console or page errors`, { timeout: 240_000 }, async () => {
    const browser = await require("playwright")[engineName].launch();
    try {
      const { context, external } = await instrumentedContext(browser, origin);
      const queue = ROUTES.map(r => origin + BASE + r.route);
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
      assert.ok(seen.size >= ROUTES.length, `${engineName}: only ${seen.size} pages crawled`);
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
