// Verify what a consumer receives from both Get code exports.
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdtemp, writeFile, mkdir, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
const root = process.cwd();
const tmp = await mkdtemp(path.join(root, ".atlas-test-"));
const require = createRequire(import.meta.url);
const buildOptions = {
  platform: "node",
  bundle: true,
  format: "cjs",
  jsx: "automatic",
  logLevel: "silent",
};
async function compile(contents, name, dir = root) {
  const outfile = path.join(tmp, name + ".cjs");
  await build({
    ...buildOptions,
    stdin: { contents, resolveDir: dir, loader: "tsx" },
    outfile,
  });
  return require(outfile);
}
try {
  const { copySource, packageContents, foundationFeatures } = await compile(
    'export {copySource} from "./src/workbench/use-recipe-source"; export {packageContents} from "./src/packages/react-package"; export {foundationFeatures} from "./src/recipes/configured-table";',
    "generators",
  );
  const prefs = {
    look: "grid",
    density: "touch",
    theme: "hc-dark",
    wrap: false,
    night: false,
    config: {
      ...foundationFeatures,
      statusFilter: true,
      resize: true,
      initialSearch: "Mekong",
      initialStatus: "Review",
      initialWidths: { site: 247 },
      initialDisplay: {
        hidden: { sensor: false },
        pinning: { start: ["region"], end: [] },
        columnOrder: ["status", "site"],
        viewDensity: "comfort",
        viewWrap: "wrap",
      },
    },
  };
  const files = packageContents("configured-table", prefs);
  for (const [name, content] of Object.entries(files)) {
    const location = path.join(tmp, name);
    await mkdir(path.dirname(location), { recursive: true });
    await writeFile(location, content);
  }
  const render =
    'import {renderToStaticMarkup} from "react-dom/server"; export const result=renderToStaticMarkup(<ConfiguredTable/>);';
  const copied = await compile(
    copySource("configured-table", prefs) + "\n" + render,
    "copied",
    tmp,
  );
  const packaged = await compile(
    'import ConfiguredTable from "./dist/index.js";\n' + render,
    "packaged",
    tmp,
  );
  for (const result of [copied.result, packaged.result]) {
    assert.match(result, /data-gui3-theme="hc-dark" data-gui3-density="touch"/);
    assert.match(result, /data-view-density="comfort" data-view-wrap="wrap"/);
    const table = result.slice(
      result.indexOf("<table"),
      result.indexOf("</table>"),
    );
    assert.equal((table.match(/data-record-id=/g) || []).length, 1);
    assert.match(table, /data-record-id="SC-1402"/);
    assert.doesNotMatch(table, /data-column-id="sensor"/);
    const fields = [
      ...table
        .slice(0, table.indexOf("</thead>"))
        .matchAll(/data-column-id="([^"]+)"/g),
    ].map((m) => m[1]);
    assert.deepEqual(fields.slice(0, 3), ["region", "status", "site"]);
    assert.match(table, /width:247px/);
  }
  console.log(
    "Copied TSX and packaged entry: matching record, visibility, column order, logical pinning, width, density and wrapping passed.",
  );
} finally {
  await rm(tmp, { recursive: true, force: true });
}
