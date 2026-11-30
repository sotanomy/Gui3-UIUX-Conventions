import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import {copyFile,mkdtemp,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
import * as esbuild from 'esbuild';

export const project=fileURLToPath(new URL('../',import.meta.url));
export const digest = bytes=>createHash('sha256').update(bytes).digest('hex');
export function npmOutput(args,cwd) {
  // All callers pass a fixed npm subcommand with published CLI flags.
  return process.platform==='win32'
    ? execFileSync('cmd.exe',['/d','/c','npm',...args],{cwd,encoding:'utf8'})
    : execFileSync('npm',args,{cwd,encoding:'utf8'});
}
export async function packCheck(tarball){
  const consumer=await mkdtemp(path.join(os.tmpdir(),'gui3-table-consumer-'));
  const log=execFileSync(process.execPath,[path.join(project,'scripts/install-consumer.mjs'),consumer,tarball],{encoding:'utf8',cwd:project});
  // The suite imports the release only via the consumer's public package exports.
  const suites=['contract.test.mjs','model.test.mjs'];
  for(const suite of suites)await copyFile(new URL(suite,import.meta.url),path.join(consumer,suite));
  const testsLog=execFileSync(process.execPath,['--test','--test-reporter=tap',...suites],{cwd:consumer,encoding:'utf8'});
  const counts=Object.fromEntries(
    [...testsLog.matchAll(/^# (tests|pass|fail|cancelled|skipped|todo) (\d+)$/gm)]
      .map(([,name,count])=>[name,Number(count)])
  );
  const passCount=counts.pass;
  assert.ok(counts.tests>=8,'Expected the full packed-consumer regression suite');
  assert.equal(passCount,counts.tests);
  for(const outcome of ['fail','cancelled','skipped','todo']) assert.equal(counts[outcome],0,outcome);
  const manifest=JSON.parse(await readFile(path.join(consumer,'node_modules/@gui3/table/package.json'),'utf8'));
  const req=createRequire(path.join(consumer,'package.json'));
  const registry=JSON.parse(await readFile(req.resolve('@gui3/table/registry/table.registry.json'),'utf8'));
  assert.equal(manifest.name,'@gui3/table');
  assert.ok(registry && typeof registry==='object');
  assert.ok(!Object.keys({...manifest.dependencies,...manifest.peerDependencies}).includes('@gui3/charts'));
  // Exclude published host peers only. TanStack engine + virtualization stay inside the measured Tier 1 closure.
  const peers=Object.keys(manifest.peerDependencies || {});
  const externals=peers.filter(p=>!p.startsWith('@tanstack/'));
  const opts={bundle:true,write:false,minify:true,format:'iife',platform:'browser',absWorkingDir:consumer,
    metafile:true,define:{'process.env.NODE_ENV':'"production"'},loader:{'.woff2':'dataurl','.woff':'dataurl','.svg':'dataurl'},
    logLevel:'silent'};
  const js=await esbuild.build({...opts,stdin:{contents:'import {DataGrid} from "@gui3/table"; globalThis["grid"]=DataGrid;',resolveDir:consumer},
    external:externals,outfile:'core.js'});
  const styles=await esbuild.build({...opts,entryPoints:['@gui3/table/styles.css'],external:externals,outfile:'core.css'});
  const wrapper=await esbuild.build({...opts,stdin:{contents:'import {DataGrid} from "@gui3/table";globalThis["grid"]=DataGrid;',resolveDir:consumer},
    external:[...externals,...Object.keys(manifest.dependencies)],outfile:'wrapper.js'});
  const wrapperGzipBytes=gzipSync(wrapper.outputFiles[0].contents,{level:9}).length;
  const bytes=Buffer.concat(js.outputFiles.map(f=>f.contents));
  const css=Buffer.concat(styles.outputFiles.map(f=>f.contents));
  const budget={gzipLimitBytes:15000,alsoCompareKiB:15360,jsMinBytes:bytes.length,jsGzipBytes:gzipSync(bytes,{level:9}).length,
    wrapperOnlyDiagnosticGzipBytes:wrapperGzipBytes,cssMinBytes:css.length,cssGzipBytes:gzipSync(css,{level:9}).length,combinedGzipBytes:gzipSync(Buffer.concat([bytes,css]),{level:9}).length,
    externals,inputs:Object.keys(js.metafile.inputs),basis:'Minified production IIFE retaining the entire exported Tier 1 grid; only GUI3 and React host peers external. CSS reported separately and in combination.'};
  budget.gate=budget.jsGzipBytes<=budget.gzipLimitBytes?'passed':'failed';
  const src=await readFile(new URL('./packed-fixture.jsx',import.meta.url),'utf8');
  const app=await esbuild.build({...opts,stdin:{contents:src,loader:'jsx',resolveDir:consumer},outfile:'fixture.js'});
  for(const input of Object.keys(app.metafile.inputs))assert.ok(!input.includes('..'), 'Fixture imported a source workspace module: '+input);
  const script=app.outputFiles.find(f=>f.path.endsWith('.js')).text;
  const appCSS=app.outputFiles.find(f=>f.path.endsWith('.css'))?.text??'';
  const page=path.join(consumer,'fixture.html');
  await writeFile(page,'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Packed table verification</title><style>'+appCSS+
    '\nbody{margin:0;font-family:system-ui}main{height:600px;width:100%;box-sizing:border-box}#fixture{height:100%;min-width:0;display:grid;grid-template: minmax(0,1fr)/minmax(0,1fr)}</style></head>'+
    '<body class="gui3-root" data-gui3-theme="light" data-gui3-density="compact"><main><div id="fixture"></div></main><script>'+script.replace(/<\/script/gi,'<\\/script')+'</script></body></html>');
  const graph=JSON.parse(npmOutput(['ls','--all','--json','--omit=dev'],consumer));
  return {consumer,fixture:pathToFileURL(page).href,report:{name:manifest.name,version:manifest.version,
    archiveSha256:digest(await readFile(tarball)),fixtureSha256:digest(await readFile(page)),installLog:log.trim(),freshConsumerUnitTests:{status:'passed',testCount:passCount,tap:testsLog},installedGraph:graph,budget}};
}
