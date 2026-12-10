import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const kit = dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(readFileSync(resolve(kit, 'candidate.json'), 'utf8'));
if (process.argv.length > 3) {
  console.error('Usage: node verify-candidate.mjs [extracted-full-source-root]');
  process.exit(2);
}
const focused = !process.argv[2];
const root = realpathSync(focused ? resolve(kit, 'focused-source') : resolve(process.argv[2]));
const focusedPaths = new Set(manifest.focusedPaths);
const declared = new Set();
try {
  for (const {path, sha256} of manifest.files) {
    if (focused && !focusedPaths.has(path)) continue;
    if (!path || path.includes('\\') || isAbsolute(path) || path.split('/').some(p => !p || p === '.' || p === '..') || declared.has(path)) {
      throw Error('Invalid receipt path: ' + path);
    }
    declared.add(path);
    const file = resolve(root, path);
    const rel = relative(root, realpathSync(file));
    if (rel.startsWith('..') || isAbsolute(rel) || !lstatSync(file).isFile()) throw Error('Unexpected source path: ' + path);
    const actual = createHash('sha256').update(readFileSync(file)).digest('hex');
    if (actual !== sha256) throw Error('Source byte mismatch: ' + path);
  }
  if ((focused && declared.size !== focusedPaths.size) || !manifest.changedPaths.length || manifest.changedPaths.some(p => !declared.has(p))) throw Error('Invalid change set in receipt');
  console.log('Verified ' + declared.size + ' ' + (focused ? 'tooling review' : 'full repository') + ' source files at ' + manifest.commit + '.');
  console.log('Testing ' + manifest.changedPaths.length + ' changed paths against ' + manifest.baseCommit + '.');
  const result = spawnSync(process.execPath, ['tools/consistency/verify-all.mjs', '--files', ...manifest.changedPaths],
    { cwd: root, stdio: 'inherit', windowsHide: true });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
