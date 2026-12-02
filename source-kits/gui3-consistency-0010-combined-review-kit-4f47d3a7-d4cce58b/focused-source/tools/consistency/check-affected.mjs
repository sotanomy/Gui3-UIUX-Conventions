import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, lstatSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, isAbsolute, join, posix, relative, resolve, sep, win32 } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { inspectPackage, readCatalog } from '../repository/package-workflow.mjs';
import { readRuleIds } from './check-guidelines.mjs';
import { changedLines, quickSuppressionPattern, suppressionIssues } from './source-suppressions.mjs';

const projectRoot = fileURLToPath(new URL('../../', import.meta.url));
const sourceFile = /\.(?:[cm]?[jt]sx?|css)$/i;
const ignoredSegments = /(?:^|\/)(?:node_modules|dist|coverage|\.git)(?:\/|$)/;
const documentation = /\.(?:md|mdx|rst|txt)$/i;

function git(root, args, allowFailure = false) {
  const child = spawnSync('git', ['--literal-pathspecs', '-C', root, ...args], {
    encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, windowsHide: true,
  });
  if (child.error || child.status !== 0) {
    if (allowFailure) return null;
    throw Error(child.error?.message || child.stderr.trim() || 'git failed: ' + args.join(' '));
  }
  return child.stdout;
}

function safePath(name) {
  if (!name || isAbsolute(name) || win32.isAbsolute(name) || name.includes('\0')) {
    throw Error('[ARCH-03] Expected a repository-relative file path: ' + name + '. Hint: Pass relative paths inside the repository root.');
  }
  const path = posix.normalize(name.replaceAll('\\', '/'));
  if (path === '.' || path === '..' || path.startsWith('../') || path.endsWith('/')) {
    throw Error('[ARCH-03] Expected a file inside the repository: ' + name + '. Hint: Remove parent ".." traversal segments.');
  }
  return path;
}

function options(args) {
  let base;
  const files = [];
  for (let i = 0; i < args.length;) {
    if (args[i] === '--base' && !base && args[i + 1] && !args[i + 1].startsWith('-')) {
      base = args[i + 1];
      i += 2;
    } else if (args[i] === '--files') {
      const first = ++i;
      while (i < args.length && !args[i].startsWith('--')) files.push(safePath(args[i++]));
      if (first === i) throw Error('Usage: --files requires one or more repository-relative file paths.');
    } else {
      throw Error('Usage: node tools/consistency/check-affected.mjs [--base <git-ref>] [--files <path> ...]');
    }
  }
  return { base, files: new Set(files) };
}

function workingText(root, path) {
  const file = join(root, path);
  const item = lstatSync(file, { throwIfNoEntry: false });
  if (!item) return ''; // Deletions still route to their owning package.
  if (item.isSymbolicLink()) throw Error('[SAFE-01] Cannot inspect a symlinked source file: ' + path);
  const rel = relative(realpathSync(root), realpathSync(file));
  if (rel.startsWith('..' + posix.sep) || rel.startsWith('..\\') || isAbsolute(rel)) {
    throw Error('[SAFE-01] Cannot inspect an external or symlinked source file: ' + path);
  }
  if (!item.isFile()) throw Error('Expected a file: ' + path);
  return readFileSync(file, 'utf8');
}

function findChanges(root, selection) {
  const checkout = git(root, ['rev-parse', '--show-toplevel'], true);
  const ownCheckout = checkout && realpathSync(checkout.trimEnd()) === realpathSync(root);
  if (!ownCheckout) {
    if (selection.base || !selection.files.size) {
      throw Error('[GAP: Git change set | repository checkout or explicit --files | affected-package checks] Hint: Run inside a Git checkout or pass --files <path> ...');
    }
    for (const file of selection.files) {
      if (!existsSync(join(root, file)) || !statSync(join(root, file)).isFile()) {
        throw Error('[OUT-04] Explicit file does not exist: ' + file + '. Hint: Pass an existing repository-relative file path to --files.');
      }
    }
    return { selected: selection.files, views: [{ type: 'all', names: selection.files }] };
  }
  const ref = selection.base ?? 'HEAD';
  const baseTree = git(root, ['rev-parse', '--verify', '--end-of-options', ref + '^{tree}']).trim();
  const views = [
    { type: 'index', args: ['--cached', baseTree] },
    { type: 'working', args: [] },
    { type: 'all' },
  ];
  const selected = new Set(selection.files);
  for (const view of views) {
    const args = view.type === 'all'
      ? ['ls-files', '--others', '--exclude-standard', '-z']
      : ['diff', '--name-only', '--no-renames', '-z', ...view.args, '--'];
    view.names = new Set(git(root, args).split('\0').filter(Boolean).map(safePath));
    if (selection.files.size) view.names = new Set([...view.names].filter(path => selection.files.has(path)));
    for (const name of view.names) selected.add(name);
  }
  for (const path of selection.files) {
    const file = join(root, path);
    if (existsSync(file) && !statSync(file).isFile()) throw Error('Expected a file: ' + path);
    if (!existsSync(file) && !views.some(view => view.names.has(path))) {
      throw Error('[OUT-04] Explicit file does not exist in this change set: ' + path + '. Hint: Check the path spelling or Git status.');
    }
  }
  return { selected, views };
}

