#!/usr/bin/env node
// GUI3 v0.8.0 · README visual showcase screenshots (headless Chromium + Firefox, air-gapped).
//
//   npm run build:docs-and-screenshots            render every PNG, refresh docs/assets/screenshots/manifest.json
//   node tools/docs/update-readme-screenshots.mjs --check     exit 1 when a README image is missing from the plan
//   node tools/docs/update-readme-screenshots.mjs --only hero-workbench-dark-modern.png
//   node tools/docs/update-readme-screenshots.mjs --out .gui3-screenshots/readme   render-only check (verify:all): the
//        committed PNGs and manifest stay untouched, so a CI run never dirties the checkout it lands from
//
// It serves the live Component Atlas from 127.0.0.1 (component-atlas/qa/server.mjs), aborts every other request
// (counted: must be 0), opens one deterministic `#component=<id>&state=<id>&theme=<id>` route per shot, waits for
// fonts and the 35 px Title Bar + 22 px Status Bar, disables animations and the caret, and writes PNGs named
// <scope>-<theme>-<viewport>-<engine>.png. The manifest lists each file's SHA-256 so
// tests/functional/readme-screenshots-freshness.test.mjs (and the plugin's README showcase gate) can prove the
// README never points at stale captures.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = fileURLToPath(new URL("../../", import.meta.url));
const require = createRequire(join(repoRoot, "package.json"));
const atlasQa = join(repoRoot, "packages/gui3-atlas-framework/component-atlas/qa/");
const { formatRoute } = await import(pathToFileURL(join(repoRoot, "packages/gui3-atlas-framework/component-atlas/shell/router.mjs")).href);

export const SCREENSHOT_DIR = join(repoRoot, "docs/assets/screenshots");
export const MANIFEST = join(SCREENSHOT_DIR, "manifest.json");
const HEIGHT = 900;
const ROUTE_THEME = { "dark-modern": "dark", "light-modern": "light", "hc-dark": "hc-dark", "hc-light": "hc-light" };

// The 3x3 matrix + 2 hero captures embedded in README.md (one specimen route per row).
export const SHOTS = Object.freeze([
  { file: "hero-workbench-dark-modern.png", component: "data-grid", state: "multiselected", theme: "dark-modern", width: 1440, engine: "chromium" },
  { file: "hero-workbench-light-modern.png", component: "data-grid", state: "multiselected", theme: "light-modern", width: 1440, engine: "chromium" },
  { file: "workbench-bars-dark-modern-1440-chromium.png", component: "command-palette", state: "open", theme: "dark-modern", width: 1440, engine: "chromium" },
  { file: "workbench-bars-light-modern-1440-chromium.png", component: "command-palette", state: "open", theme: "light-modern", width: 1440, engine: "chromium" },
  { file: "workbench-bars-hc-dark-1440-firefox.png", component: "command-palette", state: "open", theme: "hc-dark", width: 1440, engine: "firefox" },
  { file: "engineering-forms-dark-modern-1440-chromium.png", component: "hex-address-field", state: "invalid-draft", theme: "dark-modern", width: 1440, engine: "chromium" },
  { file: "engineering-forms-light-modern-1440-chromium.png", component: "property-inspector", state: "invalid", theme: "light-modern", width: 1440, engine: "chromium" },
  { file: "engineering-forms-hc-light-960-firefox.png", component: "hex-address-field", state: "invalid-draft", theme: "hc-light", width: 960, engine: "firefox" },
  { file: "telemetry-charts-dark-modern-1440-chromium.png", component: "line-chart", state: "inspected", theme: "dark-modern", width: 1440, engine: "chromium" },
  { file: "telemetry-charts-light-modern-1440-chromium.png", component: "heatmap", state: "populated", theme: "light-modern", width: 1440, engine: "chromium" },
  { file: "telemetry-charts-hc-dark-320-firefox.png", component: "line-chart", state: "populated", theme: "hc-dark", width: 320, engine: "firefox" },
]);

export function sha256(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

// PNG signature + IHDR width/height (shared with the freshness test).
export function pngInfo(buffer) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (buffer.length < 33 || !buffer.subarray(0, 8).equals(signature) || buffer.toString("ascii", 12, 16) !== "IHDR") {
    return { ok: false, width: 0, height: 0 };
  }
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  return { ok: width > 0 && height > 0, width, height };
}

