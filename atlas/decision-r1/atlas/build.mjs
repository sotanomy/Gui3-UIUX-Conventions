import {decisionManifest} from "./validate-decisions.mjs";
import {stableChartRoutes} from "./src/decisions/chart-atlas-routes.js";
import {build} from "esbuild";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {mkdtemp, readFile, writeFile, rm} from "node:fs/promises";
import {createRequire} from "node:module";
import {dirname, join} from "node:path";
import {fileURLToPath, pathToFileURL} from "node:url";

const root = fileURLToPath(new URL("./", import.meta.url));
const require = createRequire(import.meta.url);
const registry = JSON.parse(await readFile(require.resolve("@gui3/primitives/registry"),"utf8"));
const temporary = await mkdtemp(join(root,".atlas-build-"));
let manifest;
try {
  const catalogModule = join(temporary,"catalog.mjs");
  await build({absWorkingDir:root, entryPoints:["src/catalog.ts"], outfile:catalogModule, platform:"node",
    format:"esm", packages:"external", loader:{".css":"empty"}, bundle:true, jsx:"automatic"});
  const {scenarios, applications, controls, journeys} = await import(pathToFileURL(catalogModule).href);
  const cases = scenarios.map(({Demo,...details}) => {
    assert.ok(typeof Demo === "function", details.id+" needs a live React fixture");
    return details;
  });
  const ids = new Set(cases.map(s=>s.id));
  assert.equal(ids.size, cases.length, "duplicate case ID");
  assert.deepEqual([...controls].sort(), registry.entries.map(e=>e.name).sort());
  assert.deepEqual([...new Set(cases.flatMap(s=>s.controls))].sort(),[...controls].sort());
  for (const item of cases) {
    assert.match(item.id,/^[a-z][a-z0-9-]*$/);
    for (const key of ["title","group","task","expected"]) assert.ok(item[key]?.trim(),item.id+" "+key);
    assert.ok(item.controls.length && item.tags.length,item.id+" needs controls and tags");
  }
  assert.equal(applications.length,39);
  assert.equal(new Set(applications.map(a=>a.name)).size,39);
  for (const a of applications) {
    assert.ok(ids.has(a.scenarioId),a.name+" links to unknown scenario "+a.scenarioId);
    assert.equal(new URL(a.url).protocol,"https:");
  }
  manifest = {package:registry.package,version:registry.version,scenarios:cases,applications,controls,journeys};
  Object.assign(manifest, await decisionManifest(manifest));
} finally {
  await rm(temporary,{recursive:true,force:true});
}
const {outputFiles} = await build({absWorkingDir:root,entryPoints:["main.tsx"],outdir:temporary,
  bundle:true,write:false,format:"iife",jsx:"automatic",minify:true,legalComments:"inline",
  define:{"process.env.NODE_ENV":'"production"'}});
const script=outputFiles.find(file=>file.path.endsWith(".js")).text.replace(/<\/script/gi,"<\\/script");
const css=outputFiles.find(file=>file.path.endsWith(".css")).text;
const safeJson = data=>JSON.stringify(data).replaceAll("<","\\u003c");
const licenses=[];
for(const [pkg,file] of [["react","LICENSE"],["react-dom","LICENSE"],["scheduler","LICENSE"],
  ["@gui3/ux-core","THIRD-PARTY-NOTICES.md"],["@gui3/ux-core","notices/Codicons-CC-BY-4.0.txt"],
  ["@gui3/primitives","notices/close-icon.txt"],["@gui3/tokens","licenses/GitHub-Light-Default-LICENSE.txt"],
  ["@gui3/tokens","licenses/One-Dark-Pro-LICENSE.txt"]]) {
  const dir=dirname(require.resolve(pkg+"/package.json"));
  licenses.push({package:pkg,file,text:await readFile(join(dir,file),"utf8")});
}
const embedded = [];
const historicalRoutes = ["n07", "n07-review", "n13", "n08", "n09", "n08-n09", "n08-n09-review", "n10", "n11", "n10-n11"];
for (const name of [...historicalRoutes, ...stableChartRoutes.map(route => route.key)]) {
  const bytes = await readFile(join(root, "embedded", name + ".html"));
  const locked = stableChartRoutes.find(route => route.key === name);
  if (locked) {
    assert.equal(bytes.length, locked.bytes, name + " locked byte length");
    assert.equal(createHash("sha256").update(bytes).digest("hex"), locked.sha256, name + " locked input hash");
  }
  embedded.push('<script type="application/octet-stream" id="embedded-' + name + '">' + bytes.toString("base64") + '</script>');
}
const html='<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+
  '<meta name="color-scheme" content="light dark"><title>GUI3 Dev Package Decision Atlas</title><style>'+css+'</style></head>'+
  '<body style="margin:0"><div id="root"></div><noscript>Enable JavaScript in your browser to try the live scenarios.</noscript>'+
  '<script id="atlas-manifest" type="application/json">'+safeJson(manifest)+'</script>'+
  embedded.join("")+'<script type="application/json" id="third-party-notices">'+safeJson(licenses)+'</script><script>'+script+'</script></body></html>\n';
await writeFile(join(root,"GUI3-N06-Scenario-Atlas.html"),html);
await writeFile(join(root,"scenario-index.json"),JSON.stringify(manifest,null,2)+"\n");
console.log(manifest.scenarios.length+" runnable scenarios, "+manifest.controls.length+" controls, "+manifest.applications.length+" application mappings; "+Buffer.byteLength(html)+" offline HTML bytes.");
