import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { resolve, join, relative } from 'node:path';
import { parseArgs } from 'node:util';
import { randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { platform, arch } from 'node:os';
import {
  ROOT,
  local,
  json,
  fingerprint,
  stable,
  ajv,
  Blocked,
  hash,
} from './shared.mjs';
import { policy, scopedRows } from './policy.mjs';
import { tokens } from '../adapters/tokens.mjs';
import { styles, imports, inventory, routing } from '../adapters/static.mjs';
import { debt } from '../adapters/debt.mjs';
import { browser, visual } from '../adapters/browser.mjs';
const adapters = {
  tokens,
  styles,
  imports,
  inventory,
  routing,
  debt,
  browser,
  visual,
};

function gitState() {
  const git = (...args) =>
    spawnSync('git', ['-C', ROOT, ...args], {
      encoding: 'utf8',
      windowsHide: true,
    });
  if (
    git('ls-files', '--error-unmatch', '--', 'scripts/govern.mjs').status !== 0
  )
    return null;
  const head = git('rev-parse', 'HEAD', 'HEAD^{tree}'),
    status = git('status', '--porcelain');
  if (head.status !== 0 || status.status !== 0) return null;
  const [commit, tree] = head.stdout.trim().split(/\s+/);
  return { commit, tree, clean: status.stdout.trim() === '' };
}
async function main() {
  const [action, ...args] = process.argv.slice(2);
  const { values } = parseArgs({
    args,
    options: {
      profile: { type: 'string' },
      case: { type: 'string' },
      role: { type: 'string' },
      out: { type: 'string' },
      'as-of': { type: 'string' },
    },
    strict: true,
  });
  if (!['run', 'plan'].includes(action))
    throw new Error(
      'Use npm run plan, npm run static, npm run verify or npm run case -- CONTROL.ID',
    );
  const pack = await policy(),
    identity = await fingerprint(),
    roles = await json(local('policy/roles.json'));
  if (action === 'plan') {
    const selected = values.role
      ? roles.filter((r) => r.slot === values.role)
      : roles;
    if (!selected.length)
      throw new Error('Unknown executor slot: ' + values.role);
    console.log(
      stable({
        scope: pack.scope,
        ...identity,
        roles: selected.map((r) => ({
          ...r,
          cases: pack.checks
            .filter((c) => c.owner === r.slot)
            .map((c) => ({
              id: c.id,
              reads: c.source,
              expectation: c.expectation,
              replay: 'npm run case -- ' + c.id,
            })),
        })),
      }),
    );
    return;
  }
  if (values.role) throw new Error('--role belongs to plan');
  if (values.case && values.profile)
    throw new Error('Choose a single case or a whole profile');
  const profile = values.profile ?? 'pilot',
    controls = scopedRows(pack, profile, values.case),
    date = values['as-of'] ?? new Date().toISOString().slice(0, 10);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Number.isFinite(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date
  )
    throw new Error('Use --as-of YYYY-MM-DD');
  const out = values.out
    ? resolve(values.out)
    : local('results/' + Date.now() + '-' + randomUUID().slice(0, 8));
  await mkdir(resolve(out, '..'), { recursive: true });
  await mkdir(out);
  const rows = [];
  for (const control of controls) {
    const dir = join(out, control.id);
    await mkdir(dir);
    let status = 'PASS',
      facts = {},
      message = '';
    try {
      facts = await adapters[control.adapter]({
        control,
        dir,
        identity,
        asOf: date,
      });
      const test = ajv.compile(control.assert);
      if (!test(facts)) {
        status = 'FAIL';
        message = ajv.errorsText(test.errors, { separator: ' | ' });
      }
    } catch (e) {
      status = e instanceof Blocked ? 'BLOCKED' : 'FAIL';
      facts = e.facts ?? {};
      message = e.message;
    }
    const replay = 'npm run case -- ' + control.id + ' --as-of ' + date;
    rows.push({
      id: control.id,
      layer: control.layer,
      owner: control.owner,
      status,
      facts,
      message,
      replay,
    });
    await writeFile(join(dir, 'result.json'), stable(rows.at(-1)));
    console.log(
      status.padEnd(8) + control.id + (message ? '  ' + message : ''),
    );
  }
  const scope = values.case ? 'single' : profile,
    open = rows.filter((r) => r.status !== 'PASS');
  const hosted = process.env.GITHUB_ACTIONS === 'true';
  const provider = hosted
    ? {
        event: process.env.GITHUB_EVENT_NAME,
        runId: process.env.GITHUB_RUN_ID,
        attempt: process.env.GITHUB_RUN_ATTEMPT,
      }
    : null;
  const report = {
    format: 1,
    scope,
    asOf: date,
    ...identity,
    sourceGit: gitState(),
    environment: { os: platform(), arch: arch(), node: process.version },
    rows,
    outcome: open.length ? 'HOLD' : 'PASS',
    hosted,
    provider,
  };
  const data = stable(report);
  await writeFile(join(out, 'decision.json'), data);
  await writeFile(
    join(out, 'decision.sha256'),
    hash(data) + '  decision.json\n',
  );
  console.log(
    report.outcome +
      ' | ' +
      (rows.length - open.length) +
      '/' +
      rows.length +
      ' passed | ' +
      out,
  );
  process.exitCode = open.length ? 1 : 0;
}
main().catch((e) => {
  console.error(e.message);
  process.exitCode = 2;
});
