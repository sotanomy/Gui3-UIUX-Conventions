// v0.11.0 W1D · /uiux-containers/ two-engine QA. Builds `_site/` into a temp dir, serves it at the GitHub Pages sub-path
// /Gui3-UIUX-Conventions/ and drives the GUI3 UI-UX Containers directory in headless Chromium AND Firefox:
//   offline (every non-loopback request is aborted and counted: must be 0) · axe-core WCAG 2.2 AA on the directory pane
//   across the 4 themes x 320 / 960 / 1440 CSS px · collection tabs and filters · ID 0 selection (the first row) ·
//   Escape focus return (QuickPick and ContextMenu in the Tier-1 playground) · `#container=<id>` hash persistence.
// GUI3_SCREENSHOTS=DIR writes cropped PNGs (engine-theme-width.png) for the ai-context screenshot branch.
// GUI3_WRITE_RECEIPT=1 writes receipts/uiux-containers-v<version>.json.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { extname, join, normalize, sep } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { buildPages } from "../../tools/pages/build-pages-bundle.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const require = createRequire(join(root, "package.json"));
const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const BASE = "/Gui3-UIUX-Conventions/";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml",
  ".txt": "text/plain", ".woff2": "font/woff2" };
const ENGINES = (process.env.GUI3_PAGES_ENGINES || "chromium,firefox").split(",").map(s => s.trim()).filter(Boolean);
const THEMES = ["light", "dark", "hc-light", "hc-dark"];
const WIDTHS = [320, 960, 1440];
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const VERSION = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
const SHOTS = process.env.GUI3_SCREENSHOTS || "";

let tmp, out, server, origin;
const results = {};

before(async () => {
  tmp = mkdtempSync(join(tmpdir(), "gui3-uiux-"));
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
    const ok = Object.values(results).every(r => r.ok);
    writeFileSync(join(root, `receipts/uiux-containers-v${VERSION}.json`), JSON.stringify({
      schema: "gui3/uiux-containers-receipt/v1", release: `v${VERSION}`, status: ok ? "PASS" : "FAIL", route: "/uiux-containers/", mount: BASE,
      axe: { standard: "WCAG 2.2 AA", tags: AXE_TAGS, scope: "section[data-uiux-containers]" }, themes: THEMES, widths: WIDTHS, engines: results,
    }, null, 2) + "\n");
  }
});

const url = (hash = "") => `${origin}${BASE}uiux-containers/${hash}`;

async function openDirectory(page, hash) {
  await page.goto(url(hash), { waitUntil: "load" });
  await page.waitForSelector("section[data-uiux-containers] [role=option]", { timeout: 30000 });
}

async function axe(page) {
  await page.addScriptTag({ content: AXE });
  return page.evaluate(async tags => {
    const r = await window.axe.run({ include: [["section[data-uiux-containers]"]] }, { runOnly: { type: "tag", values: tags }, resultTypes: ["violations"] });
    return r.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, target: v.nodes[0]?.target?.join(" ") }));
  }, AXE_TAGS);
}

