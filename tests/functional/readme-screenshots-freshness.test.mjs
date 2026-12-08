// GUI3 v0.9.0 · README screenshot freshness and the GOV-COV-001 anti-stub visual gate.
//
// 1. Every README showcase image is a real 2x (1440 px) or 1x (960/320 px) PNG whose SHA-256 matches manifest.json,
//    and every planned capture is referenced once.
// 2. The manifest's recorded gate facts pass `gateViolations` for every shot.
// 3. Live gate: the offline Pages bundle is rebuilt and served, and headless Chromium re-runs each hero/forms/telemetry
//    shot's state setup and asserts real `.g3af-frame` chrome (35/48/320/280/22 px), rendered <svg>/<canvas> chart
//    marks, multi-column [role="gridcell"] cells, the retained 0x4000_00G0 draft and 0 legacy placeholder lists.
// 4. Deliberate faults: a placeholder-list page, a drifted frame and a chartless grid must each fail the same gate.
import assert from "node:assert/strict";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  GEOMETRY, INVALID_REGISTER_DRAFT, MANIFEST, SHOTS, buildShowcaseSite, collectGateFacts, gateViolations, pngInfo, readmeImages,
  runSetup, scaleFor, serveDir, sha256,
} from "../../tools/docs/update-readme-screenshots.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const require = createRequire(join(root, "package.json"));
const readme = readFileSync(join(root, "README.md"), "utf8");
const START = "<!-- gui3:readme-visual-showcase:start -->";
const END = "<!-- gui3:readme-visual-showcase:end -->";
const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));

test("README has one showcase block with a dark/light <picture> MasterDetail hero", () => {
  assert.equal(readme.split(START).length, 2, "exactly one start marker");
  assert.equal(readme.split(END).length, 2, "exactly one end marker");
  const block = readme.slice(readme.indexOf(START), readme.indexOf(END));
  assert.match(block, /<picture>/);
  assert.match(block, /<source media="\(prefers-color-scheme: dark\)" srcset="docs\/assets\/screenshots\/hero-masterdetail-dark-1440-chromium\.png">/);
  assert.match(block, /<source media="\(prefers-color-scheme: light\)" srcset="docs\/assets\/screenshots\/hero-masterdetail-light-1440-chromium\.png">/);
  for (const plate of ["(a)", "(b)", "(c)", "(d)", "(e)"]) assert.ok(block.includes(`**${plate}`), `plate ${plate} is shown`);
  assert.ok(block.includes(INVALID_REGISTER_DRAFT) && block.includes("Draft problems 1"));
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
  const hero = SHOTS.find(s => s.setup === "masterdetail" && s.width === 1440);
  const tele = SHOTS.find(s => s.setup === "telemetry" && s.width === 1440);
  const forms = SHOTS.find(s => s.setup === "register-draft" && s.kind === "atlas");
  const good = { ...manifest.gate[hero.file], text: "SYS_CORE_CLK_CTRL" };
  assert.deepEqual(gateViolations(hero, good), []);
  assert.ok(gateViolations(hero, { ...good, text: "Row 0\nRow 1\nRow 2" }).includes("STUB-PLACEHOLDER-TEXT"), "placeholder rows");
  assert.ok(gateViolations(hero, { ...good, text: "Series 0\nSeries 1\nSeries 2" }).includes("STUB-PLACEHOLDER-TEXT"), "placeholder series");
  assert.ok(gateViolations(hero, { ...good, chrome: { ...good.chrome, titlebar: 30 } }).includes("STUB-GEOMETRY-titlebar"), "drifted title bar");
  assert.ok(gateViolations(hero, { ...good, frames: 0 }).includes("STUB-NO-FRAME"), "missing AtlasFrame");
  assert.ok(gateViolations(hero, { ...good, svgPaths: 0 }).includes("STUB-CHART-PATHS"), "chart without paths");
  assert.ok(gateViolations(hero, { ...good, gridColumns: 1 }).includes("STUB-GRID-COLUMNS"), "single-column grid");
  const teleGood = { ...manifest.gate[tele.file], text: "" };
  assert.ok(gateViolations(tele, { ...teleGood, canvases: 0 }).includes("STUB-CHART-PATHS"), "telemetry without canvas");
  assert.ok(gateViolations(tele, { ...teleGood, selectedRows: 0, selectedSummary: 0 }).includes("STUB-MULTISELECT"), "grid without multi-select");
  const formsGood = { ...manifest.gate[forms.file], text: "" };
  assert.ok(gateViolations(forms, { ...formsGood, invalidValues: [] }).includes("STUB-DRAFT-RETENTION"), "dropped invalid draft");
  assert.ok(gateViolations(forms, { ...formsGood, status: "Draft problems 0" }).includes("STUB-DRAFT-BADGE"), "missing Draft problems badge");
});

test("live anti-stub gate: Chromium re-runs each plate's state setup on the offline Pages bundle", { timeout: 240_000 }, async () => {
  const { chromium } = require("playwright");
  const site = await buildShowcaseSite();
  const server = await serveDir(site);
  const browser = await chromium.launch();
  const external = [];
  const errors = [];
  try {
    const live = SHOTS.filter(s => s.engine === "chromium" && s.setup);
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
      if (shot.kind === "frame" || shot.kind === "atlas") {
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
