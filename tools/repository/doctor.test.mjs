import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  EXIT_CODES,
  SUPPORTED_VERSIONS,
  compareVersions,
  formatDoctorReport,
  parseSemver,
  redactSecrets,
  runDoctor,
  runDoctorCli
} from './doctor.mjs';
import { probePython, pythonCandidates } from './run-python.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const doctorScript = join(root, 'tools', 'repository', 'doctor.mjs');

function tempDir(t) {
  const folder = mkdtempSync(join(tmpdir(), 'gui3-doctor-test-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  return folder;
}

function cleanEnv(overrides = {}) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  for (const name of ['GEMINI_API_KEY', 'ZILLIZ_TOKEN', 'ZILLIZ_URI', 'GH_TOKEN', 'GITHUB_TOKEN']) {
    delete env[name];
  }
  for (const [key, value] of Object.entries(overrides)) {
    if (key.toUpperCase() === 'PATH') {
      for (const existing of Object.keys(env)) {
        if (existing.toUpperCase() === 'PATH') delete env[existing];
      }
    }
    if (value === undefined) {
      delete env[key];
    } else {
      env[key] = value;
    }
  }
  return env;
}

function mockHealthySpawn({
  npmVersion = '10.9.2',
  gitVersion = 'git version 2.47.1',
  pythonVersion = '3.12.8',
  pythonLauncher = 'python3',
  uvVersion = null,
  ghVersion = null,
  ghAuthenticated = false,
  ragImports = false,
  insideGit = true,
  headSha = '7ad01cef3a64'
} = {}) {
  return (command, args = []) => {
    const joined = [command, ...args].join(' ');
    if (command === 'npm' && args[0] === '--version') {
      return { status: 0, stdout: npmVersion + '\n', stderr: '' };
    }
    if (command === 'git' && args[0] === '--version') {
      return { status: 0, stdout: gitVersion + '\n', stderr: '' };
    }
    if (command === 'git' && args[0] === 'hash-object') {
      return { status: 0, stdout: 'e69de29bb2d1d6434b8b29ae775ad8c2e48c5391\n', stderr: '' };
    }
    if (command === 'git' && joined.includes('rev-parse --is-inside-work-tree')) {
      return insideGit
        ? { status: 0, stdout: 'true\n', stderr: '' }
        : { status: 128, stdout: '', stderr: 'fatal: not a git repository\n' };
    }
    if (command === 'git' && joined.includes('rev-parse --short=12 HEAD')) {
      return { status: 0, stdout: headSha + '\n', stderr: '' };
    }
    if (command === 'git' && joined.includes('status --porcelain')) {
      return { status: 0, stdout: '', stderr: '' };
    }
    if (command === pythonLauncher && args.includes('-c') && args.some(a => a.includes('sys.version_info'))) {
      const [maj, min] = pythonVersion.split('.').map(Number);
      const usable = maj > 3 || (maj === 3 && min >= 9);
      return {
        status: 0,
        stdout: JSON.stringify({
          version: pythonVersion,
          usable,
          stdlib: usable,
          executable: `/mock/${pythonLauncher}`
        }) + '\n',
        stderr: ''
      };
    }
    if (command === pythonLauncher && args.includes('-c') && args.some(a => a.includes('pymilvus'))) {
      return ragImports
        ? { status: 0, stdout: '', stderr: '' }
        : { status: 1, stdout: '', stderr: 'ModuleNotFoundError\n' };
    }
    if (command === 'uv' && args[0] === '--version') {
      return uvVersion
        ? { status: 0, stdout: `uv ${uvVersion}\n`, stderr: '' }
        : { error: Object.assign(new Error('ENOENT'), { code: 'ENOENT' }), status: null, stdout: '', stderr: '' };
    }
    if (command === 'gh' && args[0] === '--version') {
      return ghVersion
        ? { status: 0, stdout: `gh version ${ghVersion}\n`, stderr: '' }
        : { error: Object.assign(new Error('ENOENT'), { code: 'ENOENT' }), status: null, stdout: '', stderr: '' };
    }
    if (command === 'gh' && args[0] === 'auth') {
      return ghAuthenticated
        ? { status: 0, stdout: 'Logged in to github.com\n', stderr: '' }
        : { status: 1, stdout: '', stderr: 'You are not logged into any GitHub hosts.\n' };
    }
    return { error: Object.assign(new Error('ENOENT'), { code: 'ENOENT' }), status: null, stdout: '', stderr: '' };
  };
}

test('live checkout passes doctor without optional search bindings and reports JSON and text cleanly', () => {
  const env = cleanEnv();
  const textRun = spawnSync(process.execPath, [doctorScript], {
    cwd: root,
    encoding: 'utf8',
    env
  });
  assert.ifError(textRun.error);
  assert.equal(textRun.status, EXIT_CODES.OK, textRun.stdout + textRun.stderr);
  assert.match(textRun.stdout, /GUI3 repository doctor/);
  assert.match(textRun.stdout, /0\/3 direct service variables set/);
  assert.match(textRun.stdout, /READY for offline GUI3 work \(exit 0\)/);

  const jsonRun = spawnSync(process.execPath, [doctorScript, '--json'], {
    cwd: root,
    encoding: 'utf8',
    env
  });
  assert.ifError(jsonRun.error);
  assert.equal(jsonRun.status, EXIT_CODES.OK, jsonRun.stdout + jsonRun.stderr);
  const parsed = JSON.parse(jsonRun.stdout);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.exitCode, EXIT_CODES.OK);
  assert.deepEqual(
    parsed.required.map(item => [item.id, item.ok]),
    [
      ['node', true],
      ['npm', true],
      ['git', true],
      ['python', true],
      ['workspace', true]
    ]
  );
  const bindings = parsed.optional.find(item => item.id === 'search-bindings');
  assert.equal(bindings.status, 'optional');
  assert.equal(bindings.present, false);
});

