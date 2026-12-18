// v0.18.2 · Suite Hub at / + 20 separated Atlas-Gui3-* demos (Track 06 promotion) in the Pages bundle, served at the GitHub Pages sub-path.
// Per route (/ and /atlases/*) in Chromium and Firefox at 320/960/1440 CSS px: HTTP 200, 0 external requests, 0 console/page errors,
// one #gui3-workbench.gui3-root.g3af-frame (data-gui3-version 0.18.2), no horizontal overflow, capture-phase Ctrl+K opens the Quick Open
// dialog (Escape closes it) and axe WCAG 2.2 A/AA reports ZERO violations (no ratchet). /legacy-workbench/ must still mount the reviewer workbench.
// GUI3_WRITE_RECEIPT=1 writes receipts/separated-atlases-v<version>.json.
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
// The Workbench Base atlas also carries the IDE layout (?layout=ide): each of its views, dark and light, gets the same checks
// plus the shape the view promises (Panel views side by side, two editor groups, the Side Bar hidden, one rail with a view strip).
const IDE_ROUTES = [
  { view: "", theme: "dark-2026" },
  { view: "panel-split", theme: "dark-2026" },
  { view: "groups", theme: "dark-2026" },
  { view: "collapsed", theme: "dark-2026" },
  { view: "nested", theme: "dark-2026" },
  { view: "", theme: "light-2026" },
  { view: "panel-split", theme: "light-2026" },
  { view: "nested", theme: "light-2026" },
].map(({ view, theme }) => ({
  route: `atlases/workbench-1150/?layout=ide${view ? `&view=${view}` : ""}&theme=${theme}`,
  name: `workbench-1150-ide-${view || "default"}-${theme}`,
  ide: view || "default",
}));
const ROUTES = [{ route: "", name: "hub" }, { route: "atlases/", name: "atlases-index" }, ...SEPARATED_ATLASES.map(a => ({ route: `atlases/${a.slug}/`, name: a.slug })), ...IDE_ROUTES];
const WIDTHS = [320, 960, 1440];

let tmp, out, server, origin;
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
  if (process.env.GUI3_WRITE_RECEIPT === "1" && Object.keys(receipt).length)
    writeFileSync(join(root, `receipts/separated-atlases-v${VERSION}.json`), JSON.stringify({ schema: "gui3/separated-atlases-receipt/v2", release: `v${VERSION}`, mount: BASE, widths: WIDTHS, axe_violations_allowed: 0, engines: receipt }, null, 2) + "\n");
});

test("primary / is the v0.18.2 Suite Directory; the legacy reviewer workbench and its 66 docs live at /legacy-workbench/", () => {
  const hub = readFileSync(join(out, "index.html"), "utf8");
  assert.ok(hub.includes('data-gui3-version="0.18.2"'));
  assert.ok(hub.includes('id="gui3-workbench" class="gui3-root g3af-frame"'));
  assert.ok(hub.includes("--vscode-"), "vscode-rich core: genuine --vscode-* tokens preserved");
  assert.ok(hub.includes('data-vscode-rich-core="1.152.0"'), "mounts vscode-rich 1.152.0 core");
  // The directory builds each atlas link at run time from the catalog it carries (resolveAtlasHref), so check the catalog entry.
  for (const { slug } of SEPARATED_ATLASES) assert.ok(hub.includes(`slug:"${slug}"`), `hub catalog lists /atlases/${slug}/`);
  const legacy = readFileSync(join(out, "legacy-workbench/index.html"), "utf8");
  assert.ok(legacy.includes('id="gui3-workbench" class="gui3-root g3af-frame"') && legacy.includes('src="../workbench/workbench.js"'));
  assert.ok(existsSync(join(out, "workbench-reviewer/index.html")));
  const index = JSON.parse(readFileSync(join(out, "content/index.json"), "utf8"));
  assert.ok(index.length >= 66, `${index.length} reviewer content items (the 66 legacy docs, specimens and receipts)`);
});

