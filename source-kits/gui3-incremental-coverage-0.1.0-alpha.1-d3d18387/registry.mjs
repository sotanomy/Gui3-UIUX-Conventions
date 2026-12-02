import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { need, compare, hash } from './drive-inventory.mjs';

export const SELF = 'GOV.COVERAGE.DELTA';
export const readJson = async (path) =>
  JSON.parse(await readFile(path, 'utf8'));
export function unique(list, label) {
  need(
    Array.isArray(list) &&
      list.every((id) => typeof id === 'string' && id.trim()) &&
      new Set(list).size === list.length,
    'Invalid or duplicate ' + label,
  );
  return [...list].sort(compare);
}
export async function readRegistry(kit) {
  const paths = [
    'policy/controls.json',
    'policy/scenarios.json',
    'policy/required.json',
    'policy/package-coverage.json',
    'assets/repository/package-catalog.json',
  ];
  const [pack, stories, required, coverage, catalog] = await Promise.all(
    paths.map((file) => readJson(join(kit, file))),
  );
  const records = new Map(),
    controls = new Set(),
    browserControls = new Set(),
    cases = new Set(),
    peers = new Map(),
    bindings = new Map();
  function put(key, value) {
    need(!records.has(key), 'Duplicate register ID ' + key);
    records.set(key, value);
  }
  for (const c of pack.checks) {
    need(
      typeof c.id === 'string' && c.id.trim() && c.id !== SELF,
      'Invalid control ID',
    );
    put('control:' + c.id, c);
    controls.add(c.id);
    if (c.adapter === 'browser') browserControls.add(c.id);
    for (const fact of unique(
      c.assert.required ?? [],
      'required facts for ' + c.id,
    )) {
      need(
        Object.hasOwn(c.assert.properties ?? {}, fact),
        'Missing assertion for ' + c.id + '.' + fact,
      );
      put('assertion:' + c.id + ':' + fact, c.assert.properties[fact]);
    }
  }
  for (const c of stories.scenarios) {
    need(typeof c.id === 'string' && c.id.trim(), 'Missing scenario ID');
    put('case:' + c.id, c);
    cases.add(c.id);
    for (const step of c.steps)
      if (step.fact) put('observation:' + c.id + ':' + step.fact, true);
  }
  const profiles = Object.keys(required).sort(compare);
  need(
    profiles.includes('pilot') && profiles.includes('static'),
    'Missing required profile',
  );
  for (const p of profiles) {
    const actual = unique(required[p], 'required ' + p + ' entries');
    const declared = pack.checks
      .filter((c) => c.profiles.includes(p))
      .map((c) => c.id)
      .sort(compare);
    need(
      JSON.stringify(actual) === JSON.stringify(declared),
      'Control/profile mismatch for ' + p,
    );
    for (const id of actual) put('profile:' + p + ':' + id, true);
  }
  for (const c of pack.checks)
    need(
      c.profiles.length && c.profiles.every((p) => profiles.includes(p)),
      'Unregistered profile for ' + c.id,
    );
  for (const p of catalog.packages) {
    need(typeof p.name === 'string' && p.name.trim(), 'Missing npm identity');
    put('package:' + p.name, p);
    peers.set(p.name, Object.keys(p.gui3Peers ?? {}));
  }
  for (const [kind, items] of [
    ['compatibility', catalog.compatibility],
    ['held', catalog.held],
  ]) {
    for (const row of items)
      put(kind + ':' + row.name + '@' + row.version, row);
  }
  for (const row of coverage.packages) {
    need(
      peers.has(row.name) && !bindings.has(row.name),
      'Unknown or duplicate coverage package ' + row.name,
    );
    const ids = unique(row.additionalPilotControls, 'bindings for ' + row.name);
    need(
      ids.every((id) => controls.has(id)),
      'Missing control for ' + row.name,
    );
    bindings.set(row.name, ids);
    const { additionalPilotControls, ...rest } = row;
    put('coverage:' + row.name, rest);
    for (const id of ids) put('binding:' + row.name + ':' + id, true);
  }
  need(bindings.size === peers.size, 'Package missing from coverage register');
  need(controls.size > 0 && cases.size > 0, 'Empty policy or case register');
  const digest = hash([...records].sort(([a], [b]) => compare(a, b)));
  const totals = {
    packages: peers.size,
    controls: controls.size,
    scenarios: cases.size,
    requiredByProfile: Object.fromEntries(
      profiles.map((p) => [p, required[p].length]),
    ),
    packageBindings: [...bindings.values()].reduce(
      (n, ids) => n + ids.length,
      0,
    ),
  };
  return {
    records,
    controls,
    browserControls,
    cases,
    peers,
    bindings,
    digest,
    totals,
  };
}
export function affectedPackages(direct, registries) {
  const impacted = new Set(direct);
  let size;
  do {
    size = impacted.size;
    for (const { peers } of registries)
      for (const [consumer, deps] of peers)
        if (deps.some((d) => impacted.has(d))) impacted.add(consumer);
  } while (impacted.size !== size);
  return [...impacted].sort(compare);
}
