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
import { gunzipSync } from "node:zlib";

const repoRoot = fileURLToPath(new URL("../../", import.meta.url));
const workbenchDir = join(repoRoot, "packages/gui3-gallery/workbench");
const { DEEP_LINKS, PACKAGES } = await import(pathToFileURL(join(workbenchDir, "routes.mjs")).href);
const { breakoutPage } = await import(pathToFileURL(join(repoRoot, "packages/gui3-design-governance/src/rules.js")).href);
const content = await import(pathToFileURL(join(repoRoot, "tools/pages/legacy-content.mjs")).href);
const { ALL_LEAVES, LEAVES, countLeaks, unlinkUpstream, extractDoc, extractSpecimen, finishDoc, itemId, markdownToHtml, receiptSources, sovereign, unlinkPrivate, PRIVATE_LINK } = content;

/** Every deep link (package editor) and every legacy `.html` leaf (editor input). "" is the workbench root. */
// A directory whose index.html is itself a legacy leaf (workbench-reviewer/, master-detail/) opens that leaf's editor input.
const leafAt = entry => ALL_LEAVES.find(l => l.route === entry && l.kind !== "package");
/** The editor input a leaf URL opens: the guides page opens its first document. */
function leafInput(l) {
  if (l.kind === "package") return { title: l.title, kind: l.kind };
  if (l.kind !== "guides") return { title: l.title, kind: l.kind, item: itemId(l.route) };
  const [first] = JSON.parse(readFileSync(join(repoRoot, l.src), "utf8")).documents;
  return { title: first.label, kind: "doc", item: sovereign(`${itemId("workbench-reviewer/guides")}-${first.id}`) };
}
/** Deep links that open a generated editor input instead of their package editor (v0.11.0: the UI-UX Containers directory). */
export const DIRECTORY_INPUTS = Object.freeze({ "uiux-containers/": { title: "GUI3 UI-UX Containers", kind: "uiux", item: "uiux-containers" } });
const DIR_ROUTES = Object.entries(DEEP_LINKS).map(([route, dir]) => {
  if (DIRECTORY_INPUTS[route]) return { route, entry: route + "index.html", package: dir, ...DIRECTORY_INPUTS[route] };
  const leaf = leafAt(route + "index.html");
  return leaf ? { route, entry: route + "index.html", package: dir, title: leaf.title, kind: leaf.kind, item: itemId(leaf.route) }
    : { route, entry: route + "index.html", package: dir, title: PACKAGES.find(p => p.dir === dir).title, kind: "package" };
});
export const ROUTES = Object.freeze([
  ...DIR_ROUTES,
  ...ALL_LEAVES.filter(l => !DIR_ROUTES.some(d => d.entry === l.route)).map(l => ({ route: l.route, entry: l.route, package: l.pkg, ...leafInput(l) })),
]);
/** GUI3-LAW-010: the 38 canonical URLs (root, 15 domain sub-directories, 22 legacy `.html` leaves) the crawler must serve. */
export const CANONICAL_ROUTES = Object.freeze(["",
  "component-atlas/", "containers/", "forms-atlas/", "table-atlas/", "charts-atlas/", "tree-atlas/", "primitives-atlas/", "tokens-atlas/",
  "qa-conformance/", "standards/", "icons-atlas/", "patterns-atlas/", "graph-atlas/", "governance-atlas/", "workbench-reviewer/",
  ...LEAVES.map(l => l.route)]);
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

/** site/index.html with this route's relative asset base, data-route, title and the content index filled in. */
export function routePage(template, route, title, index = []) {
  const depth = route.split("/").length - 1;
  const base = depth ? "../".repeat(depth) : "./";
  return template.replaceAll("@@BASE@@", base).replaceAll("@@ROUTE@@", esc(route)).replaceAll("@@TITLE@@", esc(title))
    .replace("@@CONTENT_INDEX@@", () => JSON.stringify(index).replace(/</g, "\\u003c"));
}

const writeJson = (file, value) => { mkdirSync(join(file, ".."), { recursive: true }); writeFileSync(file, JSON.stringify(value) + "\n"); };
const readRepo = rel => readFileSync(join(repoRoot, rel), "utf8");

