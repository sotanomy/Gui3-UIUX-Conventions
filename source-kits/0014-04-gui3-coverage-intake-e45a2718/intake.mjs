#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { devNull } from 'node:os';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const flags = ['--repo', '--owner-01', '--owner-02'];
const supplied = process.argv.slice(2);
const usage = 'node intake.mjs --repo <git-checkout> --owner-01 <active-01.json> --owner-02 <owner-02.json>';
const eligible = 'IDENTITY_ELIGIBLE_FOR_04_PRE_REVIEW';
const held = 'NOT_ELIGIBLE_FOR_04_PRE_REVIEW';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const hex256 = /^[0-9a-f]{64}$/;
const quoteBash = s => "'" + s.replaceAll("'", "'\"'\"'") + "'";
const quotePowerShell = s => "'" + s.replaceAll("'", "''") + "'";
const command = (exe, args) => ({
  bash: [exe, ...args.map(quoteBash)].join(' '),
  powerShell: [exe, ...args.map(quotePowerShell)].join(' '),
});

if (supplied.length === 1 && supplied[0] === '--help') {
  console.log(usage);
  process.exit(0);
}

const issues = [];
const evidence = {};
function issue(owner, code, reason, detail = {}) {
  issues.push({ owner, code, reason, ...detail });
}
function same(owner, code, reason, expected, actual) {
  if (expected !== undefined && actual !== undefined && expected !== actual) {
    issue(owner, code, reason, { expected, actual });
  }
}
const paths = Object.create(null);
for (let i = 0; i < supplied.length; i += 2) {
  const [flag, value] = supplied.slice(i, i + 2);
  if (!flags.includes(flag) || !value || value.startsWith('--') || flag in paths) break;
  paths[flag] = resolve(value);
}
const cliValid = supplied.length === 6 && flags.every(flag => flag in paths);
const reproduce = command('node', [fileURLToPath(import.meta.url),
  ...(cliValid ? flags.flatMap(flag => [flag, paths[flag]]) : supplied)]);

function finish(exitCode) {
  console.log(JSON.stringify({
    result: exitCode === 0 ? eligible : held,
    exitCode,
    ...(exitCode === 2 ? { usage } : {}),
    reproduce, evidence, issues,
  }, null, 2));
  process.exitCode = exitCode;
}
if (!cliValid) {
  issue('04', 'USAGE', 'Supply each required option exactly once with a nonempty path.');
  finish(2);
} else {
  inspect();
}

function load(owner, filename) {
  let raw;
  try {
    raw = readFileSync(filename);
  } catch (error) {
    issue(owner, 'MANIFEST_UNREADABLE', 'Could not read supplied manifest bytes.', { file: filename, error: error.code ?? 'READ_FAILED' });
    return;
  }
  try {
    const body = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(raw));
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error();
    return { body, sha256: sha256(raw) };
  } catch {
    issue(owner, 'INVALID_MANIFEST_JSON', 'Manifest must contain one UTF-8 JSON object.', { file: filename });
  }
}

function field(owner, manifest, key, valid) {
  const value = key.split('.').reduce((obj, part) => obj && Object.hasOwn(obj, part) ? obj[part] : undefined, manifest);
  if (!valid(value)) issue(owner, 'INVALID_MANIFEST_FIELD', 'Missing or unsupported manifest field.', { field: key });
  return value;
}

