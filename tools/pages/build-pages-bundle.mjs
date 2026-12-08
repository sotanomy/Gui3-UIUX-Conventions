#!/usr/bin/env node
// GUI3 v0.8.0 · GitHub Pages bundle: `npm run build:pages` assembles `_site/` (ignored by Git).
//
//   /                      site/index.html: four-theme workbench playground (+ data/atlas.json, data/packages.json)
//   /component-atlas/      the live @gui3/atlas-framework Component Atlas (16 components, 50 states)
//   /containers/           development/gui3-containers START-HERE runtime page
//   /workbench-reviewer/   references/workbench-reviewer (contrast, tokens, icons)
//   /table-atlas/          @gui3/table review pages
//   /qa-conformance/       development/gui3-qa/atlas + the latest receipts/*.json
//   /standards/            index of latest-standard/ package records
//   /screenshots/          the README showcase PNGs
//
// Every page works from a sub-path (https://<owner>.github.io/<repo>/) and offline: absolute `/pkg-src/` and
// `/tokens.css` references in the Component Atlas are rewritten to relative ones, and a link to a repository file the
// bundle does not ship is pointed at its GitHub source. A missing local `src=` (script, image, style) fails the build.
//
//   node tools/pages/build-pages-bundle.mjs [--out DIR]
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, extname, join, posix, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = fileURLToPath(new URL("../../", import.meta.url));
const REPO_URL = "https://github.com/duongtu-codex/Gui3-UIUX-Conventions";
const SKIP = new Set(["node_modules", ".git", "package-lock.json", "__pycache__", ".DS_Store"]);

export const ROUTES = Object.freeze([
  { route: "", entry: "index.html", title: "Workbench Playground" },
  { route: "component-atlas/", entry: "component-atlas/index.html", title: "Component Atlas" },
  { route: "containers/", entry: "containers/index.html", title: "Container Atlas" },
  { route: "workbench-reviewer/", entry: "workbench-reviewer/index.html", title: "Workbench reviewer" },
  { route: "table-atlas/", entry: "table-atlas/index.html", title: "Table Atlas" },
  { route: "qa-conformance/", entry: "qa-conformance/index.html", title: "QA conformance" },
  { route: "standards/", entry: "standards/index.html", title: "Standards" },
]);

const copyDir = (from, to, filter = () => true) => {
  cpSync(from, to, { recursive: true, filter: src => !SKIP.has(src.split(sep).pop()) && filter(src) });
};

