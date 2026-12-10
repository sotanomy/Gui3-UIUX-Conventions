import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { devNull, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../intake.mjs', import.meta.url));
const indexPath = 'tools/gui3-conventions-coverage/catalog/index.json';
const digest = data => createHash('sha256').update(data).digest('hex');
const noGitEnv = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^GIT_/i.test(key)));
const gitEnv = {
  ...noGitEnv,
  GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: devNull,
  GIT_AUTHOR_NAME: 'Fixture', GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
  GIT_COMMITTER_NAME: 'Fixture', GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
  GIT_AUTHOR_DATE: '2026-01-01T00:00:00Z', GIT_COMMITTER_DATE: '2026-01-01T00:00:00Z',
};

function fixture(t, { stale = false, changedIndex = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "gui3 intake's test "));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const repo = join(dir, 'git checkout');
  mkdirSync(repo);
  const git = (...args) => {
    const out = spawnSync('git', ['-C', repo, ...args], { env: gitEnv, encoding: 'utf8' });
    assert.equal(out.status, 0, out.error?.message ?? out.stderr);
    return out.stdout.trim();
  };
  git('init', '--quiet', '--object-format=sha1');
  const write = (path, data) => {
    const file = join(repo, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, data);
  };
  const save = name => {
    git('add', '--all');
    git('-c', 'commit.gpgsign=false', 'commit', '--quiet', '-m', name);
    return git('rev-parse', 'HEAD');
  };
  const tree = rev => git('rev-parse', rev + '^{tree}');
  const activeContent = '{"case":"active"}\n';
  const oldContent = '{"case":"stale"}\n';
  write('BASE', 'baseline\n');
  const base = save('Synthetic release base');
  write(indexPath, activeContent);
  const active = save('Synthetic active catalog');
  let bound = active;
  if (stale) {
    git('checkout', '--detach', base);
    write(indexPath, oldContent);
    bound = save('Synthetic stale catalog sibling');
  }
  write('runner/run.mjs', '// fixture, not a real runner\n');
  if (changedIndex) write(indexPath, oldContent);
  const runner = save('Synthetic runner handoff');
  const owner1 = join(dir, "owner 01's active.json");
  const owner2 = join(dir, 'owner 02.json');
  const a = {
    iteration: '0013', slot: '01', status: 'FROZEN_FOR_02_AND_04',
    git: { base, baseTree: tree(base), parent: base, commit: active, tree: tree(active) },
    catalogIndexIdentity: { path: indexPath, bytes: Buffer.byteLength(activeContent), sha256: digest(activeContent) },
  };
  const r = {
    iteration: '0013', slot: '02', status: 'FROZEN_FOR_04_AND_03',
    git: {
      base, baseTree: tree(base), commit: runner, tree: tree(runner),
      parent: bound, parentTree: tree(bound), testedCombinedRevision: runner, testedCombinedTree: tree(runner),
    },
    executor01CatalogBinding: {
      catalogCommit: bound, catalogTree: tree(bound),
      frozenManifestSha256: stale ? digest('Synthetic older manifest bytes') : null,
      catalogIndexSha256: digest(stale ? oldContent : activeContent),
    },
  };
  function saveManifests({ rebind = !stale } = {}) {
    writeFileSync(owner1, JSON.stringify(a) + '\n');
    if (rebind) r.executor01CatalogBinding.frozenManifestSha256 = digest(readFileSync(owner1));
    writeFileSync(owner2, JSON.stringify(r) + '\n');
  }
  saveManifests();
  const run = (opts = {}) => invoke([
    '--repo', opts.repo ?? repo, '--owner-01', opts.owner1 ?? owner1, '--owner-02', opts.owner2 ?? owner2,
  ]);
  return { a, r, dir, repo, owner1, owner2, run, saveManifests, git, save, tree, write };
}
function invoke(args) {
  const res = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
  assert.equal(res.error, undefined);
  assert.equal(res.stderr, '');
  const report = JSON.parse(res.stdout);
  assert.equal(res.status, report.exitCode);
  return { status: res.status, stdout: res.stdout, report };
}
function codes(result) {
  return result.report.issues.map(issue => issue.owner + '/' + issue.code);
}

test('simulated matched stack is identity eligible even with a dirty worktree', t => {
  const f = fixture(t);
  f.write(indexPath, '{"case":"working copy, not committed"}\n');
  const out = f.run();
  assert.equal(out.status, 0);
  assert.equal(out.report.result, 'IDENTITY_ELIGIBLE_FOR_04_PRE_REVIEW');
  assert.equal(out.report.evidence.activeCatalog.index.sha256, f.a.catalogIndexIdentity.sha256);
  assert.equal(out.report.evidence.ancestry.activeCatalogInTestedHistory, true);
  assert.deepEqual(codes(out), []);
});

