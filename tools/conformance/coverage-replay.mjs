#!/usr/bin/env node
// GUI3 conventions-coverage replay binding check (F-03-006).
//
// A coverage replay is only valid when it is bound to the frozen catalog v1.1.0 (a39a7a65): the catalog
// version, commit, tree, raw manifest hash and index hash must equal the frozen identity, and the tested
// runner commit must descend from that catalog commit. A replay bound to the archived v1.0.0 catalog
// (0631330d), or one whose hashes or ancestry disagree, exits 1.
//
// usage: node tools/conformance/coverage-replay.mjs <receipt.json> [--manifest FILE] [--repo DIR] [--frozen FILE]
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = new URL('.', import.meta.url);
export const FROZEN = JSON.parse(readFileSync(new URL('frozen-catalogs.json', here), 'utf8'));
const SHA = /^[0-9a-f]{40}$/;
const SHA256 = /^[0-9a-f]{64}$/;

export const sha256File = file => createHash('sha256').update(readFileSync(file)).digest('hex');

function versionOf(commit, frozen) {
  return Object.entries(frozen.catalogs).find(([, c]) => c.commit === commit)?.[0] ?? null;
}

/** True when `ancestor` is reachable from `descendant` through `graph` ({commit: [parents]}) or `git merge-base`. */
export function isAncestor(ancestor, descendant, { graph = {}, repo = null } = {}) {
  if (ancestor === descendant) return true;
  if (repo) {
    const run = spawnSync('git', ['-C', repo, 'merge-base', '--is-ancestor', ancestor, descendant], { encoding: 'utf8' });
    if (run.status === 0) return true;
    if (run.status === 1) return false;
  }
  const seen = new Set();
  const queue = [descendant];
  while (queue.length) {
    const next = queue.pop();
    if (next === ancestor) return true;
    if (seen.has(next)) continue;
    seen.add(next);
    queue.push(...(graph[next] ?? []));
  }
  return false;
}

/**
 * Verify one replay receipt (the 0014 intake `evidence` shape, with or without its wrapper).
 * Returns { ok, required, issues: [{code, expected, actual}] }; never throws on a malformed receipt.
 */
export function verifyCoverageReplay(receipt, { frozen = FROZEN, manifestFile = null, repo = null } = {}) {
  const e = receipt?.evidence ?? receipt ?? {};
  const want = frozen.catalogs[frozen.required];
  const issues = [];
  const add = (code, expected, actual) => issues.push({ code, expected, actual });
  const need = (name, value, pattern) => { if (typeof value !== 'string' || !pattern.test(value)) add('MALFORMED_' + name, 'hex digest', value ?? null); };

  const bound = e.runnerCatalogBinding ?? {};
  const active = e.activeCatalog ?? {};
  const tested = e.runnerTested ?? {};
  const handoff = e.runnerHandoff ?? {};
  need('BOUND_COMMIT', bound.commit, SHA);
  need('BOUND_MANIFEST', bound.manifestSha256, SHA256);
  need('TESTED_COMMIT', tested.commit, SHA);

  const boundVersion = versionOf(bound.commit, frozen);
  if (boundVersion !== frozen.required) {
    add(boundVersion ? 'BOUND_CATALOG_VERSION_SUPERSEDED' : 'BOUND_CATALOG_VERSION_UNKNOWN', frozen.required, boundVersion ?? bound.commit ?? null);
  }
  if (e.catalogVersion !== undefined && e.catalogVersion !== frozen.required) add('DECLARED_CATALOG_VERSION', frozen.required, e.catalogVersion);

  const compare = (code, expected, actual) => { if (expected !== actual) add(code, expected, actual ?? null); };
  compare('BOUND_COMMIT_NOT_ACTIVE', want.commit, bound.commit);
  compare('BOUND_TREE_MISMATCH', want.tree, bound.tree);
  compare('BOUND_MANIFEST_HASH_MISMATCH', want.manifestSha256, bound.manifestSha256);
  compare('BOUND_INDEX_HASH_MISMATCH', want.indexSha256, bound.catalogIndexSha256);
  compare('BOUND_INDEX_RECORD_MISMATCH', bound.catalogIndexSha256, bound.index?.sha256);
  compare('ACTIVE_COMMIT_MISMATCH', want.commit, active.commit);
  compare('ACTIVE_TREE_MISMATCH', want.tree, active.tree);
  compare('ACTIVE_MANIFEST_HASH_MISMATCH', want.manifestSha256, active.manifestSha256);
  compare('ACTIVE_INDEX_HASH_MISMATCH', want.indexSha256, active.index?.sha256);
  compare('TESTED_INDEX_HASH_MISMATCH', want.indexSha256, tested.index?.sha256);
  compare('TESTED_COMMIT_NOT_HANDOFF', handoff.commit, tested.commit);
  compare('TESTED_TREE_NOT_HANDOFF', handoff.tree, tested.tree);

  // Ancestry: the runner must be built directly on the frozen catalog commit and descend from the release base.
  const graph = { [want.commit]: active.parents ?? bound.actualParents ?? [], [tested.commit]: tested.parents ?? [], [handoff.commit]: handoff.parents ?? [] };
  if (!(tested.parents ?? []).includes(want.commit)) add('TESTED_PARENT_NOT_ACTIVE_CATALOG', want.commit, (tested.parents ?? []).join(',') || null);
  if (!(handoff.parents ?? []).includes(want.commit)) add('HANDOFF_PARENT_NOT_ACTIVE_CATALOG', want.commit, (handoff.parents ?? []).join(',') || null);
  const derived = {
    activeCatalogInTestedHistory: isAncestor(want.commit, tested.commit, { graph, repo }),
    releaseBaseInTestedHistory: isAncestor(frozen.base.commit, tested.commit, { graph, repo }),
  };
  for (const [flag, value] of Object.entries(derived)) {
    if (!value) add('ANCESTRY_' + flag.toUpperCase(), true, false);
    if (e.ancestry && e.ancestry[flag] !== undefined && e.ancestry[flag] !== value) add('ANCESTRY_FLAG_CONTRADICTS_GRAPH_' + flag.toUpperCase(), value, e.ancestry[flag]);
  }
  if (manifestFile) {
    const actual = sha256File(manifestFile);
    compare('MANIFEST_FILE_HASH_MISMATCH', want.manifestSha256, actual);
  }
  return { ok: issues.length === 0, required: frozen.required, issues };
}

function cli(argv) {
  const opt = { receipt: null, manifest: null, repo: null, frozen: null };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--manifest') opt.manifest = argv[++i];
    else if (argv[i] === '--repo') opt.repo = argv[++i];
    else if (argv[i] === '--frozen') opt.frozen = argv[++i];
    else opt.receipt = argv[i];
  }
  if (!opt.receipt) {
    console.error('usage: coverage-replay.mjs <receipt.json> [--manifest FILE] [--repo DIR] [--frozen FILE]');
    return 2;
  }
  const frozen = opt.frozen ? JSON.parse(readFileSync(opt.frozen, 'utf8')) : FROZEN;
  const result = verifyCoverageReplay(JSON.parse(readFileSync(opt.receipt, 'utf8')), { frozen, manifestFile: opt.manifest, repo: opt.repo });
  console.log(JSON.stringify(result, null, 2));
  return result.ok ? 0 : 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exitCode = cli(process.argv.slice(2));