const esc = text => String(text).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function page(title, body) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · GUI3</title>
<style>
  body { margin: 0; font: 14px/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #1f2328; background: #ffffff; }
  @media (prefers-color-scheme: dark) { body { color: #d7dae0; background: #1f2329; } a { color: #6cb6ff; } }
  main { max-width: 960px; margin: 0 auto; padding: 24px 16px; }
  a { color: #0969da; }
  table { border-collapse: collapse; width: 100%; } th, td { text-align: left; padding: 4px 8px; border-bottom: 1px solid #8884; }
</style>
</head>
<body>
<main>
<p><a href="${title === "GUI3 Pages" ? "./" : "../"}">← GUI3 Workbench Playground</a></p>
<h1>${esc(title)}</h1>
${body}
</main>
</body>
</html>
`;
}

function listPage(title, intro, links) {
  const items = links.map(l => `<li><a href="${esc(l.href)}">${esc(l.label)}</a>${l.note ? ` · ${esc(l.note)}` : ""}</li>`).join("\n");
  return page(title, `<p>${intro}</p>\n<ul>\n${items}\n</ul>`);
}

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

function buildComponentAtlas(out) {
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
  writeFileSync(join(dest, "index.html"), listPage("Component Atlas",
    "The live @gui3/atlas-framework Component Atlas: 16 workbench and engineering specimens across 50 addressable states, in four themes.",
    [{ href: "shell/index.html", label: "Open the Component Atlas" },
     { href: "shell/index.html#component=command-palette&state=open&theme=dark", label: "CommandPalette · open (Dark Modern)" },
     { href: "shell/index.html#component=hex-address-field&state=invalid-draft", label: "HexAddressField · invalid draft" },
     { href: "shell/index.html#component=line-chart&state=populated&theme=hc-dark", label: "LineChart · populated (High Contrast Dark)" }]));
}

function buildContainers(out) {
  const src = join(repoRoot, "development/gui3-containers");
  const dest = join(out, "containers");
  mkdirSync(dest, { recursive: true });
  cpSync(join(src, "START-HERE.html"), join(dest, "START-HERE.html"));
  copyDir(join(src, "atlas"), join(dest, "atlas"));
  cpSync(join(src, "containers.registry.json"), join(dest, "containers.registry.json"));
  writeFileSync(join(dest, "index.html"), listPage("Container Atlas",
    "@gui3/containers: two-level Activity Bar, view groups, pinning and overflow scenarios.",
    [{ href: "START-HERE.html", label: "START-HERE runtime page" }, { href: "containers.registry.json", label: "Container registry (JSON)" }]));
}

function buildReviewer(out) {
  copyDir(join(repoRoot, "references/workbench-reviewer"), join(out, "workbench-reviewer"));
}

function buildTable(out) {
  const src = join(repoRoot, "packages/gui3-table/gui3-table-atlas/review");
  const dest = join(out, "table-atlas");
  copyDir(src, dest);
  const pages = readdirSync(src).filter(f => f.endsWith(".html")).sort();
  writeFileSync(join(dest, "index.html"), listPage("Table Atlas", "@gui3/table review pages: dense register and telemetry DataGrid layouts and feature coverage.",
    [...pages.map(f => ({ href: f, label: f.replace(/\.html$/, "").replace(/-/g, " ") })), { href: "states.json", label: "Table states (JSON)" }]));
}

function buildQa(out) {
  const dest = join(out, "qa-conformance");
  copyDir(join(repoRoot, "development/gui3-qa/atlas"), dest);
  const receipts = readdirSync(join(repoRoot, "receipts")).filter(f => f.endsWith(".json")).sort();
  mkdirSync(join(dest, "receipts"), { recursive: true });
  for (const f of receipts) cpSync(join(repoRoot, "receipts", f), join(dest, "receipts", f));
  const atlas = readdirSync(join(repoRoot, "development/gui3-qa/atlas")).filter(f => f.endsWith(".html")).sort();
  writeFileSync(join(dest, "index.html"), listPage("QA conformance", "Two-engine Chromium + Firefox receipts and the @gui3/qa conformance Atlas.",
    [...atlas.map(f => ({ href: f, label: f.replace(/\.html$/, "") })), ...receipts.map(f => ({ href: `receipts/${f}`, label: f, note: "receipt" }))]));
}

function buildStandards(out) {
  const dest = join(out, "standards");
  mkdirSync(dest, { recursive: true });
  const dirs = readdirSync(join(repoRoot, "latest-standard")).filter(d => statSync(join(repoRoot, "latest-standard", d)).isDirectory()).sort();
  writeFileSync(join(dest, "index.html"), listPage("Standards", "Latest Standard package records (version, supported use and downloads), on GitHub.",
    [{ href: `${REPO_URL}/blob/main/latest-standard/00.-gui3-latest-standard-release-index.md`, label: "Latest Standard release index" },
     ...dirs.map(d => ({ href: `${REPO_URL}/tree/main/latest-standard/${d}`, label: d }))]));
}

function buildScreenshots(out) {
  const src = join(repoRoot, "docs/assets/screenshots");
  if (!existsSync(src)) return;
  copyDir(src, join(out, "screenshots"));
}

export function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) yield* walk(full); else yield full;
  }
}

// Point links to unshipped repository files at GitHub; return missing local `src=` references (build errors).
export function fixLinks(out, origins) {
  const missing = [];
  for (const file of walk(out)) {
    if (extname(file) !== ".html") continue;
    const rel = relative(out, file).split(sep).join("/");
    const origin = origins.find(o => rel.startsWith(o.prefix));
    let text = readFileSync(file, "utf8");
    const next = text.replace(/\b(href|src)="([^"]+)"/g, (whole, attr, ref) => {
      if (/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(ref) || ref.startsWith("${")) return whole;
      const path = ref.split("#")[0].split("?")[0];
      if (!path) return whole;
      const target = posix.normalize(posix.join(posix.dirname(rel), decodeURIComponent(path)));
      const onDisk = join(out, ...target.split("/"));
      if (existsSync(onDisk) && (statSync(onDisk).isFile() || existsSync(join(onDisk, "index.html")))) return whole;
      if (attr === "src") { missing.push(`${rel}: src="${ref}"`); return whole; }
      if (!origin) { missing.push(`${rel}: href="${ref}"`); return whole; }
      const repoPath = posix.normalize(posix.join(origin.source, posix.dirname(rel.slice(origin.prefix.length)), path));
      return `${attr}="${REPO_URL}/blob/main/${repoPath}"`;
    });
    if (next !== text) writeFileSync(file, next);
  }
  return missing;
}

export async function buildPages(out = join(repoRoot, "_site")) {
  out = resolve(out);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, "data"), { recursive: true });
  cpSync(join(repoRoot, "site"), out, { recursive: true });
  writeFileSync(join(out, ".nojekyll"), "");
  writeFileSync(join(out, "data/atlas.json"), JSON.stringify(await atlasData(), null, 2) + "\n");
  writeFileSync(join(out, "data/packages.json"), JSON.stringify(packagesData(), null, 2) + "\n");
  buildComponentAtlas(out);
  buildContainers(out);
  buildReviewer(out);
  buildTable(out);
  buildQa(out);
  buildStandards(out);
  buildScreenshots(out);
  const missing = fixLinks(out, [
    { prefix: "containers/", source: "development/gui3-containers" },
    { prefix: "workbench-reviewer/", source: "references/workbench-reviewer" },
    { prefix: "table-atlas/", source: "packages/gui3-table/gui3-table-atlas/review" },
    { prefix: "qa-conformance/", source: "development/gui3-qa/atlas" },
  ]);
  if (missing.length) throw new Error(`Pages bundle has ${missing.length} missing local reference(s):\n${missing.slice(0, 20).join("\n")}`);
  for (const r of ROUTES) if (!existsSync(join(out, r.entry))) throw new Error(`route /${r.route} has no ${r.entry}`);
  const files = [...walk(out)];
  const manifest = { schema: "gui3/pages-bundle/v1", version: JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8")).version,
    routes: ROUTES.map(r => "/" + r.route), files: files.length };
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