test('simulated stale sibling is not the active catalog', t => {
  const out = fixture(t, { stale: true }).run();
  assert.equal(out.status, 1);
  assert.equal(out.report.result, 'NOT_ELIGIBLE_FOR_04_PRE_REVIEW');
  assert.equal(out.report.evidence.ancestry.boundCatalogInTestedHistory, true);
  assert.equal(out.report.evidence.ancestry.activeCatalogInTestedHistory, false);
  assert.deepEqual(codes(out), [
    '02/BOUND_CATALOG_NOT_ACTIVE', '02/BOUND_TREE_NOT_ACTIVE', '02/BOUND_MANIFEST_NOT_ACTIVE',
    '02/BOUND_INDEX_NOT_ACTIVE', '02/ACTIVE_CATALOG_NOT_IN_TESTED_HISTORY',
  ]);
});

test('simulated active index digest mismatch fails even if raw manifest binding agrees', t => {
  const f = fixture(t);
  f.a.catalogIndexIdentity.sha256 = 'f'.repeat(64);
  f.saveManifests();
  const out = f.run();
  assert.equal(out.status, 1);
  assert.deepEqual(codes(out), ['01/ACTIVE_INDEX_DIGEST_MISMATCH']);
});

test('simulated runner digest cannot override Git blob identity', t => {
  const f = fixture(t);
  f.r.executor01CatalogBinding.catalogIndexSha256 = 'f'.repeat(64);
  f.saveManifests();
  const out = f.run();
  assert.equal(out.status, 1);
  assert.ok(codes(out).includes('02/BOUND_INDEX_DIGEST_UNVERIFIED'));
});

test('simulated tested Git tree cannot silently substitute its own index', t => {
  const out = fixture(t, { changedIndex: true }).run();
  assert.equal(out.status, 1);
  assert.deepEqual(codes(out), ['02/TESTED_INDEX_DIGEST_MISMATCH']);
});

test('simulated manifest bytes differ even when its parsed JSON is equivalent', t => {
  const f = fixture(t);
  writeFileSync(f.owner1, Buffer.concat([readFileSync(f.owner1), Buffer.from(' \n')]));
  const out = f.run();
  assert.equal(out.status, 1);
  assert.deepEqual(codes(out), ['02/BOUND_MANIFEST_NOT_ACTIVE']);
});

test('simulated missing object yields a reproducible read-only Git command', t => {
  const f = fixture(t);
  f.r.git.commit = f.r.git.testedCombinedRevision = 'f'.repeat(40);
  f.saveManifests();
  const out = f.run();
  assert.equal(out.status, 1);
  assert.deepEqual(codes(out), ['02/MISSING_GIT_OBJECT']);
  assert.match(out.report.issues[0].git.bash, /cat-file.*-t/);
});

test('simulated missing owner input is attributed to the owner', t => {
  const f = fixture(t);
  const out = f.run({ owner1: join(f.dir, 'missing.json') });
  assert.equal(out.status, 1);
  assert.deepEqual(codes(out), ['01/MANIFEST_UNREADABLE']);
});

test('simulated invalid JSON fails as evidence, without a stack trace', t => {
  const f = fixture(t);
  writeFileSync(f.owner2, '{no');
  const out = f.run();
  assert.equal(out.status, 1);
  assert.deepEqual(codes(out), ['02/INVALID_MANIFEST_JSON']);
});

test('simulated missing Git checkout is attributed to operator 04', t => {
  const f = fixture(t);
  const out = f.run({ repo: join(f.dir, 'missing') });
  assert.equal(out.status, 1);
  assert.deepEqual(codes(out), ['04/GIT_CHECKOUT_UNAVAILABLE']);
});

test('simulated later tested revision is not proof for the exact handed-off commit', t => {
  const f = fixture(t);
  f.write('runner/run.mjs', '// a later fixture runner\n');
  const later = f.save('Synthetic later runner');
  f.r.git.testedCombinedRevision = later;
  f.r.git.testedCombinedTree = f.tree(later);
  f.saveManifests();
  const out = f.run();
  assert.equal(out.status, 1);
  assert.deepEqual(codes(out), ['02/TESTED_REVISION_NOT_HANDOFF']);
});

test('simulated incorrect parent and trees are verified against Git objects', t => {
  const f = fixture(t);
  f.r.git.parent = f.r.git.base;
  f.r.git.tree = f.r.git.testedCombinedTree = f.r.git.baseTree;
  f.saveManifests();
  const out = f.run();
  assert.equal(out.status, 1);
  assert.deepEqual(codes(out), [
    '02/RUNNER_TREE_MISMATCH', '02/RUNNER_PARENT_MISMATCH', '02/RUNNER_PARENT_TREE_MISMATCH', '02/TESTED_TREE_MISMATCH',
  ]);
});

test('same simulated inputs give identical stdout and a replayable Bash command', t => {
  const f = fixture(t, { stale: true });
  const first = f.run();
  assert.equal(f.run().stdout, first.stdout);
  assert.match(first.report.reproduce.powerShell, /intake''s test/);
  if (process.platform !== 'win32') {
    const out = spawnSync('bash', ['-c', first.report.reproduce.bash], { encoding: 'utf8' });
    assert.equal(out.status, 1);
    assert.equal(out.stdout, first.stdout);
  }
});

test('missing or repeated CLI flags return usage exit 2', () => {
  for (const args of [[], ['--repo', 'repo', '--owner-01', 'a', '--owner-01', 'b']]) {
    const out = invoke(args);
    assert.equal(out.status, 2);
    assert.deepEqual(codes(out), ['04/USAGE']);
  }
});
