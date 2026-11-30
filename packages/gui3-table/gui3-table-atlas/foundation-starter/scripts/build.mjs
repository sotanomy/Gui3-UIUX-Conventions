import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import { readFileSync, writeFileSync } from "node:fs";
const result = await build({
  absWorkingDir: fileURLToPath(new URL("../", import.meta.url)),
  entryPoints: ["src/main.tsx"],
  jsx: "automatic",
  bundle: true,
  minify: true,
  write: false,
  define: { "process.env.NODE_ENV": '"production"' },
});
const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
writeFileSync(
  new URL("../preview.html", import.meta.url),
  '<!doctype html><html lang="en"><meta charset="utf-8"><title>Foundation starter</title><style>body{margin:24px}main>section{margin-block:12px}main table{margin-block:8px}'+css+'</style><div id="root"></div><script>' +
    result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script") +
    "</script></html>",
);
