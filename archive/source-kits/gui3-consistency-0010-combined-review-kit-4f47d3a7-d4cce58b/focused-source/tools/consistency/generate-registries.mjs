import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inspectPackage, readCatalog } from '../repository/package-workflow.mjs';
import { importTypeScriptModule } from './ts-strip.mjs';

const defaultRoot = fileURLToPath(new URL('../../', import.meta.url));
const catalogPath = 'config/package-catalog.json';
const sortedBy = key => (a, b) => a[key] < b[key] ? -1 : Number(a[key] > b[key]);
const readJson = path => JSON.parse(readFileSync(path, 'utf8'));

function unique(values, label, sourceHint = catalogPath) {
  const seen = new Set();
  for (const value of values) {
    assert.ok(typeof value === 'string' && value.trim(), `[OUT-04] ${sourceHint}: Missing ${label}. Hint: Populate every ${label} in its owning registry source.`);
    assert.ok(!seen.has(value), `[OUT-04] ${sourceHint}: Duplicate ${label}: ${value}. Hint: Keep each ${label} unique in ${sourceHint}.`);
    seen.add(value);
  }
}

function importFrom(manifest, subpath, sourcePath) {
  assert.ok(Object.hasOwn(manifest.exports, subpath),
    `[OUT-04] ${sourcePath}: ${manifest.name} has no export ${subpath}. Hint: Add "${subpath}" to exports in ${manifest.name}/package.json or fix the owning registry entry.`);
  return subpath === '.' ? manifest.name : manifest.name + subpath.slice(1);
}

function componentPackages(root, packages) {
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
      assert.equal(registry.package, manifest.name, `[OUT-04] ${source}: package mismatch. Hint: Align "package" in ${source} with ${entry.directory}/package.json.`);
      assert.equal(registry.version, manifest.version, `[OUT-04] ${source}: version mismatch. Hint: Align "version" in ${source} with ${entry.directory}/package.json.`);
      const components = registry.entries.filter(item => item.kind === 'component');
      const names = new Set(components.map(item => item.name));
      const entries = registry.entries.filter(item => item.kind === 'component' || (item.kind === 'alias' && names.has(item.of)))
        .map(item => ({
          name: item.name, kind: item.kind, importFrom: importFrom(manifest, item.entry, source),
          alsoImportFrom: item.subpath && importFrom(manifest, item.subpath, source), aliasOf: item.of,
          deprecated: item.deprecated, intent: item.intent, slots: item.slots,
        })).sort(sortedBy('name'));
      unique(entries.map(item => item.name), 'component name in ' + source, source);
      // A dangling alias in an owning registry is an error even when it would be filtered out above.
      for (const item of registry.entries.filter(item => item.kind === 'alias')) {
        assert.ok(registry.entries.some(target => target.name === item.of && target.kind !== 'alias'),
          `[OUT-04] ${source}: unknown alias target ${item.of}. Hint: Point alias "${item.name}" to an existing component entry in ${source}.`);
      }
      if (entries.length) groups.push({ package: manifest.name, version: manifest.version, source, entries });
    }
  }
  unique(groups.flatMap(group => group.entries.map(item => group.package + '#' + item.name)), 'public component', '.agent/generated/component-registry.json');
  return groups;
}

