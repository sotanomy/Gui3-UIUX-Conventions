import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
const [scriptArg, ...scriptArgs] = process.argv.slice(2);

if (!scriptArg) {
  console.error('Usage: node tools/repository/run-python.mjs <script.py> [args...]');
  process.exit(2);
}

const scriptPath = resolve(repoRoot, scriptArg);
if (!existsSync(scriptPath)) {
  console.error('Missing Python script: ' + scriptPath);
  process.exit(2);
}

const candidates = process.platform === 'win32'
  ? [
      ['py', ['-3']],
      ['python', []],
      ['python3', []]
    ]
  : [
      ['python3', []],
      ['python', []]
    ];

function hasUsablePython(cmd, prefixArgs) {
  const probe = spawnSync(cmd, [...prefixArgs, '-c', 'import sys; raise SystemExit(0 if sys.version_info >= (3, 9) else 1)'], {
    stdio: 'ignore',
    windowsHide: true
  });
  return !probe.error && probe.status === 0;
}

const selected = candidates.find(([cmd, prefix]) => hasUsablePython(cmd, prefix));
if (!selected) {
  console.error('Python 3.9+ is required on PATH (tried ' + candidates.map(([c, p]) => [c, ...p].join(' ')).join(', ') + ').');
  process.exit(2);
}

const [pythonCmd, prefixArgs] = selected;
const result = spawnSync(pythonCmd, [...prefixArgs, scriptPath, ...scriptArgs], {
  cwd: process.cwd(),
  stdio: 'inherit',
  windowsHide: true
});

if (result.error) {
  console.error(result.error.message);
  process.exit(2);
}
if (result.signal) {
  console.error('Python verifier terminated by signal ' + result.signal);
  process.exit(2);
}
process.exit(result.status ?? 1);