for (const engine of ENGINES) {
  test(`Suite Directory + 20 atlases + IDE layout views (${engine}): offline, Ctrl+K quick open, 0 axe violations`, { timeout: 480000 }, async () => {
    const browser = await playwright[engine].launch();
    const rows = [];
    try {
      for (const { route, name, ide } of ROUTES) {
        for (const width of WIDTHS) {
          const page = await browser.newPage({ viewport: { width, height: 900 } });
          const problems = [];
          page.on("pageerror", e => problems.push(`page error: ${e}`));
          page.on("console", m => { if (m.type() === "error") problems.push(`console error: ${m.text()}`); });
          page.on("request", q => { if (!q.url().startsWith(origin) && !q.url().startsWith("data:")) problems.push(`external request ${q.url()}`); });
          const res = await page.goto(`${origin}${BASE}${route}`);
          if (res.status() !== 200) problems.push(`HTTP ${res.status()}`);
          await page.waitForFunction(() => document.querySelectorAll(".g3af-frame *:not(style):not(script)").length > 5, null, { timeout: 15000 });
          if (route.startsWith("atlases/") && route !== "atlases/") {
            // Track 06 single-root contract: no wrapper nav bar under the root, title bar flush at the top, status bar at the bottom edge.
            const dom = await page.evaluate(() => ({
              wrappers: document.querySelectorAll("#gui3-workbench > div > nav").length,
              roots: document.querySelectorAll("#gui3-workbench").length,
              top: document.querySelector("header#workbench\\.parts\\.titlebar")?.getBoundingClientRect().top,
              bottom: document.querySelector("footer#workbench\\.parts\\.statusbar")?.getBoundingClientRect().bottom,
              vh: innerHeight,
            }));
            if (dom.wrappers !== 0) problems.push(`${dom.wrappers} #gui3-workbench > div > nav wrapper bars`);
            if (dom.roots !== 1) problems.push(`${dom.roots} #gui3-workbench roots`);
            if (dom.top !== undefined && Math.round(dom.top) !== 0) problems.push(`title bar top ${dom.top}`);
            if (dom.bottom !== undefined && Math.round(dom.bottom) !== dom.vh) problems.push(`status bar bottom ${dom.bottom} vs ${dom.vh}`);
          }
          if (ide) {
            const shape = await page.evaluate(() => ({
              sidebar: Boolean(document.getElementById("workbench.parts.sidebar")),
              groups: document.querySelectorAll(".editor-group-container").length,
              panelPanes: [...document.querySelectorAll('[id="workbench.parts.panel"] .monaco-pane-view > .pane')].map(p => Math.round(p.getBoundingClientRect().top)),
              code: document.body.innerText.includes("always_ff"),
              terminal: document.body.innerText.includes("validate_tokens.sh"),
            }));
            if (shape.sidebar !== (ide !== "collapsed")) problems.push(`IDE ${ide}: Side Bar shown is ${shape.sidebar}`);
            if (shape.groups !== (ide === "groups" ? 2 : 1)) problems.push(`IDE ${ide}: ${shape.groups} editor groups`);
            if (ide === "panel-split" && (shape.panelPanes.length !== 2 || shape.panelPanes[0] !== shape.panelPanes[1])) problems.push(`IDE split Panel: panes at tops ${shape.panelPanes.join(", ")}`);
            if (!shape.code || !shape.terminal) problems.push(`IDE ${ide}: code ${shape.code}, terminal ${shape.terminal}`);
            if (ide === "nested") {
              // N07 under the host rail: no second vertical rail, one view strip of 28 px buttons, and the
              // Activity Bar picks the family the strip belongs to.
              const strip = () => page.evaluate(() => {
                const row = document.querySelector(".gui3-ide-nested .gui3-nested-strip");
                return {
                  rails: document.querySelectorAll(".gui3-nested-primary").length,
                  strips: document.querySelectorAll(".gui3-nested-strip").length,
                  label: row?.getAttribute("aria-label") ?? "",
                  sizes: [...(row?.querySelectorAll(".gui3-nested-action") ?? [])].map(b => Math.round(b.getBoundingClientRect().height)),
                };
              });
              const first = await strip();
              if (first.rails !== 0) problems.push(`IDE nested: ${first.rails} extra vertical rails`);
              if (first.strips !== 1 || first.label !== "Explorer views") problems.push(`IDE nested: ${first.strips} strips, "${first.label}"`);
              if (!first.sizes.length || first.sizes.some(h => h !== 28)) problems.push(`IDE nested: strip buttons ${first.sizes.join(", ")} px high`);
              const run = page.locator('[id="workbench.parts.activitybar"] [aria-label^="Run and Debug"]').first();
              if (await run.count()) {
                await run.click();
                const after = await strip();
                if (after.label !== "Run and Debug views") problems.push(`IDE nested: Run and Debug opened "${after.label}"`);
                await page.locator('[id="workbench.parts.activitybar"] [aria-label^="Explorer"]').first().click();
              }
            }
          }
          const frames = await page.locator(".gui3-root.g3af-frame").count();
          if (frames !== 1) problems.push(`${frames} .gui3-root.g3af-frame mounts`);
          if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push("horizontal overflow");
          await page.keyboard.press("Control+k");
          try { await page.waitForSelector('[role="dialog"][aria-modal="true"]', { timeout: 3000 }); } catch { problems.push("Ctrl+K did not open the Quick Open dialog"); }
          await page.waitForFunction(() => document.activeElement?.closest('[role="dialog"]'), null, { timeout: 3000 }).catch(() => problems.push("Quick Open did not take focus"));
          await page.keyboard.press("Escape");
          try { await page.waitForSelector('[role="dialog"][aria-modal="true"]', { state: "detached", timeout: 3000 }); } catch { problems.push("Escape did not close Quick Open"); }
          await page.addScriptTag({ content: AXE });
          const violations = await page.evaluate(() => axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] }).then(r => r.violations.map(v => ({
            id: v.id,
            nodes: v.nodes.length,
            // the first few offending elements, with the contrast figures where axe gives them, so a CI log is enough to fix it
            where: v.nodes.slice(0, 4).map(n => { const d = n.any[0]?.data; const why = d?.contrastRatio ? `${d.fgColor} on ${d.bgColor} ${d.contrastRatio}:1` : (n.failureSummary ?? "").split("\n")[1]?.trim(); return n.target.join(" ") + (why ? ` (${why})` : ""); }),
          }))));
          const rules = violations.map(v => v.id);
          violations.forEach(v => problems.push(`axe violation ${v.id} x${v.nodes}: ${v.where.join(" | ")}`));
          if (route.startsWith("atlases/") && route !== "atlases/" && !ide && width === WIDTHS[WIDTHS.length - 1]) {
            // Every labeled Activity Bar item shows its whole word: none is cut off with an ellipsis in the 56 px tile.
            await page.goto(`${origin}${BASE}${route}?labels=1`);
            await page.waitForSelector(".activity-label", { timeout: 15000 }).catch(() => problems.push("no Activity Bar labels with ?labels=1"));
            const cut = await page.evaluate(() => [...document.querySelectorAll(".activity-label")].filter(e => e.scrollWidth > e.clientWidth).map(e => `"${e.textContent}" ${e.scrollWidth}px in ${e.clientWidth}px`));
            cut.forEach(c => problems.push(`Activity Bar label cut off: ${c}`));
            // A labeled item is a square tile; hover and selection fill only the icon chip, never a wide bar.
            const shape = await page.evaluate(() => [...document.querySelectorAll(".activity-item.labeled")].flatMap(e => {
              const r = e.getBoundingClientRect(); const chip = e.querySelector(".activity-chip")?.getBoundingClientRect();
              const bad = [];
              if (Math.round(r.width) !== Math.round(r.height)) bad.push(`tile ${Math.round(r.width)}x${Math.round(r.height)}`);
              if (!chip || Math.round(chip.width) !== Math.round(chip.height)) bad.push(`chip ${chip ? `${Math.round(chip.width)}x${Math.round(chip.height)}` : "missing"}`);
              return bad.map(b => `"${e.textContent}" ${b}`);
            }));
            shape.forEach(c => problems.push(`Activity Bar labeled item not square: ${c}`));
          }
          rows.push({ route: "/" + route, width, problems, axe_rules: rules });
          await page.close();
        }
      }
    } finally { await browser.close(); }
    receipt[engine] = { browser_version: playwright[engine].name(), checks: rows.length, passed: rows.filter(r => !r.problems.length).length, rows };
    const failed = rows.filter(r => r.problems.length);
    assert.deepEqual(failed, [], JSON.stringify(failed.slice(0, 3)));
  });

  test(`Atlas 03 Table (${engine}): fixed-cell bit manipulation across page resizes, inline dock toggle, slice ops, and RO protection`, { timeout: 120000 }, async () => {
    const browser = await playwright[engine].launch();
    try {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      const res = await page.goto(`${origin}${BASE}atlases/table/`);
      assert.equal(res.status(), 200);
      await page.waitForSelector(".ip-bitdock .ip-bitbtn", { timeout: 15000 });

      // 0. Verify sticky header does not subpixel-obscure row 0's 24x24 bit-manipulation trigger (WCAG 2.5.8 target-size).
      const row0Hit = await page.evaluate(() => {
        const th = document.querySelector('.ip-page[aria-label="Registers"] .ip-table thead th:nth-child(5)');
        const btn = document.querySelector('[aria-label="Toggle bit manipulation for LINK_CTRL_L0"]');
        const thRect = th.getBoundingClientRect();
        const btnRect = btn.getBoundingClientRect();
        return { thBottom: thRect.bottom, btnTop: btnRect.top, btnW: btnRect.width, btnH: btnRect.height };
      });
      assert.ok(row0Hit.btnW >= 24 && row0Hit.btnH >= 24, `row 0 bit button >= 24x24 (got ${row0Hit.btnW}x${row0Hit.btnH})`);
      assert.ok(row0Hit.thBottom <= row0Hit.btnTop + 0.01, `sticky th bottom (${row0Hit.thBottom}) must not overlap row 0 button top (${row0Hit.btnTop})`);

      // 1. Verify fixed square bit-cell geometry and power-of-two byte wrapping across wide, medium, and narrow page resizes.
      for (const [w, h] of [[1440, 900], [960, 720], [640, 600], [320, 900], [1440, 900]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.waitForTimeout(80);
        const metrics = await page.evaluate(() => {
          const btns = [...document.querySelectorAll(".ip-bitdock .ip-bitbtn")];
          const bytes = [...document.querySelectorAll(".ip-bitdock .ip-bitbyte")];
          const sizes = btns.map(b => {
            const r = b.getBoundingClientRect();
            return [Math.round(r.width), Math.round(r.height)];
          });
          const byteRowTops = new Set(bytes.map(b => Math.round(b.getBoundingClientRect().top / 4) * 4));
          return {
            btnCount: btns.length,
            byteCount: bytes.length,
            byteRows: byteRowTops.size,
            nonSquare: sizes.filter(([bw, bh]) => bw !== bh || bw < 24 || bw > 36),
            overflow: document.documentElement.scrollWidth > innerWidth + 1,
          };
        });
        assert.equal(metrics.btnCount, 32, `32 bit buttons at ${w}x${h}`);
        assert.equal(metrics.byteCount, 4, `4 byte slices at ${w}x${h}`);
        assert.deepEqual(metrics.nonSquare, [], `bit cells stay fixed square (no stretch/clip) at ${w}x${h}`);
        assert.ok([1, 2, 4].includes(metrics.byteRows), `power-of-two byte rows (1, 2 or 4, got ${metrics.byteRows}) at ${w}x${h}`);
        assert.equal(metrics.overflow, false, `no horizontal overflow at ${w}x${h}`);
      }

      // 2. Verify collapsing and re-opening bit manipulation updates table scroll viewport height via ResizeObserver.
      const scrollHeightWithDock = await page.evaluate(() => document.querySelector('.ip-page[aria-label="Registers"] > .ip-scroll')?.clientHeight ?? 0);
      await page.locator('[aria-label="Toggle bit manipulation panel (B)"]').click();
      assert.equal(await page.locator(".ip-bitdock").count(), 0, "toolbar Bits toggle collapses inline bit dock");
      const scrollHeightWithoutDock = await page.evaluate(() => document.querySelector('.ip-page[aria-label="Registers"] > .ip-scroll')?.clientHeight ?? 0);
      assert.ok(scrollHeightWithoutDock > scrollHeightWithDock, `table scroll viewport expands when dock closes (${scrollHeightWithoutDock} > ${scrollHeightWithDock})`);

      // Re-open via per-row bit manipulation trigger on FFE_TAP_CFG_L0 (row 1, RW, 0x041400AA).
      await page.locator('[aria-label="Toggle bit manipulation for FFE_TAP_CFG_L0"]').click();
      await page.waitForSelector(".ip-bitdock", { timeout: 5000 });
      assert.ok(await page.locator(".ip-bitdock").innerText().then(t => t.includes("FFE_TAP_CFG_L0") && t.includes("0x041400AA")));

      // 3. Toggle bit 0 (0 -> 1: 0x041400AA -> 0x041400AB) and invert ENABLE_MASK slice (0xAB -> 0x54: 0x04140054).
      await page.locator('.ip-bitdock .ip-bitbtn[data-bit="0"]').click();
      assert.ok(await page.locator(".ip-bitdock").innerText().then(t => t.includes("0x041400AB")), "toggling bit 0 updates register value to 0x041400AB");
      await page.locator('.ip-bitdock [aria-label^="Invert ENABLE_MASK"]').click();
      assert.ok(await page.locator(".ip-bitdock").innerText().then(t => t.includes("0x04140054")), "inverting ENABLE_MASK slice updates register value to 0x04140054");

      // 4. Selecting RO register DFE_LOOP_GAIN_L0 disables bit toggles and shows Read-only indicator.
      await page.locator('[aria-label="Toggle bit manipulation for DFE_LOOP_GAIN_L0"]').click();
      const roState = await page.evaluate(() => ({
        text: document.querySelector(".ip-bitdock")?.textContent ?? "",
        disabledCount: document.querySelectorAll(".ip-bitdock .ip-bitbtn:disabled").length,
      }));
      assert.ok(roState.text.includes("Read-only"), "RO register displays Read-only indicator");
      assert.equal(roState.disabledCount, 32, "all 32 bit toggles disabled on RO register");

      await page.close();
    } finally {
      await browser.close();
    }
  });
}
