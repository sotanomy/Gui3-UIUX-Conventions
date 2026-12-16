// Runs the verify:all stages as independent groups in parallel; stages inside a group stay ordered.
// shortcut: groups are hand-listed, add new verify:* stages to a group (and to verify:all) when they appear.
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';

const groups = {
  fast: ['node tools/repository/package-workflow.mjs check', 'test', 'verify:release:test', 'verify:graph', 'verify:gallery', 'verify:negative', 'verify:layout', 'verify:laws', 'pack:packages -- --check', 'verify:atlas', 'verify:atlas-render'],
  multiagent: ['verify:multiagent'],
  functional: ['verify:functional'],
  browsers: ['verify:dom-journeys', 'verify:playwright-two-engine', 'verify:v090-gates', 'verify:readme-screenshots'],
  pages: ['build:pages', 'test:pages', 'verify:workbench', 'verify:pages-full-tree', 'verify:uiux-containers', 'verify:separated-atlases'],
};

const run = (cmd) => new Promise((done) => {
  const [bin, args] = cmd.startsWith('node ') ? ['node', cmd.slice(5).split(' ')] : ['npm', ['run', '--silent', ...cmd.split(' ')]];
  const p = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  p.stdout.on('data', (d) => (out += d));
  p.stderr.on('data', (d) => (out += d));
  p.on('close', (code) => done({ code, out }));
});

const t0 = Date.now();
console.log(`verify:all:parallel on ${availableParallelism()} cores, ${Object.keys(groups).length} groups`);
const results = await Promise.all(Object.entries(groups).map(async ([name, stages]) => {
  for (const stage of stages) {
    const s = Date.now();
    const { code, out } = await run(stage);
    const secs = Math.round((Date.now() - s) / 1000);
    console.log(`::group::[${name}] ${stage} -> ${code === 0 ? 'ok' : 'FAIL'} (${secs}s)\n${out}\n::endgroup::`);
    console.log(`[${name}] ${stage}: ${code === 0 ? 'ok' : 'FAIL'} ${secs}s`);
    if (code !== 0) return { name, stage };
  }
  return null;
}));
const failed = results.filter(Boolean);
console.log(`total ${Math.round((Date.now() - t0) / 1000)}s`);
if (failed.length) {
  console.error(`FAILED: ${failed.map((f) => `${f.name}/${f.stage}`).join(', ')}`);
  process.exit(1);
}
