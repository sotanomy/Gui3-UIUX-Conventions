import {build} from "esbuild";
import {createHash} from "node:crypto";
import {readFile,writeFile,mkdir} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {dirname,join} from "node:path";

const root=dirname(fileURLToPath(import.meta.url));
const tarball=await readFile(join(root,"../vendor/gui3-containers-0.1.0-alpha.5.tgz"));
const digest=createHash("sha256").update(tarball).digest("hex");
const result=await build({
  absWorkingDir:root,entryPoints:["src/main.tsx"],bundle:true,write:false,format:"iife",
  target:["es2022"],jsx:"automatic",outdir:"dist",minify:true,legalComments:"inline",
  define:{"process.env.NODE_ENV":'"production"',PACKAGE_SHA256:JSON.stringify(digest)},
});
const style=result.outputFiles.find(file=>file.path.endsWith(".css")).text;
const script=result.outputFiles.find(file=>file.path.endsWith(".js")).text.replace(/<\/script/gi,"<\\/script");
const notices=[];
for(const file of ["@gui3/tokens/licenses/GitHub-Light-Default-LICENSE.txt","@gui3/tokens/licenses/One-Dark-Pro-LICENSE.txt",
  "@gui3/ux-core/THIRD-PARTY-NOTICES.md","@gui3/ux-core/notices/ATLAS-NOTICES.md","@gui3/primitives/notices/close-icon.txt",
  "react/LICENSE","react-dom/LICENSE","scheduler/LICENSE"])notices.push(file+"\n"+await readFile(join(root,"node_modules",file),"utf8"));
for(const file of ["ICON-SOURCE.txt","codicons-LICENSE.txt"])notices.push(await readFile(join(root,"notices",file),"utf8"));
const html='<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Nested activity bars · GUI3 Workbench</title><style>'+style+'</style></head><body><div id="root"></div><script>'+script+'</script><script type="text/plain" id="third-party-notices">'+notices.join("\n\n").replace(/<\/script/gi,"<\\/script")+'</script></body></html>\n';
const filename="GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0-alpha.5.html";
await mkdir(join(root,"dist"),{recursive:true});
await writeFile(join(root,"dist",filename),html);
console.log("Built packed N07 nested activity Atlas",Buffer.byteLength(html),"bytes");
