import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));

export const MIN_PYTHON_VERSION = '3.9.0';

const PYTHON_PROBE_SNIPPET = [
  'import json, sys',
  'v = sys.version_info[:3]',
  'usable = v >= (3, 9, 0)',
  'stdlib = False',
  'if usable:',
  '    import hashlib, sqlite3, tarfile, unittest, zipfile',
  '    stdlib = True',
  'print(json.dumps({"version": ".".join(map(str, v)), "usable": usable, "stdlib": stdlib, "executable": sys.executable}))'
].join('\n');

export function pythonCandidates(platform = process.platform) {
  return platform === 'win32'
    ? [
        ['py', ['-3']],
        ['python', []],
        ['python3', []]
      ]
    : [
        ['python3', []],
        ['python', []]
      ];
}

export function formatPythonCandidate([cmd, prefixArgs]) {
  return [cmd, ...prefixArgs].join(' ');
}

export function probePython({ platform = process.platform, env = process.env, spawn = spawnSync } = {}) {
  const candidates = pythonCandidates(platform);
  const tried = candidates.map(formatPythonCandidate);
  let unsupported = null;

  for (const [command, prefixArgs] of candidates) {
    const label = formatPythonCandidate([command, prefixArgs]);
    const probe = spawn(command, [...prefixArgs, '-c', PYTHON_PROBE_SNIPPET], {
      env,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 5000,
      windowsHide: true
    });
    if (probe.error || probe.status !== 0 || !probe.stdout) continue;

    let info;
    try {
      info = JSON.parse(probe.stdout.trim());
    } catch {
      continue;
    }
    if (!info || typeof info.version !== 'string') continue;

    if (info.usable && info.stdlib) {
      return {
        ok: true,
        command,
        prefixArgs,
        label,
        version: info.version,
        executable: info.executable || command,
        stdlib: true,
        tried
      };
    }
    if (!unsupported) {
      unsupported = {
        command,
        prefixArgs,
        label,
        version: info.version,
        executable: info.executable || command,
        stdlib: Boolean(info.stdlib)
      };
    }
  }

  if (unsupported) {
    return {
      ok: false,
      ...unsupported,
      tried,
      reason: `Python ${MIN_PYTHON_VERSION}+ is required; found ${unsupported.version} via ${unsupported.label}`
    };
  }

  return {
    ok: false,
    command: null,
    prefixArgs: [],
    label: null,
    version: null,
    executable: null,
    stdlib: false,
    tried,
    reason: `Python ${MIN_PYTHON_VERSION}+ is required on PATH (tried ${tried.join(', ')})`
  };
}

export function runPythonCli(argv = process.argv.slice(2), options = {}) {
  const [scriptArg, ...scriptArgs] = argv;
  if (!scriptArg) {
    console.error('Usage: node tools/repository/run-python.mjs <script.py> [args...]');
    return 2;
  }

  const root = options.repoRoot ?? repoRoot;
  const scriptPath = resolve(root, scriptArg);
  if (!existsSync(scriptPath)) {
    console.error('Missing Python script: ' + scriptPath);
    return 2;
  }

  const selected = probePython(options);
  if (!selected.ok) {
    console.error(selected.reason + '.');
    return 2;
  }

  const spawn = options.spawn ?? spawnSync;
  const result = spawn(selected.command, [...selected.prefixArgs, scriptPath, ...scriptArgs], {
    cwd: options.cwd ?? process.cwd(),
    env: options.env ?? process.env,
    stdio: options.stdio ?? 'inherit',
    windowsHide: true
  });

  if (result.error) {
    console.error(result.error.message);
    return 2;
  }
  if (result.signal) {
    console.error('Python verifier terminated by signal ' + result.signal);
    return 2;
  }
  return result.status ?? 1;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  process.exit(runPythonCli());
}
