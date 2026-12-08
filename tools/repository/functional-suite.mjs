// GUI3 v0.7.0 full-monorepo functional suite.
//
// Every `packages/gui3-*` workspace is copied into a throwaway staging tree whose `node_modules/@gui3/<name>`
// entries are the staged packages themselves, so cross-package imports resolve to this checkout's source and
// nothing is written to the repository. Third-party inputs (React, TypeScript, ESLint, Stylelint, TanStack, ...)
// come from the root `node_modules` installed by `npm ci`; no registry is contacted after that.
//
// Stages (each returns a JSON-safe verdict):
//   compile   `tsc -p tsconfig.json --noEmit` for every workspace that has a tsconfig.json
//   build     the package's own `build` script (dist/ for the tarballs and the unit tests)
//   test      the package's own `test` script
//   lint      `gui3-lint --max-warnings 0` with the arguments from the package's own `lint` script
//   pack      `npm pack --ignore-scripts` into an offline tarball directory
//   consumer  extract every tarball into an isolated consumer, `import()` each ESM export and type-check
//             a consumer module against each `.d.ts` export with NodeNext resolution
//   govcov    GOV-COV-001 positive run and every deliberate-fault fixture (must exit non-zero)
//
// Known upstream limitations live in `config/functional-baseline.json`. They stay visible in the report, and
// the suite fails when a recorded limitation disappears (so the baseline is removed) or a new one appears.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, relative } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
const json = file => JSON.parse(readFileSync(file, 'utf8'));
const tail = (text, lines = 12) => String(text ?? '').trim().split('\n').slice(-lines).join('\n');

// Build order: each package after the GUI3 packages it imports.
export const BUILD_ORDER = Object.freeze([
  'graph', 'tokens', 'icons', 'product-icons', 'ux-core', 'standards', 'lint', 'primitives', 'containers', 'forms', 'tree', 'qa',
  'atlas-framework', 'echarts-offline-bridge', 'charts', 'table', 'patterns', 'host-bridge', 'workbench',
  'workbench-reviewer', 'conventions-coverage', 'design-governance', 'gallery',
]);

export function listWorkspaces(root = repoRoot) {
  const names = readdirSync(join(root, 'packages'), { withFileTypes: true })
    .filter(entry => entry.isDirectory() && entry.name.startsWith('gui3-') && existsSync(join(root, 'packages', entry.name, 'package.json')))
    .map(entry => entry.name.slice('gui3-'.length));
  const unknown = names.filter(name => !BUILD_ORDER.includes(name));
  if (unknown.length) throw new Error('functional-suite BUILD_ORDER is missing: ' + unknown.join(', '));
  return BUILD_ORDER.filter(name => names.includes(name));
}

export function readBaseline(root = repoRoot) {
  return json(join(root, 'config', 'functional-baseline.json'));
}

function run(command, args, options = {}) {
  const started = Date.now();
  // Package suites run as top-level node:test processes even when this module runs under `node --test`.
  const env = { ...process.env, ...options.env };
  delete env.NODE_TEST_CONTEXT;
  const result = spawnSync(command, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 15 * 60_000, ...options, env });
  return { status: result.status ?? 1, signal: result.signal ?? null, output: (result.stdout ?? '') + (result.stderr ?? ''), ms: Date.now() - started, error: result.error?.message };
}

function linkRootModules(root, target) {
  const source = join(root, 'node_modules');
  if (!existsSync(source)) throw new Error('Run npm ci at the repository root first: ' + source + ' is missing.');
  mkdirSync(target, { recursive: true });
  for (const entry of readdirSync(source)) {
    if (entry === '.package-lock.json' || entry === '@gui3') continue;
    if (entry.startsWith('@')) {
      mkdirSync(join(target, entry), { recursive: true });
      for (const scoped of readdirSync(join(source, entry))) {
        if (!existsSync(join(target, entry, scoped))) symlinkSync(join(source, entry, scoped), join(target, entry, scoped));
      }
    } else if (!existsSync(join(target, entry))) {
      symlinkSync(join(source, entry), join(target, entry));
    }
  }
}

