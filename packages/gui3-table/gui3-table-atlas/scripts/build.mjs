import { build } from "esbuild";
import { readFile, writeFile, readdir, mkdir } from "node:fs/promises";
const read = (p) => readFile(p, "utf8");
const write = (p, v) => writeFile(p, v);
await mkdir("src/generated", { recursive: true });
await mkdir("dist", { recursive: true });
const w = await build({
  entryPoints: ["src/shared/sort.worker.ts"],
  bundle: true,
  minify: true,
  format: "iife",
  write: false,
});
await write(
  "src/generated/worker-source.ts",
  "export const workerSource = " +
    JSON.stringify(w.outputFiles[0].text) +
    ";\n",
);
const names = (await readdir("src/recipes")).filter((n) => n.endsWith(".tsx"));
const files = {};
for (const path of [
  ...names.map((n) => "recipes/" + n),
  "shared/scene-fixture.tsx",
  "shared/configured-controls.tsx",
  "foundation/state/typed-filters.ts",
  "foundation/control-bar/TableCommandIcon.tsx","foundation/control-bar/CompactCommandPanel.tsx","foundation/control-bar/RuleBar.tsx",
  "foundation/inspectors/SidePeek.tsx",
  "foundation/grid/ColumnWidthControl.tsx", "foundation/grid/RichDataCells.tsx", "foundation/grid/RecordChartDialog.tsx", "foundation/grid/LoadSurface.tsx",
  "shared/table-engine.tsx",
  "shared/table-skins.css",
  "shared/sort.worker.ts",
  "generated/worker-source.ts",
])
  files[path] = await read("src/" + path);
// Export the same ordered CSS that the workbench loads, without network imports.
files["shared/table-skins.css"] = [await read("src/shared/vendor/gui3-tokens-0.4.0.css"), files["shared/table-skins.css"], await read("src/shared/codeoss-widget-rules.css"), await read("src/shared/gui3-table.css")].join("\n");
const index = names
  .map(
    (n, i) =>
      "import {Example as E" +
      i +
      "} from '../recipes/" +
      n.slice(0, -4) +
      "';",
  )
  .join("\n");
let states = {};
try {
  states = JSON.parse(await read("review/states.json"));
} catch {}
await write(
  "src/generated/files.ts",
  index +
    "\nexport const components:Record<string,()=>React.JSX.Element>={" +
    names.map((n, i) => JSON.stringify(n.slice(0, -4)) + ":E" + i).join(",") +
    "};\nexport const files:Record<string,string>=" +
    JSON.stringify(files) +
    ";\nexport const snapshots:Record<string,Record<string,{caption:string;html:string}>>=" +
    JSON.stringify(states) +
    ";",
);
const compiled = {};
for (const n of names) {
  const output = await build({
    entryPoints: ["src/recipes/" + n],
    bundle: true,
    write: false,
    packages: "external",
    jsx: "automatic",
    format: "esm",
    target: "es2022",
  });
  compiled[n.slice(0, -4)] = output.outputFiles[0].text;
}
const notices = (
  await Promise.all(
    (await readdir("third-party-licenses")).map(
      async (n) => n + "\n" + (await read("third-party-licenses/" + n)),
    ),
  )
).join("\n\n");
await write(
  "src/generated/compiled-recipes.ts",
  "export const compiled:Record<string,string>=" +
    JSON.stringify(compiled) +
    ";\nexport const notices=" +
    JSON.stringify(notices) +
    ";",
);
const r = await build({
  entryPoints: ["src/workbench/Atlas.tsx"],
  bundle: true,
  minify: true,
  jsx: "automatic",
  format: "iife",
  define: { "process.env.NODE_ENV": '"production"' },
  outdir: "dist",
  write: false,
  legalComments: "inline",
});
const js = r.outputFiles
  .find((x) => x.path.endsWith(".js"))
  .text.replace(/<\/script/gi, "<\\/script");
const css = r.outputFiles.find((x) => x.path.endsWith(".css")).text;
await write(
  "dist/index.html",
  '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Table Atlas · React packages</title><style>' +
    css +
    '</style></head><body><div id="root"></div><script>' +
    js +
    "</script></body></html>",
);
await import("./export-foundation.mjs");