test('missing required tools on PATH return exit code 1 with actionable remediation', t => {
  const emptyBin = tempDir(t);
  const env = cleanEnv({ PATH: emptyBin, npm_execpath: undefined });
  const res = spawnSync(process.execPath, [doctorScript], {
    cwd: root,
    encoding: 'utf8',
    env
  });
  assert.ifError(res.error);
  assert.equal(res.status, EXIT_CODES.MISSING_REQUIRED, res.stdout + res.stderr);
  assert.match(res.stdout, /\[fail\]\s+npm/);
  assert.match(res.stdout, /\[fail\]\s+Git/);
  assert.match(res.stdout, /\[fail\]\s+Python/);
  assert.match(res.stdout, /MISSING REQUIRED PREREQUISITES/);

  const badArg = spawnSync(process.execPath, [doctorScript, '--not-a-flag'], {
    cwd: root,
    encoding: 'utf8',
    env: cleanEnv()
  });
  assert.equal(badArg.status, EXIT_CODES.USAGE_ERROR);
});

test('never leaks credential values in text, JSON or CLI error output', () => {
  const canaries = {
    GEMINI_API_KEY: 'AIzaSyCanarySecretKeyValueForDoctorTest9999',
    ZILLIZ_TOKEN: 'zilliz_canary_token_987654321_secret',
    ZILLIZ_URI: 'https://in03-canary-cluster-id.serverless.gcp-us-west1.cloud.zilliz.com',
    GH_TOKEN: 'ghp_CanaryGitHubPersonalToken1234567890ABCD',
    GITHUB_TOKEN: 'ghs_CanaryActionsInstallationToken9876543210'
  };
  const env = cleanEnv(canaries);

  for (const args of [[], ['--json'], ['--bad=' + canaries.ZILLIZ_TOKEN]]) {
    const out = [];
    const err = [];
    const code = runDoctorCli(args, {
      repoRoot: root,
      env,
      platform: 'linux',
      nodeVersion: '22.16.0',
      spawn: mockHealthySpawn({ uvVersion: '0.13.9', ghVersion: '2.103.0', ghAuthenticated: true }),
      stdout: line => out.push(line),
      stderr: line => err.push(line)
    });
    if (args.length && args[0].startsWith('--bad=')) {
      assert.equal(code, EXIT_CODES.USAGE_ERROR);
    } else {
      assert.equal(code, EXIT_CODES.OK);
    }
    const combined = out.join('\n') + '\n' + err.join('\n');
    for (const secret of Object.values(canaries)) {
      assert.equal(combined.includes(secret), false, `secret value leaked for args ${args.join(' ')}`);
    }
  }

  // Partial bindings warn by variable name without exposing values and still allow offline work.
  const partialReport = runDoctor({
    repoRoot: root,
    env: { GEMINI_API_KEY: canaries.GEMINI_API_KEY, ZILLIZ_TOKEN: '', ZILLIZ_URI: '' },
    platform: 'win32',
    nodeVersion: '22.16.0',
    spawn: mockHealthySpawn({ pythonLauncher: 'py' })
  });
  assert.equal(partialReport.ok, true);
  assert.equal(partialReport.exitCode, EXIT_CODES.OK);
  const partialBindings = partialReport.optional.find(item => item.id === 'search-bindings');
  assert.equal(partialBindings.status, 'warn');
  assert.deepEqual(partialBindings.configured, ['GEMINI_API_KEY']);
  assert.deepEqual(partialBindings.missing, ['ZILLIZ_TOKEN', 'ZILLIZ_URI']);
  const formatted = formatDoctorReport(partialReport);
  assert.equal(formatted.includes(canaries.GEMINI_API_KEY), false);
  assert.equal(redactSecrets('token=' + canaries.GH_TOKEN, canaries), 'token=[redacted]');
});