/** Copy every workspace into `<stage>/node_modules/@gui3/<name>` (no node_modules, dist or build caches). */
export function stageWorkspace({ root = repoRoot, stage = mkdtempSync(join(tmpdir(), 'gui3-functional-')) } = {}) {
  const modules = join(stage, 'node_modules');
  linkRootModules(root, modules);
  // @gui3/charts resolves `echarts` to the repository's offline ECharts bridge.
  const workspaces = listWorkspaces(root);
  mkdirSync(join(modules, '@gui3'), { recursive: true });
  const skip = /(^|\/)(node_modules|dist|\.n10-build-[^/]*|[^/]*\.tsbuildinfo)(\/|$)/;
  // Packages live in `<stage>/packages/gui3-*` (not under node_modules, which Stylelint and ESLint ignore) and
  // `<stage>/node_modules/@gui3/<name>` links to them.
  for (const name of workspaces) {
    const from = join(root, 'packages', 'gui3-' + name);
    const to = join(stage, 'packages', 'gui3-' + name);
    cpSync(from, to, { recursive: true, filter: path => !skip.test(relative(from, path)) });
    symlinkSync(to, join(modules, '@gui3', name));
    // Package scripts that call `node_modules/typescript/bin/tsc` or `node_modules/.bin/*` find the root tools.
    mkdirSync(join(to, 'node_modules'), { recursive: true });
    for (const tool of ['typescript', 'esbuild', '.bin']) {
      if (existsSync(join(root, 'node_modules', tool))) symlinkSync(join(root, 'node_modules', tool), join(to, 'node_modules', tool));
    }
  }
  if (!existsSync(join(modules, 'echarts')) && workspaces.includes('echarts-offline-bridge')) {
    symlinkSync(join(stage, 'packages', 'gui3-echarts-offline-bridge'), join(modules, 'echarts'));
  }
  return { stage, modules, workspaces, dir: name => join(stage, 'packages', 'gui3-' + name) };
}

const tscBin = root => join(root, 'node_modules', 'typescript', 'bin', 'tsc');
const diagnosticCodes = output => [...new Set([...String(output).matchAll(/error (TS\d+)/g)].map(match => match[1]))].sort();

export function compileWorkspace(staged, name, root = repoRoot) {
  const dir = staged.dir(name);
  if (!existsSync(join(dir, 'tsconfig.json'))) return { name, stage: 'compile', status: 'skipped', reason: 'no tsconfig.json (JavaScript package)' };
  const result = run(process.execPath, [tscBin(root), '-p', 'tsconfig.json', '--noEmit', '--pretty', 'false'], { cwd: dir });
  const codes = diagnosticCodes(result.output);
  return { name, stage: 'compile', status: result.status === 0 ? 'pass' : 'fail', codes, errors: (result.output.match(/error TS\d+/g) ?? []).length, ms: result.ms, log: result.status === 0 ? '' : tail(result.output) };
}

function npmRun(dir, script) {
  const npm = process.env.npm_execpath;
  return npm && existsSync(npm) ? run(process.execPath, [npm, 'run', script], { cwd: dir }) : run('npm', ['run', script], { cwd: dir });
}

export function buildWorkspace(staged, name, root = repoRoot) {
  const dir = staged.dir(name);
  const manifest = json(join(dir, 'package.json'));
  if (!manifest.scripts?.build) return { name, stage: 'build', status: 'skipped', reason: 'no build script' };
  const result = npmRun(dir, 'build');
  let fallback = null;
  // A failing build still needs dist/ for dependants and for the tarball; tsc emits despite type errors
  // unless the package sets noEmitOnError. The failure itself stays in the report.
  if (result.status !== 0 && existsSync(join(dir, 'tsconfig.json'))) {
    fallback = run(process.execPath, [tscBin(root), '-p', 'tsconfig.json', '--pretty', 'false'], { cwd: dir }).status;
  }
  return { name, stage: 'build', status: result.status === 0 ? 'pass' : 'fail', ms: result.ms, fallbackEmit: fallback, log: result.status === 0 ? '' : tail(result.output) };
}

export function testWorkspace(staged, name) {
  const dir = staged.dir(name);
  const manifest = json(join(dir, 'package.json'));
  if (!manifest.scripts?.test) return { name, stage: 'test', status: 'skipped', reason: 'no test script' };
  // A package whose test drives its built demo page (Atlas Framework) builds that demo first.
  const demo = manifest.scripts.demo ? npmRun(dir, 'demo') : null;
  if (demo && demo.status !== 0) return { name, stage: 'test', status: 'fail', tests: 0, passed: 0, failed: 0, ms: demo.ms, log: 'npm run demo failed:\n' + tail(demo.output, 20) };
  const result = npmRun(dir, 'test');
  const count = key => Number((result.output.match(new RegExp('^# ' + key + ' (\\d+)', 'gm')) ?? []).reduce((n, line) => n + Number(line.split(' ')[2]), 0));
  return { name, stage: 'test', status: result.status === 0 ? 'pass' : 'fail', tests: count('tests'), passed: count('pass'), failed: count('fail'), ms: result.ms, log: result.status === 0 ? '' : tail(result.output, 20) };
}