for (const engine of ENGINES) {
  test(`/uiux-containers/ in ${engine}: offline, 4 themes x 3 widths axe WCAG 2.2 AA, tabs, filters, ID 0, Escape focus return, hash`, { timeout: 600000 }, async () => {
    const pw = require("playwright");
    const browser = await pw[engine].launch();
    const context = await browser.newContext();
    const external = [];
    await context.route("**/*", route => {
      const host = new URL(route.request().url()).hostname;
      if (host === "127.0.0.1" || route.request().url().startsWith("data:")) return route.continue();
      external.push(route.request().url());
      return route.abort();
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    const record = { browser_version: browser.version(), external_requests: 0, axe: [], checks: {}, ok: false };
    results[engine] = record;
    try {
      // 1 · data and counts
      await openDirectory(page, "");
      const head = await page.locator("section[data-uiux-containers] .g3wb-lede").first().textContent();
      for (const fact of ["29 runtime containers", "29/29 canonical shells", "727 adopted UIC-* containers", "32 domains", "0 orphans", "213 UI Container Atlas entries", "915 authored states", "10 live labs", "54 Chip-GW mappings"]) {
        assert.ok(head.includes(fact), `${fact} in ${head}`);
      }
      assert.equal(await page.locator("[data-part=result-count]").textContent(), "969 of 969");

      // 2 · collection tabs (keyboard) and filters
      const tabs = await page.locator(".g3uc-tabs [role=tab]").allTextContents();
      assert.deepEqual(tabs.map(t => t.replace(/ \(\d+\)$/, "")), ["All", "N07 Implemented", "Adopted UIC-*", "Code-OSS", "Design", "Trace", "Communication", "Engineering", "ArtCraft", "Templates"]);
      await page.locator(".g3uc-tabs [role=tab][aria-selected=true]").focus();
      await page.keyboard.press("ArrowRight");
      assert.equal(await page.locator("[data-part=result-count]").textContent(), "29 of 969");
      await page.keyboard.press("ArrowRight");
      assert.equal(await page.locator("[data-part=result-count]").textContent(), "727 of 969");
      await page.locator(".g3uc-tabs [role=tab][data-tab=workbench]").click();
      assert.equal(await page.locator("[data-part=result-count]").textContent(), "41 of 969");
      await page.locator(".g3uc-tabs [role=tab][data-tab=all]").click();
      await page.locator(".g3uc select[aria-label=Pattern]").selectOption("timeline");
      assert.equal(await page.locator("[data-part=result-count]").textContent(), "11 of 969");
      await page.locator(".g3uc select[aria-label=Status]").selectOption("implemented");
      assert.equal(await page.locator("[data-part=result-count]").textContent(), "11 of 969");
      await page.locator(".g3uc select[aria-label=Pattern]").selectOption("");
      await page.locator(".g3uc select[aria-label=Status]").selectOption("");
      await page.locator(".g3uc input[aria-label=\"Search containers\"]").fill("zzzz-no-match");
      assert.equal(await page.locator(".g3uc-list [role=status]").textContent(), "No containers match these filters.");
      await page.locator(".g3uc input[aria-label=\"Search containers\"]").fill("");
      record.checks.tabs_and_filters = "PASS";

      // 3 · ID 0 safety: the first row (index 0) is selectable from the keyboard; Escape clears.
      await page.locator(".g3uc-tabs [role=tab][data-tab=n07]").click();
      await page.locator("#g3uc-results").focus();
      await page.keyboard.press("Home");
      await page.keyboard.press("Enter");
      assert.equal(await page.locator("#g3uc-results [data-row='0']").getAttribute("aria-selected"), "true");
      const firstId = await page.locator("#g3uc-results [data-row='0']").getAttribute("data-id");
      assert.equal(firstId, "n07.sidebar-view-frame");
      assert.ok((await page.evaluate(() => location.hash)).includes("container=n07.sidebar-view-frame"));
      await page.keyboard.press("Escape");
      assert.equal(await page.locator("#g3uc-results [aria-selected=true]").count(), 0);
      record.checks.id0_selection = "PASS";

      // 4 · hash persistence across reload, and the Tier-1 playground with Escape focus return
      await openDirectory(page, "#container=n07.quick-pick");
      await page.reload({ waitUntil: "load" });
      await page.waitForSelector(".g3uc-playground");
      assert.ok((await page.evaluate(() => location.hash)).includes("container=n07.quick-pick"));
      assert.equal(await page.locator("#g3uc-results [aria-selected=true]").getAttribute("data-id"), "n07.quick-pick");
      record.checks.hash_persistence = "PASS";
      const trigger = page.locator("[data-part=quick-pick-trigger]");
      await trigger.focus();
      await page.keyboard.press("Enter");
      await page.waitForSelector("dialog[open] [role=combobox]");
      await page.keyboard.type("Dock");
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => !document.querySelector("dialog[open]"));
      assert.ok((await page.locator("[data-part=playground-log]").textContent()).includes("picked 4"));
      await trigger.focus();
      await page.keyboard.press("Enter");
      await page.waitForSelector("dialog[open] [role=combobox]");
      await page.keyboard.press("Home");
      await page.keyboard.press("Enter");
      assert.ok((await page.locator("[data-part=playground-log]").textContent()).includes("picked 0"), "ID 0 accepted from QuickPick");
      await trigger.focus();
      await page.keyboard.press("Enter");
      await page.waitForSelector("dialog[open] [role=combobox]");
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => !document.querySelector("dialog[open]"));
      assert.equal(await page.evaluate(() => document.activeElement?.dataset.part), "quick-pick-trigger", "Escape returns focus to the QuickPick opener");
      const ctx = page.locator("#g3uc-ctx");
      await ctx.focus();
      await page.keyboard.press("Enter");
      await page.waitForSelector("[role=menu][aria-label='Editor context menu']");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => !document.querySelector("[role=menu][aria-label='Editor context menu']"));
      assert.equal(await page.evaluate(() => document.activeElement?.id), "g3uc-ctx", "Escape returns focus to the ContextMenu opener");
      // The compact playground opens Explorer (ID 0) as an overlay side bar; Escape closes it and refocuses the opener.
      const explorer = page.locator(".g3uc-playground .g3-activity-item[aria-label=Explorer]");
      await explorer.focus();
      await page.keyboard.press("Enter");
      await page.waitForSelector(".g3uc-playground .g3-workbench[data-primary=overlay]");
      assert.equal(await explorer.getAttribute("aria-pressed"), "true", "ID 0 activity is active");
      await page.keyboard.press("Escape");
      await page.waitForSelector(".g3uc-playground .g3-workbench[data-primary=hidden]");
      assert.equal(await page.evaluate(() => document.activeElement?.getAttribute("aria-label")), "Explorer", "Escape returns focus to the activity item");
      record.checks.escape_focus_return = "PASS";

      // 5 · 4 themes x 3 widths: axe WCAG 2.2 AA, no horizontal overflow
      for (const theme of THEMES) for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        await openDirectory(page, `#theme=${theme}&container=n07.workbench-shell`);
        await page.waitForSelector(".g3uc-playground");
        const violations = await axe(page);
        const overflow = await page.evaluate(() => {
          const pane = document.querySelector("section[data-uiux-containers]");
          return pane ? pane.scrollWidth - pane.clientWidth : -1;
        });
        record.axe.push({ theme, width, violations: violations.length, detail: violations.slice(0, 5), overflow });
        if (SHOTS && engine === "chromium") {
          mkdirSync(SHOTS, { recursive: true });
          await page.locator("section[data-uiux-containers]").screenshot({ path: join(SHOTS, `${engine}-${theme}-${width}.png`) });
        }
      }
      const failing = record.axe.filter(a => a.violations || a.overflow > 1);
      assert.deepEqual(failing, [], JSON.stringify(failing, null, 1));
      record.external_requests = external.length;
      assert.deepEqual(external, [], "0 external requests");
      assert.deepEqual(errors, [], "no page errors");
      record.ok = true;
    } finally {
      record.external_requests = external.length;
      record.page_errors = errors.length;
      await browser.close();
    }
  });
}
