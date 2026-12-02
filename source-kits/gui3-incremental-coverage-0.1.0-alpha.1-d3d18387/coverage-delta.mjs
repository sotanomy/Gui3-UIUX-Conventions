import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import {
  capture,
  listDrivePage,
  readInventory,
  canonical,
  hash,
  compare,
  need,
  FOLDER,
} from './drive-inventory.mjs';
import { gitInputs } from './git-input.mjs';
import {
  readRegistry,
  readJson,
  unique,
  affectedPackages,
  SELF,
} from './registry.mjs';

function index(snapshot, registry, git) {
  const inv = readInventory(snapshot);
  const records = new Map(inv.files.map((f) => ['source:' + f.id, f]));
  for (const entry of registry.records) records.set(...entry);
  if (git) for (const [key, value] of git.records) records.set(key, value);
  return {
    records,
    stamp: hash({
      inventory: inv,
      registry: registry.digest,
      ...(git ? { commit: git.commit, tree: git.tree } : {}),
    }),
    inventory: inv,
  };
}
export function difference(base, head, before, after, git) {
  const old = index(base, before, git?.base),
    current = index(head, after, git?.head);
  const keys = [
    ...new Set([...old.records.keys(), ...current.records.keys()]),
  ].sort(compare);
  const changes = [];
  for (const key of keys) {
    const previous = old.records.get(key),
      next = current.records.get(key);
    const from = previous === undefined ? null : hash(previous),
      to = next === undefined ? null : hash(next);
    if (from === to) continue;
    changes.push({
      key,
      kind: from === null ? 'added' : to === null ? 'retired' : 'changed',
      label:
        next?.name ?? previous?.name ?? next?.path ?? previous?.path ?? key,
      from,
      to,
      ...(key.startsWith('repo:')
        ? {
            baseObject: previous?.object ?? null,
            headObject: next?.object ?? null,
          }
        : {}),
    });
  }
  return {
    schema: 1,
    rule: 'GOV-COV-001',
    base: old.stamp,
    head: current.stamp,
    git: git
      ? {
          base: git.base.commit,
          head: git.head.commit,
          baseTree: git.base.tree,
          headTree: git.head.tree,
        }
      : null,
    registryCounts: { before: before.totals, after: after.totals },
    sources: {
      before: old.inventory.files.length,
      after: current.inventory.files.length,
    },
    changeCounts: Object.fromEntries(
      ['added', 'changed', 'retired'].map((k) => [
        k,
        changes.filter((c) => c.kind === k).length,
      ]),
    ),
    changes,
  };
}
function nonempty(value) {
  return typeof value === 'string' && Boolean(value.trim());
}

