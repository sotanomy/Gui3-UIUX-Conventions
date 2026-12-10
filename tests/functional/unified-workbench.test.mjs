// GUI3 v0.10.0 · GUI3-LAW-001/005/006: the single Code-OSS workbench, served offline from a GitHub Pages-style sub-path.
//
// 1. All 48 profiles (4 themes x compact/comfortable x 48/36px activity bar x 35/22px/wrapped tabs) in Chromium, and the
//    four themes in Firefox: exact chrome geometry, 0 console/page errors, 0 axe-core WCAG 2.1 A/AA violations.
// 2. Every deep link mounts the same frame with its editor tab and explorer node preselected.
// 3. QuickPick (Ctrl+Shift+P / F1), N07 selection memory, ID 0, Escape focus return, 320px with no horizontal overflow.
// 4. Visual stability: a profile round trip re-renders within a 0.1% pixel budget.
// 5. GOV-COV-001 deliberate faults: a drifted title bar, an unlabeled control and an injected raw colour are caught.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { extname, join, normalize, sep } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { ROUTES, buildPages } from "../../tools/pages/build-pages-bundle.mjs";
import { PROFILE_AXES, profiles } from "../../packages/gui3-gallery/workbench/routes.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const require = createRequire(join(root, "package.json"));
const BASE = "/Gui3-UIUX-Conventions/";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2", ".txt": "text/plain" };
const ENGINES = (process.env.GUI3_PAGES_ENGINES || "chromium,firefox").split(",").map(s => s.trim()).filter(Boolean);
const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
let tmp, server, origin;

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
  tmp = mkdtempSync(join(tmpdir(), "gui3-workbench-"));
  await buildPages(join(tmp, "site"));
  server = await serve(join(tmp, "site"));
  origin = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { await new Promise(done => server?.close(done)); if (tmp) rmSync(tmp, { recursive: true, force: true }); });

const hashOf = p => `#theme=${p.theme}&density=${p.density}&activity=${p.activity}&tabs=${p.tabs}`;

async function open(browser, path, { width = 1440, height = 900 } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
  const external = [];
  await context.route("**/*", route => {
    const url = route.request().url();
    if (url.startsWith(origin) || /^(?:data|blob|about):/.test(url)) return route.continue();
    external.push(url);
    return route.abort();
  });
  const page = await context.newPage();
  const errors = [];
  page.on("console", m => { if (m.type() === "error") errors.push(`console: ${m.text()}`); });
  page.on("pageerror", e => errors.push(`pageerror: ${e.message}`));
  page.on("response", r => { if (r.url().startsWith(origin) && r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(origin + BASE + (path === "" || path[0] === "#" ? "legacy-workbench/" + path : path));
  await page.waitForSelector('body[data-ready="true"]');
  await page.evaluate(() => document.fonts.ready);
  return { context, page, errors, external };
}

/** Chrome geometry of the one live frame (px). */
const geometry = page => page.evaluate(() => {
  const box = sel => { const r = document.querySelector(sel)?.getBoundingClientRect(); return r ? { w: Math.round(r.width), h: Math.round(r.height) } : null; };
  return { frames: document.querySelectorAll(".gui3-root.g3af-frame").length, title: box(".g3af-titlebar")?.h, activity: box(".g3af-activitybar")?.w,
    explorer: box(".g3af-explorer")?.w, inspector: box(".g3af-inspector")?.w, status: box(".g3af-statusbar")?.h, tab: box(".g3wb-tab")?.h };
});
async function axe(page) {
  await page.addScriptTag({ content: AXE });
  return page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] }, resultTypes: ["violations"] });
    return r.violations.map(v => `${v.id}: ${v.nodes.slice(0, 3).map(n => n.target.join(" ")).join(", ")}`);
  });
}
function expectGeometry(g, p, label) {
  assert.equal(g.frames, 1, `${label}: exactly one .gui3-root.g3af-frame`);
  assert.equal(g.title, 35, `${label}: title bar`);
  assert.equal(g.activity, p.activity === "compact" ? 36 : 48, `${label}: activity bar`);
  assert.equal(g.explorer, 320, `${label}: primary side bar`);
  assert.equal(g.inspector, 280, `${label}: auxiliary bar`);
  assert.equal(g.status, 22, `${label}: status bar`);
  if (p.tabs !== "wrapped") assert.equal(g.tab, p.tabs === "compact" ? 22 : 35, `${label}: editor tab`);
}

test("the 48-profile matrix is theme x density x activity bar x tabs", () => {
  assert.equal(profiles().length, 48);
  assert.deepEqual(PROFILE_AXES.theme, ["light", "dark", "hc-light", "hc-dark"]);
  assert.equal(new Set(profiles().map(hashOf)).size, 48);
});

