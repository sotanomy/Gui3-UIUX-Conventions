import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {cp, mkdtemp, mkdir, readFile, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';

const root = fileURLToPath(new URL('../',import.meta.url));
const archive = path.resolve(process.argv[2] ?? path.join(root,'artifacts/gui3-table-0.1.0-alpha.1.tgz'));
const temp = await mkdtemp(path.join(tmpdir(),'gui3-copy-code-'));
const call = (args,cwd=temp) => execFileSync(process.execPath,args,{cwd,encoding:'utf8'});
call([path.join(root,'scripts/install-consumer.mjs'),temp,archive]);
const installed = path.join(temp,'node_modules/@gui3/table');
const registry = JSON.parse(await readFile(path.join(installed,'registry/table.registry.json'),'utf8'));
// Staged, locked declaration-only packages give the compiler the same React API as the developer kit.
for (const name of ['@types/react','@types/react-dom','csstype']) {
  const destination=path.join(temp,'node_modules',name);
  await mkdir(path.dirname(destination),{recursive:true});
  await cp(path.join(root,'node_modules',name),destination,{recursive:true});
}
const files = [];
for (const recipe of registry.recipes) {
  const dir = path.join(temp,recipe.name);
  await mkdir(dir);
  const entry = path.join(dir,recipe.files[0].path);
  await writeFile(entry,recipe.files[0].content);
  files.push(entry);
}
await writeFile(path.join(temp,'tsconfig.json'), JSON.stringify({ compilerOptions:{
  target:'ES2022',module:'ESNext',moduleResolution:'Bundler',jsx:'react-jsx',strict:true,
  skipLibCheck:true,noEmit:true,lib:['ES2022','DOM','DOM.Iterable']
},files }));
const tsc = path.join(root,'node_modules/typescript/bin/tsc');
call([tsc,'-p','tsconfig.json']);
await build({absWorkingDir:temp,entryPoints:files,outdir:path.join(temp,'built'),bundle:true,
  format:'esm',platform:'browser',jsx:'automatic',write:false,logLevel:'silent',loader:{'.woff2':'dataurl','.ttf':'dataurl'},
  define:{'process.env.NODE_ENV':'"production"'}});
const report={archiveSha256:createHash('sha256').update(await readFile(archive)).digest('hex'),
  recipes:registry.recipes.map(r=>r.name),strictTsx:'passed',browserBundle:'passed',consumer:'npm ci --offline in a fresh directory'};
assert.equal(files.length,8);
await writeFile(path.join(root,'evidence','recipes.json'),JSON.stringify(report,null,2)+'\n');
console.log('Eight public-registry recipes compiled and bundled against the packed candidate in a fresh consumer.');
