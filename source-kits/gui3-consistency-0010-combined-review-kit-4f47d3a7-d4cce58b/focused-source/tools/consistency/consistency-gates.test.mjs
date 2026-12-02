import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { auditDebt } from './audit-debt.mjs';
import { checkGuidelines } from './check-guidelines.mjs';
import { checkHandoffText } from './check-handoff.mjs';
import { runVerifyFast } from './verify-fast.mjs';
import { runVerifyUi } from './verify-ui.mjs';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));

function makeTempRepoCopy() {
  const tmp = mkdtempSync(join(tmpdir(), 'gui3-gates-test-'));
  for (const rel of [
    'AGENTS.md',
    'CLAUDE.md',
    'GEMINI.md',
    'CONTRIBUTING.md',
    'package.json',
    'package-lock.json',
    '.agent',
    'config',
    'docs',
    'plans-specs',
    'packages',
    'compatibility',
    'tools',
    '.githooks',
    '.github',
    'lefthook.yml',
  ]) {
    if (existsSync(join(repoRoot, rel))) {
      cpSync(join(repoRoot, rel), join(tmp, rel), {
        recursive: true,
        filter: src => !src.endsWith('.html') || src.includes('/packages/'),
      });
    }
  }
  return tmp;
}

function buildConstitutionWithLines(baseText, targetLines, lineEnding, trailingNewline) {
  const lines = baseText.replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n');
  assert.ok(lines.length < targetLines, 'Base constitution must start shorter than targetLines');
  while (lines.length < targetLines) {
    lines.push(`Filler verification note line ${lines.length + 1}.`);
  }
  return lines.join(lineEnding) + (trailingNewline ? lineEnding : '');
}

