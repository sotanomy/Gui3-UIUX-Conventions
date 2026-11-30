import { build } from "esbuild";
import { readdir, readFile, writeFile, copyFile } from "node:fs/promises";
const widgetStyles = await Promise.all(["vendor/gui3-tokens-0.4.0.css","table-skins.css", "codeoss-widget-rules.css","gui3-table.css"].map(name => readFile("src/shared/" + name, "utf8")));
await writeFile("foundation-starter/styles.css", widgetStyles.join("\n"));
await import("../foundation-starter/scripts/build.mjs");

const result = await build({
  entryPoints: ["src/packages/package-archive.ts"],
  bundle: true,
  format: "esm",
  write: false,
});
const { packageArchive } = await import(
  "data:text/javascript;base64," +
    Buffer.from(result.outputFiles[0].contents).toString("base64")
);
const files = {};
async function collect(relative = "") {
  for (const entry of await readdir("foundation-starter/" + relative, {
    withFileTypes: true,
  })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const key = relative + entry.name;
    if (entry.isDirectory()) await collect(key + "/");
    else files[key] = await readFile("foundation-starter/" + key, "utf8");
  }
}
await collect();
const blob = await packageArchive(files);
await writeFile(
  "dist/foundation-starter.tgz",
  Buffer.from(await blob.arrayBuffer()),
);
await copyFile(
  "review/foundation-engineering-review.html",
  "dist/foundation-review.html",
);
await copyFile(
  "foundation-starter/preview.html",
  "dist/foundation-preview.html",
);
await copyFile("review/compact-table-design.html","dist/compact-table-design.html");

await copyFile("review/table-feature-coverage.html","dist/table-feature-coverage.html");
