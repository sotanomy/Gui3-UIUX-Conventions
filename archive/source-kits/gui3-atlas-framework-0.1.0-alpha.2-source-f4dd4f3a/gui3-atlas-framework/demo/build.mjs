import { mkdtemp, mkdir, readFile, writeFile, copyFile, cp, rm } from "node:fs/promises";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { parseArgs } from "node:util";
import { build } from "esbuild-wasm";

const demo = dirname(fileURLToPath(import.meta.url));
const root = dirname(demo);
const vendor = resolve(root, "../vendor");
const { values } = parseArgs({options:{
  mode:{type:"string", default:"offline"},
  tarball:{type:"string"},
  output:{type:"string"},
  legacy:{type:"boolean",default:false},
}});
if (!["offline","installed"].includes(values.mode)) throw new Error("Use --mode offline or --mode installed");
const folder = values.mode === "offline" ? "atlas-casebook" : "casebook";
const output = resolve(values.output ?? join(values.mode === "offline" ? demo : root, "gui3-atlas-framework.html"));
const tarball = values.tarball && resolve(values.tarball);
const isolated = tarball ? await mkdtemp(join(tmpdir(), "gui3-atlas-consumer-")) : undefined;
const entry = values.legacy ? "app.tsx" : "standalone-workbench.tsx";
const working = isolated ?? demo;
const localFiles = {
  "@gui3/containers":"gui3-containers-0.1.0-alpha.5.tgz",
  "@gui3/primitives":"gui3-primitives-0.1.0-alpha.2.tgz",
  "@gui3/tokens":"gui3-tokens-0.4.0.tgz",
  "@gui3/ux-core":"gui3-ux-core-0.1.0.tgz",
  react:"react-19.2.0.tgz",
  "react-dom":"react-dom-19.2.0.tgz",
  scheduler:"scheduler-0.27.0.tgz",
};
try {
  if (isolated) {
    await Promise.all([
      ...["app.tsx","standalone-workbench.tsx","standalone-workbench.css","RegisterCase.tsx","FocusCase.tsx","cases.css"].map(
        name => copyFile(join(demo,name),join(isolated,name)),
      ),
      cp(join(demo,"track-settings"),join(isolated,"track-settings"),{recursive:true}),
      writeFile(join(isolated,"package.json"),JSON.stringify({
        name:"gui3-atlas-packed-replay",version:"1.0.0",private:true,type:"module",
        dependencies:{
          "@gui3/atlas-framework":"file:"+tarball,
          ...Object.fromEntries(Object.entries(localFiles).map(([id,file]) => [id,"file:"+join(vendor,file)])),
        },
      },null,2)+"\n"),
    ]);
    const npm = process.platform === "win32" ? "npm.cmd" : "npm";
    execFileSync(npm, ["install","--offline","--ignore-scripts","--no-audit","--no-fund","--strict-peer-deps"], {
      cwd:isolated, stdio:"inherit", shell:process.platform === "win32",
      env:{...process.env,NPM_CONFIG_CACHE:join(isolated,"cache")},
    });
  }
  const req = createRequire(join(isolated ?? root, "package.json"));
  const packageRoot = isolated ? dirname(req.resolve("@gui3/atlas-framework/package.json")) : root;
  const sourceRegistry = await readFile(join(root,"casebook/registry.json"),"utf8");
  const registryText = await readFile(join(packageRoot,"casebook/registry.json"),"utf8");
  if (sourceRegistry !== registryText) throw new Error("Packed state registry differs from the build source");
  const registry = JSON.parse(registryText);
  const caseSources = new Set(registry.cases.map(item => item.source.replace(/^demo\//,"")));
  const result = await build({
    absWorkingDir:working, entryPoints:[entry], bundle:true, format:"iife", jsx:"automatic",
    minify:true, target:"es2022", legalComments:"inline", outdir:"dist", write:false,
    define:{"process.env.NODE_ENV":'"production"',ATLAS_CASEBOOK_DIRECTORY:JSON.stringify(folder)},
    plugins:[{name:"casebook-and-exact-source",setup(builder){
      builder.onResolve({filter:/^atlas:(casebook|authored-states)$/}, args => ({path:args.path,namespace:"atlas-book"}));
      builder.onLoad({filter:/.*/,namespace:"atlas-book"}, args => ({
        contents: args.path === "atlas:casebook" ? registryText : JSON.stringify(Object.fromEntries(
          registry.cases.map(item => [item.id,item.states.map(({id,title,action,expected,focus,url}) => ({
            id,title,action,expected,focus,staticUrl:"./"+folder+"/"+url,
          }))]),
        )),loader:"json",
      }));
      builder.onResolve({filter:/^case-source:/}, args => {
        const name = args.path.slice("case-source:".length);
        if (!caseSources.has(name)) throw new Error("Unregistered Atlas case source "+name);
        return {path:join(working,name),namespace:"exact-tsx"};
      });
      builder.onLoad({filter:/.*/,namespace:"exact-tsx"}, async args => ({
        contents:await readFile(args.path,"utf8"),loader:"text",
      }));
    }}],
  });
  const pkg = id => dirname(req.resolve(id+"/package.json"));
  const tokens = pkg("@gui3/tokens"), ux = pkg("@gui3/ux-core");
  const noticeFiles = [
    ...["react","react-dom","scheduler"].map(id => join(pkg(id),"LICENSE")),
    join(tokens,"licenses/GitHub-Light-Default-LICENSE.txt"), join(tokens,"licenses/One-Dark-Pro-LICENSE.txt"),
    join(ux,"THIRD-PARTY-NOTICES.md"),join(ux,"notices/ATLAS-NOTICES.md"),join(ux,"notices/Codicons-CC-BY-4.0.txt"),
    join(packageRoot,"src/atlas-icons/THIRD-PARTY-NOTICES.md"),
  ];
  const notices = await Promise.all(noticeFiles.map(file => readFile(file,"utf8")));
  const css = result.outputFiles.find(file => file.path.endsWith(".css")).text;
  const script = result.outputFiles.find(file => file.path.endsWith(".js")).text;
  const escapeScript = text => text.replace(/<\/script/gi, "<\\/script");
  const escapeStyle = text => text.replace(/<\/style/gi, "<\\/style");
  const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>UI/UX Convention Atlas · GUI3</title><style>html,body{margin:0}'+escapeStyle(css)+'</style></head><body><div id="atlas"></div><script>'+escapeScript(script)+'</script><script type="text/plain" id="notices">'+escapeScript(notices.join("\n\n"))+'</script></body></html>\n';
  await mkdir(dirname(output),{recursive:true});
  await writeFile(output,html);
  const books = join(dirname(output),folder);
  if (books !== join(root,"casebook")) {
    await mkdir(books,{recursive:true});
    await Promise.all([
      ...["index.html","registry.json","sheets.css"].map(name => copyFile(join(root,"casebook",name),join(books,name))),
      cp(join(root,"casebook","pages"),join(books,"pages"),{recursive:true}),
    ]);
  }
  console.log(tarball ? "Packed consumer produced" : "Local package produced", output, Buffer.byteLength(html), "bytes");
} finally {
  if (isolated) await rm(isolated,{recursive:true,force:true});
}
