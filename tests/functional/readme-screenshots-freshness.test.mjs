// GUI3 v0.10.0 · README screenshot freshness and the GUI3-LAW-006 / GOV-COV-001 anti-stub visual gate.
//
// 1. Every README showcase image is a real 2x (1440 px) or 1x (960/320 px) PNG whose SHA-256 matches manifest.json,
//    and every planned capture is referenced once.
// 2. The manifest's recorded gate facts pass `gateViolations` for every shot.
// 3. Live gate: the offline Pages bundle is rebuilt and served, and headless Chromium re-opens each workbench deep link
//    and asserts the single `.g3af-frame` (35/48/320/280/22 px, 0 iframes), the deep-linked editor tab, the 23-package
//    explorer, the Icons Atlas glyph grid, rendered <svg>/<canvas> chart marks and multi-column [role="gridcell"] cells.
// 4. Deliberate faults: a placeholder list, a drifted frame, a wrong pane, an iframe and a chartless grid each fail.
import assert from "node:assert/strict";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  GEOMETRY, MANIFEST, SHOTS, buildShowcaseSite, collectGateFacts, gateViolations, pngInfo, readmeImages,
  runSetup, scaleFor, serveDir, sha256,
} from "../../tools/docs/update-readme-screenshots.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const require = createRequire(join(root, "package.json"));
const readme = readFileSync(join(root, "README.md"), "utf8");
const START = "<!-- gui3:readme-visual-showcase:start -->";
const END = "<!-- gui3:readme-visual-showcase:end -->";
const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));