/** Build every editor input (docs, specimens, receipts, standards records) into `content/` and return the explorer index. */
async function buildContent(out) {
  const index = [];
  const add = (item, body) => {
    index.push(item);
    if (body) writeJson(join(out, "content", item.id + ".json"), { id: item.id, kind: item.kind, title: item.title, ...body });
  };
  for (const leaf of ALL_LEAVES) {
    const id = itemId(leaf.route);
    if (leaf.kind === "package") { index.push({ id, kind: "package", pkg: leaf.pkg, title: leaf.title, href: leaf.route }); continue; }
    if (leaf.kind === "guides") {
      const data = JSON.parse(readRepo(leaf.src));
      data.documents.forEach((doc, at) => {
        const href = at === 0 ? leaf.route : `${leaf.route}?doc=${encodeURIComponent(doc.id)}`;
        const html = unlinkUpstream(doc.html);
        add({ id: sovereign(`${itemId("workbench-reviewer/guides")}-${doc.id}`), kind: "doc", pkg: leaf.pkg, title: doc.label, href, group: "Reviewer guides" },
          { ...finishDoc(unlinkPrivate(html), doc.title), source: doc.source });
      });
      continue;
    }
    let html, srcRel = leaf.src;
    if (leaf.build) {
      const [rel, fn] = leaf.build.split("#");
      const tmp = join(out, ".build-" + id);
      const mod = await import(pathToFileURL(join(repoRoot, rel)).href);
      await mod[fn]({ outDir: tmp });
      html = readFileSync(join(tmp, "index.html"), "utf8");
      rmSync(tmp, { recursive: true, force: true });
      srcRel = rel;
    } else html = readRepo(leaf.src);
    if (leaf.payloads) {
      const payloads = JSON.parse(/<script type="application\/json" id="payloads">([\s\S]*?)<\/script>/.exec(html)[1]);
      Object.entries(leaf.payloads).forEach(([key, title], at) => {
        const doc = gunzipSync(Buffer.from(payloads[key], "base64")).toString("utf8");
        const item = { id: at === 0 ? id : `${id}-${key}`, kind: "specimen", pkg: leaf.pkg, title: at === 0 ? leaf.title : title, href: at === 0 ? leaf.route : `${leaf.route}?view=${key}` };
        add(item, { ...extractSpecimen(repoRoot, srcRel, doc), source: `${srcRel} (payload ${key})` });
      });
      continue;
    }
    const item = { id, kind: leaf.kind, pkg: leaf.pkg, title: leaf.title, href: leaf.route };
    if (leaf.kind === "doc") {
      const { assets, ...doc } = extractDoc(html, { title: leaf.title, repoRoot, srcRel, route: leaf.route });
      for (const [file, target] of assets) { mkdirSync(join(out, target, ".."), { recursive: true }); copyFileSync(file, join(out, target)); }
      add(item, { ...doc, source: leaf.src });
    } else add(item, { ...extractSpecimen(repoRoot, srcRel, html), source: srcRel });
  }
  for (const r of receiptSources(repoRoot)) {
    copyFileSync(join(repoRoot, r.src), (mkdirSync(join(out, r.path, ".."), { recursive: true }), join(out, r.path)));
    const dir = r.path.split("/")[0] + "/";
    index.push({ id: itemId(r.path), kind: "receipt", pkg: r.pkg, title: r.title, href: `${dir}?open=${itemId(r.path)}`, raw: r.path });
  }
  // /standards/: the Latest Standard release index and the package records, offline (no private github.com links).
  const routesByRepo = new Map(ALL_LEAVES.filter(l => l.src).map(l => [l.src, l.route]));
  const mdLink = href => {
    if (/^https?:/i.test(href)) return PRIVATE_LINK.test(href) ? (PRIVATE_LINK.lastIndex = 0, null) : href;
    const target = posix.normalize(posix.join("archive/latest-standard", href.split("#")[0]));
    return routesByRepo.get(target) ?? null;
  };
  const md = readRepo("archive/latest-standard/00.-gui3-latest-standard-release-index.md");
  add({ id: "standards-latest-index", kind: "doc", pkg: "gui3-standards", title: "Latest Standard release index", href: "standards/?open=standards-latest-index" },
    { ...finishDoc(markdownToHtml(md, mdLink), "GUI3 Latest Standard release index"), source: "archive/latest-standard/00.-gui3-latest-standard-release-index.md" });
  // /uiux-containers/: the GUI3-UIUX-Containers directory (v0.11.0), an editor input backed by data/uiux-containers.json.
  const dirInput = DIRECTORY_INPUTS["uiux-containers/"];
  index.push({ id: dirInput.item, kind: dirInput.kind, pkg: "gui3-containers", title: dirInput.title, href: "uiux-containers/" });
  writeJson(join(out, "data/uiux-containers.json"), uiuxContainersData());
  const catalog = JSON.parse(readRepo("config/package-catalog.json"));
  const rows = catalog.packages.map(p => `<tr><td><code>${esc(p.name)}</code></td><td>${esc(p.version)}</td><td>${esc(p.status ?? "")}</td><td>${(p.publicExports ?? []).map(e => `<code>${esc(e)}</code>`).join(" ")}</td><td><code class="g3doc-hash">${esc(p.packedSha256 ?? "—")}</code></td><td><code class="g3doc-hash">${esc(p.packageSha256 ?? "—")}</code></td></tr>`).join("");
  add({ id: "standards-package-records", kind: "doc", pkg: "gui3-standards", title: "Package records and tarball SHA-256", href: "standards/?open=standards-package-records" },
    { ...finishDoc(`<h1>Package records</h1><p>${catalog.packages.length} workspace packages from <code>config/package-catalog.json</code>: version, status, public exports and the SHA-256 of each reproducible packed tarball (<code>npm run pack:packages</code>). Tarballs are attached to each GitHub release.</p><h2>Records</h2><table><thead><tr><th scope="col">Package</th><th scope="col">Version</th><th scope="col">Status</th><th scope="col">Exports</th><th scope="col">Packed .tgz SHA-256</th><th scope="col">Source SHA-256</th></tr></thead><tbody>${rows}</tbody></table>`, "Package records"), source: "config/package-catalog.json" });
  return index;
}

