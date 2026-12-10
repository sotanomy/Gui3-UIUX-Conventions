import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { inspectPackage, readCatalog } from '../repository/package-workflow.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const catalogPath = 'config/package-catalog.json';
const sortedBy = key => (a, b) => a[key] < b[key] ? -1 : Number(a[key] > b[key]);
const readJson = path => JSON.parse(readFileSync(path, 'utf8'));

function unique(values, label) {
  const seen = new Set();
  for (const value of values) {
    assert.ok(typeof value === 'string' && value.trim(), 'Missing ' + label);
    assert.ok(!seen.has(value), 'Duplicate ' + label + ': ' + value);
    seen.add(value);
  }
}

function importFrom(manifest, subpath) {
  assert.ok(Object.hasOwn(manifest.exports, subpath), manifest.name + ' has no export ' + subpath);
  return subpath === '.' ? manifest.name : manifest.name + subpath.slice(1);
}

function componentPackages(packages) {
  const groups = [];
  for (const { entry, manifest } of packages) {
    if (manifest.name === '@gui3/tokens') continue;
    const targets = Object.values(manifest.exports).flatMap(value =>
      typeof value === 'string' ? [value] : Object.values(value));
    // Some packages export the same JSON under a short and a fully qualified subpath.
    const sources = [...new Set(targets.filter(path => typeof path === 'string' && path.endsWith('.registry.json')))].sort();
    for (const target of sources) {
      const source = posix.join(entry.directory, target);
      const registry = readJson(join(root, source));
      assert.equal(registry.package, manifest.name, source + ': package mismatch');
      assert.equal(registry.version, manifest.version, source + ': version mismatch');
      const components = registry.entries.filter(item => item.kind === 'component');
      const names = new Set(components.map(item => item.name));
      const entries = registry.entries.filter(item => item.kind === 'component' || (item.kind === 'alias' && names.has(item.of)))
        .map(item => ({
          name: item.name, kind: item.kind, importFrom: importFrom(manifest, item.entry),
          alsoImportFrom: item.subpath && importFrom(manifest, item.subpath), aliasOf: item.of,
          deprecated: item.deprecated, intent: item.intent, slots: item.slots,
        })).sort(sortedBy('name'));
      unique(entries.map(item => item.name), 'component name in ' + source);
      // A dangling alias in an owning registry is an error even when it would be filtered out above.
      for (const item of registry.entries.filter(item => item.kind === 'alias')) {
        assert.ok(registry.entries.some(target => target.name === item.of && target.kind !== 'alias'), source + ': unknown alias target ' + item.of);
      }
      if (entries.length) groups.push({ package: manifest.name, version: manifest.version, source, entries });
    }
  }
  unique(groups.flatMap(group => group.entries.map(item => group.package + '#' + item.name)), 'public component');
  return groups;
}