export function readmeImages(readme) {
  const start = readme.indexOf("<!-- gui3:readme-visual-showcase:start -->");
  const end = readme.indexOf("<!-- gui3:readme-visual-showcase:end -->");
  const block = start >= 0 && end > start ? readme.slice(start, end) : readme;
  const refs = new Set();
  for (const m of block.matchAll(/(?:srcset|src)="([^"]+\.png)"|!\[[^\]]*\]\(([^)\s]+\.png)\)/g)) refs.add(m[1] ?? m[2]);
  return [...refs];
}

async function capture(only, dir = SCREENSHOT_DIR) {
  const { chromium, firefox } = require("playwright");
  const { startAtlasServer } = await import(pathToFileURL(join(atlasQa, "server.mjs")).href);
  const server = await startAtlasServer({ port: 0 });
  mkdirSync(dir, { recursive: true });
  const engines = { chromium, firefox };
  const shots = SHOTS.filter(s => !only || only.includes(s.file));
  const external = [];
  try {
    for (const [engineName, type] of Object.entries(engines)) {
      const mine = shots.filter(s => s.engine === engineName);
      if (!mine.length) continue;
      const browser = await type.launch();
      try {
        for (const shot of mine) {
          const context = await browser.newContext({ viewport: { width: shot.width, height: HEIGHT }, deviceScaleFactor: 1, reducedMotion: "reduce", colorScheme: shot.theme.includes("light") ? "light" : "dark" });
          await context.route("**/*", route => {
            const url = route.request().url();
            if (url.startsWith(server.origin) || url.startsWith("data:")) return route.continue();
            external.push(url);
            return route.abort();
          });
          const page = await context.newPage();
          const hash = formatRoute({ component: shot.component, state: shot.state, theme: ROUTE_THEME[shot.theme] });
          await page.goto(`${server.origin}/shell/index.html${hash}`);
          await page.waitForSelector("section.atlas-component", { timeout: 20_000 });
          await page.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}" });
          await page.evaluate(() => document.fonts?.ready);
          await page.waitForTimeout(150);
          const buffer = await page.screenshot({ animations: "disabled" });
          if (!pngInfo(buffer).ok || pngInfo(buffer).width !== shot.width) throw new Error(`${shot.file}: invalid capture`);
          writeFileSync(join(dir, shot.file), buffer);
          console.error(`· ${engineName} ${shot.file} (${pngInfo(buffer).width}x${pngInfo(buffer).height})`);
          await context.close();
        }
      } finally {
        await browser.close();
      }
    }
  } finally {
    await server.close();
  }
  if (external.length) throw new Error(`external requests attempted: ${[...new Set(external)].slice(0, 5).join(", ")}`);
}

export function writeManifest() {
  const files = {};
  for (const shot of [...SHOTS].sort((a, b) => a.file.localeCompare(b.file))) {
    files[shot.file] = sha256(readFileSync(join(SCREENSHOT_DIR, shot.file)));
  }
  const doc = { schema: "gui3/readme-screenshots/v1", files };
  writeFileSync(MANIFEST, JSON.stringify(doc, null, 2) + "\n");
  return doc;
}

const isMain = process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;
if (isMain) {
  const argv = process.argv.slice(2);
  const readme = readFileSync(join(repoRoot, "README.md"), "utf8");
  const planned = new Set(SHOTS.map(s => `docs/assets/screenshots/${s.file}`));
  const unplanned = readmeImages(readme).filter(ref => !planned.has(ref));
  if (unplanned.length) {
    console.error(`README.md references images this tool does not render: ${unplanned.join(", ")}`);
    process.exit(1);
  }
  if (argv.includes("--check")) {
    console.log(JSON.stringify({ ok: true, shots: SHOTS.length }));
    process.exit(0);
  }
  const at = argv.indexOf("--only");
  const outAt = argv.indexOf("--out");
  const only = at >= 0 ? argv[at + 1].split(",") : null;
  if (outAt >= 0) {
    const dir = join(process.cwd(), argv[outAt + 1]);
    await capture(only, dir);
    console.log(JSON.stringify({ ok: true, shots: (only ?? SHOTS).length, dir: argv[outAt + 1], committed: "unchanged" }));
    process.exit(0);
  }
  await capture(only);
  const manifest = writeManifest();
  console.log(JSON.stringify({ ok: true, shots: Object.keys(manifest.files).length, dir: "docs/assets/screenshots" }));
}
