#!/usr/bin/env node
// GUI3 v0.7.0 · Real two-engine UI/UX run: headless Chromium and Firefox (Playwright), air-gapped.
//
//   npm run verify:playwright-two-engine            run everything, write receipts/, fail on any violation
//   node tools/qa/run-two-engine-uiux-and-screenshots.mjs --verify [--shots evidence|full|none]
//        [--engines chromium,firefox] [--receipts DIR] [--screenshots DIR] [--scope v0.7.0]
//        [--component ID] [--state ID]
//
// Environment (the central hub and the Issue workflow set these): GH_MULTIAGENT_SCREENSHOT_DIR,
// GH_MULTIAGENT_RECEIPT_OUT (receipt directory), GH_MULTIAGENT_COMPONENT, GH_MULTIAGENT_STATE, GH_MULTIAGENT_SCOPE.
//
// What it does, per engine:
//   1. Serves the Component Atlas shell from 127.0.0.1 and aborts every other request (counted, must be 0).
//   2. Sweeps 4 themes x 320/960/1440 CSS px over all 16 components with axe-core (WCAG 2.0/2.1/2.2 A + AA),
//      checks horizontal overflow and the 35/22 px bar geometry, and runs axe on all 50 state routes.
//   3. Runs the five interactive DOM journeys (component-atlas/qa/journeys.mjs).
//   4. Captures cropped component PNGs and full-viewport PNGs named
//      <component>-<state>-<theme>-<viewport>-<engine>.png with SHA-256 digests.
// Token contrast: every text/background token pair the shell paints, resolved by each engine per theme.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = fileURLToPath(new URL("../../", import.meta.url));
const require = createRequire(join(repoRoot, "package.json"));
const atlasQa = join(repoRoot, "packages/gui3-atlas-framework/component-atlas/qa/");
const { startAtlasServer } = await import(pathToFileURL(join(atlasQa, "server.mjs")).href);
const { runJourneys, JOURNEY_IDS } = await import(pathToFileURL(join(atlasQa, "journeys.mjs")).href);
const { records } = await import(pathToFileURL(join(repoRoot, "packages/gui3-atlas-framework/component-atlas/shell/registry.mjs")).href);
const { formatRoute, idKey } = await import(pathToFileURL(join(repoRoot, "packages/gui3-atlas-framework/component-atlas/shell/router.mjs")).href);

export const THEMES = Object.freeze({ "dark-modern": "dark", "light-modern": "light", "high-contrast-dark": "hc-dark", "high-contrast-light": "hc-light" });
export const VIEWPORTS = Object.freeze([320, 960, 1440]);
export const ENGINES = Object.freeze(["chromium", "firefox"]);
export const AXE_TAGS = Object.freeze(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]);
const HEIGHT = 900;

// Text/background token pairs the shell paints (component-atlas/shell/shell.css).
export const TOKEN_PAIRS = Object.freeze([
  ["editor", "--gui3-editor-fg", "--gui3-editor-bg"],
  ["sidebar", "--gui3-sidebar-fg", "--gui3-sidebar-bg"],
  ["link-on-sidebar", "--gui3-link-fg", "--gui3-sidebar-bg"],
  ["link-on-editor", "--gui3-link-fg", "--gui3-editor-bg"],
  ["title-bar", "--gui3-title-fg", "--gui3-title-bg"],
  ["status-bar", "--gui3-status-fg", "--gui3-status-bg"],
  ["widget", "--gui3-widget-fg", "--gui3-widget-bg"],
  ["input", "--gui3-input-fg", "--gui3-input-bg"],
  ["button", "--gui3-button-fg", "--gui3-button-bg"],
  ["selection", "--gui3-selection-fg", "--gui3-selection-bg"],
  ["tab-active", "--gui3-tab-active-fg", "--gui3-tab-active-bg"],
  ["tab-inactive", "--gui3-tab-inactive-fg", "--gui3-tab-inactive-bg"],
  ["error-on-editor", "--gui3-error-fg", "--gui3-editor-bg"],
]);