function inspect() {
  const active = load('01', paths['--owner-01']);
  const runner = load('02', paths['--owner-02']);
  if (!active || !runner) return finish(1);

  const repo = paths['--repo'];
  // Ignore Git env redirections, replacement objects, grafts and on-demand fetches.
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^GIT_/i.test(name)));
  Object.assign(env, {
    GIT_OPTIONAL_LOCKS: '0', GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0',
    GIT_GRAFT_FILE: devNull, GIT_ALLOW_PROTOCOL: '', LC_ALL: 'C',
  });
  const gitArgs = ['--no-pager', '--no-replace-objects', '-C', repo];
  function git(...args) {
    const res = spawnSync('git', [...gitArgs, ...args], { env, maxBuffer: 16 * 1024 * 1024, windowsHide: true });
    return {
      ...res, value: res.stdout?.toString('utf8').trim(),
      command: command('git', [...gitArgs, ...args]),
    };
  }
  function gitIssue(owner, code, reason, res) {
    issue(owner, code, reason, { git: res.command, gitExitCode: res.status, ...(res.error ? { error: res.error.code } : {}) });
  }
  const format = git('rev-parse', '--show-object-format');
  if (format.status !== 0 || !['sha1', 'sha256'].includes(format.value)) {
    gitIssue('04', 'GIT_CHECKOUT_UNAVAILABLE', 'A readable Git checkout and Git on PATH are required.', format);
    return finish(1);
  }
  const objectId = value => typeof value === 'string' && (format.value === 'sha1' ? /^[0-9a-f]{40}$/ : hex256).test(value);
  for (const [owner, { body }, status] of [
    ['01', active, 'FROZEN_FOR_02_AND_04'],
    ['02', runner, 'FROZEN_FOR_04_AND_03'],
  ]) {
    field(owner, body, 'slot', value => value === owner);
    field(owner, body, 'status', value => value === status);
    field(owner, body, 'iteration', value => typeof value === 'string' && /^\d{4}$/.test(value));
    for (const name of ['base', 'baseTree', 'parent', 'commit', 'tree']) field(owner, body, 'git.' + name, objectId);
  }
  const a = active.body;
  const r = runner.body;
  const indexPath = field('01', a, 'catalogIndexIdentity.path', value =>
    typeof value === 'string' && /^(?:[a-zA-Z0-9._-]+\/)*catalog\/index\.json$/.test(value)
    && !value.split('/').some(part => part === '.' || part === '..'));
  field('01', a, 'catalogIndexIdentity.bytes', value => Number.isSafeInteger(value) && value > 0);
  const digest = value => typeof value === 'string' && hex256.test(value);
  field('01', a, 'catalogIndexIdentity.sha256', digest);
  for (const name of ['parentTree', 'testedCombinedRevision', 'testedCombinedTree']) field('02', r, 'git.' + name, objectId);
  for (const name of ['catalogCommit', 'catalogTree']) field('02', r, 'executor01CatalogBinding.' + name, objectId);
  for (const name of ['frozenManifestSha256', 'catalogIndexSha256']) field('02', r, 'executor01CatalogBinding.' + name, digest);
  if (issues.length > 0) return finish(1);

  const ag = a.git;
  const rg = r.git;
  const binding = r.executor01CatalogBinding;
  const index = a.catalogIndexIdentity;
  const commits = new Map();
  function checkType(owner, id, expectedType) {
    const res = git('cat-file', '-t', id);
    if (res.status !== 0) {
      gitIssue(owner, 'MISSING_GIT_OBJECT', 'Git cannot read required ' + expectedType + ' ' + id + '.', res);
      return false;
    }
    if (res.value !== expectedType) {
      issue(owner, 'WRONG_GIT_OBJECT_TYPE', 'Git object has the wrong type.', { object: id, expected: expectedType, actual: res.value });
      return false;
    }
    return true;
  }
  function commit(owner, id) {
    if (commits.has(id)) return commits.get(id);
    commits.set(id, undefined);
    if (!checkType(owner, id, 'commit')) return;
    const res = git('cat-file', 'commit', id);
    if (res.status !== 0) {
      gitIssue(owner, 'UNREADABLE_GIT_COMMIT', 'Git cannot read required commit ' + id + '.', res);
      return;
    }
    const fields = res.value.split('\n\n', 1)[0].split('\n');
    const tree = fields.find(line => line.startsWith('tree '))?.slice(5);
    const parents = fields.filter(line => line.startsWith('parent ')).map(line => line.slice(7));
    if (!objectId(tree) || parents.some(parent => !objectId(parent))) {
      issue(owner, 'INVALID_GIT_COMMIT', 'Git commit tree or parent headers are invalid.', { commit: id });
      return;
    }
    checkType(owner, tree, 'tree');
    const value = { tree, parents };
    commits.set(id, value);
    return value;
  }
  function ancestry(owner, code, reason, ancestor, descendant) {
    if (!commits.get(ancestor) || !commits.get(descendant)) return undefined;
    const res = git('merge-base', '--is-ancestor', ancestor, descendant);
    if (res.status !== 0 && res.status !== 1) {
      gitIssue(owner, 'UNREADABLE_GIT_ANCESTRY', 'Git cannot check required commit ancestry.', res);
      return undefined;
    }
    if (res.status === 1 || ancestor === descendant) {
      issue(owner, code, reason, { ancestor, descendant, git: res.command });
      return false;
    }
    return true;
  }
  const blobs = new Map();
  function indexBlob(owner, rev, meta) {
    if (!meta) return;
    if (blobs.has(rev)) return blobs.get(rev);
    blobs.set(rev, undefined);
    const entry = git('ls-tree', '-z', rev, '--', ':(literal)' + indexPath);
    const metaEntry = /^100(?:644|755) blob ([0-9a-f]+)\t([^\0]+)\0$/.exec(entry.value ?? '');
    if (entry.status !== 0 || !metaEntry || !objectId(metaEntry[1]) || metaEntry[2] !== indexPath) {
      gitIssue(owner, 'CATALOG_INDEX_MISSING', 'Expected a regular committed catalog index at ' + rev + ':' + indexPath + '.', entry);
      return;
    }
    const res = git('cat-file', 'blob', metaEntry[1]);
    if (res.status !== 0) {
      gitIssue(owner, 'CATALOG_BLOB_UNREADABLE', 'Could not read catalog index Git blob ' + metaEntry[1] + '.', res);
      return;
    }
    const value = { blob: metaEntry[1], bytes: res.stdout.length, sha256: sha256(res.stdout) };
    blobs.set(rev, value);
    return value;
  }

  const base = commit('01', ag.base);
  const catalog = commit('01', ag.commit);
  const handoff = commit('02', rg.commit);
  const parent = commit('02', rg.parent);
  const tested = commit('02', rg.testedCombinedRevision);
  const bound = commit('02', binding.catalogCommit);
  const activeIndex = indexBlob('01', ag.commit, catalog);
  const boundIndex = indexBlob('02', binding.catalogCommit, bound);
  const testedIndex = indexBlob('02', rg.testedCombinedRevision, tested);
  evidence.iteration = a.iteration;
  evidence.base = { commit: ag.base, tree: base?.tree };
  evidence.catalogIndexPath = indexPath;
  evidence.activeCatalog = { commit: ag.commit, ...catalog, manifestSha256: active.sha256, index: activeIndex };
  evidence.runnerManifestSha256 = runner.sha256;
  evidence.runnerCatalogBinding = {
    commit: binding.catalogCommit, tree: binding.catalogTree,
    manifestSha256: binding.frozenManifestSha256, catalogIndexSha256: binding.catalogIndexSha256,
    actualParents: bound?.parents, index: boundIndex,
  };
  evidence.runnerHandoff = { commit: rg.commit, ...handoff };
  evidence.runnerTested = { commit: rg.testedCombinedRevision, ...tested, index: testedIndex };
  same('01', 'ACTIVE_BASE_TREE_MISMATCH', 'Active manifest base tree does not match Git.', ag.baseTree, base?.tree);
  same('01', 'ACTIVE_TREE_MISMATCH', 'Active catalog tree does not match Git.', ag.tree, catalog?.tree);
  same('01', 'ACTIVE_PARENT_NOT_BASE', 'Active catalog manifest must be based on its declared release base.', ag.base, ag.parent);
  same('01', 'ACTIVE_PARENT_MISMATCH', 'Active catalog must have exactly its declared parent in Git.', ag.parent, catalog?.parents.join(' '));
  same('01', 'ACTIVE_INDEX_BYTES_MISMATCH', 'Active index byte count does not match the Git blob.', index.bytes, activeIndex?.bytes);
  same('01', 'ACTIVE_INDEX_DIGEST_MISMATCH', 'Active index SHA-256 does not match the Git blob.', index.sha256, activeIndex?.sha256);
  same('02', 'ITERATION_MISMATCH', 'Runner and active catalog manifests are from different iterations.', a.iteration, r.iteration);
  same('02', 'RUNNER_BASE_MISMATCH', 'Runner declares a different base commit.', ag.base, rg.base);
  same('02', 'RUNNER_BASE_TREE_MISMATCH', 'Runner base tree does not match Git.', rg.baseTree, commit('02', rg.base)?.tree);
  same('02', 'RUNNER_TREE_MISMATCH', 'Runner handoff tree does not match Git.', rg.tree, handoff?.tree);
  same('02', 'RUNNER_PARENT_MISMATCH', 'Runner handoff must have exactly its declared parent in Git.', rg.parent, handoff?.parents.join(' '));
  same('02', 'RUNNER_PARENT_TREE_MISMATCH', 'Runner parent tree does not match Git.', rg.parentTree, parent?.tree);
  same('02', 'TESTED_REVISION_NOT_HANDOFF', 'Reported tested revision must be the exact runner handoff commit in this manifest format.', rg.commit, rg.testedCombinedRevision);
  same('02', 'TESTED_TREE_MISMATCH', 'Reported tested tree does not match Git.', rg.testedCombinedTree, tested?.tree);
  same('02', 'BOUND_CATALOG_TREE_UNVERIFIED', 'Runner binding tree does not match its declared catalog commit in Git.', binding.catalogTree, bound?.tree);
  same('02', 'BOUND_INDEX_DIGEST_UNVERIFIED', 'Runner binding index SHA-256 does not match its declared catalog Git blob.', binding.catalogIndexSha256, boundIndex?.sha256);
  same('02', 'TESTED_INDEX_DIGEST_MISMATCH', 'Reported tested revision carries a different index from the runner binding.', binding.catalogIndexSha256, testedIndex?.sha256);
  same('02', 'BOUND_CATALOG_NOT_ACTIVE', 'Runner binding names a different catalog commit than the active freeze.', ag.commit, binding.catalogCommit);
  same('02', 'BOUND_TREE_NOT_ACTIVE', 'Runner binding names a different catalog tree than the active freeze.', ag.tree, binding.catalogTree);
  same('02', 'BOUND_MANIFEST_NOT_ACTIVE', 'Runner binding names a different owner-01 manifest SHA-256.', active.sha256, binding.frozenManifestSha256);
  same('02', 'BOUND_INDEX_NOT_ACTIVE', 'Runner binding index SHA-256 differs from the active Git blob.', activeIndex?.sha256, binding.catalogIndexSha256);
  evidence.ancestry = {
    releaseBaseInTestedHistory: ancestry('02', 'BASE_NOT_IN_TESTED_HISTORY', 'Declared release base is not a strict ancestor of the reported tested revision.', ag.base, rg.testedCombinedRevision),
    boundCatalogInTestedHistory: ancestry('02', 'BOUND_CATALOG_NOT_IN_TESTED_HISTORY', 'Bound catalog is not a strict ancestor of the reported tested revision.', binding.catalogCommit, rg.testedCombinedRevision),
    activeCatalogInTestedHistory: ancestry('02', 'ACTIVE_CATALOG_NOT_IN_TESTED_HISTORY', 'Active catalog is not a strict ancestor of the reported tested revision.', ag.commit, rg.testedCombinedRevision),
  };
  finish(issues.length > 0 ? 1 : 0);
}
