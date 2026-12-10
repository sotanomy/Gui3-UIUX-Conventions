import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkGuidelines, readRuleIds } from './check-guidelines.mjs';

const constitution = '.agent/CONSTITUTION.md';
const route = '.agent/INDEX.md';
const component = '.agent/rules/COMPONENTS.md';
const cli = fileURLToPath(new URL('./check-guidelines.mjs', import.meta.url));

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'gui3-guideline-check-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  function write(file, text) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  }
  function read(file) { return readFileSync(join(root, file), 'utf8'); }
  function append(file, content) { write(file, read(file) + '\n' + content + '\n'); }
  const roles = ['roles/builder.md', 'roles/reviewer.md'];
  const sources = [
    ['rules/UI_TOKENS.md', ['UI-01']], ['rules/COMPONENTS.md', ['COMP-01','COMP-02']],
    ['rules/MECHANISMS.md', ['MECH-01','MECH-02']], ['rules/ARCHITECTURE.md', ['ARCH-01','ARCH-02']],
    ['rules/OUTPUT.md', ['OUT-01']],
  ];
  const registries = ['generated/component-registry.json', 'generated/token-manifest.json', 'generated/command-registry.json'];
  write('AGENTS.md', '# Where to start\n\nRead [.agent/CONSTITUTION.md](.agent/CONSTITUTION.md).\n');
  write('CLAUDE.md', '@AGENTS.md\n');
  write('GEMINI.md', '@./.agent/CONSTITUTION.md\n');
  write('package.json', JSON.stringify({ scripts: { 'verify:all':'node tools/verify.mjs', test: 'node --test' } }));
  write('tools/verify.mjs', 'void 0;\n');
  write(constitution, [
    '# Fixture constitution','## Precedence law','1. Safety & Security Invariants','2. Executable Gates & Code Contracts',
    '3. Explicit Task Prompt','4. Agent Role / Handoff Contract','5. Scoped Domain Playbook','6. Root Constitution Defaults',
    '## Rules','- [SAFE-01] Fixture owns confidentiality settings.','- [SAFE-02] Fixture protects the test command.',
    'See [the routing table](INDEX.md).',
  ].join('\n') + '\n');
  for (const [path, ids] of sources) {
    write('.agent/' + path, ids.map(id => '- [' + id + '] Fixture contract for ' + id + ' applies here.').join('\n') + '\n');
  }
  roles.forEach(path => write('.agent/' + path, 'Consult [UI-01].\n'));
  registries.forEach(path => write('.agent/' + path, '{}\n'));
  write(route, [...sources.map(([path]) => path), ...roles, ...registries].map((path, i) => '[route ' + i + '](' + path + ')').join('\n'));
  return { root, write, read, append, check: () => checkGuidelines(root) };
}

test('canonical definitions are unique, references may repeat, snippets and archive specimens do not govern', t => {
  const f = fixture(t);
  f.append(component, 'Consult [UI-01] during design and [UI-01] at handoff.\n\n```md\n- [UI-01] Hypothetical sample.\n```');
  f.write('compatibility/example/AGENTS.md', '- [SAFE-01] Frozen historical description.');
  assert.deepEqual(f.check(), []);
  assert.equal(readRuleIds(f.root).size, 10);
});

test('redefinition by a package, duplicate ownership and an unknown downstream reference get scoped diagnostics', t => {
  const f = fixture(t);
  f.write('packages/a/AGENTS.md', '# Package additions\n- [SAFE-01] A weaker local policy.\nSee [ARCH-95].\n');
  const errors = f.check().filter(row => row.file === 'packages/a/AGENTS.md');
  assert.deepEqual(errors.map(r => [r.check, r.line]), [['duplicate-rule',2],['rule-owner',2],['unknown-rule',3]]);
});

test('unregistered prefixes, malformed numbers, deleted required definitions and exact prose copies are detected', t => {
  const f = fixture(t);
  f.write('.agent/rules/UI_TOKENS.md', '- [UI-9] Wrong number length.\n- [OTHER-01] Unregistered prefix.\n');
  f.append('.agent/roles/builder.md', 'Fixture protects the test command.');
  const checks = new Set(f.check().map(row => row.check));
  for (const code of ['rule-format', 'rule-owner', 'required-rule', 'copied-rule']) assert.ok(checks.has(code), code);
});

test('an explicit scoped waiver is rejected while legitimate repeated cross-references remain valid', t => {
  const f = fixture(t);
  f.append(component, 'Follow [SAFE-01]. Never ignore [SAFE-02].\nA sample diagnostic reads `skip [SAFE-01]`.');
  assert.deepEqual(f.check(), []);
  f.append(component, '- Ignore [SAFE-02] in this package.\nIn this playbook [SAFE-01] is waived.');
  assert.equal(f.check().filter(row => row.check === 'non-additive').length, 2);
});