export function checkMapping(delta, map, base, head, before, after) {
  need(
    map.schema === 1 && map.base === delta.base && map.head === delta.head,
    'Coverage record refers to a different comparison',
  );
  need(Array.isArray(map.rows), 'Missing mapping rows');
  const rows = new Map();
  for (const row of map.rows) {
    need(!rows.has(row.key), 'Duplicate mapping row ' + row.key);
    rows.set(row.key, row);
  }
  const direct = new Set(),
    commands = new Set(),
    scenarios = new Set(),
    problems = [],
    retired = [];
  const oldSources = new Map(base.files.map((f) => ['source:' + f.id, f])),
    newSources = new Map(head.files.map((f) => ['source:' + f.id, f]));
  let full = false,
    allPackages = false;
  for (const change of delta.changes) {
    const row = rows.get(change.key);
    if (!row) {
      problems.push('Missing mapping: ' + change.key);
      continue;
    }
    rows.delete(change.key);
    try {
      need(
        nonempty(row.owner) && nonempty(row.reason),
        'Owner and reason required',
      );
      need(unique(row.rules, 'rule IDs').length, 'Specify stable rule IDs');
      const oldSource = oldSources.get(change.key),
        newSource = newSources.get(change.key);
      if (oldSource)
        need(
          nonempty(row.sourceRevision?.before),
          'Missing previous source revision or digest',
        );
      if (newSource)
        need(
          nonempty(row.sourceRevision?.after),
          'Missing candidate source revision or digest',
        );
      if (change.kind === 'retired') {
        need(
          row.disposition === 'retired' &&
            nonempty(row.decisionRef) &&
            nonempty(row.reviewer) &&
            row.reviewer.trim().toLowerCase() !==
              row.owner.trim().toLowerCase(),
          'Removal needs an independent reviewer and a filed decision reference',
        );
        need(
          nonempty(row.successor) || nonempty(row.retirementReason),
          'Specify a successor or retirement reason',
        );
        retired.push(change.key);
        full = true;
        continue;
      }
      if (row.disposition === 'editorial') {
        const gitDoc =
          change.kind === 'changed' &&
          /^repo:.+\.(md|mdx|rst|txt)$/i.test(change.key);
        need(
          gitDoc ||
            (newSource &&
              (newSource.type === FOLDER ||
                (oldSource &&
                  oldSource.type === newSource.type &&
                  newSource.type === 'application/vnd.google-apps.document'))),
          'Editorial classification is limited to folder metadata and edits to existing documents',
        );
        need(
          nonempty(row.noBehaviorChange),
          'Explain why the expected behavior and coverage are unchanged',
        );
        continue;
      }
      need(
        row.disposition === 'cover',
        'Declare coverage or an eligible editorial change',
      );
      need(
        nonempty(row.expected) && nonempty(row.fault),
        'A successful example and a deliberate failure are required',
      );
      const checks = unique(row.checks, 'control IDs'),
        cases = unique(row.cases, 'scenario IDs'),
        packages = unique(row.packages, 'packages');
      need(
        checks.length &&
          checks.every((id) => id === SELF || after.controls.has(id)),
        'Unknown or empty control selection',
      );
      need(
        cases.every((id) => after.cases.has(id)),
        'Unknown scenario',
      );
      need(
        ['ui', 'non-ui'].includes(row.surface),
        'Classify the affected surface',
      );
      if (row.surface === 'ui')
        need(
          cases.length && checks.some((id) => after.browserControls.has(id)),
          'UI changes need a registered scenario and browser control',
        );
      if (change.key.startsWith('case:'))
        need(
          cases.includes(change.key.slice(5)),
          'Route the changed scenario itself',
        );
      if (change.key.startsWith('control:'))
        need(
          checks.includes(change.key.slice(8)),
          'Route the changed control itself',
        );
      need(
        packages.length &&
          packages.every(
            (p) => p === '*' || before.peers.has(p) || after.peers.has(p),
          ),
        'Unknown or empty package scope',
      );
      need(
        !packages.includes('*') || packages.length === 1,
        'Use * alone for shared or unknown impact',
      );
      if (packages.includes('*')) {
        full = true;
        allPackages = true;
      } else for (const p of packages) direct.add(p);
      if (!packages.includes('*') && change.key.startsWith('package:'))
        need(
          packages.includes(change.key.slice(8)),
          'Route the affected package itself',
        );
      for (const id of checks) commands.add(id);
      for (const id of cases) scenarios.add(id);
    } catch (e) {
      problems.push(change.key + ' — ' + e.message);
    }
  }
  for (const key of rows.keys()) problems.push('Unexpected mapping: ' + key);
  if (problems.length) full = true;
  const impacted = allPackages
    ? [...new Set([...before.peers.keys(), ...after.peers.keys()])].sort(
        compare,
      )
    : affectedPackages(direct, [before, after]);
  const unbound = [];
  for (const pkg of impacted) {
    const bound = after.bindings.get(pkg) ?? [];
    if (!bound.length) {
      unbound.push(pkg);
      full = true;
    }
    for (const id of bound) commands.add(id);
  }
  const run = full ? 'full' : commands.size ? 'affected' : 'none';
  const replay = [];
  if (commands.has(SELF))
    replay.push(
      'node --test coverage-delta.test.mjs git-input.test.mjs retention.test.mjs',
    );
  if (full) replay.push('npm run verify');
  else
    for (const id of [...commands].filter((id) => id !== SELF).sort(compare))
      replay.push('npm run case -- ' + id);
  const status = problems.length
    ? 'HOLD'
    : delta.changes.length
      ? 'MAPPED'
      : 'NO_CHANGE';
  return {
    schema: 1,
    rule: delta.rule,
    base: delta.base,
    head: delta.head,
    changeCounts: delta.changeCounts,
    registryCounts: delta.registryCounts,
    mappingStatus: status,
    problems: problems.sort(compare),
    retired,
    requiredRun: run,
    allPackages,
    commands: replay,
    fullPilotBeforeAdoption: 'npm run verify',
    directPackages: [...direct].sort(compare),
    affectedPackages: impacted,
    packagesWithoutTargetedBindings: unbound,
    checks: [...commands].sort(compare),
    scenarios: [...scenarios].sort(compare),
    qualification: 'Not evaluated by this mapping check',
  };
}
async function main() {
  const [mode, ...args] = process.argv.slice(2);
  const options = Object.fromEntries(
    [
      'base',
      'head',
      'base-kit',
      'head-kit',
      'decisions',
      'out',
      'git-repo',
      'git-base',
      'git-head',
    ].map((k) => [k, { type: 'string' }]),
  );
  const { values: v } = parseArgs({ args, options, strict: true });
  let result,
    exit = 0;
  if (mode === 'capture') {
    const first = await capture(listDrivePage),
      second = await capture(listDrivePage);
    need(
      hash(first) === hash(second),
      'Latest Standard changed during capture. Repeat to get a stable inventory.',
    );
    result = second;
  } else {
    need(
      ['diff', 'check'].includes(mode),
      'Use capture, diff or check (see README.md)',
    );
    need(
      ['base', 'head', 'base-kit', 'head-kit'].every((k) => v[k]),
      'Supply both inventories and both governance kit directories',
    );
    const [base, head, before, after] = await Promise.all([
      readJson(v.base),
      readJson(v.head),
      readRegistry(v['base-kit']),
      readRegistry(v['head-kit']),
    ]);
    const supplied = ['git-repo', 'git-base', 'git-head'].filter((k) => v[k]);
    need(
      !supplied.length || supplied.length === 3,
      'Supply --git-repo, --git-base and --git-head together',
    );
    const git = supplied.length
      ? gitInputs(v['git-repo'], v['git-base'], v['git-head'])
      : null;
    const delta = difference(base, head, before, after, git);
    if (mode === 'diff') result = delta;
    else {
      need(v.decisions, 'Supply --decisions for check');
      result = checkMapping(
        delta,
        await readJson(v.decisions),
        base,
        head,
        before,
        after,
      );
      if (result.mappingStatus === 'HOLD') exit = 1;
    }
  }
  const output = JSON.stringify(canonical(result), null, 2) + '\n';
  if (v.out) await writeFile(v.out, output, { flag: 'wx' });
  else process.stdout.write(output);
  process.exitCode = exit;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
)
  main().catch((e) => {
    console.error('HOLD: ' + e.message);
    process.exitCode = 2;
  });