for (const engine of ENGINES) {
  const matrix = engine === "chromium" ? profiles() : profiles().filter(p => p.density === "compact" && p.activity === "regular" && p.tabs === "regular");
  test(`${engine}: ${matrix.length} profiles render exact geometry with 0 errors and 0 axe violations`, { timeout: 600_000 }, async () => {
    const browser = await require("playwright")[engine].launch();
    try {
      const { context, page, errors, external } = await open(browser, "");
      for (const p of matrix) {
        const label = `${engine} ${hashOf(p)}`;
        await page.evaluate(h => { window.location.hash = h; }, hashOf(p));
        await page.waitForFunction(h => window.gui3Workbench.state().profile.tabs === new URLSearchParams(h.slice(1)).get("tabs")
          && document.querySelector(".g3af-frame").dataset.gui3Theme === new URLSearchParams(h.slice(1)).get("theme"), hashOf(p));
        expectGeometry(await geometry(page), p, label);
        assert.deepEqual(await axe(page), [], `${label}: axe violations`);
      }
      assert.deepEqual(errors, [], `${engine}: console/page errors`);
      assert.deepEqual(external, [], `${engine}: external requests`);
      await context.close();
    } finally { await browser.close(); }
  });

  test(`${engine}: every deep link opens the single workbench with its editor and explorer node preselected`, { timeout: 180_000 }, async () => {
    const browser = await require("playwright")[engine].launch();
    try {
      for (const r of ROUTES) {
        const { context, page, errors, external } = await open(browser, r.route);
        const html = readFileSync(join(tmp, "site", r.entry), "utf8");
        assert.match(html, /class="gui3-root g3af-frame"/, `/${r.route} static mount`);
        const state = await page.evaluate(() => ({ active: window.gui3Workbench.state().active, tab: document.querySelector('[role="tab"][aria-selected="true"][data-tab]')?.dataset.tab,
          frames: document.querySelectorAll(".gui3-root.g3af-frame").length, iframes: document.querySelectorAll("iframe").length,
          selected: document.querySelector('.g3wb-explorer [aria-selected="true"]')?.textContent?.trim() }));
        assert.deepEqual({ active: state.active, tab: state.tab, frames: state.frames, iframes: state.iframes }, { active: r.item ? `item:${r.item}` : r.package, tab: r.item ? `item:${r.item}` : r.package, frames: 1, iframes: 0 }, `/${r.route}`);
        assert.ok(state.selected?.includes(r.title), `/${r.route}: explorer preselects ${r.title} (got ${state.selected})`);
        assert.deepEqual(errors, [], `/${r.route} errors`);
        assert.deepEqual(external, [], `/${r.route} external requests`);
        await context.close();
      }
    } finally { await browser.close(); }
  });
}

test("chromium: QuickPick, selection memory, ID 0 and Escape focus return", { timeout: 120_000 }, async () => {
  const browser = await require("playwright").chromium.launch();
  try {
    const { context, page, errors } = await open(browser, "");
    // QuickPick from the keyboard opens a package; Escape returns focus to the opener.
    const trigger = page.locator(".g3wb-palette-trigger");
    await trigger.focus();
    await page.keyboard.press("Control+Shift+P");
    const box = page.getByRole("dialog").getByRole("combobox");
    await box.waitFor();
    await box.fill("Open Icons Atlas");
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => window.gui3Workbench.state().active === "gui3-icons");
    await trigger.focus();
    await page.keyboard.press("F1");
    await box.waitFor();
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => document.activeElement?.classList.contains("g3wb-palette-trigger"));
    // ID 0: glyph 0 (ADD) is selectable, and explorer node 0 (Welcome) opens its editor.
    await page.locator('[data-icon-id="1"]').click();
    await page.locator('[data-icon-id="0"]').click();
    assert.equal(await page.locator('[data-icon-id="0"]').getAttribute("aria-pressed"), "true");
    assert.match(await page.locator("[data-selected-icon]").innerText(), /ICON_ID\.ADD === 0/);
    await page.locator(".g3wb-explorer").getByText("Graph", { exact: true }).click();
    await page.locator(".g3wb-explorer").getByText("Welcome · Gallery", { exact: true }).click();
    await page.waitForFunction(() => window.gui3Workbench.state().active === "gui3-gallery");
    // N07 selection memory: Search -> Icons view, Analysis, back to Search keeps Icons.
    await page.locator('[data-activity="search"]').click();
    await page.getByRole("button", { name: "Icons", exact: true }).click();
    await page.locator('[data-activity="analysis"]').click();
    await page.locator('[data-activity="workspace"]').click();
    await page.locator('[data-activity="search"]').click();
    await page.waitForSelector('[data-view="icons"]');
    assert.deepEqual(errors, []);
    await context.close();
    // Narrow (530px): the side bar overlays the editor and Escape returns focus to its rail button.
    const narrow = await open(browser, "", { width: 520 });
    await narrow.page.locator('[data-activity="workspace"]').click();
    await narrow.page.waitForSelector(".g3af-explorer:not([hidden])");
    await narrow.page.locator('.g3af-explorer [tabindex="0"]').first().focus();
    await narrow.page.keyboard.press("Escape");
    await narrow.page.waitForFunction(() => document.activeElement?.dataset.activity === "workspace");
    assert.equal(await narrow.page.locator(".g3af-explorer").isHidden(), true);
    await narrow.context.close();
  } finally { await browser.close(); }
});

