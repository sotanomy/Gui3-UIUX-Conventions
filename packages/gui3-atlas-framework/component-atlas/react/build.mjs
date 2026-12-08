// Builds the authentic Component Atlas workbench: React 19 + @gui3/atlas-framework chrome rendering the real
// @gui3/* package sources (no npm publish; esbuild aliases map each package name to its src/ directory).
//   node packages/gui3-atlas-framework/component-atlas/react/build.mjs [--out DIR]
// Output: workbench.js + workbench.css (tokens, package styles and the AtlasCustomIcons WOFF2 inlined as data: URLs).
import { existsSync, readdirSync, statSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = dirname(fileURLToPath(import.meta.url));
const packages = resolve(here, "../../..");
const tokensCss = join(packages, "gui3-tokens/dist/tokens.css");
const iconDir = join(packages, "gui3-icons/fonts"); // GUI3-LAW-003: the one N02 font
export const defaultOut = resolve(here, "../shell/dist");
const pkg = name => join(packages, name);
const aliases = {
  "@gui3/primitives": pkg("gui3-primitives/src/index.ts"), "@gui3/primitives/styles.css": pkg("gui3-primitives/src/styles.css"),
  "@gui3/containers": pkg("gui3-containers/src/index.ts"), "@gui3/containers/styles.css": pkg("gui3-containers/src/styles.css"),
  "@gui3/tree": pkg("gui3-tree/src/index.ts"), "@gui3/tree/styles.css": pkg("gui3-tree/src/styles.css"),
  "@gui3/forms": pkg("gui3-forms/src/index.ts"), "@gui3/forms/styles.css": pkg("gui3-forms/src/styles.css"),
  "@gui3/table": pkg("gui3-table/src/index.ts"), "@gui3/table/styles.css": pkg("gui3-table/src/styles.css"),
  "@gui3/charts": pkg("gui3-charts/src/index.ts"), "@gui3/charts/styles.css": pkg("gui3-charts/src/styles.css"),
  "@gui3/ux-core": pkg("gui3-ux-core/src/index.js"), "@gui3/ux-core/icons": pkg("gui3-ux-core/src/Icon.js"), "@gui3/ux-core/dom": pkg("gui3-ux-core/src/dom/index.js"),
  "@gui3/echarts-offline-bridge": pkg("gui3-echarts-offline-bridge/index.js"), echarts: pkg("gui3-echarts-offline-bridge/index.js"),
  "@gui3/atlas-framework": pkg("gui3-atlas-framework/src/AtlasFrame.tsx"),
  "@gui3/tokens/tokens.css": tokensCss,
};
const aliasPlugin = { name: "gui3-source-alias", setup(b) {
  b.onResolve({ filter: /^(@gui3\/|echarts$)/ }, args => aliases[args.path] ? { path: aliases[args.path] } : { errors: [{ text: `no source alias for ${args.path}` }] });
} };
// Icons used by the workbench chrome: name -> codepoint, read from the shipped AtlasCustomIcons stylesheet.
export const ICONS = ["list-tree", "search", "inspect", "settings-gear", "chevron-left", "chevron-right", "chevron-down", "layout-sidebar-left", "command-palette", "color-mode", "layers", "table", "graph", "pulse", "beaker", "symbol-color", "symbol-numeric", "json", "circuit-board", "dashboard", "close", "pass", "error", "warning", "terminal-cmd", "play", "symbol-field", "symbol-array", "layout-sidebar-right"];

async function iconCss() {
  const css = await readFile(join(iconDir, "custom-icons.css"), "utf8");
  const rules = ICONS.map(name => {
    const code = new RegExp(`\\.i-atlas-${name}::before[^{]*\\{\\s*content:\\s*"\\\\([0-9a-f]+)"`).exec(css)?.[1];
    if (!code) throw new Error(`icon ${name} is missing from custom-icons.css`);
    return `.g3af-frame [data-g3i="${name}"]::before{content:"\\${code}"}`;
  });
  const font = (await readFile(join(iconDir, "custom-icons.woff2"))).toString("base64");
  return `@font-face{font-family:"AtlasCustomIcons";font-display:block;src:url(data:font/woff2;base64,${font}) format("woff2")}\n` +
    `.g3af-frame [data-g3i]{font-family:"AtlasCustomIcons";font-style:normal;font-weight:normal;line-height:1;display:inline-block;speak:never;-webkit-font-smoothing:antialiased}\n${rules.join("\n")}\n`;
}

export async function buildAtlasWorkbench({ outDir = defaultOut } = {}) {
  if (!existsSync(tokensCss)) execFileSync(process.execPath, ["scripts/build.mjs"], { cwd: pkg("gui3-tokens"), stdio: "ignore" });
  const result = await build({
    entryPoints: [join(here, "main.tsx")], bundle: true, format: "iife", jsx: "automatic", platform: "browser", target: "es2022",
    minify: true, write: false, outdir: "out", legalComments: "none", plugins: [aliasPlugin], logLevel: "silent",
    define: { "process.env.NODE_ENV": '"production"' }, loader: { ".woff2": "dataurl" },
  });
  const js = result.outputFiles.find(file => file.path.endsWith(".js")).text;
  const css = result.outputFiles.find(file => file.path.endsWith(".css")).text + "\n" + await iconCss();
  await mkdir(outDir, { recursive: true });
  await Promise.all([writeFile(join(outDir, "workbench.js"), js), writeFile(join(outDir, "workbench.css"), css)]);
  return { js: join(outDir, "workbench.js"), css: join(outDir, "workbench.css"), bytes: js.length + css.length };
}

function newest(dir, seen = 0) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist") continue;
    const path = join(dir, entry.name);
    seen = entry.isDirectory() ? newest(path, seen) : Math.max(seen, statSync(path).mtimeMs);
  }
  return seen;
}

/** Build when dist/ is missing or older than the workbench sources, the package sources it bundles or the tokens. */
export async function ensureAtlasWorkbench({ outDir = defaultOut } = {}) {
  const js = join(outDir, "workbench.js");
  const sources = [here, ...["primitives", "containers", "tree", "forms", "table", "charts", "ux-core"].map(n => pkg(`gui3-${n}/src`)), pkg("gui3-echarts-offline-bridge"), pkg("gui3-atlas-framework/src"), iconDir];
  const stale = !existsSync(js) || !existsSync(join(outDir, "workbench.css")) || sources.some(dir => newest(dir) > statSync(js).mtimeMs);
  if (stale) await buildAtlasWorkbench({ outDir });
  return stale;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const at = process.argv.indexOf("--out");
  const out = await buildAtlasWorkbench({ outDir: at >= 0 ? resolve(process.argv[at + 1]) : defaultOut });
  console.log(`atlas workbench built: ${out.js} + ${out.css} (${out.bytes} bytes)`);
}
