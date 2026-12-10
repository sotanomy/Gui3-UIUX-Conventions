import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
const json = file => JSON.parse(readFileSync(file, 'utf8'));
const isFile = file => existsSync(file) && statSync(file).isFile();
const sorted = items => [...items].sort();
const commands = ['info', 'setup', 'build', 'test', 'check'];
const isSafePath = path => typeof path === 'string' && path.length > 0 &&
  !isAbsolute(path) && !path.includes('\\') && !path.split('/').some(part => part === '..' || part === '');

export function readCatalog(root = repoRoot) {
  return json(join(root, 'config', 'package-catalog.json'));
}

function exportTargets(entry) {
  if (typeof entry === 'string') return [entry];
  if (!entry || typeof entry !== 'object') throw new Error('invalid export entry');
  return Object.values(entry).flatMap(exportTargets);
}

function hasExportSource(directory, target, entry, manifest) {
  const local = target.slice(2);
  if (isFile(join(directory, local))) return true;
  if (!manifest.scripts?.build) return false;
  const producer = entry.generatedExports?.[local];
  if (producer) return isSafePath(producer) && isFile(join(directory, producer));

  // The independent TS packages compile src/Foo.{ts,tsx} into dist/Foo.{js,d.ts}.
  if (!local.startsWith('dist/')) return false;
  const source = local.slice('dist/'.length).replace(/(?:\.d\.ts|\.js)$/, '');
  const candidates = local.endsWith('.css') ? [source] : [source + '.ts', source + '.tsx'];
  return candidates.some(file => isFile(join(directory, 'src', file)));
}

export function expectedSourceVersion(entry) {
  if (entry.sourceVersion === undefined || entry.sourceVersion === null) return entry.version;
  if (typeof entry.sourceVersion !== 'string' || !entry.sourceVersion.trim()) {
    throw new Error('invalid sourceVersion for ' + entry.name);
  }
  return entry.sourceVersion;
}