test("chromium: 320px in all four themes has no horizontal overflow and 0 axe violations", { timeout: 120_000 }, async () => {
  const browser = await require("playwright").chromium.launch();
  try {
    for (const theme of PROFILE_AXES.theme) {
      for (const route of ["", "icons-atlas/", "table-atlas/"]) {
        const { context, page, errors } = await open(browser, `${route}#theme=${theme}`, { width: 320, height: 800 });
        const overflow = await page.evaluate(() => document.scrollingElement.scrollWidth - window.innerWidth);
        assert.ok(overflow <= 0, `${theme} /${route}: ${overflow}px horizontal overflow at 320px`);
        assert.deepEqual(await axe(page), [], `${theme} /${route} at 320px`);
        assert.deepEqual(errors, []);
        await context.close();
      }
    }
  } finally { await browser.close(); }
});

/** Fraction of differing pixels between two PNG buffers, decoded in the page. */
async function pixelDiff(page, a, b) {
  return page.evaluate(async ([x, y]) => {
    const load = src => new Promise((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = "data:image/png;base64," + src; });
    const [ia, ib] = await Promise.all([load(x), load(y)]);
    if (ia.width !== ib.width || ia.height !== ib.height) return 1;
    const read = img => { const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const g = c.getContext("2d"); g.drawImage(img, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; };
    const da = read(ia), db = read(ib);
    let diff = 0;
    for (let i = 0; i < da.length; i += 4) if (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) > 24) diff++;
    return diff / (da.length / 4);
  }, [a.toString("base64"), b.toString("base64")]);
}

test("chromium: a profile round trip re-renders within the 0.1% visual budget (1440 and 320 px)", { timeout: 120_000 }, async () => {
  const browser = await require("playwright").chromium.launch();
  try {
    for (const width of [1440, 320]) {
      const { context, page } = await open(browser, "icons-atlas/#theme=dark", { width });
      await page.waitForTimeout(400);
      const first = await page.screenshot({ animations: "disabled", caret: "hide" });
      await page.evaluate(() => { window.location.hash = "#theme=hc-light&activity=compact&tabs=wrapped"; });
      await page.waitForFunction(() => window.gui3Workbench.state().profile.theme === "hc-light");
      await page.evaluate(() => { window.location.hash = "#pkg=gui3-icons&theme=dark"; });
      await page.waitForFunction(() => window.gui3Workbench.state().profile.theme === "dark" && window.gui3Workbench.state().profile.tabs === "regular");
      await page.waitForTimeout(400);
      const second = await page.screenshot({ animations: "disabled", caret: "hide" });
      const ratio = await pixelDiff(page, first, second);
      assert.ok(ratio < 0.001, `${width}px: ${(ratio * 100).toFixed(3)}% of pixels changed after a profile round trip`);
      await context.close();
    }
  } finally { await browser.close(); }
});

test("GOV-COV-001 deliberate faults: drifted chrome, an unlabeled control and a visual change are each caught", { timeout: 120_000 }, async () => {
  const browser = await require("playwright").chromium.launch();
  try {
    const { context, page } = await open(browser, "");
    const p = { activity: "regular", tabs: "regular" };
    await page.addStyleTag({ content: ".g3wb .g3af-titlebar{height:30px} .g3af-frame{grid-template-rows:30px minmax(0,1fr) 22px !important}" });
    assert.throws(() => expectGeometry({ frames: 1, title: 30, activity: 48, explorer: 320, inspector: 280, status: 22, tab: 35 }, p, "fault"), /title bar/);
    const before = await page.screenshot();
    await page.evaluate(() => { const b = document.createElement("button"); b.className = "fault-control"; document.querySelector(".g3wb-canvas").prepend(b); });
    assert.ok((await axe(page)).some(v => v.startsWith("button-name")), "axe flags an unlabeled button");
    await page.evaluate(() => { document.querySelector(".g3wb-canvas").style.background = "red"; });
    assert.ok(await pixelDiff(page, before, await page.screenshot()) > 0.001, "a raw colour change exceeds the visual budget");
    await context.close();
  } finally { await browser.close(); }
});