function tokenManifest(root, packages) {
  const selected = packages.find(({ manifest }) => manifest.name === '@gui3/tokens');
  assert.ok(selected, `[OUT-04] ${catalogPath}: Selected token package missing from ${catalogPath}. Hint: Register @gui3/tokens in ${catalogPath}.`);
  const { entry, manifest } = selected;
  const target = manifest.exports['./registry'];
  assert.equal(typeof target, 'string', `[OUT-04] ${entry.directory}/package.json: Missing public token registry export "./registry". Hint: Declare "./registry" in ${entry.directory}/package.json.`);
  const producer = entry.generatedExports?.[target.slice(2)];
  assert.ok(producer, `[OUT-04] ${catalogPath}: Missing token registry producer in ${catalogPath}. Hint: Map "${target.slice(2)}" under generatedExports for @gui3/tokens.`);
  const directory = join(root, entry.directory);
  const tokensDir = join(directory, 'tokens');
  const sources = readdirSync(tokensDir).filter(name => name.endsWith('.json')).sort()
    .map(name => posix.join(entry.directory, 'tokens', name));

  // The package builder owns DTCG references, host aliases and mode resolution. Check mode never writes into its source.
  const temporary = mkdtempSync(join(tmpdir(), 'gui3-token-build-'));
  try {
    for (const input of ['package.json', 'tokens', dirname(producer)]) {
      cpSync(join(directory, input), join(temporary, input), { recursive: true });
    }
    try {
      execFileSync(process.execPath, [join(temporary, producer)], { cwd: temporary, stdio: 'pipe' });
    } catch (err) {
      const detail = err.stderr?.toString()?.trim() || err.message;
      throw new Error(`[OUT-04] ${posix.join(entry.directory, producer)}: Token producer failed (${detail}). Hint: Verify all DTCG token JSON inputs under ${entry.directory}/tokens/.`);
    }
    const registry = readJson(join(temporary, target));
    assert.equal(registry.package, manifest.name);
    assert.equal(registry.version, manifest.version);
    const tokens = registry.tokens.map(({ name, css, group, type, description, fallback, host, modes, forcedColor }) =>
      ({ name, css, group, type, description, fallback, host, modes, forcedColor })).sort(sortedBy('name'));
    unique(tokens.map(token => token.name), 'token name', posix.join(entry.directory, 'tokens'));
    unique(tokens.map(token => token.css), 'token CSS variable', posix.join(entry.directory, 'tokens'));
    return { package: manifest.name, version: manifest.version, producer: posix.join(entry.directory, producer), sources,
      importFrom: importFrom(manifest, './registry', entry.directory + '/package.json'), tokens };
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}

async function qaCommands(root, entry, manifest) {
  const host = manifest.exports['./host'];
  const compiled = typeof host === 'string' ? host : host?.import ?? host?.default;
  const { rootDir, outDir } = readJson(join(root, entry.directory, 'tsconfig.json')).compilerOptions;
  assert.ok(typeof compiled === 'string' && compiled.startsWith(outDir + '/') && compiled.endsWith('.js'),
    `[OUT-04] ${entry.directory}/package.json: Cannot locate QA host source for ${compiled}. Hint: Ensure ./host export maps into ${outDir}/*.js with a matching TypeScript source under ${rootDir}.`);
  const source = posix.join(entry.directory, rootDir, posix.relative(outDir, compiled).replace(/\.js$/, '.ts'));
  const module = await importTypeScriptModule(join(root, source));
  const declarations = Object.entries(module).filter(([symbol]) => symbol.endsWith('_COMMAND_ID'));
  const commands = [];
  // Exercise the exported IDs against the real bridge. The test adapter handles DOM requests without opening a host.
  const bridge = module.createQaCommandBridge({ inspectDom: () => ({}), executeDom: () => ({}) });
  try {
    for (const [symbol, id] of declarations) {
      assert.ok(typeof id === 'string' && id.trim(),
        `[OUT-04] ${source}: invalid ID exported by ${symbol}. Hint: Export a non-empty command ID string.`);
      try {
        await bridge.executeCommand(id, { action: 'registryCheck' });
      } catch (error) {
        throw new Error(`[OUT-04] ${source}: cannot resolve ${symbol} (${id}): ${error.message}. Hint: Register ${symbol} inside createQaCommandBridge in ${source} or remove the orphaned export.`);
      }
      commands.push({ id, scope: 'qa-command-bridge', package: manifest.name, version: manifest.version,
        importFrom: importFrom(manifest, './host', source), symbol, source });
    }
  } finally {
    bridge.dispose();
  }
  return commands;
}

async function commandRegistry(root, packages) {
  const commands = [];
  for (const { entry, manifest } of packages) {
    if (manifest.name === '@gui3/qa') commands.push(...await qaCommands(root, entry, manifest));
    for (const contribution of manifest.contributes?.commands ?? []) {
      const manifestRel = posix.join(entry.directory, 'package.json');
      assert.ok(typeof contribution.command === 'string' && contribution.command.trim(),
        `[OUT-04] ${manifestRel}: ${manifest.name}: missing contributed command ID. Hint: Set a non-empty "command" field under contributes.commands.`);
      commands.push({ id: contribution.command, scope: 'extension-contribution', package: manifest.name, version: manifest.version,
        source: manifestRel });
    }
  }
  unique(commands.map(command => command.scope + '#' + command.id), 'command in the same scope', '.agent/generated/command-registry.json');
  return { scope: 'Public command IDs resolved by createQaCommandBridge and extension command contributions in selected package manifests.',
    commands: commands.sort((a, b) => sortedBy('scope')(a, b) || sortedBy('id')(a, b)) };
}

function parseCliArgs(argv) {
  let mode = '--check';
  let modeSet = false;
  let root = defaultRoot;
  for (let i = 0; i < argv.length;) {
    const arg = argv[i];
    if ((arg === '--check' || arg === '--write') && !modeSet) {
      mode = arg;
      modeSet = true;
      i++;
    } else if (arg === '--root' && argv[i + 1]) {
      root = resolve(argv[i + 1]);
      i += 2;
    } else {
      throw new Error('[OUT-04] Usage: node tools/consistency/generate-registries.mjs [--check|--write] [--root PATH]');
    }
  }
  return { mode, root };
}

export async function generateRegistries({ mode = '--check', root = defaultRoot } = {}) {
  const catalog = readCatalog(root);
  unique(catalog.packages.map(entry => entry.name), 'selected package', catalogPath);
  const packages = [...catalog.packages].sort(sortedBy('name')).map(entry => ({ entry, manifest: inspectPackage(root, entry) }));
  const data = {
    'component-registry.json': { scope: 'Public components and component aliases in selected package registries.', packages: componentPackages(root, packages) },
    'token-manifest.json': tokenManifest(root, packages),
    'command-registry.json': await commandRegistry(root, packages),
  };
  const directory = join(root, '.agent/generated');
  if (existsSync(directory)) {
    for (const file of readdirSync(directory, { withFileTypes: true })) {
      if (file.isFile() && file.name.endsWith('.json') && !Object.hasOwn(data, file.name)) {
        throw new Error(`[OUT-04] Unmanaged catalog in .agent/generated: .agent/generated/${file.name}. Hint: Remove hand-created JSON files from .agent/generated/ or register a canonical generator owner.`);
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
    const paths = changes.map(file => '.agent/generated/' + file.name).join(', ');
    throw new Error(`[OUT-04] Missing or stale: ${paths}\nHint: Run npm run registry:build (node tools/consistency/generate-registries.mjs --write) and commit the regenerated catalogs.`);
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
  return { total: Object.keys(data).length, updated: changes.length };
}

async function runCli() {
  const { mode, root } = parseCliArgs(process.argv.slice(2));
  const { total, updated } = await generateRegistries({ mode, root });
  console.log('Registry check passed (' + total + ' catalogs, ' + updated + ' updated).');
}

const nodeMajor = Number(process.versions.node.split('.')[0]);
const supportsStripTypesFlag = nodeMajor >= 22 || Boolean(process.allowedNodeEnvironmentFlags?.has('--experimental-strip-types'));

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.features?.typescript && supportsStripTypesFlag && !process.execArgv.includes('--experimental-strip-types')) {
    const result = spawnSync(process.execPath, ['--experimental-strip-types', fileURLToPath(import.meta.url), ...process.argv.slice(2)],
      { stdio: 'inherit' });
    if (result.error) throw result.error;
    process.exitCode = result.status ?? 1;
  } else {
    runCli().catch(error => {
      const msg = String(error?.message || error);
      console.error(msg.startsWith('[OUT-04]') ? msg : `[OUT-04] ${msg}`);
      process.exitCode = 1;
    });
  }
}