export function checkSuppressions(root, views) {
  const results = new Set();
  const knownIds = readRuleIds(root);
  for (const view of views) {
    for (const path of view.names) {
      if (!sourceFile.test(path) || ignoredSegments.test(path) || path.split('/').includes('vendor')) continue;
      let text;
      if (view.type === 'index') {
        const staged = git(root, ['ls-files', '--stage', '-z', '--', path]);
        if (!staged) continue; // File absent in index on deletion.
        if (!/^\d+ [a-f\d]+ 0\t/.test(staged)) throw Error('Unmerged source in Git index: ' + path);
        text = git(root, ['show', ':./' + path]);
      } else {
        text = workingText(root, path);
      }
      if (!quickSuppressionPattern.test(text)) continue;
      const lines = view.type === 'all' ? null : changedLines(
        git(root, ['diff', '--no-color', '--no-ext-diff', '--no-textconv', '--no-renames', '-U1', ...view.args, '--', path])
      );
      for (const issue of suppressionIssues(path, text, lines, knownIds)) results.add(issue);
    }
  }
  if (results.size) throw Error([...results].sort().join('\n'));
}

// A standalone Atlas or locked consumer owns the scripts in its own manifest.
function ownersFor(root, paths, catalog) {
  const owners = new Map();
  for (const entry of catalog.packages) {
    const development = 'development/' + posix.basename(entry.directory);
    for (const path of paths) {
      const base = [entry.directory, development].find(prefix => path.startsWith(prefix + '/'));
      if (!base) continue;
      let dir = posix.dirname(path);
      while (!existsSync(join(root, dir, 'package.json')) && dir !== base) dir = posix.dirname(dir);
      owners.set(dir, entry);
    }
  }
  return owners;
}

function preparePackage(root, dir, entry, bridgeSource) {
  const directory = join(root, dir);
  const nested = dir !== entry.directory;
  const manifestPath = dir + '/package.json';
  if (!existsSync(join(root, manifestPath))) throw Error('[GAP: package manifest | ' + manifestPath + ' | owner validation]');
  const manifest = nested ? JSON.parse(workingText(root, manifestPath)) : inspectPackage(root, entry);
  const scripts = manifest.scripts || {};
  if (!nested && entry.name === '@gui3/echarts-offline-bridge' && !scripts.check) {
    // This scriptless package's maintained acceptance suite imports the candidate through the "echarts" alias.
    return preparePackage(root, 'development/gui3-echarts-offline-bridge/consumer-candidate', entry, directory);
  }
  // r5 QA omits its build/lint from check. Tokens checks outputs excluded from Git.
  // The full Container Atlas build includes tsc and produces the artifacts verified last.
  const ownerChecks = {
    'packages/gui3-qa': ['build', 'lint', 'check'],
    'packages/gui3-tokens': ['build', 'check'],
    'packages/gui3-containers/gui3-ui-container-atlas': ['validate', 'validate:deep', 'verify:specimens', 'build', 'verify:release'],
  };
  const checks = ownerChecks[dir] ?? (scripts.check ? ['check']
    : ['typecheck', 'build', 'lint', 'test', 'verify', 'replay'].filter(check => scripts[check]));
  if (!checks.length || checks.some(check => !scripts[check])) {
    throw Error('[GAP: package validation script | ' + manifestPath + ' | ' + manifest.name + '] Register an owner check for this source.');
  }
  const deps = { ...manifest.devDependencies, ...manifest.dependencies };
  for (const [name, version] of Object.entries(manifest.peerDependencies || {})) {
    if (!manifest.peerDependenciesMeta?.[name]?.optional) deps[name] = version;
  }
  const localRequire = createRequire(join(directory, 'package.json'));
  const missing = Object.keys(deps).sort().filter(name => {
    if (bridgeSource) return name !== 'echarts' && !existsSync(join(directory, 'node_modules', name, 'package.json'));
    return !(localRequire.resolve.paths(name) || []).some(dir => existsSync(join(dir, name, 'package.json')));
  });
  if (missing.length) {
    throw Error('[GAP: missing installed ' + missing.join(', ') + ' | ' + dir +
      ' | ' + checks.join(', ') + '] Run npm run package -- ' + entry.name + ' setup for input locations.' +
      (nested ? ' Prepare the matching consumer inputs in ' + dir + '.' : '') +
      (bridgeSource ? ' See development/gui3-echarts-offline-bridge/README.md.' : ''));
  }
  return { name: bridgeSource ? entry.name : manifest.name, directory, checks, bridgeSource };
}

