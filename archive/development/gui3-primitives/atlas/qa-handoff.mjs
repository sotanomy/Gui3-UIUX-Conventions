import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

export async function verifyHandoff(page) {
  const manifest=JSON.parse(await page.locator("#atlas-manifest").textContent());
  const file=page.url().split("#")[0];
  const flows=new Map(manifest.scenarios.map(row=>[row.id,row]));
  // Validate the fragment entry points used by the offline handbook on a clean visit.
  for (const app of manifest.applications) {
    await page.goto(file+"#app="+encodeURIComponent(app.name));
    const region=page.getByRole("region",{name:"Scenario workspace"});
    await region.getByText(app.name,{exact:true}).first().waitFor();
    await region.getByRole("heading",{name:flows.get(app.scenarioId).title,exact:true}).waitFor();
    assert.equal(new URL(page.url()).hash,"#case="+app.scenarioId);
  }
  // Some file viewers reject localStorage writes. Preserve the current review in memory and export it.
  const isolated=await page.context().browser().newContext({offline:true});
  try {
    await isolated.addInitScript(()=>{Storage.prototype.setItem=function(){throw new DOMException("Storage unavailable","SecurityError");};});
    const restricted=await isolated.newPage();
    await restricted.goto(file+"#case=combo-search");
    await restricted.getByRole("combobox",{name:"Review status",exact:true}).selectOption("issue");
    await restricted.getByRole("textbox",{name:"Review notes",exact:true}).fill("Keep search feedback visible.");
    await restricted.getByText(/Session only/).waitFor();
    await restricted.getByRole("button",{name:"Reset scenario"}).click();
    assert.equal(await restricted.getByRole("textbox",{name:"Review notes",exact:true}).inputValue(),"Keep search feedback visible.");
    const [download]=await Promise.all([restricted.waitForEvent("download"),restricted.getByRole("button",{name:"Export reviews",exact:true}).click()]);
    const result=JSON.parse(await readFile(await download.path(),"utf8"));
    const record=result.reviews.find(row=>row.scenarioId==="combo-search");
    assert.equal(record.status,"issue");assert.equal(record.notes,"Keep search feedback visible.");
    assert.equal(result.package.version,manifest.version);
  } finally {await isolated.close();}
  return {handbookApplicationFragments:manifest.applications.length,sessionOnlyExport:true};
}
