import { spawnSync } from 'node:child_process';
import { accessSync, constants, existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { MIN_PYTHON_VERSION, probePython } from './run-python.mjs';

const defaultRepoRoot = fileURLToPath(new URL('../../', import.meta.url));

export const EXIT_CODES = Object.freeze({
  OK: 0,
  MISSING_REQUIRED: 1,
  USAGE_ERROR: 2
});

export const SUPPORTED_VERSIONS = Object.freeze({
  node: '22.13.0',
  npm: '10.0.0',
  git: '2.31.0',
  python: MIN_PYTHON_VERSION
});

export const SEARCH_SECRET_NAMES = Object.freeze([
  'GEMINI_API_KEY',
  'ZILLIZ_TOKEN',
  'ZILLIZ_URI'
]);

const SENSITIVE_ENV_NAMES = Object.freeze([
  ...SEARCH_SECRET_NAMES,
  'GH_TOKEN',
  'GITHUB_TOKEN'
]);

const TOKEN_PATTERNS = [
  /\bgh[pousr]_[A-Za-z0-9_]{16,}\b/g,
  /\bgithub_pat_[A-Za-z0-9_]{16,}\b/g,
  /\bAIza[0-9A-Za-z\-_]{20,}\b/g
];

export function redactSecrets(text, env = process.env) {
  if (typeof text !== 'string' || text.length === 0) return text;
  let scrubbed = text;
  for (const name of SENSITIVE_ENV_NAMES) {
    const raw = env?.[name];
    if (typeof raw !== 'string') continue;
    for (const candidate of new Set([raw, raw.trim()])) {
      if (candidate.length > 0) {
        scrubbed = scrubbed.split(candidate).join('[redacted]');
      }
    }
  }
  for (const pattern of TOKEN_PATTERNS) {
    scrubbed = scrubbed.replace(pattern, '[redacted]');
  }
  return scrubbed;
}

export function parseSemver(text) {
  if (typeof text !== 'string') return null;
  const match = text.match(/(\d+)\.(\d+)\.(\d+)/);
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

export function compareVersions(actual, minimum) {
  const left = Array.isArray(actual) ? actual : parseSemver(actual);
  const right = Array.isArray(minimum) ? minimum : parseSemver(minimum);
  if (!left || !right) return -1;
  for (let i = 0; i < 3; i += 1) {
    if (left[i] !== right[i]) return left[i] > right[i] ? 1 : -1;
  }
  return 0;
}

function isFile(filePath) {
  try {
    return existsSync(filePath) && statSync(filePath).isFile();
  } catch {
    return false;
  }
}

function isExecutable(filePath, platform) {
  if (!isFile(filePath)) return false;
  if (platform === 'win32') return true;
  try {
    accessSync(filePath, constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

function getPathString(env) {
  if (!env) return '';
  if (typeof env.PATH === 'string') return env.PATH;
  if (typeof env.Path === 'string') return env.Path;
  for (const [key, value] of Object.entries(env)) {
    if (key.toUpperCase() === 'PATH' && typeof value === 'string') return value;
  }
  return '';
}

function getPathExtensions(env) {
  const raw = env?.PATHEXT ?? env?.Pathext ?? '.COM;.EXE;.BAT;.CMD';
  return raw.split(';').filter(Boolean);
}

export function resolveOnPath(command, env = process.env, platform = process.platform) {
  const separator = platform === 'win32' ? ';' : ':';
  const directories = getPathString(env).split(separator).filter(Boolean);
  const hasExtension = platform === 'win32' && /\.[A-Za-z0-9]+$/.test(command);
  const extensions = platform === 'win32'
    ? (hasExtension ? [''] : ['', ...getPathExtensions(env)])
    : [''];

  for (const rawDir of directories) {
    const dir = rawDir.replace(/^"+|"+$/g, '');
    if (!dir) continue;
    for (const ext of extensions) {
      const candidate = join(dir, command + ext);
      if (isExecutable(candidate, platform)) return candidate;
      if (ext && isExecutable(join(dir, command + ext.toLowerCase()), platform)) {
        return join(dir, command + ext.toLowerCase());
      }
    }
  }
  return null;
}

function runProcess(command, args, {
  cwd = defaultRepoRoot,
  env = process.env,
  platform = process.platform,
  spawn = spawnSync,
  input,
  timeout = 5000
} = {}) {
  const baseOptions = {
    cwd,
    env,
    encoding: 'utf8',
    input,
    stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', 'pipe'],
    timeout,
    windowsHide: true
  };

  if (platform === 'win32' && /\.(cmd|bat)$/i.test(command)) {
    const comspec = env?.ComSpec || env?.COMSPEC || 'cmd.exe';
    const quoted = ['"' + command + '"', ...args.map(arg => (/[\s"&|<>^()]/.test(arg) ? '"' + arg.replace(/"/g, '""') + '"' : arg))].join(' ');
    return spawn(comspec, ['/d', '/s', '/c', '"' + quoted + '"'], {
      ...baseOptions,
      windowsVerbatimArguments: true
    });
  }

  return spawn(command, args, baseOptions);
}

function firstVersionString(output) {
  if (typeof output !== 'string') return null;
  const match = output.match(/\d+\.\d+\.\d+/);
  return match ? match[0] : null;
}

function checkNode({ nodeVersion = process.versions.node } = {}) {
  const parsed = parseSemver(nodeVersion);
  const versionOk = Boolean(parsed && compareVersions(parsed, SUPPORTED_VERSIONS.node) >= 0);
  let capabilityOk = false;
  if (versionOk) {
    try {
      capabilityOk = typeof structuredClone === 'function' && Boolean(import.meta.resolve('node:test'));
    } catch {
      capabilityOk = false;
    }
  }
  const ok = versionOk && capabilityOk;
  return {
    id: 'node',
    label: 'Node.js',
    required: true,
    minimum: '>=' + SUPPORTED_VERSIONS.node,
    present: Boolean(parsed),
    capable: capabilityOk,
    ok,
    status: ok ? 'ok' : 'fail',
    version: nodeVersion ? nodeVersion.replace(/^v/, '') : null,
    summary: ok
      ? `v${nodeVersion.replace(/^v/, '')} (meets >=${SUPPORTED_VERSIONS.node}; node:test ready)`
      : `found ${nodeVersion || 'unknown'}; requires Node.js >=${SUPPORTED_VERSIONS.node} with node:test`,
    remediation: ok ? null : `Install Node.js >=${SUPPORTED_VERSIONS.node} and place node on PATH.`
  };
}

function checkNpm({
  cwd = defaultRepoRoot,
  env = process.env,
  platform = process.platform,
  execPath = process.execPath,
  spawn = spawnSync
} = {}) {
  const useCustomSpawn = spawn !== spawnSync;
  const resolvedNpm = useCustomSpawn ? 'npm' : resolveOnPath('npm', env, platform);
  if (!resolvedNpm) {
    return {
      id: 'npm',
      label: 'npm',
      required: true,
      minimum: '>=' + SUPPORTED_VERSIONS.npm,
      present: false,
      capable: false,
      ok: false,
      status: 'fail',
      version: null,
      summary: `not found on PATH (requires npm >=${SUPPORTED_VERSIONS.npm})`,
      remediation: `Install npm >=${SUPPORTED_VERSIONS.npm} (bundled with Node.js >=${SUPPORTED_VERSIONS.node}) and add it to PATH.`
    };
  }

  let versionProbe;
  if (!useCustomSpawn) {
    const adjacentCli = join(dirname(resolvedNpm), 'node_modules', 'npm', 'bin', 'npm-cli.js');
    const execCli = typeof env?.npm_execpath === 'string' && isFile(env.npm_execpath)
      ? env.npm_execpath
      : (isFile(adjacentCli) ? adjacentCli : null);
    versionProbe = execCli
      ? runProcess(execPath, [execCli, '--version'], { cwd, env, platform, spawn })
      : runProcess(resolvedNpm, ['--version'], { cwd, env, platform, spawn });
  } else {
    versionProbe = runProcess('npm', ['--version'], { cwd, env, platform, spawn });
  }

  const version = !versionProbe.error && versionProbe.status === 0
    ? firstVersionString(versionProbe.stdout)
    : null;
  const present = Boolean(version);
  const capable = Boolean(version && compareVersions(version, SUPPORTED_VERSIONS.npm) >= 0);

  const npm12Plus = Boolean(version && compareVersions(version, '12.0.0') >= 0);

  return {
    id: 'npm',
    label: 'npm',
    required: true,
    minimum: '>=' + SUPPORTED_VERSIONS.npm,
    present,
    capable,
    ok: present && capable,
    status: present && capable ? 'ok' : 'fail',
    version,
    summary: present && capable
      ? (npm12Plus
        ? `${version} (meets >=${SUPPORTED_VERSIONS.npm} for root checks and npm pack; note: gui3-tokens check:pack expects npm 10-11 pack --json array)`
        : `${version} (meets >=${SUPPORTED_VERSIONS.npm}; offline scripts, npm pack and check:pack ready)`)
      : present
        ? `found ${version}; requires npm >=${SUPPORTED_VERSIONS.npm}`
        : `unable to run npm --version (requires npm >=${SUPPORTED_VERSIONS.npm})`,
    remediation: present && capable
      ? null
      : `Ensure a working npm >=${SUPPORTED_VERSIONS.npm} CLI is on PATH.`
  };
}

function checkGit({
  cwd = defaultRepoRoot,
  env = process.env,
  platform = process.platform,
  spawn = spawnSync
} = {}) {
  const resolvedGit = spawn === spawnSync ? (resolveOnPath('git', env, platform) ?? null) : 'git';
  if (!resolvedGit) {
    return {
      id: 'git',
      label: 'Git',
      required: true,
      minimum: '>=' + SUPPORTED_VERSIONS.git,
      present: false,
      capable: false,
      ok: false,
      status: 'fail',
      version: null,
      summary: `not found on PATH (requires Git >=${SUPPORTED_VERSIONS.git})`,
      remediation: `Install Git >=${SUPPORTED_VERSIONS.git} and add git to PATH.`
    };
  }

  const versionRes = runProcess(resolvedGit, ['--version'], { cwd, env, platform, spawn });
  const version = !versionRes.error && versionRes.status === 0
    ? firstVersionString(versionRes.stdout)
    : null;
  const present = Boolean(version);
  const versionOk = Boolean(version && compareVersions(version, SUPPORTED_VERSIONS.git) >= 0);

  let plumbingOk = false;
  if (versionOk) {
    const hashProbe = runProcess(resolvedGit, ['hash-object', '-t', 'blob', '--stdin'], {
      cwd,
      env,
      platform,
      spawn,
      input: ''
    });
    plumbingOk = !hashProbe.error && hashProbe.status === 0 &&
      Boolean(hashProbe.stdout && hashProbe.stdout.trim().length >= 40);
  }

  const ok = present && versionOk && plumbingOk;
  return {
    id: 'git',
    label: 'Git',
    required: true,
    minimum: '>=' + SUPPORTED_VERSIONS.git,
    present,
    capable: versionOk && plumbingOk,
    ok,
    status: ok ? 'ok' : 'fail',
    version,
    summary: ok
      ? `${version} (meets >=${SUPPORTED_VERSIONS.git}; bundle and object plumbing ready)`
      : present && !versionOk
        ? `found ${version}; requires Git >=${SUPPORTED_VERSIONS.git}`
        : present
          ? `found ${version}, but git object plumbing probe failed`
          : `not found on PATH (requires Git >=${SUPPORTED_VERSIONS.git})`,
    remediation: ok
      ? null
      : `Install Git >=${SUPPORTED_VERSIONS.git} so partial clones and bundle verifier fixtures can run.`,
    executable: resolvedGit
  };
}

function checkPython({
  env = process.env,
  platform = process.platform,
  spawn = spawnSync
} = {}) {
  const py = probePython({ platform, env, spawn });
  const present = Boolean(py.version);
  const capable = Boolean(py.ok && py.stdlib);
  const launcherHint = platform === 'win32' ? 'py -3 or python' : 'python3';
  return {
    id: 'python',
    label: 'Python',
    required: true,
    minimum: '>=' + SUPPORTED_VERSIONS.python,
    present,
    capable,
    ok: py.ok,
    status: py.ok ? 'ok' : 'fail',
    version: py.version,
    launcher: py.label,
    command: py.command,
    prefixArgs: py.prefixArgs,
    summary: py.ok
      ? `${py.version} via ${py.label} (meets >=${SUPPORTED_VERSIONS.python}; stdlib archive and unittest ready)`
      : redactSecrets(py.reason, env),
    remediation: py.ok
      ? null
      : `Install Python >=${SUPPORTED_VERSIONS.python} and expose ${launcherHint} on PATH.`
  };
}

function checkWorkspace({
  repoRoot = defaultRepoRoot,
  gitCheck,
  env = process.env,
  platform = process.platform,
  spawn = spawnSync
} = {}) {
  const catalogPath = join(repoRoot, 'config', 'package-catalog.json');
  const tokensManifestPath = join(repoRoot, 'packages', 'gui3-tokens', 'package.json');
  const present = isFile(catalogPath) && isFile(tokensManifestPath);
  if (!present) {
    return {
      id: 'workspace',
      label: 'GUI3 workspace',
      required: true,
      minimum: 'catalog + packages',
      present: false,
      capable: false,
      ok: false,
      status: 'fail',
      version: null,
      summary: 'missing config/package-catalog.json or packages/gui3-tokens/package.json',
      remediation: 'Run npm run doctor from a complete GUI3 repository checkout or extracted source ZIP.'
    };
  }

  let catalog;
  try {
    catalog = JSON.parse(readFileSync(catalogPath, 'utf8'));
  } catch (error) {
    return {
      id: 'workspace',
      label: 'GUI3 workspace',
      required: true,
      minimum: 'catalog + packages',
      present: true,
      capable: false,
      ok: false,
      status: 'fail',
      version: null,
      summary: 'invalid config/package-catalog.json: ' + redactSecrets(error.message, env),
      remediation: 'Restore config/package-catalog.json from the repository checkout or release archive.'
    };
  }

  const count = Array.isArray(catalog?.packages) ? catalog.packages.length : 0;
  const baseline = typeof catalog?.baseline === 'string' ? catalog.baseline : 'unknown';
  const capable = count > 0;

  const hasGitMetadata = existsSync(join(repoRoot, '.git'));
  let treeDetail = hasGitMetadata
    ? 'git metadata present'
    : 'extracted source tree (no .git metadata)';
  if (gitCheck?.ok && gitCheck.executable) {
    const inside = runProcess(gitCheck.executable, ['-C', repoRoot, 'rev-parse', '--is-inside-work-tree'], {
      cwd: repoRoot,
      env,
      platform,
      spawn
    });
    if (!inside.error && inside.status === 0 && inside.stdout.trim() === 'true') {
      const head = runProcess(gitCheck.executable, ['-C', repoRoot, 'rev-parse', '--short=12', 'HEAD'], {
        cwd: repoRoot,
        env,
        platform,
        spawn
      });
      const status = runProcess(gitCheck.executable, ['-C', repoRoot, 'status', '--porcelain'], {
        cwd: repoRoot,
        env,
        platform,
        spawn
      });
      const sha = !head.error && head.status === 0 ? head.stdout.trim() : 'unborn';
      const dirtyLines = !status.error && status.status === 0 && status.stdout.trim()
        ? status.stdout.trim().split(/\r?\n/).length
        : 0;
      treeDetail = dirtyLines === 0
        ? `git worktree at ${sha} (clean)`
        : `git worktree at ${sha} (${dirtyLines} modified/untracked path${dirtyLines === 1 ? '' : 's'})`;
    } else if (hasGitMetadata && /dubious ownership/i.test(inside.stderr || '')) {
      treeDetail = 'git metadata present (configure safe.directory to inspect worktree status)';
    }
  }

  return {
    id: 'workspace',
    label: 'GUI3 workspace',
    required: true,
    minimum: 'catalog + packages',
    present: true,
    capable,
    ok: capable,
    status: capable ? 'ok' : 'fail',
    version: baseline,
    summary: capable
      ? `${count} catalogued packages (baseline ${baseline}); ${treeDetail}`
      : 'config/package-catalog.json lists zero packages',
    remediation: capable ? null : 'Restore config/package-catalog.json from main or the release archive.'
  };
}

function checkIndexTools({
  pythonCheck,
  cwd = defaultRepoRoot,
  env = process.env,
  platform = process.platform,
  spawn = spawnSync
} = {}) {
  let pythonDepsReady = false;
  if (pythonCheck?.ok && pythonCheck.command) {
    const depProbe = runProcess(
      pythonCheck.command,
      [...(pythonCheck.prefixArgs || []), '-c', 'import google.genai, pymilvus'],
      { cwd, env, platform, spawn }
    );
    pythonDepsReady = !depProbe.error && depProbe.status === 0;
  }

  const resolvedUv = spawn === spawnSync ? resolveOnPath('uv', env, platform) : 'uv';
  let uvVersion = null;
  if (resolvedUv) {
    const uvRes = runProcess(resolvedUv, ['--version'], { cwd, env, platform, spawn });
    if (!uvRes.error && uvRes.status === 0) {
      uvVersion = firstVersionString(uvRes.stdout);
    }
  }

  const present = pythonDepsReady || Boolean(uvVersion);
  const capable = present && Boolean(pythonCheck?.ok);
  let summary;
  if (pythonDepsReady && uvVersion) {
    summary = `pymilvus + google-genai installed in ${pythonCheck.launcher}; uv ${uvVersion} also available`;
  } else if (pythonDepsReady) {
    summary = `pymilvus + google-genai installed in ${pythonCheck.launcher}; full tests/ suite ready`;
  } else if (uvVersion && pythonCheck?.ok) {
    summary = `uv ${uvVersion} available (run index suite via uv run --with pymilvus --with google-genai python3 -m unittest discover -s tests)`;
  } else {
    summary = 'uv and pymilvus/google-genai not installed; offline checks and test_iteration_records.py still run';
  }

  return {
    id: 'index-tests',
    label: 'Index & RAG test runner',
    required: false,
    minimum: 'uv or pymilvus + google-genai',
    present,
    capable,
    ok: true,
    status: capable ? 'ready' : 'optional',
    version: uvVersion,
    summary
  };
}

function checkGitHubCli({
  cwd = defaultRepoRoot,
  env = process.env,
  platform = process.platform,
  spawn = spawnSync
} = {}) {
  const resolvedGh = spawn === spawnSync ? resolveOnPath('gh', env, platform) : 'gh';
  if (!resolvedGh) {
    return {
      id: 'github-cli',
      label: 'GitHub CLI (gh)',
      required: false,
      minimum: 'authenticated gh',
      present: false,
      capable: false,
      ok: true,
      status: 'optional',
      version: null,
      authenticated: false,
      summary: 'not installed; offline checks work, install and authenticate gh for hosted code search and GitHub Releases'
    };
  }

  const verRes = runProcess(resolvedGh, ['--version'], { cwd, env, platform, spawn });
  const version = !verRes.error && verRes.status === 0 ? firstVersionString(verRes.stdout) : null;
  if (!version) {
    return {
      id: 'github-cli',
      label: 'GitHub CLI (gh)',
      required: false,
      minimum: 'authenticated gh',
      present: false,
      capable: false,
      ok: true,
      status: 'optional',
      version: null,
      authenticated: false,
      summary: 'gh binary did not report a version; offline checks remain available'
    };
  }

  const authEnv = { ...env, GH_PROMPT_DISABLED: '1' };
  const authRes = runProcess(resolvedGh, ['auth', 'status', '--hostname', 'github.com'], {
    cwd,
    env: authEnv,
    platform,
    spawn,
    timeout: 5000
  });
  const authenticated = !authRes.error && authRes.status === 0;

  return {
    id: 'github-cli',
    label: 'GitHub CLI (gh)',
    required: false,
    minimum: 'authenticated gh',
    present: true,
    capable: authenticated,
    ok: true,
    status: authenticated ? 'ready' : 'optional',
    version,
    authenticated,
    summary: authenticated
      ? `${version} authenticated for github.com; hosted search workflow and GitHub Release checks available`
      : `${version} installed (not authenticated for github.com); offline checks work, authenticate gh for hosted search`
  };
}

function checkSearchBindings({ env = process.env, ghCheck } = {}) {
  const configured = [];
  const missing = [];
  for (const name of SEARCH_SECRET_NAMES) {
    if (typeof env?.[name] === 'string' && env[name].trim().length > 0) {
      configured.push(name);
    } else {
      missing.push(name);
    }
  }

  if (configured.length === SEARCH_SECRET_NAMES.length) {
    const httpsUri = /^https:\/\/\S+/i.test(env.ZILLIZ_URI.trim());
    return {
      id: 'search-bindings',
      label: 'Direct search bindings',
      required: false,
      minimum: SEARCH_SECRET_NAMES.join(', '),
      present: true,
      capable: httpsUri,
      ok: true,
      status: httpsUri ? 'ready' : 'warn',
      version: `${configured.length}/${SEARCH_SECRET_NAMES.length}`,
      configured,
      missing,
      summary: httpsUri
        ? `3/3 direct service variables set (${configured.join(', ')}; values redacted)`
        : '3/3 variables set, but ZILLIZ_URI is not an https:// endpoint (values redacted); offline checks unaffected'
    };
  }

  if (configured.length > 0) {
    return {
      id: 'search-bindings',
      label: 'Direct search bindings',
      required: false,
      minimum: SEARCH_SECRET_NAMES.join(', '),
      present: true,
      capable: false,
      ok: true,
      status: 'warn',
      version: `${configured.length}/${SEARCH_SECRET_NAMES.length}`,
      configured,
      missing,
      summary: `partial direct bindings (set: ${configured.join(', ')}; missing: ${missing.join(', ')}); set all 3 for direct search or unset all 3 for hosted gh fallback`
    };
  }

  const hostedNote = ghCheck?.capable
    ? 'scripts/rag_search.py can use hosted GitHub search via authenticated gh'
    : 'offline work is unaffected';
  return {
    id: 'search-bindings',
    label: 'Direct search bindings',
    required: false,
    minimum: SEARCH_SECRET_NAMES.join(', '),
    present: false,
    capable: false,
    ok: true,
    status: 'optional',
    version: `0/${SEARCH_SECRET_NAMES.length}`,
    configured,
    missing,
    summary: `0/3 direct service variables set; ${hostedNote}`
  };
}

function checkReleaseTools({
  repoRoot = defaultRepoRoot,
  gitCheck,
  pythonCheck,
  ghCheck
} = {}) {
  const scriptsPresent = [
    join(repoRoot, 'tools', 'repository', 'verify-release.py'),
    join(repoRoot, 'tools', 'repository', 'export-release.py'),
    join(repoRoot, 'tools', 'repository', 'github-release.py')
  ].every(isFile);

  const localReady = scriptsPresent && Boolean(gitCheck?.ok && pythonCheck?.ok);
  const remoteReady = localReady && Boolean(ghCheck?.capable);

  let summary;
  if (remoteReady) {
    summary = 'offline verify/export ready (npm run verify:release); GitHub Release verify/stage ready via authenticated gh';
  } else if (localReady) {
    summary = 'offline verify/export ready (npm run verify:release); authenticate gh for GitHub Release verify/stage';
  } else if (!scriptsPresent) {
    summary = 'release helper scripts missing under tools/repository/';
  } else {
    summary = `local release export and verification require Git >=${SUPPORTED_VERSIONS.git} and Python >=${SUPPORTED_VERSIONS.python}`;
  }

  return {
    id: 'release-tools',
    label: 'Release verification & staging',
    required: false,
    minimum: 'verify-release.py + optional gh',
    present: scriptsPresent,
    capable: localReady,
    remoteCapable: remoteReady,
    ok: true,
    status: remoteReady ? 'ready' : 'optional',
    version: null,
    summary
  };
}

function sanitizeReportValue(value, env) {
  if (typeof value === 'string') return redactSecrets(value, env);
  if (Array.isArray(value)) return value.map(item => sanitizeReportValue(item, env));
  if (value && typeof value === 'object') {
    const copy = {};
    for (const [k, v] of Object.entries(value)) {
      if (k === 'executable') continue;
      copy[k] = sanitizeReportValue(v, env);
    }
    return copy;
  }
  return value;
}

export function runDoctor(options = {}) {
  const repoRoot = options.repoRoot ?? defaultRepoRoot;
  const env = options.env ?? process.env;
  const platform = options.platform ?? process.platform;
  const arch = options.arch ?? process.arch;
  const spawn = options.spawn ?? spawnSync;

  const nodeCheck = checkNode({ nodeVersion: options.nodeVersion ?? process.versions.node });
  const npmCheck = checkNpm({ cwd: repoRoot, env, platform, execPath: options.execPath ?? process.execPath, spawn });
  const gitCheck = checkGit({ cwd: repoRoot, env, platform, spawn });
  const pythonCheck = checkPython({ env, platform, spawn });
  const workspaceCheck = checkWorkspace({ repoRoot, gitCheck, env, platform, spawn });

  const indexCheck = checkIndexTools({ pythonCheck, cwd: repoRoot, env, platform, spawn });
  const ghCheck = checkGitHubCli({ cwd: repoRoot, env, platform, spawn });
  const searchBindingsCheck = checkSearchBindings({ env, ghCheck });
  const releaseCheck = checkReleaseTools({ repoRoot, gitCheck, pythonCheck, ghCheck });

  const required = [nodeCheck, npmCheck, gitCheck, pythonCheck, workspaceCheck].map(item => sanitizeReportValue(item, env));
  const optional = [indexCheck, ghCheck, searchBindingsCheck, releaseCheck].map(item => sanitizeReportValue(item, env));
  const ok = required.every(item => item.ok);

  return {
    schemaVersion: 1,
    ok,
    exitCode: ok ? EXIT_CODES.OK : EXIT_CODES.MISSING_REQUIRED,
    platform,
    arch,
    supportedVersions: { ...SUPPORTED_VERSIONS },
    required,
    optional
  };
}

export function formatDoctorReport(report) {
  const lines = [
    `GUI3 repository doctor · ${report.platform}/${report.arch}`,
    '',
    'Required for checkout, offline checks and Tokens build:'
  ];

  for (const item of report.required) {
    const badge = item.ok ? '[ok]' : '[fail]';
    lines.push(`  ${badge.padEnd(10)} ${item.label.padEnd(18)} ${item.summary}`);
    if (!item.ok && item.remediation) {
      lines.push(`             Action: ${item.remediation}`);
    }
  }

  lines.push('');
  lines.push('Optional for index tests, hosted GitHub search and release work:');
  for (const item of report.optional) {
    const badge = `[${item.status}]`;
    lines.push(`  ${badge.padEnd(10)} ${item.label.padEnd(30)} ${item.summary}`);
  }

  lines.push('');
  if (report.ok) {
    lines.push('Result: READY for offline GUI3 work (exit 0).');
    lines.push('Next: npm run packages · npm test · npm --prefix packages/gui3-tokens run build');
  } else {
    const failed = report.required.filter(item => !item.ok).map(item => item.label).join(', ');
    lines.push(`Result: MISSING REQUIRED PREREQUISITES (${failed}) (exit ${report.exitCode}).`);
  }
  return lines.join('\n');
}

export function formatDoctorHelp() {
  return [
    'Usage: npm run doctor [-- --json | --help]',
    '',
    'Checks cross-platform prerequisites for GUI3 offline development and optional services.',
    '',
    'Supported required floors:',
    `  Node.js   >=${SUPPORTED_VERSIONS.node}`,
    `  npm       >=${SUPPORTED_VERSIONS.npm}`,
    `  Git       >=${SUPPORTED_VERSIONS.git}`,
    `  Python    >=${SUPPORTED_VERSIONS.python} (py -3, python or python3)`,
    '',
    'Exit codes:',
    `  ${EXIT_CODES.OK}  All required checkout and offline test prerequisites passed (missing optional tools allowed)`,
    `  ${EXIT_CODES.MISSING_REQUIRED}  One or more required prerequisites or repository checks failed`,
    `  ${EXIT_CODES.USAGE_ERROR}  Invalid command-line argument`
  ].join('\n');
}

export function runDoctorCli(argv = process.argv.slice(2), options = {}) {
  const stdout = options.stdout ?? (line => console.log(line));
  const stderr = options.stderr ?? (line => console.error(line));
  let jsonMode = false;

  for (const arg of argv) {
    if (arg === '--json') {
      jsonMode = true;
    } else if (arg === '--help' || arg === '-h') {
      stdout(formatDoctorHelp());
      return EXIT_CODES.OK;
    } else {
      stderr(`Unknown option: ${redactSecrets(String(arg), options.env ?? process.env)}`);
      stderr('Usage: npm run doctor [-- --json | --help]');
      return EXIT_CODES.USAGE_ERROR;
    }
  }

  const report = runDoctor(options);
  if (jsonMode) {
    stdout(JSON.stringify(report, null, 2));
  } else {
    stdout(formatDoctorReport(report));
  }
  return report.exitCode;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  process.exitCode = runDoctorCli();
}