/** Arguments of the package's own `gui3-lint` script, forced to `--max-warnings 0`. */
export function lintArguments(manifest) {
  const script = manifest.scripts?.lint ?? '';
  const match = script.match(/(?:^|&&\s*)gui3-lint\s+([^&]*)/);
  if (!match) return null;
  const args = match[1].trim().split(/\s+/).filter(Boolean);
  const at = args.indexOf('--max-warnings');
  if (at >= 0) args.splice(at, 2);
  return ['--max-warnings', '0', '--format', 'json', ...args];
}

export function lintWorkspace(staged, name) {
  const dir = staged.dir(name);
  const args = lintArguments(json(join(dir, 'package.json')));
  if (!args) return { name, stage: 'lint', status: 'skipped', reason: 'no gui3-lint script' };
  const bin = join(staged.dir('lint'), 'bin', 'gui3-lint.mjs');
  const result = run(process.execPath, [bin, ...args], { cwd: dir });
  let findings = null;
  try { findings = JSON.parse(result.output.slice(result.output.indexOf('{'))); } catch { /* text output */ }
  const list = Array.isArray(findings) ? findings : findings?.findings ?? findings?.results ?? [];
  const warnings = list.filter(item => item.severity === 'warning').length;
  const errors = list.filter(item => item.severity === 'error').length;
  return { name, stage: 'lint', status: result.status === 0 ? 'pass' : 'fail', args, warnings, errors, ms: result.ms, log: result.status === 0 ? '' : tail(result.output) };
}

export function packWorkspace(staged, name, destination) {
  const dir = staged.dir(name);
  mkdirSync(destination, { recursive: true });
  const result = run('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', destination], { cwd: dir });
  if (result.status !== 0) return { name, stage: 'pack', status: 'fail', log: tail(result.output) };
  const report = JSON.parse(result.output.slice(result.output.indexOf('[')));
  const file = join(destination, report[0].filename);
  return { name, stage: 'pack', status: 'pass', tarball: file, files: report[0].entryCount, size: report[0].size, integrity: report[0].integrity };
}

function exportEntries(manifest) {
  const exports = manifest.exports ?? (manifest.main ? { '.': manifest.main } : {});
  const entries = [];
  for (const [alias, target] of Object.entries(exports)) {
    if (alias.includes('*')) continue;
    const pick = (entry, keys) => typeof entry === 'string' ? entry : keys.map(key => entry?.[key]).find(Boolean);
    const runtime = pick(target, ['import', 'default']);
    const types = typeof target === 'object' ? target.types : null;
    entries.push({ alias, runtime, types });
  }
  return entries;
}

/**
 * Offline consumer fixture: every tarball is extracted with `tar` into `<consumer>/node_modules/@gui3/<name>`,
 * React and the other third-party peers come from the root install, and nothing reaches a registry.
 */
