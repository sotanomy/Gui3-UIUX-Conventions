import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, cp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = fileURLToPath(new URL("../", import.meta.url));
const releaseHash = "f9ac029269483b710657c19237b92b9a7c0641b95294fd706d6b2bf15b23ac41";
const manifest = JSON.parse(await readFile(join(root,"package.json"),"utf8"));
const candidate = JSON.parse(await readFile(join(root,"casebook/registry.json"),"utf8"));
assert.equal(candidate.version,manifest.version);
assert.equal(candidate.package,manifest.name);
const releasedFixture=JSON.stringify({...candidate,version:"0.1.0-alpha.1"},null,2)+"\n";
assert.equal(createHash("sha256").update(releasedFixture).digest("hex"),releaseHash,
  "Candidate casebook differs from the pinned release beyond the version. Review the fixture migration before reusing 02's preflight.");
const work = await mkdtemp(join(tmpdir(),"gui3-0015-owner-replay-"));
try {
  const paths = [
    "test/state-browser/state-browser.test.mjs",
    "dist/atlas-icons", "dist/state-browser",
    "src/atlas-icons",
    "demo/RegisterCase.tsx","demo/FocusCase.tsx","demo/track-settings/TrackSettings.tsx",
  ];
  await Promise.all(paths.map(async path => {
    await mkdir(dirname(join(work,path)),{recursive:true});
    await cp(join(root,path),join(work,path),{recursive:true});
  }));
  await mkdir(join(work,"casebook"));
  await writeFile(join(work,"casebook/registry.json"),releasedFixture);
  await writeFile(join(work,"package.json"),'{"type":"module","private":true}\n');
  await symlink(join(root,"node_modules"),join(work,"node_modules"),"junction");
  console.log("Candidate registry differs from the alpha.1 fixture only by the expected version.");
  execFileSync(process.execPath,["--test","test/state-browser/state-browser.test.mjs"],{cwd:work,stdio:"inherit"});
} finally {
  await rm(work,{recursive:true,force:true});
}