/** data/uiux-containers.json: GUI3-UIUX-Containers/containers-index.json in its LAW-009 deployed form. The upstream
 * collection key `codeoss` becomes `workbench` (label "Code-OSS"); entry IDs are scrubbed with the rest of the bundle. */
export function uiuxContainersData() {
  const index = JSON.parse(readRepo("catalogs/uiux-containers/containers-index.json"));
  const key = id => (id === "codeoss" ? "workbench" : id);
  const titles = { codeoss: "Code-OSS", design: "Design", trace: "Trace", communication: "Communication", engineering: "Engineering", artcraft: "ArtCraft", templates: "Templates" };
  const collections = Object.entries(index.summary.collections).map(([id, c]) => ({ id: key(id), title: titles[id] ?? id, ...c }));
  const { collections: _drop, ...summary } = index.summary;
  return JSON.parse(sovereign(JSON.stringify({ schema: "gui3/pages-uiux-containers/v1", summary, collections, shells: index.shells,
    entries: index.entries.map(e => ({ ...e, collection: key(e.collection), authoredStateIds: undefined })), containers: index.containers, chipGw: index.chipGw })));
}

// Bundle-time fixes for strings inside third-party specimen scripts and markup: [item id, text, replacement, why].
export const SPECIMEN_PATCHES = Object.freeze([
  ["containers-gui3-n07-container-atlas", "gui3-atlas-framework.html", "../component-atlas/", "the sibling Atlas Framework page is the Component Atlas editor"],
  ["containers-gui3-n07-container-atlas", "gui3-containers-0.1.0-alpha.3.tgz", "../standards/?open=standards-package-records", "the alpha.3 tarball is not shipped; the package records list the released tarballs"],
  ["workbench-reviewer-icons", "'atlas-workbench.html' + fragment", "'../icons-atlas/' + fragment", "the full icon workbench is the @gui3/icons atlas route"],
  ["workbench-reviewer-icons", 'href="atlas-workbench.html"', 'href="../icons-atlas/"', "the full icon workbench is the @gui3/icons atlas route"],
  ["containers-n07-keyboard-review", "gui3-containers-0.1.0-alpha.3.tgz", "../standards/?open=standards-package-records", "the alpha.3 tarball is not shipped"],
]);