export async function consumerSmoke(packs, { root = repoRoot, consumer = mkdtempSync(join(tmpdir(), 'gui3-consumer-')) } = {}) {
  const modules = join(consumer, 'node_modules');
  linkRootModules(root, modules);
  mkdirSync(join(modules, '@gui3'), { recursive: true });
  writeFileSync(join(consumer, 'package.json'), JSON.stringify({ name: 'gui3-consumer-fixture', private: true, type: 'module' }, null, 2));
  const results = [];
  const typeImports = [];
  for (const pack of packs.filter(item => item.status === 'pass')) {
    const target = join(modules, '@gui3', pack.name);
    mkdirSync(target, { recursive: true });
    const untar = run('tar', ['-xzf', pack.tarball, '-C', target, '--strip-components=1']);
    if (untar.status !== 0) { results.push({ name: pack.name, stage: 'consumer', status: 'fail', log: tail(untar.output) }); continue; }
    if (pack.name === 'echarts-offline-bridge' && !existsSync(join(modules, 'echarts'))) symlinkSync(target, join(modules, 'echarts'));
  }
  for (const pack of packs.filter(item => item.status === 'pass')) {
    const target = join(modules, '@gui3', pack.name);
    const manifest = json(join(target, 'package.json'));
    const checks = [];
    for (const entry of exportEntries(manifest)) {
      const specifier = manifest.name + (entry.alias === '.' ? '' : entry.alias.slice(1));
      const check = { specifier, runtime: null, types: null };
      if (entry.runtime && /\.(m?js|cjs)$/.test(entry.runtime)) {
        check.runtimeFile = existsSync(join(target, entry.runtime));
        const probe = run(process.execPath, ['--input-type=module', '-e', `const m = await import(${JSON.stringify(specifier)}); console.log(JSON.stringify(Object.keys(m).length));`], { cwd: consumer });
        check.runtime = probe.status === 0 ? 'pass' : 'fail';
        check.exportCount = probe.status === 0 ? Number(probe.output.trim().split('\n').pop()) : 0;
        if (probe.status !== 0) check.log = tail(probe.output, 4);
      } else if (entry.runtime) {
        check.runtimeFile = existsSync(join(target, entry.runtime));
        check.runtime = check.runtimeFile ? 'asset' : 'fail';
      }
      if (entry.types) {
        check.typesFile = existsSync(join(target, entry.types));
        check.types = check.typesFile ? 'pending' : 'fail';
        if (check.typesFile) typeImports.push({ check, specifier });
      }
      checks.push(check);
    }
    results.push({ name: pack.name, stage: 'consumer', checks });
  }
  // One NodeNext consumer module imports every typed export; its diagnostics are attributed per specifier.
  const lines = typeImports.map(({ specifier }, index) => `import * as m${index} from ${JSON.stringify(specifier)};\nexport { m${index} };`);
  writeFileSync(join(consumer, 'consumer.ts'), lines.join('\n') + '\n');
  writeFileSync(join(consumer, 'tsconfig.json'), JSON.stringify({ compilerOptions: { target: 'ES2022', module: 'NodeNext', moduleResolution: 'NodeNext', jsx: 'react-jsx', strict: true, noEmit: true, skipLibCheck: true, lib: ['ES2023', 'DOM', 'DOM.Iterable'], types: [] }, files: ['consumer.ts'] }, null, 2));
  const tsc = run(process.execPath, [tscBin(root), '-p', 'tsconfig.json', '--pretty', 'false'], { cwd: consumer });
  const unresolved = new Set([...tsc.output.matchAll(/Cannot find module '([^']+)'/g)].map(match => match[1]));
  for (const { check, specifier } of typeImports) check.types = unresolved.has(specifier) ? 'fail' : 'pass';
  for (const result of results) {
    if (result.checks) result.status = result.checks.every(c => c.runtime !== 'fail' && c.types !== 'fail') ? 'pass' : 'fail';
  }
  return { consumer, results, typecheck: { status: tsc.status === 0 ? 'pass' : 'fail', codes: diagnosticCodes(tsc.output), log: tsc.status === 0 ? '' : tail(tsc.output) } };
}

/** GOV-COV-001: the passing specimens exit 0 and every deliberate-fault fixture exits non-zero. */
export function govCovReplay(root = repoRoot) {
  const pkg = join(root, 'packages', 'gui3-atlas-framework');
  const gates = [
    { id: 'engineering', gate: join(pkg, 'src/specimens/engineering/gov-cov-001.mjs'), faults: join(pkg, 'src/specimens/engineering/faults') },
    { id: 'workbench-bars', gate: join(pkg, 'src/bars/gov-cov-001-bars.mjs'), faults: join(pkg, 'src/bars/faults') },
    { id: 'uiux-containers', gate: join(root, 'tools/gui3-conventions-coverage/uiux-containers/gov-cov-001-uiux-containers.mjs'),
      faults: join(root, 'tools/gui3-conventions-coverage/uiux-containers/faults') },
  ].filter(item => existsSync(item.gate));
  const replays = [];
  for (const { id, gate, faults } of gates) {
    const positive = run(process.execPath, [gate, '--json']);
    replays.push({ gate: id, fixture: 'positive', expected: 0, exit: positive.status, ok: positive.status === 0 });
    const files = existsSync(faults) ? readdirSync(faults).filter(file => file.endsWith('.mjs')).sort() : [];
    for (const file of files) {
      const fault = run(process.execPath, [gate, '--fault', join(faults, file), '--json']);
      replays.push({ gate: id, fixture: basename(file), expected: 'non-zero', exit: fault.status, ok: fault.status !== 0 });
    }
  }
  return { gates: gates.map(item => item.id), replays, ok: replays.length > 0 && replays.every(item => item.ok) && replays.some(item => item.expected !== 0) };
}

/** Compare one stage's verdicts with the recorded upstream limitations. */
export function judge(results, baseline, stage) {
  const known = baseline[stage] ?? {};
  const problems = [];
  for (const result of results) {
    const limitation = known['@gui3/' + result.name];
    if (limitation) result.limitation = limitation.reason;
    if (result.status === 'fail' && !limitation) problems.push(`${stage} @gui3/${result.name} failed:\n${result.log ?? ''}`);
    if (result.status === 'pass' && limitation) problems.push(`${stage} @gui3/${result.name} now passes; remove its entry from config/functional-baseline.json`);
    if (result.status === 'fail' && limitation?.codes && result.codes) {
      const extra = result.codes.filter(code => !limitation.codes.includes(code));
      if (extra.length) problems.push(`${stage} @gui3/${result.name} has new diagnostics ${extra.join(', ')}:\n${result.log}`);
    }
  }
  return problems;
}

export const STAGES = Object.freeze(['compile', 'build', 'test', 'lint', 'pack', 'consumer', 'govcov']);

export async function runFunctionalSuite({ root = repoRoot, keep = false, log = () => {}, stages = STAGES } = {}) {
  const want = new Set(stages);
  const baseline = readBaseline(root);
  const staged = stageWorkspace({ root });
  const report = { suite: 'gui3-functional', version: json(join(root, 'package.json')).version, node: process.version, workspaces: staged.workspaces, stages: {} };
  try {
    // In build order: a workspace type-checks against the dist/ declarations its GUI3 dependencies just built.
    report.stages.compile = [];
    report.stages.build = [];
    for (const name of staged.workspaces) {
      log('compile + build ' + name);
      if (want.has('compile')) report.stages.compile.push(compileWorkspace(staged, name, root));
      report.stages.build.push(buildWorkspace(staged, name, root));
    }
    if (!want.has('compile')) delete report.stages.compile;
    if (want.has('test')) report.stages.test = staged.workspaces.map(name => (log('test ' + name), testWorkspace(staged, name)));
    if (want.has('lint')) report.stages.lint = staged.workspaces.map(name => (log('lint ' + name), lintWorkspace(staged, name)));
    if (want.has('pack') || want.has('consumer')) {
      const tarballs = join(staged.stage, 'tarballs');
      report.stages.pack = staged.workspaces.map(name => (log('pack ' + name), packWorkspace(staged, name, tarballs)));
    }
    if (want.has('consumer')) {
      log('consumer fixture');
      const consumer = await consumerSmoke(report.stages.pack, { root, consumer: join(staged.stage, 'consumer') });
      report.stages.consumer = consumer.results;
      report.consumerTypecheck = consumer.typecheck;
    }
    const problems = [];
    if (want.has('govcov')) {
      log('GOV-COV-001 replay');
      report.govcov = govCovReplay(root);
      if (!report.govcov.ok) problems.push('GOV-COV-001 replay failed: ' + JSON.stringify(report.govcov.replays));
    }
    for (const [stage, results] of Object.entries(report.stages)) problems.push(...judge(results, baseline, stage));
    report.problems = problems;
    report.ok = problems.length === 0;
    return report;
  } finally {
    if (!keep) rmSync(staged.stage, { recursive: true, force: true });
  }
}

export function summarize(report) {
  const lines = [`GUI3 functional suite · ${report.workspaces.length} workspaces · node ${report.node}`];
  for (const [stage, results] of Object.entries(report.stages)) {
    const counts = results.reduce((acc, item) => ({ ...acc, [item.status]: (acc[item.status] ?? 0) + 1 }), {});
    lines.push(`  ${stage.padEnd(9)} ` + Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(' · ') +
      (results.some(r => r.status === 'fail') ? '  (' + results.filter(r => r.status === 'fail').map(r => r.name + (r.limitation ? ' [recorded limitation]' : '')).join(', ') + ')' : ''));
  }
  if (report.govcov) lines.push(`  govcov    ${report.govcov.replays.map(r => `${r.gate}/${r.fixture}=exit ${r.exit}`).join(' · ')}`);
  lines.push(report.ok ? 'Functional suite passed (recorded upstream limitations are listed above).' : 'Functional suite FAILED:\n' + report.problems.join('\n'));
  return lines.join('\n');
}
