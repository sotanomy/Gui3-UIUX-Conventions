import { spawnSync } from 'node:child_process';
import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { dirname, isAbsolute, join, posix, relative, resolve, sep, win32 } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkRepository, readCatalog } from '../repository/package-workflow.mjs';
import { checkBoundaries } from './check-boundaries.mjs';
import { checkGuidelines, readRuleIds } from './check-guidelines.mjs';
import { checkHandoffText } from './check-handoff.mjs';
import { generateRegistries } from './generate-registries.mjs';
import { changedLines, quickSuppressionPattern, suppressionIssues } from './source-suppressions.mjs';

const defaultRoot = fileURLToPath(new URL('../../', import.meta.url));
const sourceFile = /\.(?:[cm]?[jt]sx?|css)$/i;
const ignoredSegments = /(?:^|\/)(?:node_modules|dist|coverage|\.git)(?:\/|$)/;
const handoffReportPattern = /(?:^|\/)(?:00\d{2}-\d{2}-[\w-]+|[\w-]*handoff[\w-]*)\.md$/i;
const registryTriggerPattern = /^(?:\.agent\/generated\/|config\/package-catalog\.json$|packages\/[^/]+\/(?:package\.json$|registry\/|tokens\/|src\/host\.ts$|tsconfig\.json$))/;
const boundaryTriggerPattern = /^(?:config\/package-catalog\.json$|tools\/consistency\/package-layers\.json$|(?:packages|compatibility)\/[^/]+\/(?:package\.json$|package-lock\.json$|node\.graph\.json$))/;
const guidelineTriggerPattern = /^(?:AGENTS\.md$|CLAUDE\.md$|GEMINI\.md$|CONTRIBUTING\.md$|package\.json$|\.agent\/|packages\/[^/]+\/AGENTS\.md$|tools\/consistency\/)/;

function git(root, args, allowFailure = false) {
  const child = spawnSync('git', ['--literal-pathspecs', '-C', root, ...args], {
    encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, windowsHide: true,
  });
  if (child.error || child.status !== 0) {
    if (allowFailure) return null;
    throw new Error(child.error?.message || child.stderr.trim() || 'git failed: ' + args.join(' '));
  }
  return child.stdout;
}

function safePath(name) {
  if (!name || isAbsolute(name) || win32.isAbsolute(name) || name.includes('\0')) {
    throw new Error('[ARCH-03] Expected a repository-relative file path: ' + name + '. Hint: Pass relative paths within the repository root.');
  }
  const normalized = posix.normalize(name.replaceAll('\\', '/'));
  if (normalized === '.' || normalized === '..' || normalized.startsWith('../') || normalized.endsWith('/')) {
    throw new Error('[ARCH-03] Expected a file inside the repository: ' + name + '. Hint: Remove parent ".." traversal segments.');
  }
  return normalized;
}

function parseOptions(argv) {
  let root = defaultRoot;
  let staged = false;
  let base = null;
  const files = [];
  for (let i = 0; i < argv.length;) {
    const arg = argv[i];
    if (arg === '--') {
      i++;
    } else if (arg === '--staged') {
      staged = true;
      i++;
    } else if (arg === '--root' && argv[i + 1]) {
      root = resolve(argv[i + 1]);
      i += 2;
    } else if (arg === '--base' && argv[i + 1] && !argv[i + 1].startsWith('-')) {
      base = argv[i + 1];
      i += 2;
    } else if (arg === '--files') {
      const start = ++i;
      while (i < argv.length && !argv[i].startsWith('--')) files.push(safePath(argv[i++]));
      if (start === i) throw new Error('Usage: --files requires one or more repository-relative file paths.');
    } else {
      throw new Error('Usage: node tools/consistency/verify-fast.mjs [--staged] [--base <git-ref>] [--files <path> ...] [--root <dir>]');
    }
  }
  return { root, staged, base, files };
}

function isOwnGitCheckout(root) {
  const top = git(root, ['rev-parse', '--show-toplevel'], true);
  return Boolean(top && realpathSync(top.trimEnd()) === realpathSync(root));
}