/** Point every local link of a doc or specimen at something the bundle serves: a file, an editor input or a package
 * route. Tarballs and archives go to the package records, other missing pages to the release index (docs unlink them). */
function resolveContentLinks(out, index) {
  const hrefs = new Set(index.map(i => i.href.split("?")[0]));
  const served = (target) => {
    const onDisk = join(out, ...target.split("/"));
    return hrefs.has(target) || target in DEEP_LINKS || (existsSync(onDisk) && (statSync(onDisk).isFile() || existsSync(join(onDisk, "index.html"))));
  };
  for (const item of index) {
    if (item.kind !== "doc" && item.kind !== "specimen") continue;
    const file = join(out, "content", item.id + ".json");
    const body = JSON.parse(readFileSync(file, "utf8"));
    for (const [id, from, to, why] of SPECIMEN_PATCHES) if (id === item.id) {
      const before = [body.html, ...(body.scripts ?? []).map(script => script.code)].join("\n");
      if (!before.includes(from)) throw new Error(`specimen patch no longer matches ${id}: ${why}`);
      body.html = body.html.replaceAll(from, to);
      for (const script of body.scripts ?? []) script.code = script.code.replaceAll(from, to);
    }
    const dir = posix.dirname(item.href.split("?")[0]);
    body.html = body.html.replace(/<a\b([^>]*?)\bhref="([^"]*)"([^>]*)>([\s\S]*?)<\/a>/gi, (whole, pre, ref, post, text) => {
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\{\{|\$\{)/i.test(ref) || ref === "") return whole;
      const path = ref.split("#")[0].split("?")[0];
      if (!path) return whole;
      const target = posix.normalize(posix.join(dir === "." ? "" : dir, decodeURIComponent(path)));
      if (!target.startsWith("..") && served(target.replace(/^\.\/?/, ""))) return whole;
      const fallback = /\.(?:tgz|zip|tar\.gz)$/i.test(path) ? "standards/?open=standards-package-records" : "standards/?open=standards-latest-index";
      if (item.kind === "doc") return `<span class="g3doc-offline" title="Not part of the offline bundle: ${esc(ref)}">${text}</span>`;
      return `<a${pre}href="{{gui3-base}}${fallback}"${post}>${text}</a>`;
    });
    writeFileSync(file, JSON.stringify(body) + "\n");
  }
}

/** /data/atlas.json (Component Atlas records) and /data/packages.json (every @gui3/* package with version and SHA-256). */
async function buildData(out) {
  const registry = join(repoRoot, "packages/gui3-atlas-framework/component-atlas/shell/registry.mjs");
  if (existsSync(registry)) {
    const { records } = await import(pathToFileURL(registry).href);
    writeFileSync(join(out, "data/atlas.json"), JSON.stringify({ schema: "gui3/pages-atlas/v1", records: records.map(r => ({ id: r.id, title: r.title, package: r.package,
      version: r.version, exportName: r.exportName, region: r.region, source: r.source, tsx: r.tsx, states: r.states.map(s => ({ id: s.id, action: s.action, expected: s.expected })) })) }, null, 2) + "\n");
  }
  const catalog = JSON.parse(readRepo("config/package-catalog.json"));
  writeFileSync(join(out, "data/packages.json"), JSON.stringify({ schema: "gui3/pages-packages/v2", packages: catalog.packages.map(p => ({ name: p.name, version: p.version,
    status: p.status, directory: p.directory, packedSha256: p.packedSha256 ?? null, packageSha256: p.packageSha256 ?? null })) }, null, 2) + "\n");
}

/** GUI3-LAW-009: scrub every text file of the bundle and return what is left (must be nothing). */
export function scrubBundle(root) {
  const left = [];
  for (const file of walk(root)) {
    if (!/\.(html|css|js|mjs|json|txt|svg)$/.test(file)) continue;
    const text = readFileSync(file, "utf8");
    const next = sovereign(text);
    if (next !== text) writeFileSync(file, next);
    const rel = relative(root, file).split(sep).join("/");
    if (countLeaks(rel) || countLeaks(next)) left.push(rel);
  }
  return left;
}