export function inspectPackage(root, entry) {
  // Scoped packages live at packages/gui3-<name>; the one unscoped companion (the VS Code extension
  // @gui3/product-icons) lives at packages/<name>.
  const scoped = /^@gui3\/[a-z0-9-]+$/.test(entry.name);
  const expectedPath = scoped ? 'packages/gui3-' + entry.name.replace(/^@gui3\//, '') : 'packages/' + entry.name;
  if (!(scoped || /^[a-z0-9-]*gui3[a-z0-9-]*$/.test(entry.name)) || entry.directory !== expectedPath) {
    throw new Error('invalid package directory: ' + entry.directory);
  }
  const sourceVersion = expectedSourceVersion(entry);
  const directory = join(root, entry.directory);
  const manifest = json(join(directory, 'package.json'));
  if (manifest.name !== entry.name || manifest.version !== sourceVersion) {
    throw new Error('expected ' + entry.name + '@' + sourceVersion + ', found ' + manifest.name + '@' + manifest.version);
  }
  if (entry.packageSha256 !== undefined && !/^[0-9a-f]{64}$/.test(entry.packageSha256)) {
    throw new Error('invalid packageSha256 for ' + entry.name);
  }
  if (entry.approvedPin !== null && entry.approvedPin !== entry.version) throw new Error('approved pin differs from selected version');
  if ((entry.status === 'Mature pin') !== Boolean(entry.approvedPin)) throw new Error('approval status and pin disagree');
  if (entry.node) {
    const graph = json(join(directory, 'node.graph.json'));
    if (graph.package !== entry.name || graph.id !== entry.node) throw new Error('node.graph.json identity differs from catalog');
  }

  for (const [peer, range] of Object.entries(entry.gui3Peers)) {
    if (manifest.peerDependencies?.[peer] !== range) throw new Error('release peer mismatch: ' + peer + ' needs ' + range);
  }
  const exports = manifest.exports || {};
  for (const alias of entry.publicExports) {
    if (!Object.hasOwn(exports, alias)) throw new Error('missing public export ' + alias);
  }
  for (const [alias, target] of Object.entries(exports)) {
    for (const file of exportTargets(target)) {
      if (!file.startsWith('./') || !isSafePath(file.slice(2)) || !hasExportSource(directory, file, entry, manifest)) {
        throw new Error('missing or invalid export target ' + alias + ' -> ' + file);
      }
      if (alias.startsWith('./registry') && !alias.endsWith('.schema.json') && file.endsWith('.json') && isFile(join(directory, file.slice(2)))) {
        const registry = json(join(directory, file.slice(2)));
        if (registry.package !== manifest.name || registry.version !== manifest.version) {
          throw new Error('registry identity differs in ' + file + ': expected ' + manifest.name + '@' + manifest.version);
        }
      }
    }
  }
  const lockPath = join(directory, 'package-lock.json');
  if (existsSync(lockPath)) {
    const lock = json(lockPath);
    if (lock.packages?.['']?.name !== manifest.name || lock.packages?.['']?.version !== manifest.version) {
      throw new Error('package-lock.json root identity differs');
    }
  }
  return manifest;
}

export function checkRepository(root, catalog) {
  const names = new Set();
  const problems = [];
  for (const entry of catalog.packages) {
    if (names.has(entry.name)) problems.push('duplicate catalog package ' + entry.name);
    names.add(entry.name);
    try {
      inspectPackage(root, entry);
    } catch (error) {
      problems.push(entry.name + ': ' + error.message);
    }
  }
  const declared = new Set(catalog.packages.map(p => p.directory));
  for (const dir of readdirSync(join(root, 'packages'), { withFileTypes: true })) {
    if (dir.isDirectory() && !declared.has('packages/' + dir.name) && isFile(join(root, 'packages', dir.name, 'package.json'))) {
      problems.push('uncatalogued package directory: packages/' + dir.name);
    }
  }
  for (const held of catalog.held) {
    if (names.has(held.name)) problems.push('held package listed as selected: ' + held.name);
  }
  for (const companion of catalog.compatibility) {
    const expected = 'archive/compatibility/gui3-' + companion.name.replace(/^@gui3\//, '') + '-' + companion.version;
    if (companion.sha256 !== undefined && !/^[0-9a-f]{64}$/.test(companion.sha256)) {
      problems.push('invalid compatibility sha256: ' + companion.name);
    }
    if (companion.directory !== expected || !isSafePath(companion.directory)) {
      problems.push('invalid compatibility source directory: ' + companion.directory);
    } else {
      const source = json(join(root, companion.directory, 'package.json'));
      if (source.name !== companion.name || source.version !== companion.version) {
        problems.push('compatibility source differs from the recorded release: ' + companion.name);
      }
    }
    if (!names.has(companion.name) || companion.usedBy.some(name => !names.has(name))) {
      problems.push('unknown compatibility package or consumer: ' + companion.name);
    }
  }
  if (problems.length) throw new Error(problems.join('\n'));
}

export function formatCatalogList(catalog) {
  const lines = ['GUI3 package catalog · ' + catalog.baseline, ''];
  for (const p of catalog.packages) {
    const sourceVersion = expectedSourceVersion(p);
    const status = sourceVersion === p.version
      ? p.status.padEnd(24)
      : ('Active source (' + catalog.baseline + ': ' + p.version + ', ' + p.status + ')  ');
    lines.push(p.name.padEnd(30) + sourceVersion.padEnd(16) + status + p.directory);
  }
  for (const p of catalog.compatibility) {
    lines.push('', 'Compatibility: ' + p.name + '@' + p.version + ' for ' + p.usedBy.join(', '));
  }
  for (const p of catalog.held) {
    lines.push('Held: ' + p.node + ' ' + p.name + '@' + p.version + ' · ' + p.reason);
  }
  return lines.join('\n');
}

function describeSetup(root, entry, manifest) {
  const directory = join(root, entry.directory);
  const lockPath = join(directory, 'package-lock.json');
  console.log('Package directory: ' + entry.directory);
  const deps = {...manifest.dependencies, ...manifest.devDependencies, ...manifest.peerDependencies};
  if (!Object.keys(deps).length) {
    console.log('This package has no declared install dependencies.');
    return;
  }
  const lock = existsSync(lockPath) ? json(lockPath) : null;
  const references = new Set(Object.values(deps).filter(v => v.startsWith('file:')));
  for (const resolved of Object.values(lock?.packages || {})) {
    if (resolved.resolved?.startsWith('file:')) references.add(resolved.resolved);
  }
  const missing = sorted(references).filter(v => !existsSync(resolve(directory, v.slice(5))));
  if (missing.length) {
    console.log('Missing ' + missing.length + ' file: inputs. First paths: ' + missing.slice(0, 3).map(v => v.slice(5)).join(', '));
    console.log('For assets recorded for this package, see tools/repository/ASSETS.md.');
    console.log('In a clone, restore a matching prefix with:');
    console.log('  python tools/repository/restore-release-assets.py --from-git --prefix ' + entry.directory);
    console.log('In a ZIP checkout, use --archive with the original r3 source ZIP instead of --from-git.');
    const id = entry.name.slice('@gui3/'.length);
    const kits = json(join(root, 'tools', 'gui3-dev-kits', 'kits.json'));
    if (Object.hasOwn(kits, id)) {
      console.log('For the complete locked package environment, prepare a new working directory:');
      console.log('  python tools/gui3-dev-kits/prepare.py ' + id +
        ' --r3 "../GUI3-Latest-Working-Dev-Release-2026-11-30-r3.zip" --out "../gui3-' + id + '-replay"');
    }
  }
  console.log('Read the package README for private GUI3 inputs and the tested peer versions.');
  if (['@gui3/table', '@gui3/charts', '@gui3/tokens'].includes(entry.name)) {
    console.log('Detailed setup: docs/package-development.md#' + entry.name.slice('@gui3/'.length));
  }
  if (lock) {
    console.log('With its locked inputs available, run npm ci --strict-peer-deps in the package directory.');
    console.log('Add --offline when the lockfile tarballs and any npm registry cache entries are available locally.');
  } else {
    console.log('This source ships without a root package-lock.json. Use its versioned developer kit or consumer lock for a reproducible install.');
  }
}

function runPackageScript(directory, command) {
  const npm = process.env.npm_execpath;
  if (!npm || !isFile(npm)) throw new Error('Use npm run package -- <name> ' + command + ' to supply the installed npm CLI.');
  const child = spawnSync(process.execPath, [npm, 'run', command], {cwd:directory, stdio:'inherit'});
  if (child.error) throw child.error;
  if (child.signal) throw new Error('Package command stopped by ' + child.signal);
  process.exitCode = child.status ?? 1;
}

// `npm run verify:functional`: stage every packages/gui3-* workspace and run tsc, build, unit tests,
// gui3-lint --max-warnings 0, offline tarball consumer smoke and the GOV-COV-001 replay.
// `--report FILE` writes the JSON verdicts; `--keep` leaves the staging tree for inspection.
async function runFunctional(options) {
  const { runFunctionalSuite, summarize } = await import('./functional-suite.mjs');
  const at = options.indexOf('--report');
  const report = await runFunctionalSuite({ keep: options.includes('--keep'), log: line => console.error('· ' + line) });
  if (at >= 0) {
    const { writeFileSync } = await import('node:fs');
    writeFileSync(options[at + 1], JSON.stringify(report, null, 2) + '\n');
  }
  console.log(summarize(report));
  if (!report.ok) process.exitCode = 1;
}

function main(args) {
  const [action, name, command = 'info'] = args;
  const catalog = readCatalog();
  if (action === 'check' && args.length === 1) {
    checkRepository(repoRoot, catalog);
    console.log('Checked ' + catalog.packages.length + ' package identities, release pins, GUI3 peer ranges, public exports and source producers.');
    return;
  }
  if (action === 'functional') return runFunctional(args.slice(1));
  if (action === 'list' && args.length === 1) {
    console.log(formatCatalogList(catalog));
    return;
  }
  if (action !== 'package' || !name || !commands.includes(command) || args.length > 3) {
    throw new Error('Usage: npm run packages | npm run check | npm run verify:functional | npm run package -- <name> [' + commands.join('|') + ']');
  }
  const entry = catalog.packages.find(p => p.name === name || p.name.slice(6) === name || 'gui3-' + p.name.slice(6) === name);
  if (!entry) throw new Error('Unknown package ' + name + '. Run npm run packages for the available names.');
  const expectedDirectory = 'packages/gui3-' + entry.name.slice('@gui3/'.length);
  if (entry.directory !== expectedDirectory || !isSafePath(entry.directory)) throw new Error('Invalid catalog directory');
  const directory = join(repoRoot, entry.directory);
  const manifest = json(join(directory, 'package.json'));
  if (manifest.name !== entry.name) throw new Error('Unexpected package name in ' + entry.directory);
  if (command === 'info') {
    console.log(entry.name + '@' + manifest.version + ' · release baseline ' + entry.version + ' (' + entry.status + ')\n' + entry.directory);
    console.log('Package scripts: ' + (Object.keys(manifest.scripts || {}).join(', ') || '(none)'));
    console.log('GUI3 peers: ' + (Object.entries(entry.gui3Peers).map(([peer, range]) => peer + '@' + range).join(', ') || '(none)'));
    return;
  }
  if (command === 'setup') return describeSetup(repoRoot, entry, manifest);
  if (!manifest.scripts?.[command]) throw new Error(entry.name + ' does not declare a ' + command + ' script. Use info to inspect its package scripts.');
  runPackageScript(directory, command);
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  Promise.resolve().then(() => main(process.argv.slice(2))).catch(error => { console.error(error.message); process.exitCode = 1; });
}
