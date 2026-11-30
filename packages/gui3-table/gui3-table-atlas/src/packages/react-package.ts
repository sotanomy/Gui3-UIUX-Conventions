import { files } from "../generated/files";
import { compiled, notices } from "../generated/compiled-recipes";
import { recipeFiles, type Appearance } from "../workbench/use-recipe-source";
import { packageArchive } from "./package-archive";

export const packageName = (id: string) => "@table-atlas/" + id;
export const packageFilename = (id: string) =>
  "table-atlas-" +
  id +
  (id === "configured-table" ? "-2.7.3.tgz" : "-2.2.2.tgz");
export const componentName = (id: string) =>
  id === "configured-table"
    ? "ConfiguredTable"
    : id
        .split("-")
        .map((v) => v[0].toUpperCase() + v.slice(1))
        .join("") + "Table";
export function exampleUsage(id: string) {
  const name = componentName(id);
  return (
    "import " +
    name +
    ' from "' +
    packageName(id) +
    '";\n\nexport default function App() {\n  return <' +
    name +
    " />;\n}"
  );
}
export function packageContents(id: string, appearance: Appearance) {
  const name = componentName(id),
    entry = "src/recipes/" + id + ".tsx";
  const dependencies: Record<string, string> = {
    "@tanstack/react-table": "9.3.1",
  };
  if (id === "sensor-matrix")
    dependencies["@tanstack/react-virtual"] = "3.14.28";
  if (id === "query-console")
    dependencies["@tanstack/match-sorter-utils"] = "9.2.6";
  const manifest = {
    name: packageName(id),
    version: id === "configured-table" ? "2.7.3" : "2.2.2",
    private: true,
    type: "module",
    main: "./dist/index.js",
    types: "./dist/index.d.ts",
    exports: {
      "./styles.css": "./styles.css",
      ".": { types: "./dist/index.d.ts", import: "./dist/index.js" },
    },
    peerDependencies: { react: "^19.0.0", "react-dom": "^19.0.0" },
    dependencies,
    devDependencies: {
      esbuild: "0.28.2",
      "@types/react": "^19",
      "@types/react-dom": "^19",
      typescript: "~7.0.2",
    },
    scripts: { build: "node build.mjs", preview: "node preview.mjs" },
  };
  const scene = files["shared/scene-fixture.tsx"];
  const types =
    scene.slice(
      scene.indexOf("export type Scene"),
      scene.indexOf("export const statuses"),
    ) +
    scene.slice(
      scene.indexOf("export interface RecipeProps"),
      scene.indexOf("export function useRecipeRows"),
    );
  const slots = files["shared/configured-controls.tsx"];
  const slotType =
    id === "configured-table"
      ? slots.slice(
          slots.indexOf("export interface TableActionSlots"),
          slots.indexOf("export function newRecordId"),
        )
      : "";
  const options =
    slotType +
    "export interface TableProps extends RecipeProps" +
    (id === "configured-table" ? ", TableActionSlots" : "") +
    ' {look?: string; density?: "compact" | "comfortable" | "touch" | "default" | "comfort"; theme?: "light" | "dark" | "hc-light" | "hc-dark"; wrap?: boolean; night?: boolean; injectStyles?:boolean; className?:string;}\n';
  const publicTypes =
    'import type {ReactElement} from "react";\n' +
    types +
    options +
    "export declare function " +
    name +
    "(props?:TableProps):ReactElement;\nexport default " +
    name +
    ";\n";
  const appSource =
    '"use client";\nimport {createElement as h} from "react";\nimport {Example} from "./recipes/' +
    id +
    '";\nimport type {RecipeProps} from "./shared/scene-fixture";\nexport type {Scene,RecipeProps} from "./shared/scene-fixture";\n' +
    options;
  const wrapper =
    "export function " +
    name +
    "({look=" +
    JSON.stringify(appearance.look) +
    ",density=" +
    JSON.stringify(appearance.density) +
    ",wrap=" +
    appearance.wrap +
    ",night=" +
    appearance.night +
    ',theme=' + (appearance.theme?.startsWith("hc-") ? JSON.stringify(appearance.theme) : '(night?"dark":"light")') +
    ',className="",injectStyles=true,...data}' +
    ': TableProps = {}) {\n  return h("section", {className:("gui3-root ta-example "+className).trim(),"data-gui3-theme":theme,"data-gui3-density":density==="default"?"comfortable":density==="comfort"?"touch":density,"data-look":look,"data-density":density,"data-wrap":wrap,"data-night":theme==="dark"||theme==="hc-dark"},\n    injectStyles?h("style",null,css):null,h(Example,' +
    (appearance.config
      ? "{...data,config:" + JSON.stringify(appearance.config) + "}"
      : "data") +
    "));\n}\nexport default " +
    name +
    ";\n";
  const css =
    "const css=" + JSON.stringify(files["shared/table-skins.css"]) + ";\n";
  const readme =
    "# " +
    name +
    "\n\nInstall this downloaded archive in a React 19 application:\n\n```sh\nnpm install ./" +
    packageFilename(id) +
    "\n```\n\n```tsx\n" +
    exampleUsage(id) +
    '\n```\n\nThe default export renders the live recipe with the appearance chosen in the atlas. Pass `defaultRows` to seed independent local records. Pass `rows` and `onRowsChange` for a controlled editable table. Supply stable, unique record IDs. Read-only recipes display the current rows. `look`, `density`, `theme`, `wrap`, and `night` override appearance.\n\n```tsx\nimport { useState } from "react";\nimport Table, { type Scene } from "' +
    packageName(id) +
    '";\nconst seed:Scene[]=[{ id:"field-1", site:"Hạ Long", region:"Asia Pacific", sensor:"Optical", status:"Ready", coverage:480, cloud:14, day:"2026-11-25", owner:"Survey team" }];\nexport function MyView(){\n  const [rows,setRows]=useState(seed);\n  return <Table rows={rows} onRowsChange={setRows} />;\n}\n```\n\nTo develop this package, extract it, enter the package folder, run `npm install`, then `npm run preview`. Open the localhost URL printed in the terminal. Run `npm run build` after source edits to rebuild the package. The preview server rebundles source on each browser reload. The endpoint and stream recipes use local fixture adapters.\n';
  const out: Record<string, string> = {
    "package.json": JSON.stringify(manifest, null, 2) + "\n",
    "README.md":
      readme +
      (id === "configured-table"
        ? "\n## Custom controls\n\nEnable Row action buttons and Table control bar in the builder to use these optional slots. Supply renderCellActions to add React controls to each record and renderTableActions to add commands for the filtered, sorted records across all pages.\n\n    <ConfiguredTable renderCellActions={row => <button onClick={() => inspect(row.id)}>Trace</button>} renderTableActions={records => <button onClick={() => report(records)}>Report</button>} />\n\nAdd computed fields using extraColumns={[{id:\"clear\",header:\"Clear sky (%)\",value:row=>100-row.cloud}]}. A field may define width and render. Supply renderSelectionActions(selectedRows) for bulk operations, renderChart(records) for a chart inside the dialog, and renderDataCell(field,row,standard) to override a built-in cell. Field IDs must be unique and must differ from built-in field names.\n\nProvide inspect and report handlers in your application. Use rows and onRowsChange to persist mutations.\n"
        : "") +
      "\n## Code-OSS theme integration\n\nThe component includes scoped widget rules adapted from microsoft/vscode 1.140.0. Their source paths and MIT notice are included in THIRD-PARTY-NOTICES.txt. The theme prop accepts light, dark, hc-light and hc-dark. Density accepts compact, comfortable and touch. Existing night, default and comfort inputs remain supported. N03 semantic tokens resolve VS Code host theme variables before standalone colors. In a host that restricts inline styles, import the package’s styles.css export from your application stylesheet and pass injectStyles={false}. The atlas shell is separate from this component.\n",
    "styles.css": files["shared/table-skins.css"],
    "THIRD-PARTY-NOTICES.txt": notices,
    "dist/index.js":
      '"use client";\nimport {createElement as h} from "react";\nimport {Example} from "./recipe.js";\n' +
      css +
      wrapper.replace(": TableProps = {}", " = {}"),
    "dist/recipe.js": compiled[id],
    "dist/index.d.ts": publicTypes,
    "src/index.tsx":
      appSource +
      css +
      wrapper.replace(
        "h(Example,",
        "h<NonNullable<Parameters<typeof Example>[0]>>(Example,",
      ),
    "tsconfig.json": JSON.stringify(
      {
        compilerOptions: {
          target: "ES2022",
          module: "ESNext",
          moduleResolution: "Bundler",
          jsx: "react-jsx",
          strict: true,
          skipLibCheck: true,
          declaration: true,
          emitDeclarationOnly: true,
          outDir: "dist/types",
          rootDir: "src",
        },
        include: ["src"],
      },
      null,
      2,
    ),
    "build.mjs":
      'import {build} from "esbuild";\nimport {execFileSync} from "node:child_process";\nimport {createRequire} from "node:module";\nimport {writeFileSync} from "node:fs";\nconst require=createRequire(import.meta.url);\nawait build({entryPoints:["src/index.tsx"],outfile:"dist/index.js",bundle:true,packages:"external",format:"esm",jsx:"automatic"});\nexecFileSync(process.execPath,[require("node:path").join(require("node:path").dirname(require.resolve("typescript/package.json")),"bin","tsc"),"-p","tsconfig.json"],{stdio:"inherit"});\nwriteFileSync("dist/index.d.ts",\'export * from "./types/index.js"; export {default} from "./types/index.js";\\n\');\n',
    "preview.mjs":
      'import http from "node:http";\nimport {build} from "esbuild";\nconst markup=\'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
      name +
      '</title><div id="root"></div><script type="module" src="/demo.js"></script></html>\';\nconst server=http.createServer(async (req,res)=>{try{if(req.url==="/demo.js"){const result=await build({stdin:{contents:\'import {createRoot} from "react-dom/client";import Table from "./src/index";createRoot(document.getElementById("root")).render(<Table/>);\',resolveDir:process.cwd(),loader:"tsx"},jsx:"automatic",bundle:true,format:"esm",write:false});res.setHeader("Content-Type","text/javascript");res.end(result.outputFiles[0].text)}else{res.setHeader("Content-Type","text/html");res.end(markup)}}catch(e){res.writeHead(500);res.end(String(e))}});server.listen(0,"127.0.0.1",()=>console.log("http://127.0.0.1:"+server.address().port));\n',
  };
  for (const path of recipeFiles(id)) out["src/" + path] = files[path];
  out[entry] = files["recipes/" + id + ".tsx"];
  if (id === "worker-sort")
    out["src/shared/sort.worker.ts"] = files["shared/sort.worker.ts"];
  return out;
}
export async function downloadPackage(id: string, prefs: Appearance) {
  const blob = await packageArchive(packageContents(id, prefs));
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = packageFilename(id);
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