function walkConsistencySources(root) {
  const dir = join(root, 'tools/consistency');
  if (!existsSync(dir)) return [];
  const results = [];
  function visit(current) {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      if (entry.name === 'fixtures' || entry.name === 'node_modules') continue;
      const full = join(current, entry.name);
      const rel = relative(root, full).split(sep).join('/');
      if (entry.isDirectory()) visit(full);
      else if (entry.isFile() && sourceFile.test(rel) && !rel.endsWith('.test.mjs')) results.push(rel);
    }
  }
  visit(dir);
  return results;
}

function checkSuppressionsScoped(root, opts, ownGit) {
  const knownIds = readRuleIds(root);
  const issues = new Set();

  if (opts.staged) {
    if (!ownGit) throw new Error('[GAP: Git index | repository checkout | pre-commit --staged check] Hint: Run --staged inside a Git repository.');
    const baseTree = git(root, ['rev-parse', '--verify', 'HEAD^{tree}'], true)?.trim()
      ?? git(root, ['hash-object', '-w', '-t', 'tree', '--stdin'], true)?.trim();
    const stagedNames = git(root, ['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z', '--'])
      .split('\0').filter(Boolean).map(safePath);
    const filtered = opts.files.length ? stagedNames.filter(p => opts.files.includes(p)) : stagedNames;
    for (const path of filtered) {
      if (handoffReportPattern.test(path) && !path.startsWith('tools/consistency/fixtures/')) {
        const text = git(root, ['show', ':./' + path]);
        for (const h of checkHandoffText(text, path)) {
          issues.add(`${h.file}:${h.line} [${h.rule}] ${h.message}`);
        }
      }
      if (!sourceFile.test(path) || ignoredSegments.test(path) || path.split('/').includes('vendor')) continue;
      const text = git(root, ['show', ':./' + path]);
      if (!quickSuppressionPattern.test(text)) continue;
      const diffArgs = baseTree ? ['diff', '--cached', '--no-color', '--no-ext-diff', '--no-renames', '-U1', baseTree, '--', path] : null;
      const lines = diffArgs ? changedLines(git(root, diffArgs)) : null;
      for (const issue of suppressionIssues(path, text, lines, knownIds)) issues.add(issue);
    }
    return { issues: [...issues].sort(), stagedFiles: filtered };
  }

  if (ownGit) {
    const ref = opts.base ?? 'HEAD';
    const baseTree = git(root, ['rev-parse', '--verify', '--end-of-options', ref + '^{tree}']).trim();
    const views = [
      { type: 'index', args: ['--cached', baseTree] },
      { type: 'working', args: [] },
      { type: 'untracked' },
    ];
    for (const view of views) {
      const names = (view.type === 'untracked'
        ? git(root, ['ls-files', '--others', '--exclude-standard', '-z'])
        : git(root, ['diff', '--name-only', '--no-renames', '-z', ...view.args, '--'])
      ).split('\0').filter(Boolean).map(safePath);
      const selected = opts.files.length ? names.filter(p => opts.files.includes(p)) : names;
      for (const path of selected) {
        if (!sourceFile.test(path) || ignoredSegments.test(path) || path.split('/').includes('vendor')) continue;
        let text = '';
        if (view.type === 'index') {
          const stageInfo = git(root, ['ls-files', '--stage', '-z', '--', path]);
          if (!stageInfo) continue;
          text = git(root, ['show', ':./' + path]);
        } else {
          const abs = join(root, path);
          const st = lstatSync(abs, { throwIfNoEntry: false });
          if (!st || !st.isFile()) continue;
          text = readFileSync(abs, 'utf8');
        }
        if (!quickSuppressionPattern.test(text)) continue;
        const lines = view.type === 'untracked' ? null : changedLines(
          git(root, ['diff', '--no-color', '--no-ext-diff', '--no-textconv', '--no-renames', '-U1', ...view.args, '--', path])
        );
        for (const issue of suppressionIssues(path, text, lines, knownIds)) issues.add(issue);
      }
    }
    for (const explicit of opts.files) {
      const abs = join(root, explicit);
      if (existsSync(abs) && statSync(abs).isFile() && sourceFile.test(explicit)) {
        const text = readFileSync(abs, 'utf8');
        for (const issue of suppressionIssues(explicit, text, null, knownIds)) issues.add(issue);
      }
    }
    return { issues: [...issues].sort(), stagedFiles: null };
  }

  // Archive / extracted directory mode (no .git): check explicit --files or active consistency scripts.
  const targets = opts.files.length ? opts.files : walkConsistencySources(root);
  for (const path of targets) {
    const abs = join(root, path);
    if (!existsSync(abs) || !statSync(abs).isFile()) {
      issues.add(`${path}:1 [OUT-04] Explicit file does not exist: ${path}. Hint: Check the repository-relative path passed to --files.`);
      continue;
    }
    if (!sourceFile.test(path) || ignoredSegments.test(path) || path.split('/').includes('vendor')) continue;
    const text = readFileSync(abs, 'utf8');
    for (const issue of suppressionIssues(path, text, null, knownIds)) issues.add(issue);
  }
  return { issues: [...issues].sort(), stagedFiles: null };
}