function npmCli() {
  const bin = dirname(process.execPath);
  const candidates = [
    process.env.npm_execpath, join(bin, 'node_modules/npm/bin/npm-cli.js'),
    resolve(bin, '../lib/node_modules/npm/bin/npm-cli.js'),
  ];
  return candidates.find(file => file && /(?:^|[/\\])npm-cli\.[cm]?js$/i.test(file) && existsSync(file));
}

function runScript(directory, command) {
  const cli = npmCli();
  let executable = process.execPath, args;
  if (cli) {
    args = [cli, 'run', command];
  } else if (process.platform === 'win32') {
    executable = process.env.ComSpec || 'cmd.exe';
    args = ['/d', '/c', 'npm.cmd', 'run', command];
  } else {
    executable = 'npm';
    args = ['run', command];
  }
  const env = { ...process.env, npm_config_offline: 'true', npm_config_update_notifier: 'false' };
  delete env.NODE_TEST_CONTEXT; // An upstream node --test process must start its own runner.
  const run = spawnSync(executable, args, { cwd: directory, stdio: 'inherit', windowsHide: true, env });
  if (run.error || run.status !== 0) throw Error('npm run ' + command + ' failed in ' + directory + ': ' +
    (run.error?.message || (run.signal ? 'signal ' + run.signal : 'exit ' + run.status)));
}

function runPlan(plan) {
  if (!plan.bridgeSource) {
    for (const command of plan.checks) runScript(plan.directory, command);
    return;
  }
  const workspace = mkdtempSync(join(tmpdir(), 'gui3-bridge-replay-'));
  try {
    // Keep the locked baseline and consumers, and replace only the candidate with the edited source.
    cpSync(plan.directory, workspace, { recursive: true, filter(file) {
      const path = relative(plan.directory, file).split(sep).join('/');
      return path !== 'node_modules/echarts' && path !== 'dist';
    } });
    cpSync(plan.bridgeSource, join(workspace, 'node_modules', 'echarts'), { recursive: true, filter(file) {
      return !ignoredSegments.test(relative(plan.bridgeSource, file).split(sep).join('/'));
    } });
    for (const command of plan.checks) runScript(workspace, command);
  } finally {
    rmSync(workspace, { recursive: true, force: true });
  }
}

export function checkAffected(root, argv) {
  const { selected, views } = findChanges(root, options(argv));
  checkSuppressions(root, views);
  const catalog = readCatalog(root);
  const product = [...selected].filter(path => !documentation.test(path) && !ignoredSegments.test(path));
  const owners = ownersFor(root, product, catalog);
  const affected = [], errors = [];
  for (const [dir, entry] of owners) {
    try {
      const plan = preparePackage(root, dir, entry);
      const owner = relative(root, plan.directory).split(sep).join('/');
      console.log(plan.name + ' (' + owner + '): ' + plan.checks.map(s => 'npm run ' + s).join(', '));
      runPlan(plan);
      affected.push(plan.name);
    } catch (error) {
      errors.push(error.message);
    }
  }
  if (errors.length) throw Error(errors.join('\n'));
  if (!owners.size) console.log('No changed product files in selected packages or their development consumers. No package commands were required.');
  return affected;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    checkAffected(projectRoot, process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
