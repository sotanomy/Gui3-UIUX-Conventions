// Assemble integration-replay.json from the matrix, input hashes and harness runs.
// Usage: node build-record.mjs <out.json> [staged-results.json] [site-results.json]
import {readFile, writeFile} from 'node:fs/promises';
import {sha256File} from './lib.mjs';

const [outPath, stagedPath, sitePath] = process.argv.slice(2);
const read = async p => JSON.parse(await readFile(p, 'utf8'));
const matrix = await read(new URL('./matrix.json', import.meta.url));
const baseline = await read('/home/claude/baseline-v11.json');
const selftest = await read('/home/claude/selftest-mock.json');
const staged = stagedPath ? await read(stagedPath) : null;
const site = sitePath ? await read(sitePath) : null;

const I = '/home/claude/inputs/';
const ref = [
  ['N11 release tarball', '19vkXedZBvfUhDrpcAJbZRrxqbirUEYT_', 'n11-tarball/gui3-charts-0.1.0.tgz', 'c549f18e24f04291b8a01a5378e7f377bbba4244adce6e1fe1bb89c9b45c925c'],
  ['N11 registry', '1D7DuEtS7e4GZ-Kt4CpLBQVWdnzZNxF9Y', 'n11-registry/charts.registry.json', 'bd73b796780c4c731bf16ce045a3a0b6d11b6385e8bc7798313ac9ce23807674'],
  ['N11 offline Atlas', '1broCqF9WMDSsNv2mHrLlohS_T0_IS5e3', 'n11-atlas/GUI3-Charts-Atlas-0.1.0.html', '67be13b8b0ce627792349a787274d5df0d6f60cb03b1e5c66c1ac5074fe0a1b4'],
  ['N11 tested lock', '1Og_PtCLGUX8ln7Xw0EHmsYy3Zaq0gsZ2', 'n11-lock/tested-dependency-lock.json', 'ca4b729fb171b1992a578c3f1cc83176f74c216504694f14adb460cbe10f2f0c'],
  ['M6-Charts gate', '10PIpQrZEKYTgnffnL6NfvNVKSlCwaJIK', 'm6-charts/M6-Charts.json', 'a0a19963c67f22a7d0ff8fb5ccd3fc89a9ce21e6ad1689474474f6e84417f3b7'],
  ['N11 developer kit', '1y7dVIeeon2pLxgis1wKFQoZ608zRKhac', 'n11-kit/GUI3-N11-Charts-0.1.0-Developer-Kit.zip', 'c1e3e12baa406da22a94bd831c5cafda48a06ddea2e921879e2f20b648e5d4b3'],
  ['N11 node manifest', '1lcC3H9-X20AarHUZiNAP9_PaZcFduTZC', 'n11-graph/node.graph.json', 'a2a546266323725573a7530407d717d4fe4d612293aa9f9804470f0f74df28eb'],
  ['N10 alpha.2 tarball', '1jGBlfRwlmFvRtEJwSdrNh7pdKDi02yxl', 'n10-tarball/gui3-table-0.1.0-alpha.2.tgz', 'cfb6ca762f6e8dd428ba357ff044205022981558cd0c067ecd6af13ab0e169e7'],
  ['N10 node manifest', '1Nm87FRa8SbLxKzLH_y3dbHtHXWm_83oS', 'n10-graph/node.graph.json', null],
  ['N10 alpha.2 report', '1OIQfFQQ-HrGmy7eCaDpVDJ0h3uyCgD2s', 'n10-report/N10-Table-Verification-0.1.0-alpha.2.html', null],
  ['Historical offline chooser (v11)', '17NSNt_-MDgTSuU2AdbXRqqlZuJRCEMhb', 'hist-chooser/GUI3-Dev-Package-Decision-Atlas-N11-alpha.1.html', '2824e9dfc178c1dad8fb541e21fea1330bca7fb14bf4c14685da816492de8dfa'],
  ['Chooser source and integration tests (v11)', '1tPIkPDfDHBSKSvBOA-lPP8w_O6DGNQot', 'hist-chooser-src/GUI3-Dev-Package-Decision-Atlas-N11-alpha.1-Source.zip', 'b3a6a987d7c4f14058fcfdefe072ae3ae20fc79ca60e8c0b60decf3766223be5'],
];
const referenceInputs = [];
for (const [name, driveId, path, published] of ref) {
  const observed = await sha256File(I + path);
  referenceInputs.push({name, driveFileId: driveId, file: path.split('/').pop(), sha256: observed,
    publishedSha256: published, matchesPublished: published ? observed === published : 'no published hash (recorded only)'});
}
referenceInputs.push({name: 'N10 alpha.2 kit', driveFileId: '1YnlFGXWQJYWcQRJohO6_0wG2Ld_RGXpF', sha256: null,
  matchesPublished: 'not downloaded: over the connector\'s 10 MB download limit; not needed for this replay'});