export async function runVerifyFast(argv = []) {
  const started = Date.now();
  const opts = parseOptions(argv);
  const root = realpathSync(opts.root);
  const ownGit = isOwnGitCheckout(root);
  const errors = [];

  // 1. Scoped suppression & staged file checks ([SAFE-02] / [OUT-02])
  const { issues: suppressionErrors, stagedFiles } = checkSuppressionsScoped(root, opts, ownGit);
  errors.push(...suppressionErrors);

  if (opts.staged && stagedFiles && stagedFiles.length === 0) {
    console.log(`Fast staged check passed in ${Date.now() - started}ms (0 staged files).`);
    return { ok: true, durationMs: Date.now() - started };
  }

  const runGuidelines = !opts.staged || stagedFiles.some(p => guidelineTriggerPattern.test(p));
  const runRegistries = !opts.staged || stagedFiles.some(p => registryTriggerPattern.test(p));
  const runBoundaries = !opts.staged || stagedFiles.some(p => boundaryTriggerPattern.test(p));

  // 2. Guideline & constitution checks ([OUT-03], constitution-lines, precedence, routing, path, command)
  if (runGuidelines) {
    for (const diag of checkGuidelines(root)) {
      errors.push(`${diag.file}:${diag.line} [${diag.check}] ${diag.message}`);
    }
  }

  // 3. Generated registry zero-drift check ([OUT-04])
  if (runRegistries) {
    try {
      await generateRegistries({ mode: '--check', root });
    } catch (error) {
      errors.push(String(error?.message || error));
    }
  }

  // 4. Package layer boundary & repository manifest checks ([ARCH-01])
  if (runBoundaries) {
    try {
      const catalog = readCatalog(root);
      const packages = catalog.packages.map(entry => ({
        ...entry,
        manifest: JSON.parse(readFileSync(join(root, entry.directory, 'package.json'), 'utf8')),
      }));
      const policy = JSON.parse(readFileSync(join(root, 'tools/consistency/package-layers.json'), 'utf8'));
      errors.push(...checkBoundaries(packages, policy));
      checkRepository(root, catalog);
    } catch (error) {
      const msg = String(error?.message || error);
      errors.push(msg.startsWith('[') ? msg : `[ARCH-01] config/package-catalog.json: ${msg}`);
    }
  }

  const durationMs = Date.now() - started;
  if (errors.length > 0) {
    for (const err of errors) console.error(err);
    return { ok: false, errors, durationMs };
  }
  const scopeLabel = opts.staged ? `staged (${stagedFiles.length} file(s))` : 'repository';
  console.log(`Fast consistency suite (${scopeLabel}) passed in ${durationMs}ms.`);
  return { ok: true, errors: [], durationMs };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  runVerifyFast(process.argv.slice(2)).then(
    res => { if (!res.ok) process.exitCode = 1; },
    err => { console.error(err.message || err); process.exitCode = 1; }
  );
}
