import { build } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";

const root = dirname(fileURLToPath(import.meta.url));
const result = await build({
  plugins: [{
    name: "atlas-source",
    setup(builder) {
      builder.onResolve({filter: /^atlas-text:(Workbench|CaptureInspector)\.tsx$/}, args => ({
        path: join(root, "src", args.path.slice("atlas-text:".length)), namespace: "atlas-source"
      }));
      builder.onLoad({filter: /.*/, namespace: "atlas-source"}, async args => ({
        contents: await readFile(args.path, "utf8"), loader: "text"
      }));
    }
  }],
  absWorkingDir: root, entryPoints: ["src/main.tsx"], bundle: true, write: false,
  format: "iife", target: ["es2022"], jsx: "automatic", outdir: "dist",
  minify: true, legalComments: "inline", define: { "process.env.NODE_ENV": '"production"' }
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
const html = '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>N07 Container Atlas · GUI3</title><style>'
  + css + '</style></head><body style="margin:0"><div id="root"></div><script>' + js + '</script><script type="text/plain" id="third-party-notices">'
  + notices.join("\n\n").replace(/<\/script/gi,"<\\/script") + '</script></body></html>\n';

await writeFile(join(root,"..","assets","n07-container-atlas.html"),html);
console.log("Built offline N07 Container Atlas (" + Buffer.byteLength(html) + " bytes)");

// The portable decision Atlas carries one standalone HTML file per route.
const chooserPath = join(root, "..", "assets", "package-decision-atlas.html");
const chooser = await readFile(chooserPath, "utf8");
const payload = /(<script type="application\/octet-stream" id="embedded-n07">)[^<]+(<\/script>)/g;
if ([...chooser.matchAll(payload)].length !== 1) throw new Error("Expected one N07 route in decision Atlas");
await writeFile(chooserPath, chooser.replace(payload, (_, open, close) => open + Buffer.from(html).toString("base64") + close));
