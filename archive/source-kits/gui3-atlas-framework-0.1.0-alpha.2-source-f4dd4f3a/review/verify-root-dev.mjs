// Run only in a disposable checkout of the frozen review commit.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";

const [target,tgz] = process.argv.slice(2);
assert.ok(target && tgz,"Usage: node verify-root-dev.mjs FRESH_REVIEW_CHECKOUT CANDIDATE_TGZ");
const cwd=resolve(target);
const catalog=join(cwd,"config/package-catalog.json");
const source=await readFile(catalog);
const parse=text=>JSON.parse(text);
const selected=parse(source);
const entry=selected.packages.find(p=>p.name==="@gui3/atlas-framework");
const manifest=parse(await readFile(join(cwd,entry.directory,"package.json"),"utf8"));
assert.equal(entry.version,"0.1.0-alpha.1");
assert.equal(entry.approvedPin,null);
assert.equal(manifest.version,"0.1.0-alpha.2");
assert.deepEqual(Object.keys(manifest.exports).sort(),entry.publicExports);
const lock=parse(await readFile(join(cwd,entry.directory,"package-lock.json"),"utf8"));
assert.equal(lock.packages[""].version,manifest.version);
const releaseEntry=parse(source).packages.find(p=>p.name===entry.name);
entry.version=manifest.version;
entry.status="Working Dev build";
entry.packageSha256=createHash("sha256").update(await readFile(resolve(tgz))).digest("hex");
entry.gui3Peers=Object.fromEntries(Object.entries(manifest.peerDependencies).filter(([k])=>k.startsWith("@gui3/")));
for(const qualified of ["charts","tree","table","forms"]) {
  const peer=selected.packages.find(p=>p.name==="@gui3/"+qualified).gui3Peers["@gui3/containers"];
  assert.ok(peer.split(" || ").includes("0.1.0-alpha.3"),"Shared peer changed: "+qualified);
}
console.log("Review projection only. Release entry "+releaseEntry.version+" remains unchanged in the candidate commit.");
try {
  await writeFile(catalog,JSON.stringify(selected,null,2)+"\n");
  const npm=process.platform==="win32"?"npm.cmd":"npm";
  for(const name of ["check","test"]) {
    execFileSync(npm,["run",name],{cwd,stdio:"inherit",shell:process.platform==="win32"});
    console.log("npm run "+name+" exit 0 (disposable Dev catalog)");
  }
} finally {
  await writeFile(catalog,source);
}
