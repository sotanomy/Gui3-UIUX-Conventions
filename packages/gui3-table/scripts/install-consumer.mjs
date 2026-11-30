import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const [destination, archive] = process.argv.slice(2);
if (!destination || !archive) throw new Error('Usage: node scripts/install-consumer.mjs <empty-directory> <candidate.tgz>');
const dir = path.resolve(destination);
const tgz = path.resolve(archive);
await mkdir(dir, { recursive: true });
if ((await readdir(dir)).length) throw new Error('Choose an empty directory for the fresh consumer.');
await mkdir(path.join(dir, 'vendor'));
const source = JSON.parse(await readFile(path.join(root, 'package.json')));
const sourceLock = JSON.parse(await readFile(path.join(root, 'package-lock.json')));
const tarName = path.basename(tgz);
const tarBytes = await readFile(tgz);
await copyFile(tgz, path.join(dir, 'vendor', tarName));
const host = Object.keys(source.peerDependencies);
const pkg = { name: 'gui3-table-consumer', version: '1.0.0', private: true, type: 'module', dependencies: {} };
const packages = { '': pkg };
pkg.dependencies[source.name] = 'file:vendor/' + tarName;
const queue = [...host, ...Object.keys(source.dependencies)];
for (const name of host) pkg.dependencies[name] = sourceLock.packages['node_modules/' + name].resolved;
while (queue.length) {
  const name = queue.pop();
  const key = 'node_modules/' + name;
  if (packages[key]) continue;
  const entry = { ...sourceLock.packages[key] };
  if (!entry.resolved?.startsWith('file:vendor/')) throw new Error('Unpinned consumer dependency: ' + name);
  delete entry.dev;
  const file = entry.resolved.slice(5);
  await copyFile(path.join(root, file), path.join(dir, file));
  packages[key] = entry;
  queue.push(...Object.keys(entry.dependencies || {}));
  for (const peer of Object.keys(entry.peerDependencies || {})) {
    if (sourceLock.packages['node_modules/' + peer] && !entry.peerDependenciesMeta?.[peer]?.optional) queue.push(peer);
  }
}
packages['node_modules/' + source.name] = {
  version: source.version, resolved: pkg.dependencies[source.name],
  integrity: 'sha512-' + createHash('sha512').update(tarBytes).digest('base64'),
  dependencies: source.dependencies, peerDependencies: source.peerDependencies, engines: source.engines
};
const lock = { name: pkg.name, version: pkg.version, lockfileVersion: 3, requires: true, packages };
for (const [filename, data] of Object.entries({ 'package.json': pkg, 'package-lock.json': lock })) {
  await writeFile(path.join(dir, filename), JSON.stringify(data, null, 2) + '\n');
}
const env = { ...process.env, npm_config_offline: 'true', npm_config_cache: path.join(dir, 'npm-cache') };
const options = { cwd: dir, env, stdio: 'inherit' };
if (process.platform === 'win32') execFileSync('cmd.exe', ['/d', '/c', 'npm ci --offline --ignore-scripts --no-audit --no-fund'], options);
else execFileSync('npm', ['ci', '--offline', '--ignore-scripts', '--no-audit', '--no-fund'], options);
console.log('Installed ' + source.name + '@' + source.version + ' into ' + dir + ' from local archives.');
