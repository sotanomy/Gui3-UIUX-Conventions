#!/usr/bin/env node
// GUI3 v0.9.0 · 2x HiDPI, state-exercised README showcase (headless Chromium + Firefox, air-gapped).
//
//   npm run build:docs-and-screenshots            render every PNG, refresh docs/assets/screenshots/manifest.json
//   node tools/docs/update-readme-screenshots.mjs --check     exit 1 when a README image is missing from the plan
//   node tools/docs/update-readme-screenshots.mjs --only hero-masterdetail-dark-1440-chromium.png
//   node tools/docs/update-readme-screenshots.mjs --out .gui3-screenshots/readme   render-only check (verify:all):
//        the committed PNGs and manifest stay untouched, so a CI run never dirties the checkout it lands from
//
// It builds the offline GitHub Pages bundle (tools/pages/build-pages-bundle.mjs) into a temporary directory, serves it
// from 127.0.0.1, aborts every other request (counted: must be 0) and opens one page per shot: the @gui3/patterns
// MasterDetail flagship (hero and the 50,000-sample telemetry plate), the React @gui3/atlas-framework Component Atlas,
// the Workbench Reviewer and the Container Atlas. Each shot runs its state `setup` (typing an invalid register draft,
// selecting rows, ...) BEFORE the capture, then collects GOV-COV-001 anti-stub facts (`.g3af-*` chrome geometry, chart
// <svg>/<canvas> marks, grid cell columns, legacy placeholder text) that the manifest records next to each SHA-256.
// 1440 px captures use deviceScaleFactor 2 (Retina); the 960 px and 320 px responsive captures use 1.
import { createHash } from "node:crypto";
import { createReadStream, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = fileURLToPath(new URL("../../", import.meta.url));
const require = createRequire(join(repoRoot, "package.json"));

export const SCREENSHOT_DIR = join(repoRoot, "docs/assets/screenshots");
export const MANIFEST = join(SCREENSHOT_DIR, "manifest.json");
export const THEMES = Object.freeze({ dark: "One Dark Pro", light: "GitHub Light Default", "hc-dark": "High Contrast Dark", "hc-light": "High Contrast Light" });
export const GEOMETRY = Object.freeze({ titlebar: 35, activitybar: 48, explorer: 320, inspector: 280, statusbar: 22 });
export const PLACEHOLDER_TEXT = Object.freeze(["Row 0\nRow 1\nRow 2", "Series 0\nSeries 1\nSeries 2", "Item 0\nItem 1\nItem 2"]);
export const INVALID_REGISTER_DRAFT = "0x4000_00G0";

const flagship = (theme, view) => `master-detail/index.html?theme=${theme}${view ? `&view=${view}` : ""}`;
const atlas = (component, state, theme) => `component-atlas/shell/index.html#component=${component}&state=${state}&theme=${theme}`;

// Plates (a)–(e) of the README; `kind` selects the anti-stub expectations. `width` 1440 captures at 2x.
export const SHOTS = Object.freeze([
  { file: "hero-masterdetail-dark-1440-chromium.png", plate: "hero", kind: "frame", path: flagship("dark"), theme: "dark", width: 1440, engine: "chromium", setup: "masterdetail" },
  { file: "hero-masterdetail-light-1440-chromium.png", plate: "hero", kind: "frame", path: flagship("light"), theme: "light", width: 1440, engine: "chromium", setup: "masterdetail" },
  { file: "hero-masterdetail-hc-dark-960-firefox.png", plate: "hero", kind: "responsive", path: flagship("hc-dark"), theme: "hc-dark", width: 960, engine: "firefox", setup: "masterdetail" },
  { file: "reviewer-contrast-light-1440-chromium.png", plate: "reviewer", kind: "external", path: "workbench-reviewer/contrast.html", theme: "light", width: 1440, engine: "chromium" },
  { file: "reviewer-geometry-dark-1440-firefox.png", plate: "reviewer", kind: "external", path: "workbench-reviewer/index.html", theme: "dark", width: 1440, engine: "firefox" },
  { file: "containers-nested-activity-light-1440-chromium.png", plate: "containers", kind: "external", path: "containers/GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0-alpha.5.html", theme: "light", width: 1440, engine: "chromium" },
  { file: "containers-workbench-light-1440-firefox.png", plate: "containers", kind: "external", path: "containers/GUI3-N07-Container-Atlas.html", theme: "light", width: 1440, engine: "firefox" },
  { file: "forms-register-editor-dark-1440-chromium.png", plate: "forms", kind: "atlas", path: atlas("hex-address-field", "invalid-draft", "dark"), theme: "dark", width: 1440, engine: "chromium", setup: "register-draft" },
  { file: "forms-register-editor-hc-light-1440-firefox.png", plate: "forms", kind: "atlas", path: atlas("hex-address-field", "invalid-draft", "hc-light"), theme: "hc-light", width: 1440, engine: "firefox", setup: "register-draft" },
  { file: "forms-register-editor-hc-dark-320-chromium.png", plate: "forms", kind: "responsive", path: atlas("hex-address-field", "invalid-draft", "hc-dark"), theme: "hc-dark", width: 320, engine: "chromium", setup: "register-draft" },
  { file: "telemetry-plate-light-1440-chromium.png", plate: "telemetry", kind: "frame", path: flagship("light", "telemetry"), theme: "light", width: 1440, engine: "chromium", setup: "telemetry" },
  { file: "telemetry-plate-hc-dark-1440-firefox.png", plate: "telemetry", kind: "frame", path: flagship("hc-dark", "telemetry"), theme: "hc-dark", width: 1440, engine: "firefox", setup: "telemetry" },
  { file: "telemetry-grid-hc-light-960-chromium.png", plate: "telemetry", kind: "atlas-responsive", path: atlas("data-grid", "multiselected", "hc-light"), theme: "hc-light", width: 960, engine: "chromium", setup: "grid" },
  { file: "telemetry-plate-dark-320-firefox.png", plate: "telemetry", kind: "responsive", path: flagship("dark", "telemetry"), theme: "dark", width: 320, engine: "firefox", setup: "telemetry" },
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

export const scaleFor = shot => (shot.width === 1440 ? 2 : 1);

export function readmeImages(readme) {
  const start = readme.indexOf("<!-- gui3:readme-visual-showcase:start -->");
  const end = readme.indexOf("<!-- gui3:readme-visual-showcase:end -->");
  const block = start >= 0 && end > start ? readme.slice(start, end) : readme;
  const refs = new Set();
  for (const m of block.matchAll(/(?:srcset|src)="([^"]+\.png)"|!\[[^\]]*\]\(([^)\s]+\.png)\)/g)) refs.add(m[1] ?? m[2]);
  return [...refs];
}

/** Runs in the page: the GOV-COV-001 anti-stub facts for the current document. */
export function collectGateFacts() {
  const size = name => {
    const r = document.querySelector(`.g3af-${name}`)?.getBoundingClientRect();
    return r && r.width > 0 && r.height > 0 ? { width: Math.round(r.width), height: Math.round(r.height) } : null;
  };
  const cells = [...document.querySelectorAll('[role="gridcell"]')];
  const columns = new Set(cells.map(c => c.dataset.columnId ?? c.getAttribute("aria-colindex") ?? String(c.cellIndex)).filter(Boolean));
  return {
    frames: document.querySelectorAll(".g3af-frame").length,
    chrome: { titlebar: size("titlebar")?.height ?? null, activitybar: size("activitybar")?.width ?? null, explorer: size("explorer")?.width ?? null,
      inspector: size("inspector")?.width ?? null, statusbar: size("statusbar")?.height ?? null },
    svgPaths: [...document.querySelectorAll("svg path")].filter(p => (p.getAttribute("d") ?? "").length > 8).length,
    canvases: [...document.querySelectorAll("canvas")].filter(c => c.width > 0 && c.height > 0).length,
    gridcells: cells.length,
    gridColumns: columns.size,
    selectedRows: document.querySelectorAll('[aria-selected="true"][data-row-id], tr[aria-selected="true"]').length,
    invalidFields: document.querySelectorAll('input[aria-invalid="true"]').length,
    invalidValues: [...document.querySelectorAll('input[aria-invalid="true"]')].map(i => i.value),
    status: document.querySelector('[data-bar-item="problems"]')?.textContent?.trim() ?? null,
    selectedSummary: Number(/\b(\d+) selected\b/.exec(document.body.innerText)?.[1] ?? 0),
    text: document.body.innerText,
  };
}

/** Anti-stub verdict for one shot's facts. Returns rule ids (empty = pass). Shared with the freshness test. */
export function gateViolations(shot, facts) {
  const out = [];
  for (const legacy of PLACEHOLDER_TEXT) if (facts.text.includes(legacy)) out.push("STUB-PLACEHOLDER-TEXT");
  if (/\b(?:Row|Series|Item) 0\b/.test(facts.text) && /\b(?:Row|Series|Item) 1\b/.test(facts.text)) out.push("STUB-PLACEHOLDER-TEXT");
  if (shot.kind === "frame" || shot.kind === "atlas") {
    if (facts.frames !== 1) out.push("STUB-NO-FRAME");
    for (const [part, px] of Object.entries(GEOMETRY)) if (facts.chrome[part] !== px) out.push(`STUB-GEOMETRY-${part}`);
  }
  // Below 960 px the compact DataGrid switches to its stacked card list, so grid columns are asserted from 960 px up.
  if ((shot.setup === "masterdetail" || shot.setup === "telemetry" || shot.setup === "grid") && shot.width >= 960) {
    if (facts.gridColumns < 3 || facts.gridcells < 6) out.push("STUB-GRID-COLUMNS");
  }
  if (shot.setup === "masterdetail" && facts.svgPaths < 3) out.push("STUB-CHART-PATHS");
  if (shot.setup === "telemetry" && (facts.canvases < 1 || facts.svgPaths + facts.canvases < 2)) out.push("STUB-CHART-PATHS");
  if ((shot.setup === "telemetry" || shot.setup === "grid") && facts.selectedRows < 2 && !(facts.selectedSummary >= 2)) out.push("STUB-MULTISELECT");
  if (shot.setup === "register-draft") {
    if (!facts.invalidValues.includes(INVALID_REGISTER_DRAFT)) out.push("STUB-DRAFT-RETENTION");
    if (shot.kind === "atlas" && !/Draft problems 1\b/.test(facts.status ?? "")) out.push("STUB-DRAFT-BADGE");
  }
  return [...new Set(out)];
}

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".txt": "text/plain" };

/** Static server for a built Pages directory (127.0.0.1, random port). */
export function serveDir(dir) {
  const server = createServer((req, res) => {
    let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (path.endsWith("/")) path += "index.html";
    const file = normalize(join(dir, path));
    if (!file.startsWith(dir) || !existsSync(file) || !statSync(file).isFile()) { res.writeHead(404).end("not found"); return; }
    res.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(res);
  });
  return new Promise(resolve => server.listen(0, "127.0.0.1", () => resolve({
    origin: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise(r => server.close(r)),
  })));
}

export async function buildShowcaseSite() {
  const dir = mkdtempSync(join(tmpdir(), "gui3-showcase-"));
  const { buildPages } = await import(pathToFileURL(join(repoRoot, "tools/pages/build-pages-bundle.mjs")).href);
  await buildPages(dir);
  return dir;
}

const settle = async page => {
  await page.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}" });
  await page.evaluate(() => document.fonts?.ready);
  await page.waitForTimeout(250);
};

/** State setup executed BEFORE each capture. */
export async function runSetup(page, shot) {
  if (shot.setup === "masterdetail" || shot.setup === "telemetry") {
    await page.waitForSelector('html[data-flagship-ready="true"]', { state: "attached", timeout: 30_000 });
    if (shot.width >= 960) await page.waitForSelector('[role="gridcell"]', { state: "attached", timeout: 30_000 });
    if (shot.setup === "telemetry") await page.waitForSelector("canvas", { state: "attached", timeout: 30_000 });
    else if (shot.width >= 960) await page.waitForSelector("svg path", { state: "attached", timeout: 30_000 });
  } else if (shot.kind === "atlas" || shot.kind === "atlas-responsive" || shot.setup === "register-draft" || shot.setup === "grid") {
    await page.waitForSelector('html[data-atlas-ready="true"]', { state: "attached", timeout: 30_000 });
    await page.waitForFunction(() => ![...document.querySelectorAll("[data-replay]")].some(n => n.dataset.replay === "pending"), null, { timeout: 15_000 }).catch(() => {});
  } else {
    await page.waitForLoadState("load");
  }
  if (shot.setup === "register-draft") {
    // The 8-bit register bank's CTRL register: type an invalid address draft, leave the field, then switch to the
    // React TSX tab and back so the capture proves the draft (and its Draft problems badge) survives a tab switch.
    const field = page.locator('[data-part="live-preview"] #reg-ctrl');
    await field.click();
    await field.fill(INVALID_REGISTER_DRAFT);
    await field.press("Tab");
    const tsx = page.getByRole("tab", { name: /React TSX/ });
    if (await tsx.count()) {
      await tsx.first().click();
      await page.getByRole("tab", { name: /Live preview/ }).first().click();
      await page.waitForSelector('[data-part="live-preview"] #reg-ctrl');
    }
    await page.waitForFunction(v => [...document.querySelectorAll('input[aria-invalid="true"]')].some(i => i.value === v), INVALID_REGISTER_DRAFT, { timeout: 10_000 });
  }
  await settle(page);
}

async function capture(only, dir = SCREENSHOT_DIR) {
  const { chromium, firefox } = require("playwright");
  const site = await buildShowcaseSite();
  const server = await serveDir(site);
  mkdirSync(dir, { recursive: true });
  const shots = SHOTS.filter(s => !only || only.includes(s.file));
  const external = [];
  const errors = [];
  const gates = {};
  try {
    for (const [engineName, type] of Object.entries({ chromium, firefox })) {
      const mine = shots.filter(s => s.engine === engineName);
      if (!mine.length) continue;
      const browser = await type.launch();
      try {
        for (const shot of mine) {
          const context = await browser.newContext({ viewport: { width: shot.width, height: 900 }, deviceScaleFactor: scaleFor(shot),
            reducedMotion: "reduce", colorScheme: shot.theme.includes("light") ? "light" : "dark" });
          await context.route("**/*", route => {
            const url = route.request().url();
            if (url.startsWith(server.origin) || url.startsWith("data:") || url.startsWith("blob:")) return route.continue();
            external.push(url);
            return route.abort();
          });
          const page = await context.newPage();
          page.on("pageerror", e => errors.push(`${shot.file}: ${e.message}`));
          await page.goto(`${server.origin}/${shot.path}`);
          await runSetup(page, shot);
          const facts = await page.evaluate(collectGateFacts);
          const violations = gateViolations(shot, facts);
          if (violations.length) throw new Error(`${shot.file}: GOV-COV-001 anti-stub gate failed: ${violations.join(", ")}`);
          const buffer = await page.screenshot({ animations: "disabled" });
          const info = pngInfo(buffer);
          if (!info.ok || info.width !== shot.width * scaleFor(shot)) throw new Error(`${shot.file}: invalid capture ${info.width}x${info.height}`);
          writeFileSync(join(dir, shot.file), buffer);
          const { text, ...kept } = facts;
          gates[shot.file] = { ...kept, scale: scaleFor(shot), theme: THEMES[shot.theme], engine: engineName, browser: browser.version() };
          console.error(`· ${engineName} ${shot.file} (${info.width}x${info.height}, ${violations.length} gate violations)`);
          await context.close();
        }
      } finally {
        await browser.close();
      }
    }
  } finally {
    await server.close();
    rmSync(site, { recursive: true, force: true });
  }
  if (external.length) throw new Error(`external requests attempted: ${[...new Set(external)].slice(0, 5).join(", ")}`);
  if (errors.length) throw new Error(`page errors: ${errors.slice(0, 5).join(" | ")}`);
  return gates;
}

export function writeManifest(gates) {
  const files = {};
  for (const shot of [...SHOTS].sort((a, b) => a.file.localeCompare(b.file))) {
    files[shot.file] = sha256(readFileSync(join(SCREENSHOT_DIR, shot.file)));
  }
  const previous = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")).gate ?? {} : {};
  const gate = Object.fromEntries(Object.keys(files).map(f => [f, gates[f] ?? previous[f]]).filter(([, v]) => v));
  const doc = { schema: "gui3/readme-screenshots/v2", device_scale_factor: { 1440: 2, 960: 1, 320: 1 }, files, gate };
  writeFileSync(MANIFEST, JSON.stringify(doc, null, 2) + "\n");
  return doc;
}

const isMain = process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;
if (isMain) {
  const argv = process.argv.slice(2);
  const readme = readFileSync(join(repoRoot, "README.md"), "utf8");
  const planned = new Set(SHOTS.map(s => `docs/assets/screenshots/${s.file}`));
  const unplanned = readmeImages(readme).filter(ref => !planned.has(ref));
  if (unplanned.length && !argv.includes("--allow-unplanned")) {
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
  const gates = await capture(only);
  const manifest = writeManifest(gates);
  console.log(JSON.stringify({ ok: true, shots: Object.keys(manifest.files).length, dir: "docs/assets/screenshots" }));
}
