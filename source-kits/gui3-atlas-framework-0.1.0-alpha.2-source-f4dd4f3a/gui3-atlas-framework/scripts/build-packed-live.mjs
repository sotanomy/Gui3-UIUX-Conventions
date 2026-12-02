import {execFileSync} from "node:child_process";
import {mkdtemp,readFile,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {fileURLToPath} from "node:url";

const root=fileURLToPath(new URL("../",import.meta.url));
const manifest=JSON.parse(await readFile(join(root,"package.json"),"utf8"));
const work=await mkdtemp(join(tmpdir(),"gui3-atlas-pack-seed-"));
const npm=process.platform==="win32"?"npm.cmd":"npm";
try {
  // Compile the installed live page from the real packed exports. The seed pack has
  // no installed live page yet. Its JS, CSS, registry and font match the final pack.
  await rm(join(root,"gui3-atlas-framework.html"),{force:true});
  execFileSync(npm,["pack","--offline","--ignore-scripts","--pack-destination",work],{
    cwd:root,shell:process.platform==="win32",stdio:"ignore",
  });
  const seed=join(work,manifest.name.replace(/^@/,"").replace("/","-")+"-"+manifest.version+".tgz");
  execFileSync(process.execPath,["demo/build.mjs","--tarball",seed,"--mode","installed"],{cwd:root,stdio:"inherit"});
} finally {
  await rm(work,{recursive:true,force:true});
}
