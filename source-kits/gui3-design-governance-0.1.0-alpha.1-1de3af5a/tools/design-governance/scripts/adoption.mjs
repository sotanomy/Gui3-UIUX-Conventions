import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { unzipSync } from 'fflate';
import { json, hash, stable, fingerprint } from './shared.mjs';
import { policy } from './policy.mjs';
import {
  verifyLocal,
  validateReview,
  verifyReviewLogs,
  verifyRun,
} from './adoption-lib.mjs';

const workflow = '.github/workflows/design-governance.yml';
const options = Object.fromEntries(
  ['kit', 'report', 'verdict', 'matrix', 'repo', 'pr-run', 'queue-run'].map(
    (k) => [k, { type: 'string' }],
  ),
);
const usage =
  'npm run adoption -- --kit KIT.zip --report decision.json --verdict review/verdict.json --matrix review/matrix.json --repo OWNER/REPO --pr-run ID --queue-run ID';
async function download(url, binary = false) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'gui3-design-governance',
  };
  if (process.env.GH_TOKEN)
    headers.Authorization = 'Bearer ' + process.env.GH_TOKEN;
  // Fetch strips Authorization on cross-origin redirects to artifact storage.
  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(45000),
  });
  if (!response.ok)
    throw new Error(
      'GitHub evidence HTTP ' +
        response.status +
        ' for ' +
        new URL(url).pathname,
    );
  if (!binary) return response.json();
  const chunks = [];
  let count = 0;
  for await (const chunk of response.body) {
    count += chunk.length;
    if (count > 8 * 1024 * 1024)
      throw new Error('Hosted receipt exceeds 8 MiB');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
async function hosted(repo, id, event, subject, identity, pack) {
  const api = 'https://api.github.com/repos/' + repo,
    run = await download(api + '/actions/runs/' + id);
  if (
    String(run.id) !== id ||
    !/^[0-9a-f]{40}$/.test(run.head_sha) ||
    run.event !== event
  )
    throw new Error('Unexpected hosted run identity or event');
  const git = await download(api + '/git/commits/' + run.head_sha);
  const ancestor =
    run.head_sha === subject.commit
      ? subject.commit
      : (
          await download(
            api + '/compare/' + subject.commit + '...' + run.head_sha,
          )
        ).merge_base_commit?.sha;
  const name =
    'gui3-governance-receipt-' + run.head_sha + '-' + run.run_attempt;
  const artifacts = await download(
    api +
      '/actions/runs/' +
      id +
      '/artifacts?name=' +
      encodeURIComponent(name) +
      '&per_page=100',
  );
  const matches = artifacts.artifacts.filter(
    (a) => a.name === name && !a.expired,
  );
  if (matches.length !== 1)
    throw new Error('Expected one current hosted receipt artifact: ' + name);
  const artifact = matches[0];
  if (
    !(artifact.size_in_bytes > 0 && artifact.size_in_bytes <= 8 * 1024 * 1024)
  )
    throw new Error('Invalid receipt artifact size');
  const bytes = await download(
    api + '/actions/artifacts/' + artifact.id + '/zip',
    true,
  );
  if (artifact.digest !== 'sha256:' + hash(bytes))
    throw new Error('Provider artifact digest mismatch');
  const files = unzipSync(bytes, {
    filter: (f) =>
      f.name === 'decision.json' &&
      f.originalSize > 0 &&
      f.originalSize <= 2 * 1024 * 1024,
  });
  if (!files['decision.json']) throw new Error('Hosted decision.json missing');
  const report = JSON.parse(new TextDecoder().decode(files['decision.json']));
  verifyLocal(report, identity, pack);
  verifyRun(run, event, repo, workflow, subject, git, ancestor, report);
  return {
    event,
    runId: id,
    attempt: run.run_attempt,
    testedSha: git.sha,
    tree: git.tree.sha,
    status: run.status,
    conclusion: run.conclusion,
    url: run.html_url,
    artifactId: artifact.id,
    artifactSha256: hash(bytes),
    receiptSha256: hash(files['decision.json']),
  };
}
async function main() {
  const { values: v } = parseArgs({ options, strict: true });
  if (Object.keys(options).some((k) => !v[k]))
    throw new Error('Missing frozen or hosted evidence. Replay: ' + usage);
  if (
    !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(v.repo) ||
    !['pr-run', 'queue-run'].every((k) => /^[1-9]\d*$/.test(v[k]))
  )
    throw new Error('Invalid GitHub repository or run ID');
  const pack = await policy(),
    identity = await fingerprint(),
    bytes = await readFile(v.report),
    report = JSON.parse(bytes);
  verifyLocal(report, identity, pack);
  const subject = {
    kitSha256: hash(await readFile(v.kit)),
    commit: report.sourceGit.commit,
    tree: report.sourceGit.tree,
    inputSha256: identity.inputSha256,
    reportSha256: hash(bytes),
  };
  const verdict = await json(v.verdict),
    matrix = await json(v.matrix);
  validateReview(subject, verdict, matrix, pack);
  await verifyReviewLogs(matrix, dirname(resolve(v.matrix)));
  const runs = [];
  for (const [event, id] of [
    ['pull_request', v['pr-run']],
    ['merge_group', v['queue-run']],
  ])
    runs.push(await hosted(v.repo, id, event, subject, identity, pack));
  console.log(
    stable({
      outcome: 'READY_FOR_OWNER_DECISION',
      subject,
      runs,
      command: usage,
    }),
  );
}
main().catch((e) => {
  console.log(stable({ outcome: 'HOLD', reason: e.message, replay: usage }));
  process.exitCode = 1;
});
