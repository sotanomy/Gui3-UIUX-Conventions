import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, realpathSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const defaultRoot = fileURLToPath(new URL('../../', import.meta.url));

export function installGitHooks(rootDir = defaultRoot) {
  const root = realpathSync(rootDir);
  const hooksDir = join(root, '.githooks');
  if (!existsSync(hooksDir)) {
    throw new Error('[OUT-05] .githooks:1 Missing .githooks directory. Hint: Restore .githooks/pre-commit and .githooks/pre-push.');
  }
  for (const hook of ['pre-commit', 'pre-push']) {
    const target = join(hooksDir, hook);
    if (!existsSync(target)) {
      throw new Error(`[OUT-05] .githooks/${hook}:1 Missing Git hook script. Hint: Restore .githooks/${hook}.`);
    }
    try { chmodSync(target, 0o755); } catch { /* Windows filesystems ignore POSIX mode bits. */ }
  }
  const top = spawnSync('git', ['-C', root, 'rev-parse', '--show-toplevel'], { encoding: 'utf8', windowsHide: true });
  if (top.status !== 0 || realpathSync(top.stdout.trim()) !== root) {
    throw new Error('[GAP: Git repository metadata | .git directory | hooks:install] Hint: Run npm run hooks:install inside a Git checkout.');
  }
  const cfg = spawnSync('git', ['-C', root, 'config', 'core.hooksPath', '.githooks'], { encoding: 'utf8', windowsHide: true });
  if (cfg.status !== 0) {
    throw new Error(`[OUT-05] git config core.hooksPath failed: ${cfg.stderr?.trim() || 'unknown error'}. Hint: Check repository .git/config write permissions.`);
  }
  console.log('Configured git core.hooksPath -> .githooks (pre-commit staged gate + pre-push registry/fast gate active).');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const args = process.argv.slice(2);
  const root = args[0] === '--root' && args[1] ? resolve(args[1]) : defaultRoot;
  try {
    installGitHooks(root);
  } catch (err) {
    console.error(err?.message || err);
    process.exitCode = 1;
  }
}
