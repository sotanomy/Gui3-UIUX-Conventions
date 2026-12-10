import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { checkAffected } from './check-affected.mjs';
import { suppressionIssues } from './source-suppressions.mjs';

const name = '@gui3/sample';
const directory = 'packages/gui3-sample';
const source = directory + '/src/index.js';
const directive = '// @ts-ignore\n';
const marker = '// @consistency-override(SAFE-02, GUI3-414): temporary fixture\n';
const known = new Set(['SAFE-02']);

function fixture(t, { git = false, initial = 'export const n = 1;\n', manifest = {} } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'gui3-affected-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  function write(path, content) {
    const file = join(root, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, typeof content === 'string' ? content : JSON.stringify(content));
  }
  write('.agent/CONSTITUTION.md', '- [SAFE-02] Track suppressions.\n');
  write('config/package-catalog.json', {
    packages: [{ name, directory, version: '1.0.0', approvedPin: null, status: 'Selected working alpha', gui3Peers: {}, publicExports: ['.'] }],
    held: [], compatibility: [],
  });
  write(directory + '/package.json', {
    name, version: '1.0.0', exports: { '.': './src/index.js' }, scripts: { check: 'node check.cjs' }, ...manifest,
  });
  write(directory + '/check.cjs', "require('node:fs').appendFileSync('.runs', process.env.npm_lifecycle_event + '\\n');\n");
  write(directory + '/AGENTS.md', 'Package notes.\n');
  write(source, initial);
  write('.gitignore', '.runs\nnode_modules/\n');
  const runGit = (...args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' }).trimEnd();
  function commit() {
    runGit('add', '.');
    runGit('-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgsign=false', 'commit', '-qm', 'fixture');
  }
  if (git) { runGit('init', '-q'); commit(); }
  const runs = () => {
    const file = join(root, directory, '.runs');
    return existsSync(file) ? readFileSync(file, 'utf8').trim().split('\n') : [];
  };
  return { root, write, runGit, commit, runs, check: (...args) => checkAffected(root, args) };
}

test('accepts ticketed overrides in JS and CSS and ignores quoted examples', () => {
  const js = marker + directive + 'const copy = "// @ts-ignore";\n' +
    '// eslint-disable-next-line no-console -- @consistency-override(SAFE-02, #19): fixture output\n';
  assert.deepEqual(suppressionIssues('view.ts', js, null, known), []);
  const css = '/* @consistency-override(SAFE-02, GUI3-33): vendor rule */\n/* stylelint-disable-next-line x */';
  assert.deepEqual(suppressionIssues('view.css', css, null, known), []);
});

test('rejects missing, malformed, distant, unknown and quoted override markers', () => {
  for (const prefix of ['', marker.replace('SAFE-02', 'SAFE-99'), marker.replace('GUI3-414', 'ticket'), marker.replace(', ', ','),
    marker.replace('temporary fixture', '  '), marker + '\n', 'const m = "' + marker.trim() + '";\n']) {
    assert.match(suppressionIssues('view.tsx', prefix + directive, null, known)[0], /view\.tsx:\d+ \[SAFE-02\]/);
  }
  for (const raw of ['// @ts-nocheck', '/// @ts-ignore', '// @ts-expect-error', '/* eslint-disable */', '/* stylelint-disable-line */']) {
    assert.equal(suppressionIssues('style.ts', raw, null, known).length, 1);
  }
});

test('archives require specific files, route product source once, skip package instructions and reject a typo', t => {
  const f = fixture(t, { manifest: { scripts: { check: 'node check.cjs', lint: 'node check.cjs', test: 'node check.cjs' } } });
  assert.throws(() => f.check(), /GAP: Git change set/);
  assert.deepEqual(f.check('--files', directory + '/AGENTS.md'), []);
  assert.throws(() => f.check('--files', directory + '/mistyped.ts'), /does not exist/);
  assert.throws(() => f.check('--files', '../outside'), /inside the repository/);
  f.write(source, directive);
  assert.throws(() => f.check('--files', source), /SAFE-02/);
  f.write(source, marker + directive);
  assert.deepEqual(f.check('--files', source, source, directory + '/check.cjs'), [name]);
  assert.deepEqual(f.runs(), ['check']);
});

test('falls back to declared build, lint and test, and propagates an owner failure', t => {
  const f = fixture(t, { manifest: { scripts: { build: 'node check.cjs', lint: 'node check.cjs', test: 'node check.cjs' } } });
  assert.deepEqual(f.check('--files', source), [name]);
  assert.deepEqual(f.runs(), ['build', 'lint', 'test']);
  f.write(directory + '/check.cjs', 'process.exit(7);\n');
  assert.throws(() => f.check('--files', source), /npm run build failed.*exit 7/);
});

test('missing locked input or owner validation script reports an actionable gap', t => {
  const missing = fixture(t, { manifest: { dependencies: { '@fixture/missing': 'file:../missing.tgz' } } });
  assert.throws(() => missing.check('--files', source), /GAP: missing installed @fixture\/missing.*npm run package -- @gui3\/sample setup/);
  assert.deepEqual(missing.runs(), []);
  const empty = fixture(t, { manifest: { scripts: {} } });
  assert.throws(() => empty.check('--files', source), /GAP: package validation script/);
});