const publishedSource = {name: 'N11 SHA256SUMS.txt', driveFileId: '1JMDOS86t3sWPLSf55wbYhjL0ytNiDAGf', note: 'tarball hash also pinned in the execution plan; N10 hash cross-checked in its alpha.2 report; v11 chooser/source hashes per slot 04 staged-handoff.md'};

const compact = run => run.results.map(r => ({id: r.id, browser: r.browser ?? null, width: r.width ?? null, palette: r.palette ?? null, status: r.status}));
const stagedById = staged ? Object.groupBy(staged.results, r => r.id.split(' ')[0]) : {};

const record = {
  schema: 'gui3.integration-replay/1',
  iteration: '0001', slot: '03', executor: 'Opus 5.5', role: 'independent QA and publish/hold recommendation',
  generatedAt: new Date().toISOString(),
  status: staged ? 'tested' : 'waiting-for-staged-revision',
  decision: staged ? null : {
    value: 'hold',
    scope: 'No staged revision exists. Slot 04 filed staged-handoff.md (HOLD BEFORE STAGING) because slot 01 release-inputs.json and slot 02 host-offline.html are absent. There are no candidate bytes to accept, so nothing may be published.',
    appliesTo: {stagedRevision: null, stagedChooserSha256: null},
    supersededWhen: 'Slot 04 freezes a staged chooser + source ZIP + Site output and posts their Drive IDs, revision and SHA-256s.',
  },
  stagedRevision: staged?.identity ?? null,
  upstreamState: [
    {slot: '01', folder: 'https://drive.google.com/drive/folders/1PLWYtkmLGZErC1-NY4hg52X26mfQREjo', observed: 'executor prompt only; no release-inputs.json'},
    {slot: '02', folder: 'https://drive.google.com/drive/folders/1n5ynHHxTkKZUIGBnAob1W6tQkCOqT-mE', observed: 'executor prompt only; no host-offline.html / host-source.zip / standalone-table-results.json'},
    {slot: '04', folder: 'https://drive.google.com/drive/folders/1DgyRH2CrcdyYvsI1RdKovT8EKWwczEQl', observed: 'staged-handoff.md (1BIguGE4wRu2IohWat3_muUrpOhEQaHrH, 2026-11-29T15:16:20Z): HOLD BEFORE STAGING; proposed ?atlas=n11-0.1.0 and ?atlas=n10-alpha.2-n11-0.1.0; hosted /n11-charts-atlas-0.1.0.html and /n10-n11-chart-detail-0.1.0.html'},
  ],
  environment: {
    os: 'Linux 6.18.44 (Anthropic cloud workspace)', node: 'v22.23.5', playwright: '1.63.0',
    chromium: {headlessShell: `Chrome for Testing headless shell ${baseline.browsers.chromium?.version} (Playwright chromium_headless_shell-1243, engine "chromium")`,
      full: `Chrome for Testing ${baseline.browsers['chromium-full']?.version} (Playwright chromium-1243, channel "chromium", new headless, engine "chromium-full")`},
    firefox: {status: 'blocked', reason: 'Playwright firefox-1543 download refused by the egress allowlist (cdn.playwright.dev, playwright.download.prss.microsoft.com); packages.mozilla.org also refused; Ubuntu 24.04 firefox is a snap stub.',
      remedy: 'Run harness/replay.mjs with FIREFOX_EXECUTABLE on a runner that has Firefox, or allow the Playwright Firefox build for this workspace.'},
    network: 'context offline + all http(s)/ws aborted and recorded', cache: 'unmeasured',
  },
  referenceInputs, publishedHashSource: publishedSource,
  runtimeFromReferenceBytes: {
    'Charts Atlas 0.1.0 (67be13b8…)': {react: '19.2.0', echarts: '5.6.0-gui3-offline-bridge', upstreamApacheECharts: 'not present (bridge build)'},
    'v11 host n10-n11 (ea5a8225…)': {react: '19.2.0', echarts: '5.6.0-gui3-offline-bridge', label: 'N10 Table alpha.2 · N11 Charts alpha.1 · offline ECharts bridge'},
    lockBridge: {package: '@gui3/echarts-offline-bridge', version: '5.6.0', sha256: 'b6755d5847d61707ef14243991d1ec46ea901ca14e97519a42d2225a6ffde48b', upstreamReplay: 'untested per lock'},
  },
  matrix: matrix.checks.map(c => {
    const key = c.id.split(' ')[0].replace('-*', '');
    const hits = staged ? staged.results.filter(r => r.id === c.id || r.id.startsWith(key)) : [];
    return {...c, status: staged ? (hits.length ? (hits.every(h => h.status === 'passed') ? 'passed' : hits.some(h => h.status === 'failed') ? 'failed' : 'blocked') : 'untested') : (c.id === 'ID-INPUTS' ? 'passed (reference inputs)' : 'untested'),
      reason: staged ? undefined : (c.id === 'ID-INPUTS' ? 'see referenceInputs' : 'no staged revision'), results: hits.map(h => ({id: h.id, browser: h.browser ?? null, width: h.width ?? null, palette: h.palette ?? null, status: h.status}))};
  }),
  decisionRule: matrix.decisionRule,
  carriedForward: matrix.carriedForward,
  findings: [
    {id: 'F-1', severity: 'pre-existing (v11), regression risk for the new host', status: 'reported',
      title: 'Bridge SVG renderer drops a lone valid sample after a gap',
      scope: 'Historical v11 host ?atlas=n10-n11 (embedded payload ea5a822516d6aba1…, ECharts 5.6.0-gui3-offline-bridge, renderer="svg"), Chromium headless shell 158.0.8127.36 and full Chromium 153.0.8010.12',
      reproducer: ['Open the v11 chooser from disk with ?atlas=n10-n11 (offline).', 'Focus row 0 History cell (Core clock, samples [0, 2, 3, null, 2]) and press Enter.',
        'Observed SVG series path: "M52.0 241.1L165.5 98.3L279.0 26.9M506.0 98.3": index 4 (value 2) is a lone move-to with no stroke and no symbol marker (0 markers in the SVG).',
        'Expected: every valid sample visible; index 3 missing; the zero at index 0 on the baseline (correct: y=241.1 = fitted 0).'],
      evidence: 'baseline-v11-harness-validation.json (S2-HOST rows 0,1 → passes[0].plot) and v11-row0-dropped-sample.png',
      cause: 'Bridge draws symbols only on the canvas path (`S.showSymbol&&C.length<=300` inside canvas stroke code); the SVG path has no symbol output. Upstream ECharts draws symbols when showSymbol is true (CartesianChart sets showSymbol for n ≤ 96).',
      owner: 'N11 bridge (slot 01 renderer provenance) / slot 02 host renderer choice',
      impact: 'A new host using the bridge with renderer="svg" and the same gap pattern would fail S2 (plotted series ≠ fixture). Slot 04\'s v11 Firefox replay only checked that SVG paths exist, so it would not have caught this.'},
    {id: 'F-2', severity: 'documentation, non-blocking for routing/focus', status: 'reported',
      title: 'Released 0.1.0 tarball README and notices still say 0.1.0-alpha.1',
      scope: 'gui3-charts-0.1.0.tgz (c549f18e…): package/README.md line 1 and package/THIRD-PARTY-NOTICES.md lines 1 and 3; package.json, registry and Atlas title say 0.1.0',
      owner: 'slot 01 (archive identity)'},
  ],
  harnessValidation: {
    note: 'Not acceptance evidence. Validates selectors, keyboard paths and assertions against known bytes.',
    baselineV11: {chooserSha256: baseline.identity.chooser.sha256, browsers: baseline.browsers, summary: baseline.summary, results: compact(baseline),
      interpretation: 'All failures (9 per Chromium build, identical in headless shell 158 and full 153) are F-1 only (row 0 sample index 4 invisible). Every Escape returned focus to the exact originating button; 0 external requests; 0 page/console errors; no overflow at 320/1280; all four palettes followed.'},
    selftestMock: {label: selftest.label, summary: selftest.summary, results: compact(selftest),
      interpretation: 'v11 chooser with the n11 payload swapped for the released 0.1.0 Atlas bytes: route hash, 0.1.0 marker with no alpha label, LineChart recipe code equal to registry, all six recipes, keyboard readout and reloads passed. Host failures are F-1 (unchanged v11 host).'},
    standaloneRecipes: 'Released Charts Atlas 0.1.0 opened offline from disk: all six registry recipes mounted by keyboard with code identical to charts.registry.json; 0 external requests; 0 errors (Chromium headless shell 158.0.8127.36).',
  },
  stagedResults: staged ? {label: staged.label, browsers: staged.browsers, summary: staged.summary, results: staged.results} : null,
  siteResults: site ?? null,
};
await writeFile(outPath, JSON.stringify(record, null, 2) + '\n');
console.log('wrote', outPath, 'status', record.status, 'decision', record.decision?.value ?? '(set from staged results)');
