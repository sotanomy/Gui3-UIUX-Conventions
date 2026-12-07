#!/usr/bin/env node
// GUI3 v0.6.0 · Cone D · offline two-engine preflight harness.
//
// Renders the Component Atlas workbench layout (editor + inspector + all 50 `#component=<id>&state=<id>` routes) with
// page.setContent, so nothing is fetched: every request is intercepted, counted and aborted, and the harness fails on
// any external HTTP request. It checks four themes and three widths in each engine that the environment provides
// (Chromium and Firefox through the pre-installed Playwright). A missing engine is recorded as unavailable, never as
// a pass or a failure; every check in an available engine must pass (zero regressions).
//
//   node qa/03-preflight-harness.mjs [--write-receipts DIR] [--json]
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { records } from "../component-atlas/shell/registry.mjs";
import { formatRoute } from "../component-atlas/shell/router.mjs";

export const RELEASE = "v0.6.0";
export const ENGINES = Object.freeze(["chromium", "firefox"]);
export const WIDTHS = Object.freeze([320, 960, 1440]);
export const BREAKPOINT = 720; // inspector beside the editor at >= 720 CSS px, below it when narrower
export const THEMES = Object.freeze({
  "github-light-default": { label: "GitHub Light Default", kind: "light", tokens: {
    "--vscode-editor-background": "#ffffff", "--vscode-foreground": "#1f2328", "--vscode-focusBorder": "#0969da",
    "--vscode-button-background": "#1f883d", "--vscode-button-foreground": "#ffffff", "--vscode-input-background": "#ffffff",
    "--vscode-input-foreground": "#1f2328", "--vscode-sideBar-background": "#f6f8fa", "--vscode-sideBar-foreground": "#1f2328",
    "--vscode-errorForeground": "#d1242f" } },
  "one-dark-pro": { label: "One Dark Pro", kind: "dark", tokens: {
    "--vscode-editor-background": "#282c34", "--vscode-foreground": "#abb2bf", "--vscode-focusBorder": "#528bff",
    "--vscode-button-background": "#404754", "--vscode-button-foreground": "#ffffff", "--vscode-input-background": "#1d1f23",
    "--vscode-input-foreground": "#abb2bf", "--vscode-sideBar-background": "#21252b", "--vscode-sideBar-foreground": "#abb2bf",
    "--vscode-errorForeground": "#e06c75" } },
  "hc-light": { label: "High Contrast Light", kind: "hc-light", tokens: {
    "--vscode-editor-background": "#ffffff", "--vscode-foreground": "#292929", "--vscode-focusBorder": "#006bbd",
    "--vscode-button-background": "#0f4a85", "--vscode-button-foreground": "#ffffff", "--vscode-input-background": "#ffffff",
    "--vscode-input-foreground": "#292929", "--vscode-sideBar-background": "#ffffff", "--vscode-sideBar-foreground": "#292929",
    "--vscode-errorForeground": "#b5200d" } },
  "hc-dark": { label: "High Contrast Dark", kind: "hc-dark", tokens: {
    "--vscode-editor-background": "#000000", "--vscode-foreground": "#ffffff", "--vscode-focusBorder": "#f38518",
    "--vscode-button-background": "#000000", "--vscode-button-foreground": "#ffffff", "--vscode-input-background": "#000000",
    "--vscode-input-foreground": "#ffffff", "--vscode-sideBar-background": "#000000", "--vscode-sideBar-foreground": "#ffffff",
    "--vscode-errorForeground": "#f48771" } },
});
// [foreground, background, minimum ratio]: 4.5 for text (WCAG 1.4.3), 3 for the focus indicator (WCAG 1.4.11).
export const PAIRS = Object.freeze([
  ["--vscode-foreground", "--vscode-editor-background", 4.5],
  ["--vscode-button-foreground", "--vscode-button-background", 4.5],
  ["--vscode-input-foreground", "--vscode-input-background", 4.5],
  ["--vscode-sideBar-foreground", "--vscode-sideBar-background", 4.5],
  ["--vscode-errorForeground", "--vscode-sideBar-background", 4.5],
  ["--vscode-focusBorder", "--vscode-editor-background", 3],
]);

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}

export function tokenContrastReceipt() {
  const themes = Object.entries(THEMES).map(([id, theme]) => {
    const pairs = PAIRS.map(([fg, bg, min]) => {
      const ratio = contrast(theme.tokens[fg], theme.tokens[bg]);
      return { foreground: fg, background: bg, values: [theme.tokens[fg], theme.tokens[bg]], ratio, minimum: min, pass: ratio >= min };
    });
    return { id, label: theme.label, kind: theme.kind, pairs, pass: pairs.every(p => p.pass) };
  });
  return { schema: "gui3/token-contrast-receipt/v1", release: RELEASE, themes, checks: themes.length * PAIRS.length,
           failures: themes.flatMap(t => t.pairs.filter(p => !p.pass).map(p => `${t.id}: ${p.foreground} on ${p.background} ${p.ratio}`)),
           pass: themes.every(t => t.pass) };
}

export function routes() {
  return records.flatMap(component => component.states.map(state => formatRoute({ component: component.id, state: state.id })));
}