test('checks staged content independently of later worktree edits, and scans untracked source', t => {
  const f = fixture(t, { git: true });
  f.write(source, directive + 'export const n = 2;\n');
  f.runGit('add', source);
  f.write(source, 'export const n = 3;\n');
  assert.throws(() => f.check(), /index\.js:1 \[SAFE-02\]/);
  f.runGit('add', source);
  f.write('tools/untracked.ts', '/* eslint-disable no-unused-vars */\n');
  assert.throws(() => f.check(), /tools\/untracked\.ts:1 \[SAFE-02\]/);
  assert.deepEqual(f.check('--files', source), [name]);
  assert.deepEqual(f.runs(), ['check']);
});

test('base catches a committed change, preserves untouched legacy and rejects an invalid ref', t => {
  const f = fixture(t, { git: true, initial: directive + 'export const n = 1;\n' });
  const base = f.runGit('rev-parse', 'HEAD');
  f.write(source, directive + 'export const n = 2;\n');
  f.commit();
  assert.deepEqual(f.check(), []);
  assert.throws(() => f.check('--files', directory), /Expected a file/);
  assert.deepEqual(f.check('--base', base), [name]);
  assert.throws(() => f.check('--base', 'absent-ref'), /revision|single|ambiguous|valid object/i);
  f.write(source, directive + 'export const n = 2;\n' + directive);
  assert.throws(() => f.check(), /index\.js:3 \[SAFE-02\]/);
});

test('removing or separating approval invalidates the following unchanged suppression', t => {
  const f = fixture(t, { git: true, initial: marker + directive + 'export const n = 1;\n' });
  f.write(source, directive + 'export const n = 1;\n');
  assert.throws(() => f.check(), /index\.js:1 \[SAFE-02\]/);
  f.write(source, marker + '\n' + directive + 'export const n = 1;\n');
  assert.throws(() => f.check(), /index\.js:3 \[SAFE-02\]/);
});

test('a nested Atlas and its development consumer use their own scripts', t => {
  const f = fixture(t);
  const paths = [directory + '/atlas', 'development/gui3-sample/consumer'];
  const sources = [];
  for (const [i, dir] of paths.entries()) {
    f.write(dir + '/package.json', { name: 'demo-' + i, scripts: { typecheck: 'node check.cjs', build: 'node check.cjs' } });
    f.write(dir + '/check.cjs', "require('node:fs').appendFileSync('.runs', process.env.npm_lifecycle_event + '\\n');\n");
    f.write(dir + '/src/code.ts', 'export {};\n');
    sources.push(dir + '/src/code.ts');
  }
  assert.deepEqual(f.check('--files', ...sources), ['demo-0', 'demo-1']);
  assert.deepEqual(f.runs(), []);
});

test('the bridge consumer validates the edited source and preserves its installed candidate', t => {
  const f = fixture(t);
  const directory = 'packages/gui3-echarts-offline-bridge';
  const name = '@gui3/echarts-offline-bridge';
  const consumer = 'development/gui3-echarts-offline-bridge/consumer-candidate';
  f.write('config/package-catalog.json', { packages: [{ directory, name, version: '5.6.1', approvedPin: null, gui3Peers: {}, publicExports: ['.'] }] });
  const manifest = { name, version: '5.6.1', type: 'module', exports: { '.': './index.js' } };
  f.write(directory + '/package.json', manifest);
  f.write(directory + '/index.js', "export default 'edited';\n");
  f.write(consumer + '/package.json', { scripts: { test: 'node probe.mjs' }, dependencies: { echarts: 'file:../packed.tgz' } });
  f.write(consumer + '/node_modules/echarts/package.json', manifest);
  const original = consumer + '/node_modules/echarts/index.js';
  f.write(original, "export default 'packed';\n");
  f.write(consumer + '/probe.mjs', "import result from 'echarts'; import assert from 'node:assert/strict'; assert.equal(result, 'edited');\n");
  assert.deepEqual(f.check('--files', directory + '/index.js'), [name]);
  assert.equal(readFileSync(join(f.root, original), 'utf8'), "export default 'packed';\n");
});

test('the Tokens owner builds its generated output before checking a clean checkout', t => {
  const f = fixture(t);
  const directory = 'packages/gui3-tokens', name = '@gui3/tokens';
  f.write('config/package-catalog.json', { packages: [{ directory, name, version: '0.4.0', approvedPin: null, gui3Peers: {}, publicExports: ['.'] }] });
  f.write(directory + '/package.json', { name, version: '0.4.0', exports: { '.': './src/index.js' },
    scripts: { build: 'node build.cjs', check: 'node check.cjs' } });
  f.write(directory + '/src/index.js', 'export {};\n');
  f.write(directory + '/build.cjs', "require('node:fs').writeFileSync('built.css', 'current');\n");
  f.write(directory + '/check.cjs', "require('node:assert/strict').equal(require('node:fs').readFileSync('built.css', 'utf8'), 'current');\n");
  assert.deepEqual(f.check('--files', directory + '/src/index.js'), [name]);
  assert.ok(existsSync(join(f.root, directory, 'built.css')));
});
