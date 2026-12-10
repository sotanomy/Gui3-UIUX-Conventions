import { readFile, realpath } from 'node:fs/promises';
import { resolve, relative, isAbsolute } from 'node:path';
import { hash } from './shared.mjs';
import { meets } from './policy.mjs';

export const SHA = /^[0-9a-f]{40}$/;
const DIGEST = /^[0-9a-f]{64}$/;
function requireTrue(value, message) {
  if (!value) throw new Error(message);
}
function requiredRows(rows, pack) {
  requireTrue(Array.isArray(rows), 'Missing matrix rows');
  const ids = new Set(rows.map((row) => row.id));
  requireTrue(
    ids.size === rows.length &&
      rows.length === pack.checks.length &&
      pack.checks.every((control) => ids.has(control.id)),
    'Incomplete, duplicate or unknown control',
  );
  return new Map(rows.map((row) => [row.id, row]));
}
export function verifyLocal(report, identity, pack) {
  requireTrue(
    report.format === 1 &&
      report.scope === 'pilot' &&
      report.outcome === 'PASS',
    'Full passing pilot required',
  );
  requireTrue(
    report.sourceGit?.clean === true &&
      SHA.test(report.sourceGit.commit) &&
      SHA.test(report.sourceGit.tree),
    'Clean versioned checkout required',
  );
  for (const key of [
    'release',
    'tree',
    'inputSha256',
    'policySha256',
    'lockSha256',
  ])
    requireTrue(identity[key] === report[key], 'Frozen input mismatch: ' + key);
  const rows = requiredRows(report.rows, pack);
  for (const control of pack.checks) {
    const row = rows.get(control.id);
    requireTrue(
      row.status === 'PASS' && meets(control, row.facts),
      'Unproven local result: ' + control.id,
    );
  }
}
export function validateReview(subject, verdict, matrix, pack) {
  requireTrue(
    SHA.test(subject.commit) &&
      SHA.test(subject.tree) &&
      ['kitSha256', 'inputSha256', 'reportSha256'].every((k) =>
        DIGEST.test(subject[k]),
      ),
    'Invalid freeze identity',
  );
  for (const doc of [verdict, matrix]) {
    requireTrue(doc.slot === '03', 'Independent review slot required');
    for (const [key, value] of Object.entries(subject))
      requireTrue(doc[key] === value, 'Review mismatch: ' + key);
  }
  requireTrue(
    verdict.decision === 'APPROVED',
    'Independent verdict is not APPROVED',
  );
  for (const row of requiredRows(matrix.rows, pack).values()) {
    requireTrue(
      row.status === 'PASS' &&
        typeof row.log === 'string' &&
        row.log.trim() &&
        DIGEST.test(row.sha256),
      'Unproven review row: ' + row.id,
    );
  }
}
export async function verifyReviewLogs(matrix, folder) {
  const root = await realpath(folder);
  for (const row of matrix.rows) {
    if (isAbsolute(row.log) || row.log.split(/[\\/]/).includes('..'))
      throw new Error('Invalid review log path');
    const target = await realpath(resolve(root, row.log)),
      below = relative(root, target);
    requireTrue(
      below &&
        !isAbsolute(below) &&
        below !== '..' &&
        !below.startsWith('../') &&
        !below.startsWith('..\\'),
      'Review log outside evidence folder',
    );
    const bytes = await readFile(target);
    requireTrue(
      bytes.length > 0 && hash(bytes) === row.sha256,
      'Review log digest mismatch: ' + row.id,
    );
  }
}
export function verifyRun(
  run,
  event,
  repo,
  workflow,
  subject,
  git,
  ancestor,
  report,
) {
  requireTrue(
    run.repository?.full_name?.toLowerCase() === repo.toLowerCase() &&
      run.path?.split('@')[0] === workflow &&
      run.event === event &&
      run.status === 'completed' &&
      run.conclusion === 'success',
    'Hosted repository, workflow, event or conclusion mismatch',
  );
  requireTrue(
    git.sha === run.head_sha &&
      git.tree?.sha === subject.tree &&
      report.sourceGit?.commit === run.head_sha &&
      report.sourceGit?.tree === git.tree.sha,
    'Hosted tested SHA or tree mismatch',
  );
  requireTrue(
    run.head_sha === subject.commit ||
      (event === 'merge_group' && ancestor === subject.commit),
    'Hosted SHA has no verified relation to this freeze',
  );
  requireTrue(
    report.hosted === true &&
      report.provider?.event === event &&
      String(report.provider?.runId) === String(run.id) &&
      String(report.provider?.attempt) === String(run.run_attempt),
    'Hosted artifact provenance mismatch',
  );
}
