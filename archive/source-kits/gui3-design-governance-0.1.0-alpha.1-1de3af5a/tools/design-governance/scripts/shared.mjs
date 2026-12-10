import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';

export const ROOT = fileURLToPath(new URL('../', import.meta.url));
export const req = createRequire(import.meta.url);
export const json = async (file) => JSON.parse(await readFile(file, 'utf8'));
export const local = (file) => join(ROOT, file);
export const hash = (value) => createHash('sha256').update(value).digest('hex');
export const ajv = new Ajv2020({
  allErrors: true,
  strict: true,
  strictRequired: false,
});
export class Blocked extends Error {
  constructor(reason, facts = {}) {
    super(reason);
    this.facts = facts;
  }
}
export function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((k) => [k, canonical(value[k])]),
    );
  return value;
}
export const stable = (value) =>
  JSON.stringify(canonical(value), null, 2) + '\n';
export function validate(schema, value) {
  if (!schema(value))
    throw new Error(ajv.errorsText(schema.errors, { separator: ' | ' }));
}
export async function filesBelow(base) {
  const files = [];
  for (const item of await readdir(local(base), { withFileTypes: true })) {
    const path = base + '/' + item.name;
    if (item.isDirectory()) files.push(...(await filesBelow(path)));
    else if (item.isFile()) files.push(path);
    else throw new Error('Unexpected entry in frozen inputs: ' + path);
  }
  return files.sort();
}
export async function fingerprint() {
  const lock = await json(local('assets/release.lock.json'));
  const declared = new Set(lock.inputs.map((item) => item.path));
  const actual = (await filesBelow('assets')).filter(
    (p) => p !== 'assets/release.lock.json',
  );
  if (
    declared.size !== lock.inputs.length ||
    actual.length !== declared.size ||
    actual.some((p) => !declared.has(p))
  )
    throw new Error('Release input membership differs from the lock');
  for (const item of lock.inputs) {
    const bytes = await readFile(local(item.path));
    if (bytes.length !== item.bytes || hash(bytes) !== item.sha256)
      throw new Error('Release input drift: ' + item.path);
  }
  const paths = [
    'package.json',
    'package-lock.json',
    'assets/release.lock.json',
  ];
  for (const folder of [
    'policy',
    'scripts',
    'adapters',
    'config',
    'fixtures',
    'tests',
  ])
    paths.push(...(await filesBelow(folder)));
  const inventory = [];
  for (const path of paths.sort())
    inventory.push([path, hash(await readFile(local(path)))]);
  return {
    release: lock.commit,
    tree: lock.tree,
    inputSha256: hash(stable(inventory)),
    policySha256: hash(await readFile(local('policy/controls.json'))),
    lockSha256: hash(await readFile(local('package-lock.json'))),
  };
}
export function cli(packageName, binName, args, cwd = ROOT) {
  const manifest = req.resolve
    .paths(packageName)
    .map((p) => join(p, packageName, 'package.json'))
    .find(existsSync);
  if (!manifest)
    throw new Blocked('Missing installed dependency: ' + packageName);
  const pkg = req(manifest);
  const bin = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin[binName];
  const p = spawnSync(
    process.execPath,
    [resolve(dirname(manifest), bin), ...args],
    {
      cwd,
      encoding: 'utf8',
      shell: false,
      timeout: 90000,
      maxBuffer: 8 * 1024 * 1024,
      windowsHide: true,
    },
  );
  if (p.error)
    throw new Blocked('Cannot run ' + binName + ': ' + p.error.message);
  return { exit: p.status ?? 1, output: (p.stdout || '') + (p.stderr || '') };
}