test('enforces version floors, supports archive checkouts without .git and probes Windows py -3 order', t => {
  assert.deepEqual(parseSemver('git version 2.47.1.windows.1'), [2, 47, 1]);
  assert.equal(compareVersions('18.18.0', SUPPORTED_VERSIONS.node), 0);
  assert.equal(compareVersions('18.17.9', SUPPORTED_VERSIONS.node), -1);

  const oldNode = runDoctor({
    repoRoot: root,
    env: {},
    platform: 'linux',
    nodeVersion: '16.20.2',
    spawn: mockHealthySpawn()
  });
  assert.equal(oldNode.ok, false);
  assert.equal(oldNode.exitCode, EXIT_CODES.MISSING_REQUIRED);
  assert.equal(oldNode.required.find(item => item.id === 'node').ok, false);

  const oldGit = runDoctor({
    repoRoot: root,
    env: {},
    platform: 'win32',
    nodeVersion: '22.16.0',
    spawn: mockHealthySpawn({ gitVersion: 'git version 2.25.0.windows.1', pythonLauncher: 'py' })
  });
  assert.equal(oldGit.ok, false);
  assert.equal(oldGit.required.find(item => item.id === 'git').ok, false);

  const oldNpm = runDoctor({
    repoRoot: root,
    env: {},
    platform: 'linux',
    nodeVersion: '22.23.5',
    spawn: mockHealthySpawn({ npmVersion: '8.19.4' })
  });
  assert.equal(oldNpm.ok, false);
  assert.equal(oldNpm.required.find(item => item.id === 'npm').ok, false);

  for (const npmVersion of ['10.9.11', '11.21.3', '12.2.2']) {
    const npmReport = runDoctor({
      repoRoot: root,
      env: {},
      platform: 'linux',
      nodeVersion: '22.23.5',
      spawn: mockHealthySpawn({ npmVersion })
    });
    assert.equal(npmReport.ok, true);
    const npmSummary = npmReport.required.find(item => item.id === 'npm').summary;
    assert.match(npmSummary, /offline scripts, npm pack and check:pack ready/);
    assert.doesNotMatch(npmSummary, /npm 10-11/);
  }

  // Archive extraction without .git still succeeds when the source tree and required tools exist.
  const archiveRoot = tempDir(t);
  mkdirSync(join(archiveRoot, 'config'), { recursive: true });
  mkdirSync(join(archiveRoot, 'packages', 'gui3-tokens'), { recursive: true });
  mkdirSync(join(archiveRoot, 'tools', 'repository'), { recursive: true });
  writeFileSync(
    join(archiveRoot, 'config', 'package-catalog.json'),
    JSON.stringify({ baseline: '2026-12-01-r5', packages: [{ name: '@gui3/tokens' }] })
  );
  writeFileSync(join(archiveRoot, 'packages', 'gui3-tokens', 'package.json'), '{"name":"@gui3/tokens"}');
  for (const script of ['verify-release.py', 'export-release.py', 'github-release.py']) {
    writeFileSync(join(archiveRoot, 'tools', 'repository', script), '# stub\n');
  }

  const archiveReport = runDoctor({
    repoRoot: archiveRoot,
    env: {},
    platform: 'linux',
    nodeVersion: '22.16.0',
    spawn: mockHealthySpawn({ insideGit: false })
  });
  assert.equal(archiveReport.ok, true);
  assert.match(
    archiveReport.required.find(item => item.id === 'workspace').summary,
    /extracted source tree/
  );

  // Windows Python candidate probing skips old py -3 and selects >=3.9 python.exe fallback.
  assert.deepEqual(pythonCandidates('win32').map(([cmd, prefix]) => [cmd, ...prefix].join(' ')), [
    'py -3',
    'python',
    'python3'
  ]);
  const winPy = probePython({
    platform: 'win32',
    env: {},
    spawn: (cmd, args) => {
      if (cmd === 'py' && args[0] === '-3') {
        return {
          status: 0,
          stdout: JSON.stringify({ version: '3.8.10', usable: false, stdlib: false, executable: 'C:\\py38\\python.exe' })
        };
      }
      if (cmd === 'python') {
        return {
          status: 0,
          stdout: JSON.stringify({ version: '3.12.7', usable: true, stdlib: true, executable: 'C:\\Python312\\python.exe' })
        };
      }
      return { status: 1, stdout: '' };
    }
  });
  assert.equal(winPy.ok, true);
  assert.equal(winPy.label, 'python');
  assert.equal(winPy.version, '3.12.7');
});

test('package.json, VS Code workspace tasks and Codespaces devcontainer reuse npm run doctor', () => {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const workspace = JSON.parse(readFileSync(join(root, 'gui3-uiux-conventions.code-workspace'), 'utf8'));
  const devcontainer = JSON.parse(readFileSync(join(root, '.devcontainer', 'devcontainer.json'), 'utf8'));

  assert.equal(pkg.engines?.node, '>=' + SUPPORTED_VERSIONS.node);
  assert.equal(pkg.scripts?.doctor, 'node tools/repository/doctor.mjs');
  assert.ok(
    workspace.tasks?.tasks?.some(task => task.type === 'npm' && task.script === 'doctor'),
    'missing npm doctor task in gui3-uiux-conventions.code-workspace'
  );
  assert.equal(devcontainer.postCreateCommand, 'npm run doctor');
});
