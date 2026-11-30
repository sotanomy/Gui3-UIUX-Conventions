import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const candidate = JSON.parse(await readFile(path.join(root, 'package.json')));
const temporary = await mkdtemp(path.join(os.tmpdir(), 'n10-rebuild-'));
const clean = path.join(temporary, 'gui3-table');
const report = { package: candidate.name, version: candidate.version, platform: process.platform,
  architecture: process.arch, node: process.version, npm: null, cacheInitiallyEmpty: true,
  installation: 'npm ci --offline --no-audit --no-fund', steps: [], outputs: [] };
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const environment = {...process.env, npm_config_cache: path.join(temporary, 'empty-cache'), npm_config_offline: 'true'};
const options = { cwd: clean, env: environment, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] };
function npm(args) {
  return process.platform === 'win32'
    ? execFileSync('cmd.exe', ['/d','/c','npm', ...args], options)
    : execFileSync('npm', args, options);
}
try {
  // Copy only the shipped build inputs. Neither dist, installed dependencies, nor
  // prior test/build output can contribute to the rebuilt artifacts.
  const inputs = ['src', 'atlas', 'scripts', 'qa', 'vendor', 'notices', 'registry', 'package.json',
    'package-lock.json', 'node.graph.json', 'tsconfig.json', 'tsconfig.atlas.json',
    'AGENTS.md', 'README.md', 'THIRD-PARTY-NOTICES.md'];
  await mkdir(clean);
  for (const item of inputs) await cp(path.join(root,item),path.join(clean,item),{recursive:true});
  await mkdir(path.join(clean,'evidence'));
  await mkdir(path.join(clean,'artifacts'));
  report.npm = npm(['--version']).trim();
  for (const args of [['ci','--offline','--no-audit','--no-fund'],['run','check'],['run','build:atlas'],['run','pack:candidate']]) {
    const started = Date.now();
    const output = npm(args);
    report.steps.push({ command: 'npm ' + args.join(' '), seconds: (Date.now()-started)/1000, result: 'passed', output: output.trim() });
  }
  const archive = 'gui3-table-' + candidate.version + '.tgz';
  const html = 'GUI3-N10-Table-Atlas-' + candidate.version + '.html';
  for (const name of [archive,html]) {
    const shipped = await readFile(path.join(root,'artifacts',name));
    const rebuilt = await readFile(path.join(clean,'artifacts',name));
    report.outputs.push({name, shippedSha256:digest(shipped), rebuiltSha256:digest(rebuilt),
      shippedBytes:shipped.length, rebuiltBytes:rebuilt.length, byteIdentical:shipped.equals(rebuilt)});
  }
  if (report.outputs.some(file => !file.byteIdentical)) throw new Error('Rebuilt artifact differs from the published candidate.');
  const cwd = path.join(temporary,'consumer');
  execFileSync(process.execPath,[path.join(clean,'scripts/install-consumer.mjs'),cwd,path.join(clean,'artifacts',archive)],options);
  execFileSync(process.execPath,['--input-type=module','-e',
    "import { DataGrid, queryRows } from '@gui3/table'; import assert from 'node:assert/strict'; assert.equal(typeof DataGrid, 'function'); assert.equal(queryRows([{id:0}],[],{search:'',filters:{},sorting:[],pageIndex:0,pageSize:5}).rows[0].id,0);"],
    {...options,cwd});
  report.rebuiltConsumer = 'separate empty directory and cache; packed DataGrid import and row ID 0 query passed';
  report.status = 'passed';
} catch (error) {
  report.status = 'failed';
  report.error = [error.message, error.stdout, error.stderr].filter(Boolean).join('\n');
  process.exitCode = 1;
} finally {
  await mkdir(path.join(root,'evidence'),{recursive:true});
  await writeFile(path.join(root,'evidence/rebuild.json'),JSON.stringify(report,null,2)+'\n');
  await rm(temporary,{recursive:true,force:true});
}
console.log('Cold offline build, source checks, artifact comparison and packed consumer: ' + report.status);
if (report.error) console.error(report.error);