export function parseArgs(argv, env = process.env) {
  const value = (flag, fallback) => { const at = argv.indexOf(flag); return at >= 0 ? argv[at + 1] : fallback; };
  const scope = value("--scope", env.GH_MULTIAGENT_SCOPE || "v0.7.0");
  return {
    verify: argv.includes("--verify"),
    shots: value("--shots", "evidence"),
    engines: value("--engines", ENGINES.join(",")).split(",").map(s => s.trim()).filter(Boolean),
    receipts: resolve(value("--receipts", env.GH_MULTIAGENT_RECEIPT_OUT || join(repoRoot, "receipts"))),
    screenshots: resolve(value("--screenshots", env.GH_MULTIAGENT_SCREENSHOT_DIR || join(repoRoot, ".gui3-screenshots"))),
    scope,
    component: value("--component", env.GH_MULTIAGENT_COMPONENT || null),
    state: value("--state", env.GH_MULTIAGENT_STATE || null),
    journeys: !argv.includes("--no-journeys"),
    release: value("--release", "v" + JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8")).version),
  };
}

// WCAG 2.x relative luminance and contrast ratio for "rgb(...)"/"rgba(...)" strings.
export function parseColor(text) {
  const match = String(text).match(/rgba?\(([^)]+)\)/);
  if (!match) return null;
  const [r, g, b, a = 1] = match[1].split(/[ ,/]+/).filter(Boolean).map(Number);
  return { r, g, b, a };
}
export function luminance({ r, g, b }) {
  const channel = v => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}
export function blend(fg, bg) {
  const a = fg.a ?? 1;
  return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 };
}
export function contrast(fgText, bgText) {
  const bg = parseColor(bgText);
  const fg = parseColor(fgText);
  if (!fg || !bg) return null;
  const solid = blend(fg, bg);
  const [hi, lo] = [luminance(solid), luminance(bg)].sort((x, y) => y - x);
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}

const sha256 = buffer => createHash("sha256").update(buffer).digest("hex");

async function open(page, origin, hash) {
  await page.goto(`${origin}/shell/index.html${hash}`);
  await page.locator("html[data-atlas-ready='true']").waitFor();
}

async function injectAxe(page) {
  const source = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
  await page.addScriptTag({ content: source });
}

async function axeRun(page) {
  return page.evaluate(async tags => {
    const result = await window.axe.run(document, { runOnly: { type: "tag", values: tags }, resultTypes: ["violations"] });
    return result.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, targets: v.nodes.slice(0, 3).map(n => n.target.join(" ")), help: v.help }));
  }, AXE_TAGS);
}

async function tokenProfiles(page, origin, engine) {
  const profiles = [];
  for (const [themeName, theme] of Object.entries(THEMES)) {
    await open(page, origin, formatRoute({ component: records[0].id, theme }));
    const resolved = await page.evaluate(pairs => pairs.map(([id, fg, bg]) => {
      const probe = document.createElement("div");
      probe.style.color = `var(${fg})`;
      probe.style.backgroundColor = `var(${bg})`;
      document.body.append(probe);
      const style = getComputedStyle(probe);
      const out = { id, fg, bg, fgValue: style.color, bgValue: style.backgroundColor };
      probe.remove();
      if (out.bgValue === "rgba(0, 0, 0, 0)") out.bgValue = getComputedStyle(document.body).backgroundColor;
      return out;
    }), TOKEN_PAIRS);
    for (const pair of resolved) {
      const ratio = contrast(pair.fgValue, pair.bgValue);
      profiles.push({ engine, theme: themeName, pair: pair.id, fg_token: pair.fg, bg_token: pair.bg, fg: pair.fgValue, bg: pair.bgValue, ratio, required: 4.5, pass: ratio !== null && ratio >= 4.5 });
    }
  }
  return profiles;
}

function shotTargets(options) {
  const only = records.filter(record => options.component === null || idKey(record.id) === options.component);
  if (options.shots === "none") return [];
  const targets = [];
  for (const record of only) {
    const states = options.state !== null ? record.states.filter(state => idKey(state.id) === options.state) : options.shots === "full" ? record.states : [record.states[0]];
    for (const state of states) {
      if (options.shots === "full" || options.component !== null) {
        for (const theme of Object.keys(THEMES)) for (const width of VIEWPORTS) targets.push({ record, state, theme, width, crop: true });
      } else {
        targets.push({ record, state, theme: "dark-modern", width: 1440, crop: true });
      }
    }
  }
  if (options.shots === "evidence" && options.component === null) {
    const grid = records.find(record => record.exportName === "DataGrid");
    for (const theme of Object.keys(THEMES)) for (const width of VIEWPORTS) targets.push({ record: grid, state: grid.states[1], theme, width, crop: false });
  }
  return targets;
}

