#!/usr/bin/env node
// GUI3 v0.10.0 · GitHub Pages bundle: `npm run build:pages` assembles `_site/` (ignored by Git), ONE offline Code-OSS
// workbench (GUI3-LAW-001). There are no breakout pages, card grids or iframes: every route is the same React 19 SPA
// (packages/gui3-gallery/workbench) mounted on `.gui3-root.g3af-frame`, and the route only preselects its editor tab
// and explorer node.
//
//   /workbench/            workbench.js + workbench.css + custom-icons.woff2 (the one N02 font)
//   /<deep link>/          site/index.html with data-route: /, /icons-atlas/, /patterns-atlas/, /workbench-reviewer/,
//                          /component-atlas/, /containers/, /forms-atlas/, /table-atlas/, /charts-atlas/, /tree-atlas/,
//                          /primitives-atlas/, /tokens-atlas/, /qa-conformance/, /standards/ (+ /master-detail/ ...)
//   /data/                 bundle manifest, the federated registry, llms-full.txt and the two-engine receipts (JSON)
//
// Every page works from a sub-path (https://<owner>.github.io/<repo>/) and offline; the build fails on a forbidden CDN
// host, a load-time external URL, a dead local link or a page that does not mount the single workbench.
//
//   node tools/pages/build-pages-bundle.mjs [--out DIR]
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { extname, join, posix, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = fileURLToPath(new URL("../../", import.meta.url));
const workbenchDir = join(repoRoot, "packages/gui3-gallery/workbench");
const { DEEP_LINKS, PACKAGES } = await import(pathToFileURL(join(workbenchDir, "routes.mjs")).href);
const { breakoutPage } = await import(pathToFileURL(join(repoRoot, "packages/gui3-design-governance/src/rules.js")).href);

/** Every deep link and the package editor it opens. "" is the workbench root. */
export const ROUTES = Object.freeze(Object.entries(DEEP_LINKS).map(([route, dir]) => ({
  route, entry: route + "index.html", package: dir, title: PACKAGES.find(p => p.dir === dir).title,
})));
/** The v0.9.0 atlas routes that must still resolve (now into the single workbench). */
export const LEGACY_ROUTES = Object.freeze(["component-atlas/", "workbench-reviewer/", "containers/", "forms-atlas/", "table-atlas/", "charts-atlas/",
  "tree-atlas/", "primitives-atlas/", "tokens-atlas/", "qa-conformance/", "standards/", "master-detail/"]);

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
const isExternal = ref => /^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\$\{|\{)/i.test(ref) || /['`+\\]/.test(ref);
const TEXT = new Set([".html", ".css", ".js", ".mjs", ".svg"]);

export function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) yield* walk(full); else yield full;
  }
}

/** Local href/src that resolve to nothing under `root`. */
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

/** GUI3-LAW-001 over every built page: each mounts .gui3-root.g3af-frame, with no iframe and no card grid. */
export function findBreakoutPages(root) {
  const out = [];
  for (const file of walk(root)) {
    if (extname(file) !== ".html") continue;
    const rel = relative(root, file).split(sep).join("/");
    for (const f of breakoutPage(rel, readFileSync(file, "utf8"))) out.push(`${rel}: ${f.message}`);
  }
  return out;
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
  return { forbidden, external, dead: findDeadLocalLinks(root), breakout: findBreakoutPages(root) };
}

const esc = text => String(text).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** site/index.html with this route's relative asset base, data-route and title filled in. */
export function routePage(template, route, title) {
  const depth = route.split("/").filter(Boolean).length;
  const base = depth ? "../".repeat(depth) : "./";
  return template.replaceAll("@@BASE@@", base).replaceAll("@@ROUTE@@", esc(route)).replaceAll("@@TITLE@@", esc(title));
}

export async function buildPages(out = join(repoRoot, "_site")) {
  out = resolve(out);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, "data/receipts"), { recursive: true });
  writeFileSync(join(out, ".nojekyll"), "");
  const { buildGalleryWorkbench } = await import(pathToFileURL(join(workbenchDir, "build.mjs")).href);
  await buildGalleryWorkbench({ outDir: join(out, "workbench") });
  const template = readFileSync(join(repoRoot, "site/index.html"), "utf8");
  for (const r of ROUTES) {
    mkdirSync(join(out, r.route), { recursive: true });
    writeFileSync(join(out, r.entry), routePage(template, r.route, r.title));
  }
  const gallery = join(repoRoot, "packages/gui3-gallery");
  copyFileSync(join(gallery, "registry/index.registry.json"), join(out, "data/index.registry.json"));
  copyFileSync(join(gallery, "llms-full.txt"), join(out, "llms-full.txt"));
  for (const f of readdirSync(join(repoRoot, "receipts")).filter(f => f.endsWith(".json")).sort()) cpSync(join(repoRoot, "receipts", f), join(out, "data/receipts", f));
  const audit = auditBundle(out);
  const problems = [...audit.dead.map(d => `dead local link ${d}`), ...audit.forbidden.map(d => `forbidden CDN host ${d}`),
    ...audit.external.map(d => `external load-time reference ${d}`), ...audit.breakout.map(d => `GUI3-LAW-001 breakout page ${d}`)];
  if (problems.length) throw new Error(`Pages bundle has ${problems.length} problem(s):\n${problems.slice(0, 30).join("\n")}`);
  const files = [...walk(out)];
  const manifest = { schema: "gui3/pages-bundle/v2", version: JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8")).version,
    shell: "single-workbench", routes: ROUTES.map(r => ({ route: "/" + r.route, package: r.package })), files: files.length + 1 };
  writeFileSync(join(out, "data/bundle.json"), JSON.stringify(manifest, null, 2) + "\n");
  return { out, ...manifest };
}

const isMain = process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;
if (isMain) {
  const argv = process.argv.slice(2);
  const at = argv.indexOf("--out");
  const result = await buildPages(at >= 0 ? argv[at + 1] : undefined);
  console.log(JSON.stringify({ ok: true, out: relative(repoRoot, result.out) || ".", routes: result.routes.length, files: result.files }));
}
