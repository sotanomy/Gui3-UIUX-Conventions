// Builds the single GUI3 Code-OSS workbench (React 19) from this checkout's package sources: every `@gui3/*` import
// resolves to packages/<dir>/src, each package contributes packages/<dir>/atlas/pane.tsx, and the workspace facts the
// panel shows (governance problems, GOV-COV-001 rules, DAG, tarball SHA-256s) are computed here at build time.
//   node packages/gui3-gallery/workbench/build.mjs [--out DIR]
// Output: workbench.js, workbench.css and custom-icons.woff2 (the one N02 font, referenced by relative URL).
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const here = dirname(fileURLToPath(import.meta.url));
const packages = resolve(here, "../..");
const repoRoot = resolve(packages, "..");
export const defaultOut = resolve(here, "dist");
const readJson = file => JSON.parse(readFileSync(file, "utf8"));

const OVERRIDES = {
  "@gui3/atlas-framework/specimen-pane": "gui3-atlas-framework/atlas/SpecimenPane.tsx",
  "@gui3/icons/icon.css": "gui3-icons/src/components/icon.css",
  "@gui3/tokens/tokens.css": "gui3-tokens/dist/tokens.css",
  "@gui3/ux-core/dom": "gui3-ux-core/src/dom/index.js",
  "@gui3/ux-core/icons": "gui3-ux-core/src/Icon.js",
  "@gui3/echarts-offline-bridge": "gui3-echarts-offline-bridge/index.js",
};
const EXT = [".tsx", ".ts", ".js", ".mjs"];
/** `@gui3/<name>[/sub]` -> workspace source file, or null. */
export function resolveWorkspace(spec) {
  if (OVERRIDES[spec]) return join(packages, OVERRIDES[spec]);
  const m = /^@gui3\/([a-z0-9-]+)(\/.*)?$/.exec(spec);
  if (!m) return null;
  const dir = join(packages, `gui3-${m[1]}`), sub = m[2] ?? "";
  const candidates = sub === "" ? EXT.map(e => `src/index${e}`) : [
    ...(/\.(css|json)$/.test(sub) ? [`src${sub}`, sub.slice(1)] : []),
    ...EXT.map(e => `src${sub}${e}`), ...EXT.map(e => `src${sub}/index${e}`), ...EXT.map(e => `src/components${sub}${e}`),
  ];
  return candidates.map(c => join(dir, c)).find(existsSync) ?? null;
}