function tokenManifest(packages) {
  const selected = packages.find(({ manifest }) => manifest.name === '@gui3/tokens');
  assert.ok(selected, 'Selected token package missing from ' + catalogPath);
  const { entry, manifest } = selected;
  const target = manifest.exports['./registry'];
  assert.equal(typeof target, 'string', 'Missing public token registry');
  const producer = entry.generatedExports?.[target.slice(2)];
  assert.ok(producer, 'Missing token registry producer in ' + catalogPath);
  const directory = join(root, entry.directory);
  const sources = readdirSync(join(directory, 'tokens')).filter(name => name.endsWith('.json')).sort()
    .map(name => posix.join(entry.directory, 'tokens', name));

  // The package builder owns DTCG references, host aliases and mode resolution. Check mode never writes into its source.
  const temporary = mkdtempSync(join(tmpdir(), 'gui3-token-build-'));
  try {
    for (const input of ['package.json', 'tokens', dirname(producer)]) {
      cpSync(join(directory, input), join(temporary, input), { recursive: true });
    }
    execFileSync(process.execPath, [join(temporary, producer)], { cwd: temporary, stdio: 'pipe' });
    const registry = readJson(join(temporary, target));
    assert.equal(registry.package, manifest.name);
    assert.equal(registry.version, manifest.version);
    const tokens = registry.tokens.map(({ name, css, group, type, description, fallback, host, modes, forcedColor }) =>
      ({ name, css, group, type, description, fallback, host, modes, forcedColor })).sort(sortedBy('name'));
    unique(tokens.map(token => token.name), 'token name');
    unique(tokens.map(token => token.css), 'token CSS variable');
    return { package: manifest.name, version: manifest.version, producer: posix.join(entry.directory, producer), sources,
      importFrom: importFrom(manifest, './registry'), tokens };
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}

async function qaCommands(entry, manifest) {
  const host = manifest.exports['./host'];
  const compiled = typeof host === 'string' ? host : host?.import ?? host?.default;
  const { rootDir, outDir } = readJson(join(root, entry.directory, 'tsconfig.json')).compilerOptions;
  assert.ok(typeof compiled === 'string' && compiled.startsWith(outDir + '/') && compiled.endsWith('.js'), 'Cannot locate QA host source for ' + compiled);
  const source = posix.join(entry.directory, rootDir, posix.relative(outDir, compiled).replace(/\.js$/, '.ts'));
  const module = await import(pathToFileURL(join(root, source)).href);
  const declarations = Object.entries(module).filter(([symbol]) => symbol.endsWith('_COMMAND_ID'));
  const commands = [];
  // Exercise the exported IDs against the real bridge. The test adapter handles DOM requests without opening a host.
  const bridge = module.createQaCommandBridge({ inspectDom: () => ({}), executeDom: () => ({}) });
  try {
    for (const [symbol, id] of declarations) {
      assert.ok(typeof id === 'string' && id.trim(), source + ': invalid ID exported by ' + symbol);
      try {
        await bridge.executeCommand(id, { action: 'registryCheck' });
      } catch (error) {
        throw new Error(source + ': cannot resolve ' + symbol + ' (' + id + '): ' + error.message);
      }
      commands.push({ id, scope: 'qa-command-bridge', package: manifest.name, version: manifest.version,
        importFrom: importFrom(manifest, './host'), symbol, source });
    }
  } finally {
    bridge.dispose();
  }
  return commands;
}

async function commandRegistry(packages) {
  const commands = [];
  for (const { entry, manifest } of packages) {
    if (manifest.name === '@gui3/qa') commands.push(...await qaCommands(entry, manifest));
    for (const contribution of manifest.contributes?.commands ?? []) {
      assert.ok(typeof contribution.command === 'string' && contribution.command.trim(), manifest.name + ': missing contributed command ID');
      commands.push({ id: contribution.command, scope: 'extension-contribution', package: manifest.name, version: manifest.version,
        source: posix.join(entry.directory, 'package.json') });
    }
  }
  unique(commands.map(command => command.scope + '#' + command.id), 'command in the same scope');
  return { scope: 'Public command IDs resolved by createQaCommandBridge and extension command contributions in selected package manifests.',
    commands: commands.sort((a, b) => sortedBy('scope')(a, b) || sortedBy('id')(a, b)) };
}

async function run() {
  const [mode = '--check', ...other] = process.argv.slice(2);
  assert.ok(['--check', '--write'].includes(mode) && !other.length, 'Usage: node tools/consistency/generate-registries.mjs [--check|--write]');
  const catalog = readCatalog(root);
  unique(catalog.packages.map(entry => entry.name), 'selected package');
  const packages = [...catalog.packages].sort(sortedBy('name')).map(entry => ({ entry, manifest: inspectPackage(root, entry) }));
  const data = {
    'component-registry.json': { scope: 'Public components and component aliases in selected package registries.', packages: componentPackages(packages) },
    'token-manifest.json': tokenManifest(packages),
    'command-registry.json': await commandRegistry(packages),
  };
  const directory = join(root, '.agent/generated');
  if (existsSync(directory)) {
    for (const file of readdirSync(directory, { withFileTypes: true })) {
      if (file.isFile() && file.name.endsWith('.json') && !Object.hasOwn(data, file.name)) {
        throw new Error('Unmanaged catalog in .agent/generated: ' + file.name);
      }
    }
  }
  const changes = [];
  for (const [name, entries] of Object.entries(data)) {
    const contents = JSON.stringify({ schemaVersion: 1, baseline: catalog.baseline, catalog: catalogPath, ...entries }, null, 2) + '\n';
    const path = join(directory, name);
    if (!existsSync(path) || readFileSync(path, 'utf8') !== contents) changes.push({ name, path, contents });
  }
  if (changes.length && mode === '--check') {
    throw new Error('Missing or stale: ' + changes.map(file => '.agent/generated/' + file.name).join(', ') +
      '\nRun node tools/consistency/generate-registries.mjs --write');
  }
  if (changes.length) {
    mkdirSync(directory, { recursive: true });
    const staging = mkdtempSync(join(directory, '.registry-stage-'));
    try {
      for (const { name, contents } of changes) writeFileSync(join(staging, name), contents);
      for (const { name, path } of changes) renameSync(join(staging, name), path);
    } finally {
      rmSync(staging, { recursive: true, force: true });
    }
  }
  console.log('Registry check passed (' + Object.keys(data).length + ' catalogs, ' + changes.length + ' updated).');
}

// Supported Node 22 versions can run the QA TypeScript source even when stripping defaults to off.
if (!process.features.typescript && !process.execArgv.includes('--experimental-strip-types')) {
  const result = spawnSync(process.execPath, ['--experimental-strip-types', fileURLToPath(import.meta.url), ...process.argv.slice(2)],
    { stdio: 'inherit' });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} else {
  run().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
