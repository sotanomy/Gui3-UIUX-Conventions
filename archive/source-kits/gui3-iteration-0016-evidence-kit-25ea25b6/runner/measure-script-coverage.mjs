import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const [referenceRoot, outputDirectory] = process.argv.slice(2);
if (!referenceRoot || !outputDirectory) throw new Error('Usage: node measure-script-coverage.mjs <extracted-r5-kit> <fresh-output-directory>');
const base = path.resolve(referenceRoot, 'r5', 'packages');
const out = path.resolve(outputDirectory);
await mkdir(out, {recursive: true});
assert.equal((await readdir(out)).length, 0, 'Use a fresh report directory.');
const targets = [
  {pkg:'gui3-tree', source:'dist/tree-model.js', test:'tests/tree-model.test.mjs', expected:7},
  {pkg:'gui3-containers', source:'dist/split-controller.js', test:'tests/sash.test.mjs', expected:4},
  {pkg:'gui3-ux-core', source:'src/dom/hover-intent.js', test:'tests/geometry.test.mjs', expected:2},
];
const reports = [];
for (const item of targets) {
  const cwd = path.join(base, item.pkg);
  const reportName = item.pkg+'.lcov';
  const args = ['--experimental-test-coverage', '--test', '--test-coverage-include=**/'+item.source,
    '--test-reporter=tap','--test-reporter-destination=stdout','--test-reporter=lcov',
    '--test-reporter-destination='+path.join(out, reportName),item.test];
  const result = spawnSync(process.execPath, args, {cwd,encoding:'utf8'});
  assert.equal(result.status, 0, result.error?.message || result.stderr || result.stdout);
  assert.match(result.stdout, new RegExp('^# pass '+item.expected+'$','m'));
  const report = await readFile(path.join(out, reportName), 'utf8');
  const sources = [...report.matchAll(/^SF:(.+)$/gm)].map(r=>r[1].trim().replaceAll('\\','/'));
  assert.deepEqual(sources,[item.source]);
  const count = name => {const v=report.match(new RegExp('^'+name+':(\\d+)$','m'));assert.ok(v,name+' missing');return Number(v[1]);};
  const metric = (yes,total) => ({covered:count(yes),total:count(total)});
  reports.push({...item,sha256:createHash('sha256').update(await readFile(path.join(cwd,item.source))).digest('hex'),
    exit:result.status,lcov:reportName,lines:metric('LH','LF'),branches:metric('BRH','BRF'),functions:metric('FNH','FNF')});
}
const names = ['lines','branches','functions'];
const totals = Object.fromEntries(names.map(k=>[k,reports.reduce((sum,row)=>({covered:sum.covered+row[k].covered,total:sum.total+row[k].total}),{covered:0,total:0})]));
const output={scope:'Three named r5 JavaScript modules exercised by their published test suites',node:process.version,modules:reports,totals};
await writeFile(path.join(out,'coverage.json'),JSON.stringify(output,null,2)+'\n');
console.log(JSON.stringify(totals));
