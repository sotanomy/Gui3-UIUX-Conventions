import { build } from "esbuild-wasm";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { records, standards } from "./records.mjs";

const folder = dirname(fileURLToPath(import.meta.url));
const root = dirname(folder);
const require = createRequire(import.meta.url);
const host = "https://gui3-ux-core-atlas.duongtu.chatgpt.site";
const temporary = await mkdtemp(join(folder, ".render-"));
const text = value => String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const link = (href, label) => '<a href="' + text(href) + '">' + text(label) + "</a>";
const reference = (item, state) => item.id + "--" + state.id;
const pageName = (item, state) => reference(item,state) + ".html";
const live = (item, state) => host + "/gui3-atlas-framework.html#case=" + item.id + "&state=" + state.id;

try {
  const renderFile = join(temporary, "render.mjs");
  await build({
    entryPoints: [join(folder,"render.tsx")], outfile:renderFile, bundle:true, platform:"node",
    format:"esm", jsx:"automatic", external:["react","react-dom/server","react/jsx-runtime"],
    loader:{".css":"empty"}, logLevel:"silent"
  });
  const {renderSpecimen, trackStates} = await import(pathToFileURL(renderFile).href);
  const tokens = require.resolve("@gui3/tokens/tokens.css");
  const pkg = dirname(require.resolve("@gui3/tokens/package.json"));
  const styles = await Promise.all([tokens,join(root,"demo/cases.css"),join(root,"demo/track-settings/track.css"),join(folder,"sheets.css")].map(f=>readFile(f,"utf8")));
  const notices = await Promise.all(["GitHub-Light-Default-LICENSE.txt","One-Dark-Pro-LICENSE.txt"].map(f=>readFile(join(pkg,"licenses",f),"utf8")));
  const directory = join(folder,"pages");
  await mkdir(directory,{recursive:true});
  const ids = new Set();
  const examples = new Map();
  for (const item of records) {
    for (const state of item.states) {
      const id = reference(item,state);
      if (ids.has(id) || !/^[a-z0-9-]+$/.test(id)) throw new Error("Invalid state ID: "+id);
      ids.add(id);
      if (item.id === "track-settings") {
        if (!Object.hasOwn(trackStates,state.id)) throw new Error("Unknown track state "+id);
        state.data = trackStates[state.id];
      }
      state.url = "pages/" + pageName(item,state);
      state.live = live(item, state);
      const sample = renderSpecimen(item.id,state.id);
      if (!sample.includes("data-part=")) throw new Error("No inspectable parts: "+id);
      examples.set(id,sample);
    }
  }

  const first = [...ids][0];
  const activeNavRules = [...ids].map(id => '.book-index:has(#' + id + ':target) .book-nav a[href="#' + id + '"]').join(",");
  styles.push(activeNavRules + ',.book-index:not(:has(.book-state:target)) .book-nav a[href="#' + first + '"]{border-inline-start:2px solid var(--gui3-focus-ring);background:var(--gui3-selection-bg)}');
  const registry = {schemaVersion:1,package:"@gui3/atlas-framework",version:JSON.parse(await readFile(join(root,"package.json"),"utf8")).version,standards,view:{theme:"light",density:"compact",mode:"script-free"},cases:records};
  await writeFile(join(folder,"registry.json"),JSON.stringify(registry,null,2)+"\n");

  function navigation(single) {
    return '<nav class="book-nav" aria-label="Case states">' + records.map(item=>
      '<h2>'+text(item.title)+'</h2>'+item.states.map(state=>{
        const id=reference(item,state);
        const href=single ? pageName(item,state) : "#"+id;
        return '<a href="'+href+'"'+(id===single?' aria-current="page"':'')+'>'+text(state.title)+'</a>';
      }).join("")
    ).join("")+"</nav>";
  }
  function article(item,state,single) {
    const id=reference(item,state);
    const tableRows=[["Start",state.setup],["Action",state.action],["Expect",state.expected],["Focus",state.focus.before+" → "+state.focus.after]];
    const relativeLive = (single ? "../../" : "../") + "gui3-atlas-framework.html" + new URL(state.live).hash;
    const navLinks=[link(relativeLive,"Open live state"),link(state.live,"Hosted live state"), single?link("../index.html#"+id,"All states"):link(state.url,"Standalone state page")];
    return '<article class="book-state" id="'+id+'" aria-label="'+text(item.title+" · "+state.title)+'">'
      +'<div class="book-id">'+text(item.id+" / "+state.id)+'</div><h1>'+text(item.title+" · "+state.title)+'</h1>'
      +'<div class="book-fixture" role="img" aria-label="'+text(state.expected)+'"><div inert>'+examples.get(id)+'</div></div>'
      +'<p class="book-caption">Static specimen · GitHub Light Default · Compact</p>'
      +'<div class="book-links">'+navLinks.join("")+'</div><h2>Reproduce this state</h2><dl class="book-steps">'
      +tableRows.map(([a,b])=>'<dt>'+text(a)+'</dt><dd>'+text(b)+'</dd>').join("")+'</dl>'
      +'<details class="book-source"><summary>State data and anatomy</summary><pre class="book-data">'+text(JSON.stringify(state.data,null,2))+'</pre><ul class="book-parts">'
      +item.parts.map(([key,label])=>'<li>'+text(label)+' <code>'+text(key)+'</code></li>').join("")+'</ul></details>'
      +'<details class="book-source"><summary>Design decision and evidence</summary><dl class="book-steps">'
      +[["Target",item.target],["Ownership",item.presentation],["Observed",item.evidence.observation],["GUI3 decision",item.evidence.decision],["Live component",item.source]]
        .map(([a,b])=>'<dt>'+text(a)+'</dt><dd>'+text(b)+'</dd>').join("")+'</dl><div class="book-links">'
      +link(item.evidence.url,"Design "+item.evidence.grade)+link(standards.implementation,"Binding Latest Standard")+'</div></details></article>';
  }
  function document(title, content, single="") {
    return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      +'<title>'+text(title)+' · GUI3 Atlas</title><style>'+styles.join("\n")+'</style></head>'
      +'<body class="gui3-root '+(single?'book-single':'book-index')+'" data-gui3-theme="light" data-gui3-density="compact">'
      +'<header class="book-title"><strong>GUI3 Atlas</strong><span>Case state review</span></header><div class="book-grid">'
      +navigation(single)+'<main class="book-content">'+content+'</main></div>'
      +'<details class="book-licenses"><summary>Theme licenses</summary><pre>'+text(notices.join("\n\n"))+'</pre></details></body></html>\n';
  }
  const sections=[];
  for(const item of records) for(const state of item.states){
    const id=reference(item,state);
    sections.push(article(item,state,false));
    await writeFile(join(directory,pageName(item,state)),document(item.title+" · "+state.title,article(item,state,true),id));
  }
  await writeFile(join(folder,"index.html"),document("Case state review",sections.join("\n")));
  console.log("Rendered "+ids.size+" script-free states from "+records.length+" live case components.");
} finally {
  await rm(temporary,{recursive:true,force:true});
}
