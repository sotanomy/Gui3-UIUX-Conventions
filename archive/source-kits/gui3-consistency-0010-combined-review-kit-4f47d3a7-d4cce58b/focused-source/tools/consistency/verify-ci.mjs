import { spawnSync } from 'node:child_process';
import { existsSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const defaultRoot = fileURLToPath(new URL('../../', import.meta.url));
const VALID_EVENTS = new Set(['local', 'pull_request', 'merge_group', 'schedule', 'workflow_dispatch', 'push']);

function parseOptions(argv) {
  let root = defaultRoot;
  let event = process.env.GITHUB_EVENT_NAME || 'local';
  let base = process.env.REVIEW_BASE || null;
  let handoffFile = process.env.HANDOFF_FILE || null;
  let allowDirty = false;

  for (let i = 0; i < argv.length;) {
    const arg = argv[i];
    if (arg === '--') i++;
    else if (arg === '--root' && argv[i + 1]) { root = resolve(argv[i + 1]); i += 2; }
    else if (arg === '--event' && argv[i + 1]) { event = argv[i + 1]; i += 2; }
    else if (arg === '--base' && argv[i + 1]) { base = argv[i + 1]; i += 2; }
    else if (arg === '--handoff-file' && argv[i + 1]) { handoffFile = argv[i + 1]; i += 2; }
    else if (arg === '--allow-dirty') { allowDirty = true; i++; }
    else {
      throw new Error(
        'Usage: node tools/consistency/verify-ci.mjs [--event <pull_request|merge_group|schedule|workflow_dispatch|local>] ' +
        '[--base <git-ref>] [--handoff-file <path>] [--allow-dirty] [--root <dir>]'
      );
    }
  }
  if (!VALID_EVENTS.has(event)) {
    throw new Error(`[OUT-05] Unknown CI event "${event}". Hint: Use pull_request, merge_group, schedule, workflow_dispatch, push, or local.`);
  }
  return { root, event, base, handoffFile, allowDirty };
}

function runStage(root, label, cmd, args, envExtra = {}) {
  const t0 = Date.now();
  console.log(`\n[CI:${label}] ${cmd} ${args.join(' ')}`);
  const res = spawnSync(cmd, args, {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, ...envExtra },
    windowsHide: true,
  });
  const ms = Date.now() - t0;
  if (res.error || res.status !== 0) {
    console.error(`[CI:${label}] FAILED (exit ${res.status ?? 1}, ${ms}ms).`);
    return { ok: false, status: res.status ?? 1, durationMs: ms };
  }
  console.log(`[CI:${label}] PASSED (${ms}ms).`);
  return { ok: true, status: 0, durationMs: ms };
}

export function runVerifyCi(argv = []) {
  const started = Date.now();
  const opts = parseOptions(argv);
  const root = realpathSync(opts.root);
  const node = process.execPath;

  const stages = [
    ['registry:check', node, ['tools/consistency/generate-registries.mjs', '--check']],
    [
      'verify:fast',
      node,
      opts.base ? ['tools/consistency/verify-fast.mjs', '--base', opts.base] : ['tools/consistency/verify-fast.mjs'],
    ],
  ];

  // Handoff check runs on pull_request or whenever handoff input is supplied (or validates canonical fixture locally)
  const handoffArgs = ['tools/consistency/check-handoff.mjs'];
  if (opts.handoffFile) handoffArgs.push('--file', opts.handoffFile);
  if (opts.event === 'pull_request' && !opts.handoffFile && !Object.hasOwn(process.env, 'PR_BODY') && !process.env.GITHUB_EVENT_PATH) {
    console.error(
      'PR_BODY:1 [OUT-02] Missing PR_BODY or --handoff-file for pull_request event. ' +
      'Hint: Populate PR_BODY with the four [OUT-02] handoff headings or pass --handoff-file <path>.'
    );
    return { ok: false, status: 1, durationMs: Date.now() - started };
  }
  stages.push(['verify:handoff', node, handoffArgs]);

  // Scheduled / dispatch workflows additionally enforce double registry build zero-drift + Phase 5 debt audit
  if (opts.event === 'schedule' || opts.event === 'workflow_dispatch' || opts.event === 'local') {
    stages.push(['audit:debt', node, ['tools/consistency/audit-debt.mjs']]);
  }

  // Full repository & consistency unit/integration regressions + affected package checks
  stages.push([
    'verify:all',
    node,
    opts.base ? ['tools/consistency/verify-all.mjs', '--base', opts.base] : ['tools/consistency/verify-all.mjs'],
  ]);

  // Real Chromium N07 + 5-State Async UI gate
  stages.push(['verify:ui', node, ['tools/consistency/verify-ui.mjs']]);

  for (const [label, cmd, args] of stages) {
    const out = runStage(root, label, cmd, args);
    if (!out.ok) return { ok: false, status: out.status, failedStage: label, durationMs: Date.now() - started };
  }

  // Clean working tree check when inside a Git repository and not explicitly in --allow-dirty local dev mode
  if (!opts.allowDirty && existsSync(resolve(root, '.git'))) {
    const gitTop = spawnSync('git', ['-C', root, 'rev-parse', '--show-toplevel'], { encoding: 'utf8', windowsHide: true });
    if (gitTop.status === 0 && realpathSync(gitTop.stdout.trim()) === root) {
      const clean = runStage(root, 'git-clean-tree', 'git', ['diff', '--exit-code']);
      if (!clean.ok) {
        console.error('[OUT-04] Working tree has uncommitted modifications after CI gates. Hint: Commit regenerated artifacts before pushing.');
        return { ok: false, status: clean.status, failedStage: 'git-clean-tree', durationMs: Date.now() - started };
      }
    }
  }

  const totalMs = Date.now() - started;
  console.log(`\nCI gate suite (event=${opts.event}, hosted=${Boolean(process.env.GITHUB_ACTIONS)}) passed in ${totalMs}ms.`);
  return { ok: true, status: 0, durationMs: totalMs };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    const res = runVerifyCi(process.argv.slice(2));
    if (!res.ok) process.exitCode = res.status || 1;
  } catch (err) {
    console.error(err?.message || err);
    process.exitCode = 1;
  }
}
