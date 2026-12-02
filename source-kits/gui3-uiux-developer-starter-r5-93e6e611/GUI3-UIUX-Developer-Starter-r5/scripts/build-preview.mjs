import { build } from "esbuild-wasm";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const out = new URL("../preview/", import.meta.url);
await mkdir(out, { recursive: true });
await build({
  absWorkingDir: root,
  entryPoints: ["src/main.tsx"],
  outfile: "preview/inspector.js",
  bundle: true,
  minify: true,
  legalComments: "eof",
  define: { "process.env.NODE_ENV": '"production"' },
  target: "es2022"
});
const html = [
  "<!doctype html>",
  '<html lang="en"><head><meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width, initial-scale=1">',
  '<title>GUI3 register inspector</title><link rel="stylesheet" href="inspector.css"></head>',
  '<body class="gui3-root" data-gui3-theme="auto" data-gui3-density="compact">',
  '<div id="root"></div><script src="inspector.js"></script></body></html>'
].join("\n");
await writeFile(new URL("index.html", out), html + "\n");
console.log("Open preview/index.html.");
