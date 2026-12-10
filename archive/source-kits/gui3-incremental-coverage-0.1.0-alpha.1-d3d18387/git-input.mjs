import { execFileSync } from 'node:child_process';
import { need } from './drive-inventory.mjs';

// Read committed trees only, including file modes, symlinks and submodule pins.
export function gitInputs(repo, baseRef, headRef) {
  const git = (...args) =>
    execFileSync('git', ['-C', repo, ...args], {
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  const snapshot = (ref) => {
    need(
      typeof ref === 'string' && ref.length > 0 && ref[0] !== '-',
      'Expected a Git revision',
    );
    const commit = git(
      'rev-parse',
      '--verify',
      '--end-of-options',
      ref + '^{commit}',
    ).trim();
    const tree = git('rev-parse', commit + '^{tree}').trim(),
      records = new Map();
    const raw = git('ls-tree', '-rz', '--full-tree', tree);
    for (const entry of raw.split('\0').filter(Boolean)) {
      const tab = entry.indexOf('\t');
      need(tab > 0, 'Malformed Git tree record');
      const [mode, type, object] = entry.slice(0, tab).split(' '),
        path = entry.slice(tab + 1);
      records.set('repo:' + path, { path, mode, type, object });
    }
    return { commit, tree, records };
  };
  const base = snapshot(baseRef),
    head = snapshot(headRef);
  try {
    git('merge-base', '--is-ancestor', base.commit, head.commit);
  } catch {
    throw new Error(
      'The approved Git base must be an ancestor of the proposed revision',
    );
  }
  return { base, head };
}
