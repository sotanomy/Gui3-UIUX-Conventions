// GUI3-LAW-010 · v0.10.1 full-tree Pages crawler. Builds `_site/` into a temp dir, serves it mounted at the GitHub Pages
// sub-path /Gui3-UIUX-Conventions/ (never the domain root) and crawls every route (the 38 canonical URLs: root, 15 domain
// sub-directories and 22 legacy `.html` leaves, plus the remaining deep-link aliases) in Chromium and Firefox:
//   HTTP 200 and 0 failed or >= 400 sub-resource requests · exactly one live `.gui3-root.g3af-frame` · the @gui3/icons
//   `custom-icons` face loaded · 0 `ul.cards` / iframe workbenches · 0 private github.com blob|tree links and 0
//   codeoss/vscode spellings in the rendered DOM (shadow roots included) · axe WCAG 2.1 A/AA on the workbench and its
//   doc/receipt panes · 320px narrow pane without horizontal overflow · cross-route state (tabs, theme, density, rail,
//   tab mode, sidebar) kept by history.pushState and gui3.workbench.uiState.v1.
// GUI3_WRITE_RECEIPT=1 writes receipts/pages-full-tree-v<version>.json.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { extname, join, normalize, sep } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { CANONICAL_ROUTES, ROUTES, auditSovereignty, buildPages } from "../../tools/pages/build-pages-bundle.mjs";
import { LEAVES, countLeaks } from "../../tools/pages/legacy-content.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const require = createRequire(join(root, "package.json"));
const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const BASE = "/Gui3-UIUX-Conventions/";
// v0.13.0: the primary / is the Suite Hub; the workbench of the former root now lives at /legacy-workbench/.
const at = route => (route === "" ? "legacy-workbench/" : route);
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml",
  ".txt": "text/plain", ".woff2": "font/woff2" };
const ENGINES = (process.env.GUI3_PAGES_ENGINES || "chromium,firefox").split(",").map(s => s.trim()).filter(Boolean);
const VERSION = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
const PRIVATE = /github\.com\/duongtu-codex\/Gui3-UIUX-Conventions\/(?:blob|tree)\//i;

let tmp, out, server, origin;
const results = {};

before(async () => {
  tmp = mkdtempSync(join(tmpdir(), "gui3-fulltree-"));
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
  if (process.env.GUI3_WRITE_RECEIPT === "1" && Object.keys(results).length) {
    const engines = Object.fromEntries(Object.entries(results).map(([e, r]) => [e, { browser_version: r.version, routes: r.routes.length,
      passed: r.routes.filter(x => !x.problems.length).length, axe_violations: r.routes.reduce((n, x) => n + x.axe, 0), narrow_320: r.narrow, state: r.state }]));
    const ok = Object.values(results).every(r => r.routes.every(x => !x.problems.length) && r.narrow.every(n => n.ok) && r.state === "PASS");
    writeFileSync(join(root, `receipts/pages-full-tree-v${VERSION}.json`), JSON.stringify({
      schema: "gui3/pages-full-tree-receipt/v1", law: "GUI3-LAW-010", release: `v${VERSION}`, status: ok ? "PASS" : "FAIL",
      mount: BASE, canonical_routes: CANONICAL_ROUTES.length, routes_crawled: ROUTES.length, engines,
      routes: ROUTES.map(r => ({ route: "/" + r.route, kind: r.kind, package: r.package,
        engines: Object.fromEntries(Object.entries(results).map(([e, x]) => { const hit = x.routes.find(y => y.route === r.route); return [e, hit ? (hit.problems.length ? hit.problems.slice(0, 3) : "PASS") : "not run"]; })) })),
    }, null, 2) + "\n");
  }
});