const sourcePlugin = { name: "gui3-workspace-source", setup(b) {
  b.onResolve({ filter: /^echarts$/ }, () => ({ path: join(packages, "gui3-echarts-offline-bridge/index.js") }));
  b.onResolve({ filter: /^@gui3\// }, args => { const hit = resolveWorkspace(args.path); return hit ? { path: hit } : { errors: [{ text: `no workspace source for ${args.path}` }] }; });
  b.onResolve({ filter: /^gui3:workbench-data$/ }, () => ({ path: "workbench-data", namespace: "gui3" }));
  b.onLoad({ filter: /.*/, namespace: "gui3" }, async () => ({ contents: JSON.stringify(await workbenchData()), loader: "json" }));
} };

/** Facts the panel, explorer and palette show: computed from the workspace, never fetched at runtime. */
export async function workbenchData() {
  const imp = rel => import(pathToFileURL(join(packages, rel)).href);
  const [{ RULES }, { topoOrder }, { verifyWorkspace }, { federateRegistries }] = await Promise.all([
    imp("gui3-conventions-coverage/src/index.js"), imp("gui3-graph/src/index.js"), imp("gui3-design-governance/src/verify.js"), imp("gui3-gallery/src/index.js")]);
  const graph = readJson(join(packages, "gui3-graph/graph.json"));
  const tokens = readJson(join(packages, "gui3-tokens/registry/tokens.registry.json")).tokens;
  const catalog = readJson(join(repoRoot, "config/package-catalog.json"));
  const index = federateRegistries(repoRoot);
  const problems = verifyWorkspace(repoRoot).findings.map(({ layer, rule, path, line, message }) => ({ layer, rule, path, line, message }));
  return {
    version: readJson(join(repoRoot, "package.json")).version, upstreamBaseline: graph.upstreamBaseline,
    tokens: tokens.map(t => ({ css: t.css, host: t.host ?? [] })),
    items: index.items.map(({ id, name, package: pkg, kind, import: imp2 }) => ({ id, name, package: pkg, kind, import: imp2 })),
    rules: RULES.rules.map(r => ({ id: r.id, title: r.title, owner: r.owner, cases: r.cases.length, positive: r.cases.filter(c => c.kind === "positive").length, fault: r.cases.filter(c => c.kind === "fault").length })),
    cases: RULES.rules.flatMap(r => r.cases.map(c => ({ id: c.id, rule: r.id, kind: c.kind }))),
    graph: topoOrder(graph.nodes).map(id => graph.nodes.find(n => n.id === id)).map(n => ({ id: n.id, package: n.package, runtime: n.links.runtime })),
    problems,
    tarballs: catalog.packages.map(p => ({ name: p.name, version: p.version, sha256: p.packedSha256 ?? p.packageSha256 ?? "pending" })),
  };
}

/** One font-face plus `.codicon-<slug>` and `[data-g3i="<slug>"]` glyph rules for all 1,300 icons. */
function iconCss() {
  const glyphs = readJson(join(packages, "gui3-icons/src/catalog/glyphs.json"));
  const rules = glyphs.map(g => `.codicon-${g.n}::before,[data-g3i="${g.n}"]::before{content:"\\${g.h.slice(2).toLowerCase()}"}`);
  return `@font-face{font-family:"custom-icons";font-display:block;src:url(custom-icons.woff2) format("woff2")}\n@font-face{font-family:"codicon";font-display:block;src:url(custom-icons.woff2) format("woff2")}\n@font-face{font-family:"AtlasCustomIcons";font-display:block;src:url(custom-icons.woff2) format("woff2")}\n` +
    `.codicon,[data-g3i]{font-family:"custom-icons","codicon";font-style:normal;font-weight:normal;line-height:1;display:inline-block;speak:never;-webkit-font-smoothing:antialiased;text-decoration:none}\n${rules.join("\n")}\n`;
}

export async function buildGalleryWorkbench({ outDir = defaultOut } = {}) {
  if (!existsSync(join(packages, "gui3-tokens/dist/tokens.css"))) execFileSync(process.execPath, ["scripts/build.mjs"], { cwd: join(packages, "gui3-tokens"), stdio: "ignore" });
  const result = await build({
    entryPoints: [join(here, "main.tsx")], bundle: true, format: "iife", jsx: "automatic", platform: "browser", target: "es2022",
    minify: true, write: false, outdir: "out", legalComments: "none", plugins: [sourcePlugin], logLevel: "silent", absWorkingDir: packages,
    define: { "process.env.NODE_ENV": '"production"' }, loader: { ".woff2": "dataurl", ".ttf": "dataurl" },
    nodePaths: [join(repoRoot, "node_modules")],
  });
  const js = result.outputFiles.find(f => f.path.endsWith(".js")).text;
  const css = result.outputFiles.find(f => f.path.endsWith(".css")).text + "\n" + iconCss();
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "workbench.js"), js);
  writeFileSync(join(outDir, "workbench.css"), css);
  copyFileSync(join(packages, "gui3-icons/fonts/custom-icons.woff2"), join(outDir, "custom-icons.woff2"));
  return { js: join(outDir, "workbench.js"), css: join(outDir, "workbench.css"), bytes: js.length + css.length };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const at = process.argv.indexOf("--out");
  const out = await buildGalleryWorkbench({ outDir: at >= 0 ? resolve(process.argv[at + 1]) : defaultOut });
  console.log(`GUI3 workbench built: ${out.js} + ${out.css} (${out.bytes} bytes)`);
}