/** GUI3-LAW-009/010 audit over a built bundle: leaked names and private repository links. */
export function auditSovereignty(root) {
  const leaks = [], privateLinks = [];
  for (const file of walk(root)) {
    const rel = relative(root, file).split(sep).join("/");
    if (countLeaks(rel)) leaks.push(`${rel}: file name`);
    if (!/\.(html|css|js|mjs|json|txt|svg)$/.test(file)) continue;
    const text = readFileSync(file, "utf8");
    const n = countLeaks(text);
    if (n) leaks.push(`${rel}: ${n} codeoss/vscode occurrence(s)`);
    if (/\.(html|json)$/.test(file) && rel.startsWith("content/") || file.endsWith(".html")) {
      for (const m of text.matchAll(/href=\\?"https:\/\/github\.com\/duongtu-codex\/Gui3-UIUX-Conventions\/(?:blob|tree)\/[^"\\]*/gi)) privateLinks.push(`${rel}: ${m[0].slice(6, 120)}`);
    }
  }
  return { leaks, privateLinks };
}

/** v0.13.0: the Atlas-00 Suite Hub is the primary `/` and the six separated Domain Atlases live at /atlases/<slug>/, all promoted from
 * the verified Track 05 builds (each is one zero-CDN VS Code 1.150.0-style workbench, GUI3-LAW-001: #gui3-workbench.gui3-root.g3af-frame).
 * The previous root reviewer workbench (all 66 reviewer docs) moves to /legacy-workbench/. */
export const SEPARATED_ATLASES = Object.freeze([
  { slug: "workbench-1150", file: "Atlas-Gui3-Workbench-1150-Base.html", title: "Workbench 1.150.0 Base" },
  { slug: "icons", file: "Atlas-Gui3-Icons.html", title: "Icons" },
  { slug: "product-icons", file: "Atlas-Gui3-Product-Icons.html", title: "Product Icons" },
  { slug: "table", file: "Atlas-Gui3-Table.html", title: "Table" },
  { slug: "ui-containers", file: "Atlas-Gui3-UI-Containers.html", title: "UI Containers" },
  { slug: "primitives", file: "Atlas-Gui3-Primitives.html", title: "Primitives" },
  { slug: "charts", file: "Atlas-Gui3-Charts.html", title: "Charts" },
  { slug: "tree", file: "Atlas-Gui3-Tree.html", title: "Tree" },
  { slug: "forms", file: "Atlas-Gui3-Forms.html", title: "Forms" },
  { slug: "patterns", file: "Atlas-Gui3-Patterns.html", title: "Patterns" },
  { slug: "tokens", file: "Atlas-Gui3-Tokens.html", title: "Tokens" },
  { slug: "ux-core", file: "Atlas-Gui3-UX-Core.html", title: "UX Core" },
  { slug: "graph", file: "Atlas-Gui3-Graph.html", title: "Graph" },
  { slug: "host-bridge", file: "Atlas-Gui3-Host-Bridge.html", title: "Host Bridge" },
  { slug: "reviewer", file: "Atlas-Gui3-Workbench-Reviewer.html", title: "Reviewer" },
  { slug: "qa-lint", file: "Atlas-Gui3-QA-and-Lint.html", title: "QA & Lint" },
  { slug: "governance-qa", file: "Atlas-Gui3-Governance-and-Laws.html", title: "Governance & Laws" },
  { slug: "rtl-waveforms", file: "Atlas-Gui3-RTL-Waveform-Studio.html", title: "RTL Waveforms" },
  { slug: "serdes-eye", file: "Atlas-Gui3-SERDES-Eye-Analyzer.html", title: "SERDES Eye" },
  { slug: "inside-pages", file: "Atlas-Gui3-Inside-Pages.html", title: "Inside Pages" },
]);
export const ATLAS_SOURCE_DIR = "atlases/dist";
/** The legacy root: the same single workbench, route "", with its assets one level up (the page now lives at /legacy-workbench/). */
const LEGACY_ROOT = "legacy-workbench/";
const SUITE_BAR = (prefix) => `<div data-v0130-bridge="1" style="height:26px;display:flex;align-items:center;gap:8px;padding:0 10px;background:#181818;color:#e6edf3;font:600 11px/1 system-ui,sans-serif;border-bottom:1px solid #30363d"><span>GUI3 v0.15.0 SUITE (1.150.0 Core):</span><a href="${prefix}" style="color:#58a6ff">Suite Hub</a>${SEPARATED_ATLASES.map(a => `<a href="${prefix}atlases/${a.slug}/" style="color:#58a6ff">${esc(a.title)}</a>`).join("")}</div>`;
function buildSeparatedAtlases(out, template, index) {
  const src = join(repoRoot, ATLAS_SOURCE_DIR);
  // 1. archive the legacy root workbench, then 2. install the hub at / and the atlases (the hub is also the /atlases/ index).
  mkdirSync(join(out, LEGACY_ROOT), { recursive: true });
  writeFileSync(join(out, LEGACY_ROOT, "index.html"), routePage(template.replaceAll("@@BASE@@", "../"), "", "GUI3 Legacy Reviewer Workbench", index).replace(/<body>/, `<body><style>#gui3-workbench,.g3af-frame{height:calc(100dvh - 27px)!important;min-height:0!important}</style>${SUITE_BAR("../")}`));
  const frame = html => {
    if (!html.includes('id="gui3-workbench" class="gui3-root g3af-frame"')) throw new Error("promoted atlas does not mount #gui3-workbench.gui3-root.g3af-frame");
    return html;
  };
  writeFileSync(join(out, "index.html"), frame(readFileSync(join(src, "index.html"), "utf8")));
  mkdirSync(join(out, "atlases"), { recursive: true });
  writeFileSync(join(out, "atlases/index.html"), frame(readFileSync(join(src, "index.html"), "utf8")));
  for (const a of SEPARATED_ATLASES) {
    mkdirSync(join(out, "atlases", a.slug), { recursive: true });
    writeFileSync(join(out, "atlases", a.slug, "index.html"), frame(readFileSync(join(src, a.file), "utf8")));
  }
}