test("GUI3-LAW-010 static: 38 canonical URLs are built, every HTML file is the workbench, no leaks or private links", () => {
  assert.equal(CANONICAL_ROUTES.length, 38);
  assert.equal(LEAVES.length, 22);
  const built = new Set(ROUTES.map(r => r.route));
  for (const route of CANONICAL_ROUTES) {
    const entry = route === "" || route.endsWith("/") ? route + "index.html" : route;
    assert.ok(existsSync(join(out, entry)), `/${route} is not built`);
    assert.ok(built.has(route) || LEAVES.some(l => l.route === entry), `/${route} is not a declared route`);
  }
  assert.deepEqual(auditSovereignty(out), { leaks: [], privateLinks: [] });
  for (const raw of ["qa-conformance/receipts", "containers/containers.registry.json", "table-atlas/states.json", "data/packages.json", "data/atlas.json"]) assert.ok(existsSync(join(out, raw)), `${raw} is not served raw`);
  const packages = JSON.parse(readFileSync(join(out, "data/packages.json"), "utf8")).packages;
  assert.equal(packages.length, 23);
  for (const p of packages) { assert.match(p.name, /^@gui3\//); assert.match(p.packedSha256 ?? "", /^[0-9a-f]{64}$/, `${p.name} packed SHA-256`); }
  assert.ok(!/codeoss/i.test(readFileSync(join(out, "data/atlas.json"), "utf8")));
});

test("GUI3-LAW-009/010 deliberate faults: the audit catches a leaked name, a private link and a breakout page", () => {
  assert.equal(countLeaks("a --vscode-foreground b codeoss.editor-actions"), 2);
  const dir = mkdtempSync(join(tmpdir(), "gui3-fault-"));
  try {
    writeFileSync(join(dir, "leak.css"), ".x{color:var(--vscode-foreground)}");
    writeFileSync(join(dir, "link.html"), '<a href="https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/main/README.md">readme</a>');
    const audit = auditSovereignty(dir);
    assert.equal(audit.leaks.length, 1);
    assert.equal(audit.privateLinks.length, 1);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

async function inspect(page) {
  return page.evaluate(() => {
    const hosts = [...document.querySelectorAll(".g3sp-host")];
    const shadow = hosts.map(h => h.shadowRoot?.innerHTML ?? "").join("");
    const all = document.documentElement.outerHTML + shadow;
    const faces = [...document.fonts].filter(f => f.family.replace(/["']/g, "") === "custom-icons");
    return {
      frames: document.querySelectorAll(".gui3-root.g3af-frame").length,
      cards: document.querySelectorAll("ul.cards").length + hosts.reduce((n, h) => n + (h.shadowRoot?.querySelectorAll("ul.cards").length ?? 0), 0),
      iframes: document.querySelectorAll("iframe").length,
      frameOverflow: Math.max(0, document.documentElement.scrollHeight - innerHeight, document.documentElement.scrollWidth - innerWidth),
      nestedFrames: document.querySelectorAll("iframe#frame").length + hosts.reduce((n, h) => n + (h.shadowRoot?.querySelectorAll("iframe#frame").length ?? 0), 0),
      specimenIframes: hosts.reduce((n, h) => n + (h.shadowRoot?.querySelectorAll("iframe").length ?? 0), 0),
      fontCheck: document.fonts.check('16px "custom-icons"'),
      fontLoaded: faces.some(f => f.status === "loaded"),
      privateLinks: [...document.querySelectorAll("a[href]"), ...hosts.flatMap(h => [...(h.shadowRoot?.querySelectorAll("a[href]") ?? [])])].filter(a => /github\.com\/duongtu-codex\/Gui3-UIUX-Conventions\/(?:blob|tree)\//i.test(a.href)).length,
      leaks: (all.match(/codeoss|vscode/gi) ?? []).length,
      kind: document.querySelector("#gui3-editor-pane")?.dataset.kind ?? null,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    };
  });
}

async function axe(page) {
  if (!(await page.evaluate(() => "axe" in window))) await page.addScriptTag({ content: AXE });
  return page.evaluate(async () => {
    const r = await window.axe.run({ exclude: [[".g3sp-host"]] }, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] }, resultTypes: ["violations"] });
    return r.violations.map(v => `${v.id} (${v.nodes.length}): ${v.nodes[0]?.target.join(" ")}`);
  });
}

for (const engineName of ENGINES) {
  test(`${engineName}: all ${ROUTES.length} routes under ${BASE} pass GUI3-LAW-010`, { timeout: 900_000 }, async () => {
    const browser = await require("playwright")[engineName].launch();
    results[engineName] = { version: browser.version(), routes: [], narrow: [], state: "not run" };
    try {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const external = new Set();
      await context.route("**/*", route => { const url = route.request().url(); if (url.startsWith(origin) || /^(?:data|blob|about):/.test(url)) return route.continue(); external.add(url); return route.abort(); });
      for (const r of ROUTES) {
        const page = await context.newPage();
        const problems = [];
        page.on("console", m => { if (m.type() === "error") problems.push(`console: ${m.text().slice(0, 160)}`); });
        page.on("pageerror", e => problems.push(`pageerror: ${String(e).slice(0, 160)}`));
        page.on("requestfailed", q => { if (q.url().startsWith(origin)) problems.push(`failed ${q.url()}`); });
        page.on("response", s => { if (s.url().startsWith(origin) && s.status() >= 400) problems.push(`${s.status()} ${s.url()}`); });
        const res = await page.goto(origin + BASE + at(r.route), { waitUntil: "load" });
        if (res?.status() !== 200) problems.push(`HTTP ${res?.status()}`);
        await page.waitForSelector('body[data-ready="true"]', { timeout: 20_000 }).catch(() => problems.push("workbench never became ready"));
        await page.waitForFunction(() => !document.querySelector("#gui3-editor-pane [aria-busy='true']"), null, { timeout: 20_000 }).catch(() => problems.push("editor pane still loading"));
        await page.evaluate(() => document.fonts.ready);
        const f = await inspect(page);
        if (f.frames !== 1) problems.push(`${f.frames} .gui3-root.g3af-frame`);
        if (f.frameOverflow > 1) problems.push(`the workbench frame overflows the viewport by ${f.frameOverflow}px`);
        if (f.cards || f.iframes || f.nestedFrames) problems.push(`breakout: cards ${f.cards}, iframes ${f.iframes}, nested frames ${f.nestedFrames}`);
        if (!f.fontCheck || !f.fontLoaded) problems.push("custom-icons font not loaded");
        if (f.privateLinks) problems.push(`${f.privateLinks} private repository link(s)`);
        if (f.leaks) problems.push(`${f.leaks} codeoss/vscode spelling(s) in the DOM`);
        const expectKind = r.kind === "guides" ? "doc" : r.kind;
        if (expectKind && f.kind !== expectKind && !(expectKind === "package" && f.kind)) problems.push(`opened a ${f.kind} editor, expected ${expectKind}`);
        const violations = await axe(page);
        if (violations.length) problems.push(...violations.map(v => `axe ${v}`));
        results[engineName].routes.push({ route: r.route, problems, axe: violations.length, specimenIframes: f.specimenIframes });
        await page.close();
      }
      // 320px narrow pane: the root, a doc leaf and a specimen leaf stay inside the viewport.
      for (const route of ["legacy-workbench/", "table-atlas/compact-table-design.html", "tree-atlas/GUI3-N08-Tree-Atlas.html"]) {
        const page = await context.newPage();
        await page.setViewportSize({ width: 320, height: 640 });
        await page.goto(origin + BASE + route);
        await page.waitForSelector('body[data-ready="true"]');
        const f = await inspect(page);
        results[engineName].narrow.push({ route: "/" + route, ok: f.frames === 1 && !f.overflow });
        await page.close();
      }
      // Cross-route state: profile + tabs survive an in-place tab switch (pushState, no reload) and a full navigation.
      const page = await context.newPage();
      await page.goto(origin + BASE + "legacy-workbench/");
      await page.evaluate(() => localStorage.clear());
      await page.reload();
      await page.waitForSelector('body[data-ready="true"]');
      await page.getByRole("combobox", { name: "Color theme" }).selectOption("hc-dark");
      await page.getByRole("combobox", { name: "Density" }).selectOption("comfortable");
      await page.getByRole("combobox", { name: "Activity bar" }).selectOption("compact");
      await page.getByRole("combobox", { name: "Editor tabs" }).selectOption("wrapped");
      await page.evaluate(() => { window.__noReload = true; window.gui3Workbench.openHref("table-atlas/compact-table-design.html"); });
      await page.waitForSelector("#gui3-editor-pane[data-kind='doc'] .g3doc-body");
      assert.ok(await page.evaluate(() => window.__noReload === true), "switching to a doc tab reloaded the page");
      assert.match(page.url(), /\/Gui3-UIUX-Conventions\/table-atlas\/compact-table-design\.html/, "pushState moved the address to the doc's own URL");
      await page.goBack();
      await page.waitForFunction(() => document.querySelector("#gui3-editor-pane")?.dataset.kind === "package");
      await page.goto(origin + BASE + "tree-atlas/GUI3-N08-Tree-Atlas.html");
      await page.waitForSelector('body[data-ready="true"]');
      const state = await page.evaluate(() => window.gui3Workbench.state());
      assert.deepEqual(state.profile, { theme: "hc-dark", density: "comfortable", activity: "compact", tabs: "wrapped" }, "profile survives the route change");
      assert.ok(state.open.includes("item:table-atlas-compact-table-design"), "the doc tab survives the route change");
      assert.equal(state.active, "item:tree-atlas-gui3-n08-tree-atlas");
      assert.equal(await page.evaluate(() => document.querySelector(".g3af-frame").dataset.gui3Theme), "hc-dark");
      await page.close();
      results[engineName].state = "PASS";
      await context.close();
      assert.deepEqual([...external], [], `${engineName}: external requests`);
      const failed = results[engineName].routes.filter(x => x.problems.length).map(x => `/${x.route}: ${x.problems.slice(0, 4).join(" | ")}`);
      assert.deepEqual(failed, [], `${engineName}: routes failing GUI3-LAW-010`);
      assert.deepEqual(results[engineName].narrow.filter(n => !n.ok), [], `${engineName}: 320px overflow`);
    } finally { await browser.close(); }
  });
}
