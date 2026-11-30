import {build} from "esbuild";
import {readFile, writeFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {dirname,resolve} from "node:path";
import {createRequire} from "node:module";

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const {outputFiles} = await build({
  absWorkingDir: here, entryPoints:["main.tsx"], outdir:"build", bundle:true, write:false, format:"iife",
  jsx:"automatic",minify:true,legalComments:"inline",define:{"process.env.NODE_ENV":'"production"'}
});
const js = outputFiles.find(f=>f.path.endsWith(".js")).text.replace(/<\/script/gi,"<\\/script");
const css = outputFiles.find(f=>f.path.endsWith(".css")).text;
const notices = [];
for (const [pkg,file] of [["react","LICENSE"],["react-dom","LICENSE"],["scheduler","LICENSE"],
  ["@gui3/ux-core","THIRD-PARTY-NOTICES.md"],["@gui3/ux-core","notices/Codicons-CC-BY-4.0.txt"],
  ["@gui3/primitives","notices/close-icon.txt"],["@gui3/tokens","licenses/GitHub-Light-Default-LICENSE.txt"],
  ["@gui3/tokens","licenses/One-Dark-Pro-LICENSE.txt"]]) {
  const dir = dirname(require.resolve(pkg+"/package.json"));
  notices.push({package:pkg,file,text:await readFile(resolve(dir,file),"utf8")});
}
const html = '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Primitives Atlas · @gui3/primitives 0.1.0-alpha.2</title><style>'+css+'</style></head><body><div id="app"></div><script>'+js+'</script><script type="application/json" id="third-party-notices">'+JSON.stringify(notices).replaceAll("<","\\u003c")+'</script></body></html>\n';
await writeFile(resolve(here,"demo.html"),html);
console.log("Built demo.html from public package exports ("+Buffer.byteLength(html)+" bytes).");