async function runEngine(playwright, engineName, server, options) {
  const engine = playwright[engineName];
  const browser = await engine.launch();
  const version = browser.version();
  const external = [];
  const errors = [];
  const route = async context => {
    await context.route("**/*", r => {
      const url = new URL(r.request().url());
      if (url.protocol === "data:" || url.protocol === "blob:" || url.hostname === "127.0.0.1") return r.continue();
      external.push(url.href);
      return r.abort();
    });
  };
  const report = { engine: engineName, browser_version: version, user_agent: null, sweeps: [], state_axe: [], tokens: [], journeys: [], screenshots: [] };
  try {
    // Sweep: 4 themes x 3 viewports x 16 components.
    for (const width of VIEWPORTS) {
      const context = await browser.newContext({ viewport: { width, height: HEIGHT } });
      await route(context);
      const page = await context.newPage();
      page.on("pageerror", error => errors.push(error.message));
      report.user_agent ??= await page.evaluate(() => navigator.userAgent);
      for (const [themeName, theme] of Object.entries(THEMES)) {
        const sweep = { theme: themeName, viewport_px: width, routes: 0, axe_violations: 0, overflow: [], geometry: [], violations: [] };
        for (const record of records) {
          await open(page, server.origin, formatRoute({ component: record.id, theme }));
          await injectAxe(page);
          const violations = await axeRun(page);
          sweep.routes += 1;
          sweep.axe_violations += violations.length;
          for (const v of violations) sweep.violations.push({ component: idKey(record.id), ...v });
          const layout = await page.evaluate(() => ({
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            title: Math.round(document.querySelector(".atlas-titlebar")?.getBoundingClientRect().height ?? 0),
            status: Math.round(document.querySelector(".atlas-statusbar")?.getBoundingClientRect().height ?? 0),
          }));
          if (layout.overflow > 0) sweep.overflow.push({ component: idKey(record.id), px: layout.overflow });
          if (layout.title !== 35 || layout.status !== 22) sweep.geometry.push({ component: idKey(record.id), ...layout });
        }
        sweep.pass = sweep.axe_violations === 0 && sweep.overflow.length === 0 && sweep.geometry.length === 0;
        report.sweeps.push(sweep);
      }
      if (width === 1440) {
        // axe on every one of the 50 state routes (dark-modern) and the token contrast profiles.
        for (const record of records) for (const state of record.states) {
          await open(page, server.origin, formatRoute({ component: record.id, state: state.id, theme: "dark" }));
          await injectAxe(page);
          const violations = await axeRun(page);
          report.state_axe.push({ component: idKey(record.id), state: idKey(state.id), violations: violations.length, details: violations });
        }
        report.tokens = await tokenProfiles(page, server.origin, engineName);
      }
      await context.close();
    }
    if (options.journeys) {
      const context = await browser.newContext({ viewport: { width: 1440, height: HEIGHT } });
      const result = await runJourneys(context, server.origin);
      report.journeys = result.journeys;
      external.push(...result.external);
      errors.push(...result.errors);
      await context.close();
    }
    // Screenshots.
    const dir = join(options.screenshots, "screenshots", options.scope);
    mkdirSync(dir, { recursive: true });
    for (const width of VIEWPORTS) {
      const targets = shotTargets(options).filter(t => t.width === width);
      if (!targets.length) continue;
      const context = await browser.newContext({ viewport: { width, height: HEIGHT }, deviceScaleFactor: 1 });
      await route(context);
      const page = await context.newPage();
      for (const target of targets) {
        await open(page, server.origin, formatRoute({ component: target.record.id, state: target.state.id, theme: THEMES[target.theme] }));
        const name = `${idKey(target.record.id)}-${idKey(target.state.id)}-${target.theme}-${width}-${engineName}.png`;
        const file = join(dir, name);
        const buffer = target.crop
          ? await page.locator("section.atlas-component").screenshot({ path: file, animations: "disabled" })
          : await page.screenshot({ path: file, animations: "disabled" });
        report.screenshots.push({
          component: idKey(target.record.id), state: idKey(target.state.id), engine: engineName, theme: target.theme, viewport_px: width,
          kind: target.crop ? "component" : "viewport", sha256: sha256(buffer), bytes: buffer.length,
          ai_context_path: `screenshots/${options.scope}/${name}`, file: relative(repoRoot, file),
        });
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }
  report.external_network_requests = external.length;
  report.external_urls = [...new Set(external)].slice(0, 20);
  report.page_errors = errors;
  return report;
}

export function buildReceipts(engineReports, options, startedAt) {
  const axeViolations = engineReports.reduce((n, r) => n + r.sweeps.reduce((m, s) => m + s.axe_violations, 0) + r.state_axe.reduce((m, s) => m + s.violations, 0), 0);
  const external = engineReports.reduce((n, r) => n + r.external_network_requests, 0);
  const overflow = engineReports.reduce((n, r) => n + r.sweeps.reduce((m, s) => m + s.overflow.length, 0), 0);
  const geometry = engineReports.reduce((n, r) => n + r.sweeps.reduce((m, s) => m + s.geometry.length, 0), 0);
  const pageErrors = engineReports.reduce((n, r) => n + r.page_errors.length, 0);
  const journeys = Object.fromEntries(JOURNEY_IDS.map(id => {
    const runs = engineReports.map(r => r.journeys.find(j => j.id === id)).filter(Boolean);
    return [id, options.journeys ? (runs.length === engineReports.length && runs.every(j => j.status === "PASS") ? "PASS" : "FAIL") : "SKIPPED"];
  }));
  const journeyDetail = Object.fromEntries(engineReports.map(r => [r.engine, r.journeys.map(j => ({ id: j.id, status: j.status, checks: j.checks, failures: j.failures }))]));
  const engines = Object.fromEntries(engineReports.map(r => [r.engine, {
    browser_version: r.browser_version, browser_major: Number.parseInt(r.browser_version, 10), user_agent: r.user_agent,
    external_network_requests: r.external_network_requests, axe_violations: r.sweeps.reduce((m, s) => m + s.axe_violations, 0) + r.state_axe.reduce((m, s) => m + s.violations, 0),
    sweeps: r.sweeps.map(s => ({ theme: s.theme, viewport_px: s.viewport_px, routes: s.routes, axe_violations: s.axe_violations, overflow: s.overflow, geometry: s.geometry, violations: s.violations, pass: s.pass })),
    state_routes_axe: { routes: r.state_axe.length, violations: r.state_axe.reduce((m, s) => m + s.violations, 0), failing: r.state_axe.filter(s => s.violations > 0) },
    page_errors: r.page_errors,
  }]));
  const screenshots = engineReports.flatMap(r => r.screenshots);
  const allEngines = ENGINES.every(name => engines[name]);
  const pass = allEngines && axeViolations === 0 && external === 0 && overflow === 0 && geometry === 0 && pageErrors === 0 &&
    Object.values(journeys).every(v => v === "PASS") && screenshots.length >= 4;
  const playwright = {
    schema: "gui3/playwright-two-engine-receipt/v2",
    release: options.release,
    status: pass ? "PASS" : "FAIL",
    execution_mode: "real-headless-browsers",
    mocked: false,
    generated_at: startedAt,
    runner: "tools/qa/run-two-engine-uiux-and-screenshots.mjs",
    node: process.version,
    playwright_version: require("playwright/package.json").version,
    axe_core_version: require("axe-core/package.json").version,
    axe_tags: AXE_TAGS,
    external_network_requests: external,
    axe_violations: axeViolations,
    horizontal_overflow: overflow,
    bar_geometry_failures: geometry,
    themes_verified: Object.keys(THEMES),
    theme_route_ids: THEMES,
    viewports_css_px: VIEWPORTS,
    components: records.length,
    state_routes: records.reduce((n, r) => n + r.states.length, 0),
    engines,
    dom_journeys: journeys,
    dom_journey_detail: journeyDetail,
    screenshot_scope: options.scope,
    screenshots,
  };
  const profiles = engineReports.flatMap(r => r.tokens);
  const token = {
    schema: "gui3/token-contrast-receipt/v2",
    release: options.release,
    status: profiles.length >= 16 && profiles.every(p => p.pass) ? "PASS" : "FAIL",
    execution_mode: "real-headless-browsers",
    mocked: false,
    generated_at: startedAt,
    standard: "WCAG 2.2 AA text contrast (4.5:1), colors resolved by each engine from @gui3/tokens dist/tokens.css",
    engines: engineReports.map(r => ({ engine: r.engine, browser_version: r.browser_version })),
    themes_verified: Object.keys(THEMES),
    pairs: TOKEN_PAIRS.map(([id, fg, bg]) => ({ id, fg, bg })),
    profiles_checked: profiles.length,
    wcag_aa_failures: profiles.filter(p => !p.pass).length,
    min_ratio: profiles.reduce((m, p) => Math.min(m, p.ratio ?? 0), Infinity),
    profiles,
  };
  return { playwright, token };
}

export async function main(argv = process.argv.slice(2)) {
  const options = parseArgs(argv);
  const startedAt = new Date().toISOString();
  const playwright = require("playwright");
  const server = await startAtlasServer();
  const reports = [];
  try {
    for (const engine of options.engines) {
      console.error(`· ${engine}: sweeping 4 themes x ${VIEWPORTS.join("/")} px, journeys and screenshots`);
      reports.push(await runEngine(playwright, engine, server, options));
    }
  } finally {
    await server.close();
  }
  const { playwright: receipt, token } = buildReceipts(reports, options, startedAt);
  mkdirSync(options.receipts, { recursive: true });
  const tag = options.release;
  const files = { playwright: join(options.receipts, `playwright-two-engine-${tag}.json`), token: join(options.receipts, `token-contrast-${tag}.json`) };
  writeFileSync(files.playwright, JSON.stringify(receipt, null, 2) + "\n");
  writeFileSync(files.token, JSON.stringify(token, null, 2) + "\n");
  const lines = [
    `two-engine UI/UX ${receipt.status} · ${Object.entries(receipt.engines).map(([e, v]) => `${e} ${v.browser_version}`).join(" · ")}`,
    `  axe violations ${receipt.axe_violations} · external requests ${receipt.external_network_requests} · overflow ${receipt.horizontal_overflow} · bar geometry ${receipt.bar_geometry_failures}`,
    `  journeys ${Object.entries(receipt.dom_journeys).map(([k, v]) => `${k}=${v}`).join(" ")}`,
    `  screenshots ${receipt.screenshots.length} in ${relative(repoRoot, join(options.screenshots, "screenshots", options.scope)) || "."}`,
    `token contrast ${token.status} · ${token.profiles_checked} profiles · ${token.wcag_aa_failures} AA failures · min ${token.min_ratio}:1`,
    `receipts: ${relative(repoRoot, files.playwright)}, ${relative(repoRoot, files.token)}`,
  ];
  console.log(lines.join("\n"));
  if (receipt.status !== "PASS" || token.status !== "PASS") {
    for (const [engine, data] of Object.entries(receipt.engines)) {
      for (const sweep of data.sweeps.filter(s => !s.pass)) console.error(`${engine} ${sweep.theme} ${sweep.viewport_px}px: ${JSON.stringify({ violations: sweep.violations.slice(0, 5), overflow: sweep.overflow, geometry: sweep.geometry })}`);
      for (const s of data.state_routes_axe.failing.slice(0, 5)) console.error(`${engine} ${s.component}/${s.state}: ${JSON.stringify(s.details)}`);
      if (data.page_errors.length) console.error(`${engine} page errors: ${data.page_errors.slice(0, 5).join(" | ")}`);
    }
    for (const [engine, list] of Object.entries(receipt.dom_journey_detail)) for (const j of list.filter(j => j.status !== "PASS")) console.error(`${engine} ${j.id}: ${j.failures.slice(0, 5).join(" | ")}`);
    for (const p of token.profiles.filter(p => !p.pass)) console.error(`token ${p.engine} ${p.theme} ${p.pair}: ${p.ratio}:1 (${p.fg} on ${p.bg})`);
    if (options.verify) process.exitCode = 1;
  }
  return { receipt, token, files };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  main().catch(error => { console.error(error.stack ?? error); process.exitCode = 1; });
}