export async function buildPages(out = join(repoRoot, "_site")) {
  out = resolve(out);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, "data/receipts"), { recursive: true });
  writeFileSync(join(out, ".nojekyll"), "");
  const { buildGalleryWorkbench } = await import(pathToFileURL(join(workbenchDir, "build.mjs")).href);
  await buildGalleryWorkbench({ outDir: join(out, "workbench") });
  const template = readFileSync(join(repoRoot, "atlases/site/index.html"), "utf8");
  const index = await buildContent(out);
  await buildData(out);
  resolveContentLinks(out, index);
  writeFileSync(join(out, "content/index.json"), JSON.stringify(index, null, 2) + "\n");
  for (const r of ROUTES) {
    mkdirSync(join(out, r.entry, ".."), { recursive: true });
    writeFileSync(join(out, r.entry), routePage(template, r.route, r.title, index));
  }
  const gallery = join(repoRoot, "packages/gui3-gallery");
  copyFileSync(join(gallery, "registry/index.registry.json"), join(out, "data/index.registry.json"));
  copyFileSync(join(gallery, "llms-full.txt"), join(out, "llms-full.txt"));
  for (const f of readdirSync(join(repoRoot, "receipts")).filter(f => f.endsWith(".json")).sort()) cpSync(join(repoRoot, "receipts", f), join(out, "data/receipts", f));
  buildSeparatedAtlases(out, template, index);
  const leftover = scrubBundle(out);
  const audit = auditBundle(out);
  const sovereignty = auditSovereignty(out);
  const problems = [...leftover.map(f => `GUI3-LAW-009 codeoss/vscode left in ${f}`), ...sovereignty.privateLinks.map(d => `GUI3-LAW-010 private repository link ${d}`),...audit.dead.map(d => `dead local link ${d}`), ...audit.forbidden.map(d => `forbidden CDN host ${d}`),
    ...audit.external.map(d => `external load-time reference ${d}`), ...audit.breakout.map(d => `GUI3-LAW-001 breakout page ${d}`)];
  if (problems.length) throw new Error(`Pages bundle has ${problems.length} problem(s):\n${problems.slice(0, 30).join("\n")}`);
  const files = [...walk(out)];
  const manifest = { schema: "gui3/pages-bundle/v2", version: JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8")).version,
    shell: "single-workbench", routes: ROUTES.map(r => ({ route: "/" + r.route, package: r.package, kind: r.kind })),
    canonical: CANONICAL_ROUTES.map(r => "/" + r), items: index.length, files: files.length + 1 };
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
