import { cp, writeFile, unlink, appendFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { cli, json, local } from '../scripts/shared.mjs';

export function ratchet(fingerprints, ledger, asOf) {
  const keys = new Set(),
    invalid = [];
  for (const e of ledger) {
    if (
      typeof e?.fingerprint !== 'string' ||
      !e.fingerprint ||
      keys.has(e.fingerprint) ||
      !e.owner?.trim() ||
      !e.issue?.trim() ||
      !/^\d{4}-\d{2}-\d{2}$/.test(e.expires) ||
      Number.isNaN(Date.parse(e.expires)) ||
      new Date(e.expires).toISOString().slice(0, 10) !== e.expires ||
      e.expires < asOf
    )
      invalid.push(e.fingerprint ?? 'missing');
    keys.add(e.fingerprint);
  }
  return {
    newFindings: [...new Set(fingerprints)].filter((k) => !keys.has(k)).sort(),
    invalid: invalid.sort(),
    retired: [...keys].filter((k) => !fingerprints.includes(k)).sort(),
  };
}
export async function debt({ dir, asOf }) {
  const project = join(dir, 'consumer');
  await cp(local('fixtures/knip'), project, { recursive: true });
  const scan = () =>
    cli(
      'knip',
      'knip',
      [
        '--directory',
        project,
        '--config',
        'knip.json',
        '--reporter',
        'json',
        '--include',
        'files,exports,unlisted',
        '--no-progress',
        '--no-config-hints',
      ],
      project,
    );
  const good = scan();
  await writeFile(
    join(project, 'orphan.mjs'),
    'export const retired = true;\n',
  );
  const view = join(project, 'view.mjs'),
    original = await readFile(view, 'utf8');
  await appendFile(view, 'export const unusedPilotExport = true;\n');
  const bad = scan();
  await writeFile(join(dir, 'knip-negative.log'), bad.output);
  await unlink(join(project, 'orphan.mjs'));
  await writeFile(view, original);
  const restored = scan();
  await writeFile(join(dir, 'knip-restored.log'), restored.output);
  const actual = JSON.parse(restored.output.trim()),
    negative = JSON.parse(bad.output.trim());
  const names = (report) => {
    if (!Array.isArray(report.issues))
      throw new Error('Unrecognized Knip JSON format');
    return report.issues
      .flatMap((issue) =>
        ['files', 'exports', 'unlisted'].flatMap((kind) =>
          (issue[kind] ?? []).map(
            (item) =>
              'knip/' +
              kind +
              ':' +
              issue.file +
              (kind === 'files' ? '' : '#' + item.name),
          ),
        ),
      )
      .sort();
  };
  const fault = names(negative).find((x) => x.endsWith('orphan.mjs'));
  const actualLedger = (await json(local('policy/debt.json'))).exceptions;
  const main = ratchet(names(actual), actualLedger, asOf);
  const example = {
    fingerprint: fault,
    owner: 'fixture-owner',
    issue: 'test-only',
    expires: asOf,
  };
  return {
    cleanExit: good.exit === 0 ? restored.exit : good.exit,
    orphanDetected: bad.exit !== 0 && Boolean(fault),
    unusedExportDetected: names(negative).some((k) =>
      k.endsWith('#unusedPilotExport'),
    ),
    retired: main.retired,
    newRejected: ratchet([fault], [], asOf).newFindings.length === 1,
    expiredRejected:
      ratchet([fault], [{ ...example, expires: '2000-01-01' }], asOf).invalid
        .length === 1,
    ownedExceptionAccepted:
      ratchet([fault], [example], asOf).invalid.length === 0 &&
      ratchet([fault], [example], asOf).newFindings.length === 0,
    expiredOrUnowned: main.invalid.length,
    newFindings: main.newFindings,
    activeExceptions: actualLedger.length,
    scope: 'Knip pilot consumer only',
  };
}