test('149 physical lines pass and 150 fail with or without a terminal newline and on CRLF', t => {
  const f = fixture(t);
  const baseline = f.read(constitution).trimEnd().split('\n');
  for (const [size, eol, trailing] of [[149,'\n',false], [149,'\r\n',true], [150,'\n',true], [150,'\r\n',false]]) {
    const lines = [...baseline, ...Array(size - baseline.length).fill('Additional fixture text.')];
    f.write(constitution, lines.join(eol) + (trailing ? eol : ''));
    assert.equal(f.check().some(row => row.check === 'constitution-lines'), size === 150);
  }
});

test('precedence is a single ordered six-rank section at the top', t => {
  const f = fixture(t);
  const base = f.read(constitution);
  const options = [
    base.replace('1. Safety & Security Invariants','2. Safety & Security Invariants'),
    base.replace('4. Agent Role / Handoff Contract','4. Scoped Domain Playbook'),
    base.replace('## Rules','7. Other instructions\n## Rules'),
    base.replace('## Precedence law','## Other rules\n\n## Precedence law'),
  ];
  for (const text of options) {
    f.write(constitution, text);
    assert.ok(f.check().some(row => row.check === 'precedence'));
  }
});

test('all five playbooks, roles and generated catalog routes are present and linked paths exist', t => {
  const f = fixture(t);
  f.write(route, f.read(route).split('\n').filter(line => !line.includes('token-manifest')).join('\n'));
  f.append(component, 'See [broken](../../tools/absent.mjs). Also inspect `tools/missing.mjs`.');
  f.write('tools/real file (2).md', '# Fixture\n');
  f.append(component, '[valid](<../../tools/real file (2).md>) and [ref][]\n[ref]: ../../tools/verify.mjs "Tool"');
  const rows = f.check();
  assert.equal(rows.filter(row => row.check === 'routing').length, 1);
  assert.equal(rows.filter(row => row.check === 'path').length, 2);
});

test('npm/pnpm scripts and Node entrypoints are checked with the correct package owner', t => {
  const f = fixture(t);
  f.write('packages/one/package.json', JSON.stringify({ scripts: { lint:'node local.mjs' } }));
  f.append(component, 'Use `pnpm verify:all`, `npm run verify:all`, `node tools/verify.mjs` and `npm --prefix packages/one run lint`.');
  assert.deepEqual(f.check(), []);
  f.append(component, '```sh\nnpm run missing\npnpm run absent\nnode tools/never.mjs\nnonexistent-check --run\n```');
  const errors = f.check();
  assert.equal(errors.filter(row => row.check === 'command').length, 3);
  assert.equal(errors.filter(row => row.check === 'path').length, 1);
});

test('platform imports are bound to the canonical file and a Claude-only hook must exist', t => {
  const f = fixture(t);
  f.append('CLAUDE.md', '@./.claude/check-hook.md');
  assert.ok(f.check().some(row => row.file === 'CLAUDE.md' && row.check === 'path'));
  f.write('.claude/check-hook.md', '# Hook\n');
  assert.deepEqual(f.check(), []);
  f.write('GEMINI.md', '@AGENTS.md\n');
  f.append('AGENTS.md', 'Use a second API here.');
  assert.deepEqual(f.check().filter(row => row.check === 'entrypoint').map(row => row.file), ['AGENTS.md','GEMINI.md']);
});

test('misleading root link labels and unformatted path or script references cannot mask drift', t => {
  const f = fixture(t);
  f.write('AGENTS.md', 'Read [.agent/CONSTITUTION.md](.agent/INDEX.md).\n');
  f.append(component, 'See tools/mistyped.mjs. Run npm run mistyped and pnpm missing:script.');
  const errors = f.check();
  assert.equal(errors.filter(row => row.check === 'entrypoint').length, 1);
  assert.equal(errors.filter(row => row.check === 'path').length, 1);
  assert.equal(errors.filter(row => row.check === 'command').length, 2);
});

test('CLI runs outside the fixture directory and returns nonzero with a precise location for drift', t => {
  const f = fixture(t);
  const run = () => spawnSync(process.execPath, [cli, '--root', f.root], { encoding:'utf8' });
  assert.equal(run().status, 0);
  f.append(component, 'Refer to [MECH-87].');
  const failure = run();
  assert.equal(failure.status, 1);
  assert.match(failure.stderr, /\.agent\/rules\/COMPONENTS\.md:4 \[unknown-rule\].*MECH-87/);
});