test("README has one showcase block with a dark/light <picture> workbench hero and the LAW-006 plates", () => {
  assert.equal(readme.split(START).length, 2, "exactly one start marker");
  assert.equal(readme.split(END).length, 2, "exactly one end marker");
  const block = readme.slice(readme.indexOf(START), readme.indexOf(END));
  assert.match(block, /<picture>/);
  assert.match(block, /<source media="\(prefers-color-scheme: dark\)" srcset="docs\/assets\/screenshots\/workbench-dark-1440-chromium\.png">/);
  assert.match(block, /<source media="\(prefers-color-scheme: light\)" srcset="docs\/assets\/screenshots\/workbench-light-1440-chromium\.png">/);
  for (const plate of ["(a)", "(b)", "(c)", "(d)", "(e)"]) assert.ok(block.includes(`**${plate}`), `plate ${plate} is shown`);
  for (const name of ["icons-atlas", "table-charts", "workbench-reviewer"]) assert.ok(block.includes(name), `${name} plate`);
  assert.match(readme, /https:\/\/duongtu-codex\.github\.io\/Gui3-UIUX-Conventions\//);
});

test("every README image exists, is a valid PNG and matches its manifest digest", () => {
  const refs = readmeImages(readme);
  assert.equal(refs.length, SHOTS.length, "the README shows every planned capture once");
  for (const ref of refs) {
    assert.match(ref, /^docs\/assets\/screenshots\/[a-z0-9-]+\.png$/);
    const file = join(root, ref);
    assert.ok(existsSync(file), `${ref} is missing`);
    const buffer = readFileSync(file);
    const info = pngInfo(buffer);
    assert.ok(info.ok, `${ref} is not a valid PNG`);
    const name = ref.split("/").pop();
    assert.equal(manifest.files[name], sha256(buffer), `${ref} is stale: run npm run build:docs-and-screenshots`);
  }
});

test("captures match their planned viewport and HiDPI scale, across both engines and all four themes", () => {
  for (const shot of SHOTS) {
    const info = pngInfo(readFileSync(join(root, "docs/assets/screenshots", shot.file)));
    assert.equal(info.width, shot.width * scaleFor(shot), `${shot.file} width`);
    assert.equal(info.height, 900 * scaleFor(shot), `${shot.file} height`);
    assert.match(shot.file, new RegExp(`-${shot.theme}-${shot.width}-${shot.engine}\\.png$`));
  }
  assert.deepEqual(new Set(SHOTS.map(s => s.engine)), new Set(["chromium", "firefox"]));
  assert.deepEqual(new Set(SHOTS.map(s => s.theme)), new Set(["dark", "light", "hc-dark", "hc-light"]));
  assert.deepEqual(new Set(SHOTS.map(s => s.width)), new Set([1440, 960, 320]));
  assert.ok(SHOTS.filter(s => s.width === 1440).every(s => scaleFor(s) === 2), "1440 px captures are Retina (2x)");
});

test("the manifest records passing anti-stub gate facts for every capture", () => {
  for (const shot of SHOTS) {
    const facts = manifest.gate?.[shot.file];
    assert.ok(facts, `${shot.file} has gate facts`);
    assert.deepEqual(gateViolations(shot, { ...facts, text: "" }), [], `${shot.file} recorded gate facts`);
  }
});

test("GOV-COV-001 deliberate faults fail the anti-stub gate", () => {
  const hero = SHOTS.find(s => s.setup === "workbench" && s.width === 1440);
  const md = SHOTS.find(s => s.setup === "table-charts");
  const icons = SHOTS.find(s => s.setup === "icons");
  const good = { ...manifest.gate[hero.file], text: "@gui3/gallery" };
  assert.deepEqual(gateViolations(hero, good), []);
  assert.ok(gateViolations(hero, { ...good, text: "Row 0\nRow 1\nRow 2" }).includes("STUB-PLACEHOLDER-TEXT"), "placeholder rows");
  assert.ok(gateViolations(hero, { ...good, chrome: { ...good.chrome, titlebar: 30 } }).includes("STUB-GEOMETRY-titlebar"), "drifted title bar");
  assert.ok(gateViolations(hero, { ...good, frames: 0 }).includes("STUB-NO-FRAME"), "missing AtlasFrame");
  assert.ok(gateViolations(hero, { ...good, iframes: 1 }).includes("STUB-IFRAME"), "workbench inside an iframe");
  assert.ok(gateViolations(hero, { ...good, activeTab: "gui3-qa" }).includes("STUB-WRONG-PANE"), "deep link opened the wrong pane");
  assert.ok(gateViolations(hero, { ...good, theme: "light" }).includes("STUB-THEME"), "theme not applied");
  assert.ok(gateViolations(hero, { ...good, packages: 9 }).includes("STUB-EXPLORER"), "explorer missing packages");
  const mdGood = { ...manifest.gate[md.file], text: "" };
  assert.deepEqual(gateViolations(md, mdGood), []);
  assert.ok(gateViolations(md, { ...mdGood, svgPaths: 0, canvases: 0 }).includes("STUB-CHART-PATHS"), "chart without paths");
  assert.ok(gateViolations(md, { ...mdGood, gridColumns: 1 }).includes("STUB-GRID-COLUMNS"), "single-column grid");
  assert.ok(gateViolations(icons, { ...manifest.gate[icons.file], text: "", icons: 0 }).includes("STUB-ICON-GRID"), "empty icon atlas");
});

test("live anti-stub gate: Chromium re-runs each plate's state setup on the offline Pages bundle", { timeout: 240_000 }, async () => {
  const { chromium } = require("playwright");
  const site = await buildShowcaseSite();
  const server = await serveDir(site);
  const browser = await chromium.launch();
  const external = [];
  const errors = [];
  try {
    const live = SHOTS.filter(s => s.engine === "chromium");
    assert.ok(live.length >= 5);
    for (const shot of live) {
      const context = await browser.newContext({ viewport: { width: shot.width, height: 900 }, reducedMotion: "reduce" });
      await context.route("**/*", route => {
        const url = route.request().url();
        if (url.startsWith(server.origin) || url.startsWith("data:") || url.startsWith("blob:")) return route.continue();
        external.push(url);
        return route.abort();
      });
      const page = await context.newPage();
      page.on("pageerror", e => errors.push(`${shot.file}: ${e.message}`));
      page.on("console", m => { if (m.type() === "error") errors.push(`${shot.file}: ${m.text()}`); });
      await page.goto(`${server.origin}/${shot.path}`);
      await runSetup(page, shot);
      const facts = await page.evaluate(collectGateFacts);
      assert.deepEqual(gateViolations(shot, facts), [], `${shot.file} live gate`);
      if (shot.kind === "frame") {
        for (const [part, px] of Object.entries(GEOMETRY)) assert.equal(facts.chrome[part], px, `${shot.file} ${part}`);
      }
      // Deliberate fault on the live page: inject the legacy placeholder list and re-run the same gate.
      await page.evaluate(() => {
        const ul = document.createElement("ul");
        ul.innerHTML = "<li>Row 0</li><li>Row 1</li><li>Row 2</li>";
        document.body.append(ul);
      });
      const faulted = await page.evaluate(collectGateFacts);
      assert.ok(gateViolations(shot, faulted).includes("STUB-PLACEHOLDER-TEXT"), `${shot.file} detects an injected placeholder list`);
      await context.close();
    }
  } finally {
    await browser.close();
    await server.close();
    rmSync(site, { recursive: true, force: true });
  }
  assert.deepEqual(external, [], "0 external requests");
  assert.deepEqual(errors, [], "0 console or page errors");
});

test("pngInfo rejects empty and fake PNGs", () => {
  assert.equal(pngInfo(Buffer.alloc(0)).ok, false);
  assert.equal(pngInfo(Buffer.from("not a png at all, definitely not")).ok, false);
});