export function pageHtml(themeId) {
  const theme = THEMES[themeId];
  const vars = Object.entries(theme.tokens).map(([k, v]) => `${k}:${v}`).join(";");
  const links = routes().map(href => `<li><a href="${href}">${href.slice(1)}</a></li>`).join("");
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
:root{${vars}}
*{box-sizing:border-box}
body{margin:0;font:13px/22px system-ui,sans-serif;color:var(--vscode-foreground);background:var(--vscode-editor-background)}
.workbench{display:grid;grid-template-columns:minmax(0,1fr);gap:0;min-height:100vh}
@media (min-width:${BREAKPOINT}px){.workbench{grid-template-columns:minmax(0,1fr) 300px}}
.editor{padding:8px;min-width:0}
.inspector{padding:8px;background:var(--vscode-sideBar-background);color:var(--vscode-sideBar-foreground);min-width:0}
.routes{columns:1;margin:0;padding:0 0 0 16px;overflow-wrap:anywhere}
button{height:26px;color:var(--vscode-button-foreground);background:var(--vscode-button-background);border:0}
button:focus-visible,a:focus-visible{outline:1px solid var(--vscode-focusBorder);outline-offset:-1px}
.error{color:var(--vscode-errorForeground)}
</style></head><body class="${theme.kind}"><div class="workbench">
<main class="editor" aria-label="Editor"><h1>Component Atlas</h1><ul class="routes">${links}</ul></main>
<aside class="inspector" aria-label="Inspector"><button type="button">Apply</button><p class="error">Use 0–100 %.</p></aside>
</div></body></html>`;
}

function loadPlaywright() {
  try {
    return createRequire(import.meta.url)("playwright");
  } catch (error) {
    return { error: error.message.split("\n")[0] };
  }
}

async function runEngine(pw, engine) {
  let browser;
  try {
    browser = await pw[engine].launch();
  } catch (error) {
    return { engine, available: false, reason: error.message.split("\n")[0], checks: [] };
  }
  const checks = [];
  let external = 0;
  try {
    const context = await browser.newContext({ offline: true });
    await context.route("**/*", route => { external += 1; return route.abort(); });
    const page = await context.newPage();
    for (const themeId of Object.keys(THEMES)) {
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 800 });
        await page.setContent(pageHtml(themeId), { waitUntil: "load" });
        const m = await page.evaluate(() => {
          const box = s => document.querySelector(s).getBoundingClientRect();
          const e = box(".editor"), i = box(".inspector");
          return { editor: [e.left, e.top, e.right, e.bottom], inspector: [i.left, i.top, i.right, i.bottom],
                   overflow: document.documentElement.scrollWidth - window.innerWidth,
                   links: document.querySelectorAll(".routes a[href^='#component=']").length,
                   background: getComputedStyle(document.body).backgroundColor };
        });
        const wide = width >= 720;
        const placement = wide ? (m.inspector[0] >= m.editor[2] - 0.5 && Math.abs(m.inspector[1] - m.editor[1]) < 0.5)
                               : (m.inspector[1] >= m.editor[3] - 0.5 && Math.abs(m.inspector[0] - m.editor[0]) < 0.5);
        const issues = [];
        if (!placement) issues.push(`inspector is not ${wide ? "beside" : "below"} the editor`);
        if (m.overflow > 0) issues.push(`horizontal overflow ${m.overflow}px`);
        if (m.links !== 50) issues.push(`${m.links} of 50 routes rendered`);
        checks.push({ theme: themeId, width, layout: wide ? "beside" : "below", routes: m.links, overflow: m.overflow, pass: issues.length === 0, issues });
      }
    }
    await context.close();
  } finally {
    await browser.close();
  }
  return { engine, available: true, version: browser.version(), externalRequests: external, checks };
}

export async function runPreflight({ engines = ENGINES } = {}) {
  const pw = loadPlaywright();
  const results = [];
  for (const engine of engines) {
    if (pw.error) results.push({ engine, available: false, reason: `playwright is not installed: ${pw.error}`, checks: [] });
    else results.push(await runEngine(pw, engine));
  }
  const available = results.filter(r => r.available);
  const regressions = available.flatMap(r => r.checks.filter(c => !c.pass).map(c => `${r.engine} ${c.theme} ${c.width}px: ${c.issues.join("; ")}`));
  const externalRequests = available.reduce((n, r) => n + r.externalRequests, 0);
  return {
    schema: "gui3/playwright-two-engine-receipt/v1", release: RELEASE, offline: true, breakpoint: BREAKPOINT,
    themes: Object.keys(THEMES), widths: WIDTHS, routes: routes().length, engines: results,
    available: available.map(r => r.engine), unavailable: results.filter(r => !r.available).map(r => r.engine),
    checks: available.reduce((n, r) => n + r.checks.length, 0), externalRequests, regressions,
    pass: regressions.length === 0 && externalRequests === 0,
  };
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  const args = process.argv.slice(2);
  const contrastReceipt = tokenContrastReceipt();
  const engineReceipt = await runPreflight();
  const at = args.indexOf("--write-receipts");
  if (at >= 0) {
    const dir = resolve(args[at + 1] ?? join(fileURLToPath(new URL("../../../", import.meta.url)), "receipts"));
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `token-contrast-${RELEASE}.json`), JSON.stringify(contrastReceipt, null, 2) + "\n");
    writeFileSync(join(dir, `playwright-two-engine-${RELEASE}.json`), JSON.stringify(engineReceipt, null, 2) + "\n");
  }
  if (args.includes("--json")) console.log(JSON.stringify({ contrast: contrastReceipt, engines: engineReceipt }, null, 2));
  else {
    console.log(`token contrast: ${contrastReceipt.checks} checks, ${contrastReceipt.failures.length} failures`);
    for (const r of engineReceipt.engines) console.log(`${r.engine}: ${r.available ? `${r.version}, ${r.checks.length} checks, ${r.externalRequests} external requests` : `unavailable (${r.reason})`}`);
    for (const line of engineReceipt.regressions) console.error("regression: " + line);
  }
  process.exitCode = contrastReceipt.pass && engineReceipt.pass ? 0 : 1;
}
