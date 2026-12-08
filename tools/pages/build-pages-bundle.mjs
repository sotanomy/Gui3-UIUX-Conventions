#!/usr/bin/env node
// GUI3 v0.9.0 · GitHub Pages bundle: `npm run build:pages` assembles `_site/` (ignored by Git), a zero-CDN offline portal.
//
//   /                      site/index.html: Unified Workbench Portal (@gui3/tokens themes, AtlasCustomIcons, explorer of every route)
//   /component-atlas/      the live @gui3/atlas-framework Component Atlas (React bundle when its build.mjs exists)
//   /workbench-reviewer/   references/workbench-reviewer (contrast, tokens, icons)
//   /containers/ /forms-atlas/ /table-atlas/ /charts-atlas/ /tree-atlas/ /primitives-atlas/ /tokens-atlas/ /qa-conformance/
//                          the standalone offline Atlases from latest-standard/ (+ QA receipts, Table review pages)
//   /standards/            index of latest-standard/ package records and of repository files the bundle does not ship
//   /master-detail/        optional: packages/gui3-patterns/flagship/build.mjs when present;  /screenshots/  README showcase PNGs
//
// Every page works from a sub-path (https://<owner>.github.io/<repo>/) and offline. Links to github.com/<repo>/blob/main/*
// and relative links to repository files are pointed at the local route (or at the /standards/ listing) and the build fails
// on a missing local `src=`, a dead local link, a forbidden CDN host, or any load-time (src/<link href>/@import/url()) external URL.
//
//   node tools/pages/build-pages-bundle.mjs [--out DIR]
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { basename, dirname, extname, join, posix, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = fileURLToPath(new URL("../../", import.meta.url));
const REPO_URL = "https://github.com/duongtu-codex/Gui3-UIUX-Conventions";
const SKIP = new Set(["node_modules", ".git", "package-lock.json", "__pycache__", ".DS_Store"]);

const L = "latest-standard/";
// The ten Atlases. `files` are repository-relative standalone HTML artifacts copied verbatim (plus the bundle-time PATCHES).
export const ATLASES = Object.freeze([
  { id: "component-atlas", route: "component-atlas/", title: "Component Atlas", summary: "16 workbench and engineering specimens across 50 addressable states." },
  { id: "workbench-reviewer", route: "workbench-reviewer/", title: "Workbench Reviewer", summary: "Contrast, tokens, icons and guides reviewer." },
  { id: "containers", route: "containers/", title: "Container Atlas", summary: "N07 Nested Activity Bar 0.1.0-alpha.5 and the Container Atlas.",
    files: [[L + "gui3-containers/0.1.0-alpha.5/GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0-alpha.5.html", "Nested Activity Bar Atlas 0.1.0-alpha.5"],
      [L + "gui3-containers/GUI3-N07-Container-Atlas.html", "Container Atlas"],
      ["dev/previous-dev-releases/gui3-candidate-snapshot-n06-n07-n13/gui3-containers/GUI3-N07-Container-Atlas-alpha.3-keyboard-scroll-review.html", "Keyboard scroll review (alpha.3)", "n07-keyboard-review.html"]] },
  { id: "forms-atlas", route: "forms-atlas/", title: "Forms Atlas", summary: "N09 Forms 0.1.0-alpha.2 Scenarios Atlas.",
    files: [[L + "gui3-forms/0.1.0-alpha.2/GUI3-N09-Forms-0.1.0-alpha.2-Scenarios-Atlas.html", "Forms 0.1.0-alpha.2 Scenarios Atlas"]] },
  { id: "table-atlas", route: "table-atlas/", title: "Table Atlas", summary: "N10 Table Atlas 0.1.0-alpha.2 builder and @gui3/table review pages.",
    files: [[L + "gui3-table/GUI3-N10-Table-Atlas-0.1.0-alpha.2.html", "N10 Table Atlas 0.1.0-alpha.2 (builder)"]] },
  { id: "charts-atlas", route: "charts-atlas/", title: "Charts Atlas", summary: "Charts Atlas 0.1.0 and the ECharts 5.6.1 offline SVG bridge Atlas.",
    files: [[L + "gui3-charts/GUI3-Charts-Atlas-0.1.0.html", "Charts Atlas 0.1.0"],
      [L + "gui3-charts/gui3-echarts-offline-bridge/GUI3-ECharts-Offline-Bridge-Atlas-5.6.1.html", "ECharts Offline Bridge Atlas 5.6.1 (SVG)"]] },
  { id: "tree-atlas", route: "tree-atlas/", title: "Tree Atlas", summary: "N08 Tree Atlas.", files: [[L + "gui3-tree/GUI3-N08-Tree-Atlas.html", "N08 Tree Atlas"]] },
  { id: "primitives-atlas", route: "primitives-atlas/", title: "Primitives Atlas", summary: "N06 Primitives 0.1.0-alpha.2 Atlas and Scenario Atlas.",
    files: [[L + "gui3-primitives/GUI3-N06-Primitives-0.1.0-alpha.2-Atlas.html", "Primitives 0.1.0-alpha.2 Atlas"],
      [L + "gui3-primitives/GUI3-N06-Scenario-Atlas.html", "N06 Scenario Atlas"]] },
  { id: "tokens-atlas", route: "tokens-atlas/", title: "Tokens Atlas", summary: "N03 Tokens 0.4.0 Atlas.", files: [[L + "gui3-tokens/GUI3-N03-Tokens-0.4.0-Atlas.html", "N03 Tokens 0.4.0 Atlas"]] },
  { id: "qa-conformance", route: "qa-conformance/", title: "QA Conformance", summary: "N13 QA Conformance Atlas and the two-engine receipts.",
    files: [[L + "gui3-qa/GUI3-N13-QA-Conformance-Atlas.html", "N13 QA Conformance Atlas"]] },
]);

export const ROUTES = Object.freeze([
  { route: "", entry: "index.html", title: "Unified Workbench Portal" },
  ...ATLASES.map(a => ({ route: a.route, entry: a.route + "index.html", title: a.title })),
  { route: "standards/", entry: "standards/index.html", title: "Standards" },
]);

// Bundle-time fixes for third-party Atlas files: [route file name, exact text, replacement, why]. A patch that no longer matches fails the build.
export const PATCHES = Object.freeze([
  ["containers/GUI3-N07-Container-Atlas.html", 'gui3-atlas-framework.html', '../component-atlas/', "the hosted sibling Atlas Framework page is the bundled Component Atlas"],
  ["containers/n07-keyboard-review.html", 'gui3-containers-0.1.0-alpha.3.tgz', '../standards/', "the alpha.3 package tarball is not in the repository"],
  ["containers/GUI3-N07-Container-Atlas.html", 'gui3-containers-0.1.0-alpha.3.tgz', '../standards/', "the alpha.3 package tarball is not in the repository; point at the standards listing"],
]);

// Hosts that must never appear in a bundled page (runtime CDNs, web-font services).
export const FORBIDDEN_HOSTS = /\b(?:cdn\.tailwindcss\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|unpkg\.com|cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|esm\.sh|esm\.run|ajax\.googleapis\.com|code\.jquery\.com|stackpath\.bootstrapcdn\.com|maxcdn\.bootstrapcdn\.com|cdn\.skypack\.dev|ga\.jspm\.io)\b/gi;
const EXT = String.raw`(?:https?:)?\/\/`;
// Load-time references: <script|img|iframe|...  src>, <link href>, @import, url(), module import()/from, importScripts.
const LOAD_TIME = [
  new RegExp(String.raw`<(?:script|img|iframe|source|video|audio|embed|object|track|input|frame)\b[^>]*?\ssrc\s*=\s*\\?["']?${EXT}`, "gi"),
  new RegExp(String.raw`<link\b[^>]*?\shref\s*=\s*\\?["']?${EXT}`, "gi"),
  new RegExp(String.raw`@import\s+(?:url\(\s*)?\\?["']?${EXT}`, "gi"),
  new RegExp(String.raw`\burl\(\s*\\?["']?${EXT}`, "gi"),
  new RegExp(String.raw`(?:\bimport\s*\(|\bimportScripts\s*\(|\bfrom\s*)\s*["']https?:\/\/`, "gi"),
];

export const findForbiddenHosts = text => [...text.matchAll(FORBIDDEN_HOSTS)].map(m => m[0]);
export const findLoadTimeExternalRefs = text => LOAD_TIME.flatMap(re => [...text.matchAll(re)].map(m => m[0].slice(0, 120)));

// External, fragment-only or template/JS-string fragments (inline script text is not a static link).
const isExternal = ref => /^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\$\{|\{)/i.test(ref) || /['`+\\]/.test(ref);
const TEXT = new Set([".html", ".css", ".js", ".mjs", ".svg"]);

// Local href/src that resolve to nothing under `root` (the same check the Pages test runs on fixtures).
export function findDeadLocalLinks(root) {
  const dead = [];
  for (const file of walk(root)) {
    if (extname(file) !== ".html") continue;
    const rel = relative(root, file).split(sep).join("/");
    for (const m of readFileSync(file, "utf8").matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const ref = m[1];
      if (isExternal(ref)) continue;
      const path = ref.split("#")[0].split("?")[0];
      if (!path) continue;
      let target;
      try { target = posix.normalize(posix.join(posix.dirname(rel), decodeURIComponent(path))); } catch { dead.push(`${rel}: ${ref}`); continue; }
      const onDisk = join(root, ...target.split("/"));
      const ok = existsSync(onDisk) && (statSync(onDisk).isFile() || existsSync(join(onDisk, "index.html")));
      if (!ok || target.startsWith("..")) dead.push(`${rel}: ${ref}`);
    }
  }
  return dead;
}

export function auditBundle(root) {
  const forbidden = [], external = [];
  for (const file of walk(root)) {
    if (!TEXT.has(extname(file))) continue;
    const rel = relative(root, file).split(sep).join("/");
    const text = readFileSync(file, "utf8");
    for (const h of findForbiddenHosts(text)) forbidden.push(`${rel}: ${h}`);
    for (const r of findLoadTimeExternalRefs(text)) external.push(`${rel}: ${r}`);
  }
  return { forbidden, external, dead: findDeadLocalLinks(root) };
}

// repo-relative source path -> bundle-relative output path (set while copying), for link rewriting.
let provenance = new Map();
const track = (srcRel, outRel) => provenance.set(outRel, srcRel);
const repoRel = abs => relative(repoRoot, abs).split(sep).join("/");

const copyDir = (from, to, filter = () => true) => {
  cpSync(from, to, { recursive: true, filter: src => !SKIP.has(src.split(sep).pop()) && filter(src) });
  for (const file of walk(to)) track(repoRel(join(from, relative(to, file))), file);
};
const copyFile = (from, to) => { mkdirSync(dirname(to), { recursive: true }); cpSync(from, to); track(repoRel(from), to); };

const esc = text => String(text).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const CSS = `
  :root { color-scheme: light dark; --bg:#fff; --fg:#1f2328; --mu:#656d76; --bd:#d0d7de; --ac:#0969da; --card:#f6f8fa; }
  @media (prefers-color-scheme: dark) { :root { --bg:#282c34; --fg:#abb2bf; --mu:#8b929e; --bd:#3e4451; --ac:#61afef; --card:#21252b; } }
  body { margin: 0; font: 14px/1.5 "Segoe UI", system-ui, -apple-system, Roboto, sans-serif; color: var(--fg); background: var(--bg); }
  main { max-width: 960px; margin: 0 auto; padding: 24px 16px; }
  a { color: var(--ac); } a:focus-visible { outline: 2px solid var(--ac); outline-offset: 2px; }
  h1 { font-size: 24px; font-weight: 500; margin: 8px 0; } .back { font-size: 13px; }
  ul.cards { list-style: none; padding: 0; display: grid; gap: 8px; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); }
  ul.cards li { padding: 10px 12px; border: 1px solid var(--bd); border-radius: 5px; background: var(--card); } ul.cards .note { display: block; color: var(--mu); font-size: 12px; }
  code { font: 12px ui-monospace, Consolas, monospace; }`;

function page(title, body, back = "../") {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · GUI3</title>
<style>${CSS}
</style>
</head>
<body>
<main>
<p class="back"><a href="${back}" target="_top">← GUI3 Unified Workbench Portal</a></p>
<h1>${esc(title)}</h1>
${body}
</main>
</body>
</html>
`;
}

function listPage(title, intro, links, back) {
  const items = links.map(l => `<li><a href="${esc(l.href)}">${esc(l.label)}</a>${l.note ? `<span class="note">${esc(l.note)}</span>` : ""}</li>`).join("\n");
  return page(title, `<p>${intro}</p>\n<ul class="cards">\n${items}\n</ul>`, back);
}

const kb = file => `${Math.max(1, Math.round(statSync(file).size / 1024)).toLocaleString("en-US")} KB`;

async function atlasData() {
  const { records } = await import(pathToFileURL(join(repoRoot, "packages/gui3-atlas-framework/component-atlas/shell/registry.mjs")).href);
  return {
    schema: "gui3/pages-atlas/v1",
    records: records.map(r => ({ id: r.id, title: r.title, package: r.package, version: r.version, exportName: r.exportName,
      region: r.region, source: r.source, tsx: r.tsx, states: r.states.map(s => ({ id: s.id, action: s.action, expected: s.expected })) })),
  };
}

function packagesData() {
  const catalog = JSON.parse(readFileSync(join(repoRoot, "config/package-catalog.json"), "utf8"));
  return { schema: "gui3/pages-packages/v1", packages: catalog.packages.map(p => ({ name: p.name, version: p.version, status: p.status, directory: p.directory })) };
}

const optionalBuild = async (rel, exportName, outDir) => {
  const file = join(repoRoot, rel);
  if (!existsSync(file) || process.env.GUI3_PAGES_SKIP_OPTIONAL === "1") return false;
  const mod = await import(pathToFileURL(file).href);
  if (typeof mod[exportName] !== "function") throw new Error(`${rel} does not export ${exportName}()`);
  await mod[exportName]({ outDir });
  return true;
};

async function buildComponentAtlas(out) {
  const src = join(repoRoot, "packages/gui3-atlas-framework/component-atlas");
  const dest = join(out, "component-atlas");
  for (const part of ["shell", "workbench", "engineering"]) {
    copyDir(join(src, part), join(dest, part), file => !/\.test\.mjs$/.test(file));
  }
  copyDir(join(repoRoot, "packages/gui3-atlas-framework/src"), join(dest, "pkg-src"), file => !/\.test\.mjs$/.test(file));
  const tokensCss = join(repoRoot, "packages/gui3-tokens/dist/tokens.css");
  if (!existsSync(tokensCss)) execFileSync(process.execPath, ["scripts/build.mjs"], { cwd: join(repoRoot, "packages/gui3-tokens"), stdio: "ignore" });
  cpSync(tokensCss, join(dest, "tokens.css"));
  for (const file of walk(join(dest, "shell"))) {
    if (![".html", ".mjs"].includes(extname(file))) continue;
    const text = readFileSync(file, "utf8");
    const next = text.replaceAll('"/pkg-src/', '"../pkg-src/').replaceAll("'/pkg-src/", "'../pkg-src/").replaceAll('href="/tokens.css"', 'href="../tokens.css"');
    if (next !== text) writeFileSync(file, next);
  }
  // React workbench bundle (dist/workbench.js + workbench.css) when the framework ships its builder; the shell may reference ./dist/ from shell/.
  const react = await optionalBuild("packages/gui3-atlas-framework/component-atlas/react/build.mjs", "buildAtlasWorkbench", join(dest, "dist"));
  if (react && existsSync(join(dest, "shell/index.html")) && /["']\.\/dist\//.test(readFileSync(join(dest, "shell/index.html"), "utf8"))) cpSync(join(dest, "dist"), join(dest, "shell/dist"), { recursive: true });
  writeFileSync(join(dest, "index.html"), listPage("Component Atlas",
    "The live @gui3/atlas-framework Component Atlas: 16 workbench and engineering specimens across 50 addressable states, in four themes.",
    [{ href: "shell/index.html", label: "Open the Component Atlas" },
     { href: "shell/index.html#component=command-palette&state=open&theme=dark", label: "CommandPalette · open (One Dark Pro)" },
     { href: "shell/index.html#component=hex-address-field&state=invalid-draft", label: "HexAddressField · invalid draft" },
     { href: "shell/index.html#component=line-chart&state=populated&theme=hc-dark", label: "LineChart · populated (High Contrast Dark)" }]));
}

function copyAtlasFiles(out, atlas) {
  const dest = join(out, atlas.route);
  mkdirSync(dest, { recursive: true });
  const links = [];
  for (const [srcRel, label, name = basename(srcRel)] of atlas.files ?? []) {
    const from = join(repoRoot, srcRel);
    if (!existsSync(from)) throw new Error(`atlas source missing: ${srcRel}`);
    copyFile(from, join(dest, name));
    links.push({ href: encodeURIComponent(name), label, note: `${name} · ${kb(from)}` });
  }
  return { dest, links };
}

function buildContainers(out) {
  const atlas = ATLASES.find(a => a.id === "containers");
  const { dest, links } = copyAtlasFiles(out, atlas);
  const src = join(repoRoot, "development/gui3-containers");
  copyFile(join(src, "START-HERE.html"), join(dest, "START-HERE.html"));
  copyDir(join(src, "atlas"), join(dest, "atlas"));
  copyFile(join(src, "containers.registry.json"), join(dest, "containers.registry.json"));
  writeFileSync(join(dest, "index.html"), listPage(atlas.title, `@gui3/containers: ${esc(atlas.summary)} Two-level Activity Bar, view groups, pinning and overflow scenarios.`,
    [...links, { href: "START-HERE.html", label: "START-HERE runtime page" }, { href: "containers.registry.json", label: "Container registry (JSON)" }]));
}

function buildReviewer(out) {
  const dest = join(out, "workbench-reviewer");
  copyDir(join(repoRoot, "references/workbench-reviewer"), dest);
  // The reviewer's stubs and icons.html link to a full icon workbench the reference folder does not ship: bundle the Latest Standard icon Atlas there.
  copyFile(join(repoRoot, L + "gui3-icons/gui3-app-icon-atlas-v6.5.2.html"), join(dest, "atlas-workbench.html"));
  writeFileSync(join(dest, "gui3-app-icon-atlas-v6.5.2-react.html"), '<!doctype html><html lang="en"><meta charset="utf-8"><title>GUI3 Icon Atlas</title><a href="atlas-workbench.html">Open the icon workbench</a><script>location.replace("atlas-workbench.html"+location.search+location.hash)</script></html>\n');
}

function buildTable(out) {
  const atlas = ATLASES.find(a => a.id === "table-atlas");
  const { dest, links } = copyAtlasFiles(out, atlas);
  const src = join(repoRoot, "packages/gui3-table/gui3-table-atlas/review");
  copyDir(src, dest);
  const pages = readdirSync(src).filter(f => f.endsWith(".html")).sort();
  writeFileSync(join(dest, "index.html"), listPage(atlas.title, esc(atlas.summary),
    [...links, ...pages.map(f => ({ href: f, label: f.replace(/\.html$/, "").replace(/-/g, " "), note: "@gui3/table review page" })), { href: "states.json", label: "Table states (JSON)" }]));
}

function buildQa(out) {
  const atlas = ATLASES.find(a => a.id === "qa-conformance");
  const { dest, links } = copyAtlasFiles(out, atlas);
  const receipts = readdirSync(join(repoRoot, "receipts")).filter(f => f.endsWith(".json")).sort();
  mkdirSync(join(dest, "receipts"), { recursive: true });
  for (const f of receipts) copyFile(join(repoRoot, "receipts", f), join(dest, "receipts", f));
  writeFileSync(join(dest, "index.html"), listPage(atlas.title, "Two-engine Chromium + Firefox receipts and the @gui3/qa conformance Atlas.",
    [...links, ...receipts.map(f => ({ href: `receipts/${f}`, label: f, note: "receipt" }))]));
}

function buildSimpleAtlas(out, id) {
  const atlas = ATLASES.find(a => a.id === id);
  const { dest, links } = copyAtlasFiles(out, atlas);
  writeFileSync(join(dest, "index.html"), listPage(atlas.title, esc(atlas.summary), links));
}

function applyPatches(out) {
  for (const [file, from, to, why] of PATCHES) {
    const target = join(out, file);
    const text = readFileSync(target, "utf8");
    if (!text.includes(from)) throw new Error(`bundle patch no longer matches ${file}: ${why}`);
    writeFileSync(target, text.replaceAll(from, to));
  }
}

// Firefox requests /favicon.ico and logs a console error under a strict `img-src data:` CSP: give every page an inline empty icon.
function addInlineIcons(out) {
  for (const file of walk(out)) {
    if (extname(file) !== ".html") continue;
    const text = readFileSync(file, "utf8");
    if (/<link\b[^>]*\srel=["']?(?:shortcut )?icon/i.test(text) || !/<head[^>]*>/i.test(text)) continue;
    writeFileSync(file, text.replace(/<head[^>]*>/i, head => `${head}<link rel="icon" href="data:,">`));
  }
}

function buildScreenshots(out) {
  const src = join(repoRoot, "docs/assets/screenshots");
  if (!existsSync(src)) return false;
  copyDir(src, join(out, "screenshots"));
  return true;
}

export function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) yield* walk(full); else yield full;
  }
}

// Repository path -> bundle-relative file, or null. Falls back to the unique file name so dev/ mirrors resolve to the shipped copy.
function localTarget(repoPath) {
  const exact = [...provenance].find(([, src]) => src === repoPath);
  if (exact) return exact[0];
  const same = [...provenance].filter(([out, src]) => out.endsWith(".html") && basename(src) === basename(repoPath));
  return same.length ? same[0][0] : null;
}

// Rewrite GitHub blob/main links to *.html and relative links to unshipped repository files to the local route or
// to the /standards/ listing (anchors u-N). Returns the unshipped repository paths and the missing local `src=` references.
export function fixLinks(out) {
  const unshipped = new Map(), missing = [];
  const listing = repoPath => { if (!unshipped.has(repoPath)) unshipped.set(repoPath, `u-${unshipped.size + 1}`); return unshipped.get(repoPath); };
  const route = (fromRel, repoPath, hash = "") => {
    const hit = localTarget(repoPath);
    const rel = posix.relative(posix.dirname(fromRel), hit ?? `standards/index.html`);
    return hit ? rel + hash : `${rel}#${listing(repoPath)}`;
  };
  for (const file of walk(out)) {
    if (extname(file) !== ".html") continue;
    const rel = relative(out, file).split(sep).join("/");
    const origin = provenance.get(file);
    const text = readFileSync(file, "utf8");
    let next = text.replace(/https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/blob\/main\/([^"'\s<>)\\#?]+\.html)(#[^"'\s<>)\\]*)?/g,
      (whole, path, hash) => { try { return route(rel, decodeURIComponent(path), hash ?? ""); } catch { return whole; } });
    next = next.replace(/\b(href|src)="([^"]+)"/g, (whole, attr, ref) => {
      if (isExternal(ref)) return whole;
      const path = ref.split("#")[0].split("?")[0], hash = ref.includes("#") ? "#" + ref.split("#").slice(1).join("#") : "";
      if (!path) return whole;
      const target = posix.normalize(posix.join(posix.dirname(rel), decodeURIComponent(path)));
      const onDisk = join(out, ...target.split("/"));
      if (existsSync(onDisk) && (statSync(onDisk).isFile() || existsSync(join(onDisk, "index.html")))) return whole;
      if (attr === "src" || !origin) { missing.push(`${rel}: ${attr}="${ref}"`); return whole; }
      return `${attr}="${route(rel, posix.normalize(posix.join(posix.dirname(repoRel(origin.startsWith(out) ? file : origin)), path)), hash)}"`;
    });
    if (next !== text) writeFileSync(file, next);
  }
  return { unshipped, missing };
}

function buildStandards(out, unshipped, extraRoutes) {
  const dest = join(out, "standards");
  mkdirSync(dest, { recursive: true });
  const dirs = readdirSync(join(repoRoot, "latest-standard")).filter(d => statSync(join(repoRoot, "latest-standard", d)).isDirectory()).sort();
  const listing = [...unshipped].map(([path, id]) => `<li id="${id}"><code>${esc(path)}</code> · <a href="${REPO_URL}/blob/main/${path.split("/").map(encodeURIComponent).join("/")}">source on GitHub</a></li>`).join("\n");
  const html = listPage("Standards", "Latest Standard package records (version, supported use and downloads), on GitHub; bundled Atlases are in the portal.",
    [{ href: `${REPO_URL}/blob/main/latest-standard/00.-gui3-latest-standard-release-index.md`, label: "Latest Standard release index" },
     ...ATLASES.map(a => ({ href: `../${a.route}`, label: a.title, note: "bundled offline Atlas" })), ...extraRoutes,
     ...dirs.map(d => ({ href: `${REPO_URL}/tree/main/latest-standard/${d}`, label: d }))]);
  writeFileSync(join(dest, "index.html"), html.replace("</main>", `<h2>Repository files this bundle does not ship</h2>\n<ul>\n${listing || "<li>None.</li>"}\n</ul>\n</main>`));
}

function buildPortal(out, atlas, extra) {
  const tokens = readFileSync(join(repoRoot, "packages/gui3-tokens/dist/tokens.css"), "utf8");
  const fonts = [join(repoRoot, "references/gui3-icons/public/fonts/custom-icons.woff2"), join(repoRoot, "dev/gui3-icons/app/custom-icons.woff2")].find(existsSync);
  if (fonts) { mkdirSync(join(out, "assets"), { recursive: true }); cpSync(fonts, join(out, "assets/custom-icons.woff2")); }
  const data = { version: JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8")).version,
    atlases: ATLASES.map(({ id, route, title, summary }) => ({ id, route, title, summary })),
    records: [{ route: "standards/", title: "Standards" }, ...extra],
    components: atlas.records.map(r => ({ id: r.id, title: r.title, states: r.states.map(s => s.id) })) };
  const html = readFileSync(join(out, "index.html"), "utf8");
  writeFileSync(join(out, "index.html"), html.replace("/*@@GUI3_TOKENS@@*/", () => tokens)
    .replace("@@PORTAL_DATA@@", () => JSON.stringify(data).replace(/</g, "\\u003c")));
}

export async function buildPages(out = join(repoRoot, "_site")) {
  out = resolve(out);
  provenance = new Map();
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, "data"), { recursive: true });
  cpSync(join(repoRoot, "site"), out, { recursive: true });
  writeFileSync(join(out, ".nojekyll"), "");
  const atlas = await atlasData();
  writeFileSync(join(out, "data/atlas.json"), JSON.stringify(atlas, null, 2) + "\n");
  writeFileSync(join(out, "data/packages.json"), JSON.stringify(packagesData(), null, 2) + "\n");
  await buildComponentAtlas(out);
  buildContainers(out);
  buildReviewer(out);
  buildTable(out);
  buildQa(out);
  for (const id of ["forms-atlas", "charts-atlas", "tree-atlas", "primitives-atlas", "tokens-atlas"]) buildSimpleAtlas(out, id);
  const extra = [];
  if (await optionalBuild("packages/gui3-patterns/flagship/build.mjs", "buildMasterDetailFlagship", join(out, "master-detail"))) {
    if (!existsSync(join(out, "master-detail/index.html"))) throw new Error("master-detail flagship build wrote no index.html");
    extra.push({ route: "master-detail/", title: "Master-Detail Flagship" });
  }
  if (buildScreenshots(out)) writeFileSync(join(out, "screenshots/index.html"), listPage("Screenshots", "README showcase captures.",
    readdirSync(join(out, "screenshots")).filter(f => f.endsWith(".png")).sort().map(f => ({ href: f, label: f }))));
  applyPatches(out);
  mkdirSync(join(out, "standards"), { recursive: true });
  writeFileSync(join(out, "standards/index.html"), "");
  const { unshipped, missing } = fixLinks(out);
  buildStandards(out, unshipped, extra.map(e => ({ href: `../${e.route}`, label: e.title })));
  buildPortal(out, atlas, extra);
  addInlineIcons(out);
  const audit = auditBundle(out);
  const problems = [...missing.map(m => `missing local reference ${m}`), ...audit.dead.map(d => `dead local link ${d}`),
    ...audit.forbidden.map(d => `forbidden CDN host ${d}`), ...audit.external.map(d => `external load-time reference ${d}`)];
  if (problems.length) throw new Error(`Pages bundle has ${problems.length} problem(s):\n${problems.slice(0, 30).join("\n")}`);
  for (const r of ROUTES) if (!existsSync(join(out, r.entry))) throw new Error(`route /${r.route} has no ${r.entry}`);
  const files = [...walk(out)];
  const manifest = { schema: "gui3/pages-bundle/v1", version: JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8")).version,
    routes: [...ROUTES.map(r => "/" + r.route), ...extra.map(e => "/" + e.route)], files: files.length };
  writeFileSync(join(out, "data/bundle.json"), JSON.stringify(manifest, null, 2) + "\n");
  return { out, ...manifest };
}

const isMain = process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;
if (isMain) {
  const argv = process.argv.slice(2);
  const at = argv.indexOf("--out");
  const result = await buildPages(at >= 0 ? argv[at + 1] : undefined);
  console.log(JSON.stringify({ ok: true, out: relative(repoRoot, result.out) || ".", routes: result.routes, files: result.files }));
}