test('constitution 149 vs 150 physical lines with and without final newline (LF and CRLF)', () => {
  const tmp = makeTempRepoCopy();
  try {
    const constitutionFile = join(tmp, '.agent/CONSTITUTION.md');
    const seedText = readFileSync(constitutionFile, 'utf8');

    for (const [eolLabel, eol] of [['LF', '\n'], ['CRLF', '\r\n']]) {
      for (const trailing of [true, false]) {
        writeFileSync(constitutionFile, buildConstitutionWithLines(seedText, 149, eol, trailing), 'utf8');
        const passDiag = checkGuidelines(tmp);
        assert.equal(passDiag.length, 0, `Expected 149 lines (${eolLabel}, trailing=${trailing}) to pass, got: ${JSON.stringify(passDiag)}`);

        writeFileSync(constitutionFile, buildConstitutionWithLines(seedText, 150, eol, trailing), 'utf8');
        const failDiag = checkGuidelines(tmp);
        assert.equal(failDiag.length, 1, `Expected 150 lines (${eolLabel}, trailing=${trailing}) to fail`);
        assert.equal(failDiag[0].file, '.agent/CONSTITUTION.md');
        assert.equal(failDiag[0].check, 'constitution-lines');
        assert.match(failDiag[0].message, /Hint:/);
      }
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('same-file and cross-file duplicate definitions fail while repeated references pass; missing ownership, broken path, and unknown script return ID + path + Hint', () => {
  const tmp = makeTempRepoCopy();
  try {
    const componentsFile = join(tmp, '.agent/rules/COMPONENTS.md');
    const origComponents = readFileSync(componentsFile, 'utf8');

    // 1. Repeated references pass
    const containerAgents = join(tmp, 'packages/gui3-containers/AGENTS.md');
    const origContainerAgents = readFileSync(containerAgents, 'utf8');
    writeFileSync(
      containerAgents,
      origContainerAgents + '\nVerify [COMP-03], [UI-01], and [MECH-03] again across [COMP-03] consumers.\n',
      'utf8'
    );
    assert.deepEqual(checkGuidelines(tmp), []);
    writeFileSync(containerAgents, origContainerAgents, 'utf8');

    // 2. Same-file duplicate definition fails with [duplicate-rule], path, and Hint
    writeFileSync(componentsFile, origComponents + '\n- [COMP-01] Duplicate definition in owning file.\n', 'utf8');
    let diags = checkGuidelines(tmp);
    assert.ok(diags.some(d => d.file === '.agent/rules/COMPONENTS.md' && d.check === 'duplicate-rule' && /Hint:/.test(d.message)));
    writeFileSync(componentsFile, origComponents, 'utf8');

    // 3. Cross-file duplicate definition fails with [rule-owner] and [duplicate-rule]
    writeFileSync(containerAgents, origContainerAgents + '\n- [COMP-01] Redefined inside package guide.\n', 'utf8');
    diags = checkGuidelines(tmp);
    assert.ok(diags.some(d => d.file === 'packages/gui3-containers/AGENTS.md' && d.check === 'rule-owner' && /Hint:/.test(d.message)));
    assert.ok(diags.some(d => d.file === 'packages/gui3-containers/AGENTS.md' && d.check === 'duplicate-rule' && /Hint:/.test(d.message)));
    writeFileSync(containerAgents, origContainerAgents, 'utf8');

    // 4. Missing rule ownership fails with [required-rule] and [unknown-rule]
    const stripped = origComponents
      .split('\n')
      .filter(line => !line.startsWith('- [COMP-01]'))
      .join('\n');
    writeFileSync(componentsFile, stripped, 'utf8');
    diags = checkGuidelines(tmp);
    assert.ok(diags.some(d => d.file === '.agent/rules/COMPONENTS.md' && d.check === 'required-rule' && /Hint:/.test(d.message)));
    assert.ok(diags.some(d => d.check === 'unknown-rule' && /COMP-01/.test(d.message) && /Hint:/.test(d.message)));
    writeFileSync(componentsFile, origComponents, 'utf8');

    // 5. Broken path fails with [path], file path, and Hint
    const indexFile = join(tmp, '.agent/INDEX.md');
    const origIndex = readFileSync(indexFile, 'utf8');
    writeFileSync(indexFile, origIndex + '\nBroken link: [Missing playbook](rules/DOES_NOT_EXIST.md)\n', 'utf8');
    diags = checkGuidelines(tmp);
    assert.ok(diags.some(d => d.file === '.agent/INDEX.md' && d.check === 'path' && /Hint:/.test(d.message)));
    writeFileSync(indexFile, origIndex, 'utf8');

    // 6. Unknown npm/pnpm script fails with [command], file path, and Hint
    const constitutionFile = join(tmp, '.agent/CONSTITUTION.md');
    const origConstitution = readFileSync(constitutionFile, 'utf8');
    writeFileSync(constitutionFile, origConstitution + '\nRun `npm run verify:ghost-command` before merge.\n', 'utf8');
    diags = checkGuidelines(tmp);
    assert.ok(diags.some(d => d.file === '.agent/CONSTITUTION.md' && d.check === 'command' && /Hint:/.test(d.message)));
    writeFileSync(constitutionFile, origConstitution, 'utf8');
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('verify:handoff rejects empty four-heading report and accepts substantive four-heading report', () => {
  const emptyFile = join(repoRoot, 'tools/consistency/fixtures/handoff/empty-four-headings.md');
  const passingFile = join(repoRoot, 'tools/consistency/fixtures/handoff/passing-handoff.md');

  const emptyIssues = checkHandoffText(readFileSync(emptyFile, 'utf8'), 'tools/consistency/fixtures/handoff/empty-four-headings.md');
  assert.equal(emptyIssues.length, 4);
  for (const issue of emptyIssues) {
    assert.equal(issue.rule, 'OUT-02');
    assert.equal(issue.file, 'tools/consistency/fixtures/handoff/empty-four-headings.md');
    assert.match(issue.message, /Hint:/);
  }

  const passingIssues = checkHandoffText(readFileSync(passingFile, 'utf8'), 'tools/consistency/fixtures/handoff/passing-handoff.md');
  assert.deepEqual(passingIssues, []);

  // CLI verification
  const cliFail = spawnSync(process.execPath, ['tools/consistency/check-handoff.mjs', '--file', emptyFile], {
    cwd: repoRoot,
    encoding: 'utf8',
  });
  assert.equal(cliFail.status, 1);
  assert.match(cliFail.stderr, /\[OUT-02\]/);
  assert.match(cliFail.stderr, /Hint:/);

  const cliPass = spawnSync(process.execPath, ['tools/consistency/check-handoff.mjs', '--file', passingFile], {
    cwd: repoRoot,
    encoding: 'utf8',
  });
  assert.equal(cliPass.status, 0);
});

test('stale registries, untracked suppressions vs tracked overrides, pre-commit staged scoping, and pre-push gates work in temp Git repo', async () => {
  const tmp = makeTempRepoCopy();
  try {
    const gitInit = args => {
      const res = spawnSync('git', args, { cwd: tmp, encoding: 'utf8', windowsHide: true });
      assert.equal(res.status, 0, res.stderr);
    };
    gitInit(['init', '-q']);
    gitInit(['config', 'user.email', 'qa@example.invalid']);
    gitInit(['config', 'user.name', 'GUI3 QA']);
    gitInit(['add', '.']);
    gitInit(['commit', '-q', '-m', 'seed snapshot']);

    const hookInstall = spawnSync(process.execPath, ['tools/consistency/install-hooks.mjs'], { cwd: tmp, encoding: 'utf8' });
    assert.equal(hookInstall.status, 0, hookInstall.stderr);

    // 1. Unstaged untracked suppression does NOT block pre-commit when clean content is staged
    const probePath = 'tools/consistency/probe-staged.mjs';
    writeFileSync(join(tmp, probePath), 'export const clean = 1;\n', 'utf8');
    gitInit(['add', probePath]);
    writeFileSync(join(tmp, probePath), '// @ts-ignore\nexport const clean = 1;\n', 'utf8');

    const preCommitUnstaged = spawnSync('sh', ['.githooks/pre-commit'], { cwd: tmp, encoding: 'utf8' });
    assert.equal(preCommitUnstaged.status, 0, `Expected unstaged suppression not to fail pre-commit: ${preCommitUnstaged.stderr}`);

    // 2. Staging the untracked suppression fails pre-commit with [SAFE-02], path, and Hint
    gitInit(['add', probePath]);
    const preCommitStagedFail = spawnSync('sh', ['.githooks/pre-commit'], { cwd: tmp, encoding: 'utf8' });
    assert.equal(preCommitStagedFail.status, 1);
    assert.match(preCommitStagedFail.stderr, /tools\/consistency\/probe-staged\.mjs:1 \[SAFE-02\]/);
    assert.match(preCommitStagedFail.stderr, /Hint:/);

    // 3. Tracked @consistency-override(SAFE-02, GUI3-1010) passes pre-commit
    writeFileSync(
      join(tmp, probePath),
      '// @consistency-override(SAFE-02, GUI3-1010): verified temporary fixture probe\n// @ts-ignore\nexport const clean = 1;\n',
      'utf8'
    );
    gitInit(['add', probePath]);
    const preCommitApproved = spawnSync('sh', ['.githooks/pre-commit'], { cwd: tmp, encoding: 'utf8' });
    assert.equal(preCommitApproved.status, 0, preCommitApproved.stderr);

    gitInit(['reset', '-q', 'HEAD', '--', probePath]);
    rmSync(join(tmp, probePath), { force: true });

    // 4. Stale generated registry fails pre-push & verify:fast with [OUT-04], path, and Hint
    const tokenManifestPath = join(tmp, '.agent/generated/token-manifest.json');
    const origManifest = readFileSync(tokenManifestPath, 'utf8');
    writeFileSync(tokenManifestPath, origManifest.replace('"0.4.0"', '"0.3.9-stale"'), 'utf8');

    const fastStale = await runVerifyFast(['--root', tmp]);
    assert.equal(fastStale.ok, false);
    assert.ok(fastStale.errors.some(e => e.includes('[OUT-04]') && e.includes('.agent/generated/token-manifest.json') && e.includes('Hint:')));

    const prePushFail = spawnSync('sh', ['.githooks/pre-push'], { cwd: tmp, encoding: 'utf8' });
    assert.notEqual(prePushFail.status, 0);
    assert.match(prePushFail.stderr, /\[OUT-04\]/);

    // Restore & double-regenerate -> zero drift -> pre-push passes
    const build1 = spawnSync(process.execPath, ['tools/consistency/generate-registries.mjs', '--write', '--root', tmp], { cwd: tmp, encoding: 'utf8' });
    assert.equal(build1.status, 0, build1.stderr);
    const afterBuild1 = readFileSync(tokenManifestPath, 'utf8');
    const build2 = spawnSync(process.execPath, ['tools/consistency/generate-registries.mjs', '--write', '--root', tmp], { cwd: tmp, encoding: 'utf8' });
    assert.equal(build2.status, 0, build2.stderr);
    assert.equal(readFileSync(tokenManifestPath, 'utf8'), afterBuild1);

    const prePushPass = spawnSync('sh', ['.githooks/pre-push'], { cwd: tmp, encoding: 'utf8' });
    assert.equal(prePushPass.status, 0, prePushPass.stderr);

    // 5. Phase 5 debt audit passes on clean repo and fails on 150-line constitution
    const debtClean = await auditDebt(tmp);
    assert.equal(debtClean.ok, true, JSON.stringify(debtClean.errors));

    const constitutionFile = join(tmp, '.agent/CONSTITUTION.md');
    const origConst = readFileSync(constitutionFile, 'utf8');
    writeFileSync(constitutionFile, buildConstitutionWithLines(origConst, 150, '\n', true), 'utf8');
    const debtOverBudget = await auditDebt(tmp);
    assert.equal(debtOverBudget.ok, false);
    assert.ok(debtOverBudget.errors.some(e => e.includes('[constitution-lines]') && e.includes('Hint:')));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('verify:ui rejects broken N07 focus-return and broken 5-state async fixtures in temp copies and accepts canonical fixtures', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'gui3-ui-neg-'));
  try {
    const n07Src = readFileSync(join(repoRoot, 'tools/consistency/fixtures/ui/n07-nested-activity-atlas.html'), 'utf8');
    const asyncSrc = readFileSync(join(repoRoot, 'tools/consistency/fixtures/ui/async-five-states-fixture.html'), 'utf8');

    const brokenN07 = join(tmp, 'broken-n07.html');
    writeFileSync(
      brokenN07,
      n07Src.replace(
        '</body>',
        '<script>window.addEventListener("keyup", e => { if (e.key === "Escape") document.activeElement?.blur?.(); }, true);</script></body>'
      ),
      'utf8'
    );
    const failN07Res = await runVerifyUi(['--root', repoRoot, '--n07-fixture', brokenN07]);
    assert.equal(failN07Res.ok, false);
    assert.ok(failN07Res.errors.some(e => e.includes('[MECH-03]') && e.includes('broken-n07.html') && e.includes('Hint:')));

    const brokenAsync = join(tmp, 'broken-async.html');
    writeFileSync(
      brokenAsync,
      asyncSrc.replace(
        '</body>',
        '<script>document.addEventListener("click", e => { if (e.target?.closest?.(\'[data-state-trigger="stale"]\')) setTimeout(() => document.querySelectorAll("[data-entity-id]").forEach(n => n.remove()), 0); }, true);</script></body>'
      ),
      'utf8'
    );
    const failAsyncRes = await runVerifyUi(['--root', repoRoot, '--async-fixture', brokenAsync]);
    assert.equal(failAsyncRes.ok, false);
    assert.ok(failAsyncRes.errors.some(e => e.includes('[MECH-01]') && e.includes('broken-async.html') && e.includes('Hint:')));

    const passUiRes = await runVerifyUi(['--root', repoRoot]);
    assert.equal(passUiRes.ok, true, JSON.stringify(passUiRes.errors));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('CI workflow configs cover pull_request, merge_group, schedule, and workflow_dispatch', () => {
  const gateYml = readFileSync(resolve(repoRoot, '.github/workflows/consistency-gate.yml'), 'utf8');
  const auditYml = readFileSync(resolve(repoRoot, '.github/workflows/weekly-ratchet-audit.yml'), 'utf8');
  const checkYml = readFileSync(resolve(repoRoot, '.github/workflows/check.yml'), 'utf8');

  assert.match(gateYml, /\bpull_request:/);
  assert.match(gateYml, /\bmerge_group:/);
  assert.match(gateYml, /npm run registry:check/);
  assert.match(gateYml, /npm run verify:fast/);
  assert.match(gateYml, /npm run verify:handoff/);
  assert.match(gateYml, /npm run verify:ui/);

  assert.match(auditYml, /\bschedule:/);
  assert.match(auditYml, /\bcron:/);
  assert.match(auditYml, /\bworkflow_dispatch:/);
  assert.match(auditYml, /npm run audit:debt/);
  assert.match(auditYml, /npm run verify:ci/);

  assert.match(checkYml, /\bmerge_group:/);
});
