import { build } from "esbuild";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";

const root = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(await readFile(join(root, "node_modules/@gui3/containers/package.json"), "utf8"));
const result = await build({
  absWorkingDir: root, entryPoints: ["src/main.tsx"], bundle: true, write: false,
  format: "iife", target: ["es2022"], jsx: "automatic", outdir: "dist",
  minify: true, legalComments: "inline", define: { CONTAINER_VERSION: JSON.stringify(pkg.version), "process.env.NODE_ENV": '"production"' }
});
const css = result.outputFiles.find(file => file.path.endsWith(".css")).text;
const js = result.outputFiles.find(file => file.path.endsWith(".js")).text.replace(/<\/script/gi, "<\\/script");
const notices = [];
for (const file of [
  "@gui3/tokens/licenses/GitHub-Light-Default-LICENSE.txt", "@gui3/tokens/licenses/One-Dark-Pro-LICENSE.txt",
  "@gui3/ux-core/THIRD-PARTY-NOTICES.md", "@gui3/ux-core/notices/ATLAS-NOTICES.md",
  "@gui3/ux-core/notices/Codicons-CC-BY-4.0.txt", "@gui3/primitives/notices/close-icon.txt",
  "react/LICENSE", "react-dom/LICENSE", "scheduler/LICENSE"
]) notices.push(file + "\n" + await readFile(join(root,"node_modules",file), "utf8"));
const html = '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Container workbench · GUI3 N07</title><style>'
  + css + '</style></head><body style="margin:0"><div id="root"></div><script>' + js + '</script><script type="text/plain" id="third-party-notices">'
  + notices.join("\n\n").replace(/<\/script/gi,"<\\/script") + '</script></body></html>\n';
await mkdir(join(root,"dist"), { recursive: true });
await writeFile(join(root,"dist","n07-container-atlas.html"),html);
console.log("Built offline N07 Container Atlas (" + Buffer.byteLength(html) + " bytes)");
