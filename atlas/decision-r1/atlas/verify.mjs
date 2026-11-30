import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile, mkdir, writeFile} from "node:fs/promises";
import {chromium, firefox} from "playwright";
import {verifyCommands} from "./src/commands/verify.mjs";
import {verifyOverlays} from "./src/overlays/verify.mjs";
import {verifyFields} from "./src/fields/verify.mjs";
import {verifyWorkflows} from "./src/workflows/verify.mjs";
import {verifyHosts} from "./src/hosts/verify.mjs";
import {verifyHandoff} from "./qa-handoff.mjs";
import {verifyShell} from "./qa-shell.mjs";
import {verifyDecisions} from "./qa-decisions.mjs";
import {verifyMatrix} from "./qa-matrix.mjs";
const file=new URL("./GUI3-N06-Scenario-Atlas.html",import.meta.url);
const manifest=JSON.parse(await readFile(new URL("./scenario-index.json",import.meta.url),"utf8"));
const rows=new Map(manifest.scenarios.map(s=>[s.id,s]));
const suites = {commands:verifyCommands,fields:verifyFields,overlays:verifyOverlays,workflows:verifyWorkflows,hosts:verifyHosts,shell:verifyShell,matrix:verifyMatrix,handoff:verifyHandoff,decisions:verifyDecisions};
const engines={chromium,firefox};
for (const engine of (process.env.BROWSERS || "chromium,firefox").split(",")) {
  test(engine+" · packed N06 scenario atlas",{timeout:480000},async t=>{
    const browser=await engines[engine].launch({headless:true,executablePath:process.env[engine.toUpperCase()+"_EXECUTABLE"] || undefined});
    t.after(()=>browser.close());
    const results={engine,version:browser.version(),checks:{}};
    const selected = process.env.ATLAS_SUITES?.split(",") || Object.keys(suites);
    for (const key of selected) {
      await t.test(key,{timeout:300000},async sub=>{
        const context=await browser.newContext({offline:true,viewport:{width:1280,height:860},reducedMotion:"reduce"});
        sub.after(()=>context.close());
        const page=await context.newPage();
        const errors=[], external=[], opened=new Set();
        page.on("pageerror",e=>errors.push(e.message));
        page.on("request",r=>{if(/^https?:/.test(r.url()))external.push(r.url());});
        page.setDefaultTimeout(5000);
        await page.goto(file.href+"#case=wf-trace-seek");
        await page.getByTestId("scenario-fixture").waitFor();
        async function open(id) {
          const row=rows.get(id);
          assert.ok(row,"unknown test scene "+id);
          await page.goto(file.href+"#case="+encodeURIComponent(id));
          await page.getByRole("heading",{name:row.title,exact:true}).first().waitFor();
          await page.getByRole("button",{name:"Reset scenario",exact:true}).click();
          await page.getByTestId("scenario-fixture").waitFor();
          opened.add(id);
        }
        const detail=await suites[key](page,open);
        assert.deepEqual(errors,[],"uncaught browser errors");
        assert.deepEqual(external,[],"external requests in the offline atlas");
        results.checks[key]={...detail,opened:[...opened].sort(),uncaughtErrors:errors,networkRequests:external};
        sub.diagnostic(opened.size+" distinct scenarios exercised via the test harness");
      });
    }
    if (Object.keys(results.checks).length===Object.keys(suites).length) {
      const behavioralIds = new Set(["commands","fields","overlays","workflows","hosts"].flatMap(key=>results.checks[key].opened));
      const missing=manifest.scenarios.filter(s=>!behavioralIds.has(s.id)).map(s=>s.id);
      results.behavioralCoverage={count:behavioralIds.size,total:rows.size,unvisited:missing};
      assert.deepEqual(missing,[],"every scenario requires a family-specific interaction check");
      t.diagnostic("Family-specific interactions exercised "+behavioralIds.size+" of "+rows.size+" cases. Unvisited: "+(missing.join(", ")||"none"));
    }
    // A focused or failed run must not overwrite evidence from a complete release run.
    if (results.behavioralCoverage) {
      await mkdir(new URL("./evidence/",import.meta.url),{recursive:true});
      await writeFile(new URL("./evidence/"+engine+".json",import.meta.url),JSON.stringify(results,null,2)+"\n");
    }
  });
}
