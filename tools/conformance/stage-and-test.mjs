#!/usr/bin/env node
// Stages the workspaces the hold graduations touch into a throwaway tree (node_modules/@gui3/<name> -> staged copy,
// `echarts` -> the offline bridge), builds them in dependency order and runs the unit suites of the named packages.
//   node tools/conformance/stage-and-test.mjs [patterns charts echarts-offline-bridge ...]
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const ORDER = ['tokens', 'ux-core', 'primitives', 'containers', 'forms', 'tree', 'table', 'echarts-offline-bridge', 'charts', 'patterns'];
const skip = /(^|\/)(node_modules|dist|[^/]*\.tsbuildinfo)(\/|$)/;

export function stageWorkspaces(stage = mkdtempSync(join(tmpdir(), 'gui3-conformance-'))) {
  const modules = join(stage, 'node_modules');
  mkdirSync(join(modules, '@gui3'), { recursive: true });
  for (const entry of readdirSync(join(root, 'node_modules'))) {
    if (entry.startsWith('@')) {
      mkdirSync(join(modules, entry), { recursive: true });
      for (const scoped of readdirSync(join(root, 'node_modules', entry))) symlinkSync(join(root, 'node_modules', entry, scoped), join(modules, entry, scoped));
    } else if (entry !== '.package-lock.json') symlinkSync(join(root, 'node_modules', entry), join(modules, entry));
  }
  for (const name of ORDER) {
    const from = join(root, 'packages', 'gui3-' + name);
    const to = join(stage, 'packages', 'gui3-' + name);
    cpSync(from, to, { recursive: true, filter: path => !skip.test(relative(from, path)) });
    if (name !== 'echarts-offline-bridge') symlinkSync(to, join(modules, '@gui3', name));
    mkdirSync(join(to, 'node_modules'), { recursive: true });
    for (const tool of ['typescript', 'esbuild', '.bin']) if (existsSync(join(root, 'node_modules', tool))) symlinkSync(join(root, 'node_modules', tool), join(to, 'node_modules', tool));
  }
  symlinkSync(join(stage, 'packages', 'gui3-echarts-offline-bridge'), join(modules, 'echarts'));
  return stage;
}

const run = (cmd, args, cwd) => spawnSync(cmd, args, { cwd, encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: undefined } });

export function buildStaged(stage) {
  const failures = [];
  for (const name of ORDER) {
    const dir = join(stage, 'packages', 'gui3-' + name);
    if (!existsSync(join(dir, 'package.json')) || !JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).scripts?.build) continue;
    const built = run('npm', ['run', 'build'], dir);
    if (built.status !== 0 && existsSync(join(dir, 'tsconfig.json'))) run(process.execPath, [join(root, 'node_modules', 'typescript', 'bin', 'tsc'), '-p', 'tsconfig.json'], dir); // charts emits despite its recorded TS2345/TS2677
    if (!existsSync(join(dir, 'dist'))) failures.push(name);
  }
  return failures;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const wanted = process.argv.slice(2).length ? process.argv.slice(2) : ['patterns', 'charts', 'echarts-offline-bridge'];
  const stage = stageWorkspaces();
  const failed = buildStaged(stage);
  if (failed.length) console.log('build failed: ' + failed.join(', '));
  let bad = failed.length;
  for (const name of wanted) {
    const dir = join(stage, 'packages', 'gui3-' + name);
    if (!existsSync(join(dir, 'tests'))) { console.log(`${name}: no tests directory`); continue; }
    const result = run(process.execPath, ['--test', ...readdirSync(join(dir, 'tests')).filter(f => f.endsWith('.test.mjs')).map(f => 'tests/' + f)], dir);
    const count = key => (result.stdout.match(new RegExp('^# ' + key + ' (\\d+)', 'm')) ?? [])[1];
    console.log(`${name}: tests ${count('tests')} pass ${count('pass')} fail ${count('fail')} exit ${result.status}`);
    if (result.status !== 0) { bad++; console.log(result.stdout.split('\n').filter(l => /not ok|Error|fail/.test(l)).slice(0, 15).join('\n')); }
  }
  rmSync(stage, { recursive: true, force: true });
  process.exitCode = bad ? 1 : 0;
}
