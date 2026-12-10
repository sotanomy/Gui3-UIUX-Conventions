// Build from the packaged API as an independent npm consumer.
import { mkdtemp, readFile, writeFile, copyFile, cp, rm } from "node:fs/promises";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { build } from "esbuild";
import { records } from "../casebook/records.mjs";

const demo = dirname(fileURLToPath(import.meta.url));
const vendor = resolve(demo, "../../vendor");
const packagePath = resolve(process.argv[2] ?? join(vendor, "gui3-atlas-framework-0.1.0-alpha.1.tgz"));
const output = resolve(process.argv[3] ?? join(demo, "gui3-atlas-framework.html"));
const workspace = await mkdtemp(join(tmpdir(), "gui3-atlas-packed-"));
try {
  const files = ["app.tsx", "RegisterCase.tsx", "FocusCase.tsx", "cases.css"];
  await Promise.all(files.map(file => copyFile(join(demo, file), join(workspace, file))));
  await cp(join(demo, "track-settings"), join(workspace, "track-settings"), {recursive:true});
  await writeFile(join(workspace, "package.json"), JSON.stringify({
    name:"gui3-atlas-smoke-consumer", private:true, type:"module",
    dependencies:{
      "@gui3/atlas-framework":"file:" + packagePath,
      "@gui3/tokens":"file:" + join(vendor, "gui3-tokens-0.4.0.tgz"),
      "@gui3/ux-core":"file:" + join(vendor, "gui3-ux-core-0.1.0.tgz"),
      "react":"19.2.0", "react-dom":"19.2.0"
    }
  }, null, 2));
  const npm = process.platform === "win32" ? "npm.cmd" : "npm";
  execFileSync(npm, ["install","--no-audit","--no-fund","--ignore-scripts","--prefer-offline"], {cwd:workspace, stdio:"inherit", shell:process.platform === "win32"});
  const result = await build({
    absWorkingDir:workspace, entryPoints:["app.tsx"], bundle:true, format:"iife", jsx:"automatic",
    minify:true, target:"es2022", legalComments:"inline", outdir:"dist", write:false,
    define:{"process.env.NODE_ENV":'"production"'},
    plugins:[{name:"case-source",setup(builder) {
      builder.onResolve({filter:/^atlas:authored-states$/}, () => ({path:"states",namespace:"atlas-states"}));
      builder.onLoad({filter:/.*/,namespace:"atlas-states"}, () => ({
        contents:JSON.stringify(Object.fromEntries(records.map(record => [record.id, record.states.map(({id,title,action,expected,focus}) => ({
          id,title,action,expected,focus,staticUrl:"./atlas-casebook/pages/" + record.id + "--" + id + ".html"
        }))]))), loader:"json"
      }));
      builder.onResolve({filter:/^case-source:(RegisterCase|FocusCase|track-settings\/TrackSettings)\.tsx$/}, args => ({
        path:join(workspace,args.path.slice("case-source:".length)),namespace:"case-source"
      }));
      builder.onLoad({filter:/.*/,namespace:"case-source"}, async args => ({
        contents:await readFile(args.path, "utf8"),loader:"text"
      }));
    }}],
  });
  const req = createRequire(join(workspace, "package.json"));
  const tokens = dirname(req.resolve("@gui3/tokens/package.json"));
  const ux = dirname(req.resolve("@gui3/ux-core/package.json"));
  const notices = await Promise.all([
    ...["react","react-dom","scheduler"].map(id => join(dirname(req.resolve(id + "/package.json")), "LICENSE")),
    join(tokens,"licenses/GitHub-Light-Default-LICENSE.txt"),join(tokens,"licenses/One-Dark-Pro-LICENSE.txt"),
    join(ux,"THIRD-PARTY-NOTICES.md"), join(ux,"notices/ATLAS-NOTICES.md"), join(ux,"notices/Codicons-CC-BY-4.0.txt"),
  ].map(file => readFile(file,"utf8")));
  const css = result.outputFiles.find(file => file.path.endsWith(".css")).text;
  const script = result.outputFiles.find(file => file.path.endsWith(".js")).text;
  const escape = text => text.replace(/<\/script/gi, "<\\/script");
  const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>UI/UX Convention Atlas · GUI3</title><style>html,body{margin:0}'+css+'</style></head><body><div id="atlas"></div><script>'+escape(script)+'</script><script type="text/plain" id="notices">'+escape(notices.join("\n\n"))+'</script></body></html>\n';
  await writeFile(output,html);
  console.log("Packed consumer produced",output,Buffer.byteLength(html),"bytes");
} finally {
  await rm(workspace,{recursive:true,force:true});
}
