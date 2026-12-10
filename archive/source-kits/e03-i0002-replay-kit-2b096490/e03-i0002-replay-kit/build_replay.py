import json, sys, hashlib, os
S, OUT = sys.argv[1], sys.argv[2]
J = lambda p: json.load(open(p))
staged, grid, f1, site, sitehost, ident = (J(f'{S}/out/staged-results.json'), J(f'{S}/out/hostgrid-results.json'), J(f'{S}/out/f1-results.json'),
                                         J(f'{S}/out/site-results.json'), J(f'{S}/out/sitehost-results.json'), J(f'{S}/r1/extracted/identity.json'))
H = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def esc_from_staged(results):
    n = ok = 0
    for r in results:
        o = r.get('observed') if isinstance(r.get('observed'), dict) else {}
        stack = [o]
        while stack:
            x = stack.pop()
            if isinstance(x, dict):
                f = x.get('focusAfterEscape')
                if isinstance(f, dict): n += 1; ok += bool(f.get('exact') and f.get('ownerDocumentHasFocus'))
                elif isinstance(x.get('focus'), bool) and ('rowId' in x or 'plot' in x): n += 1; ok += x['focus']
                stack.extend(v for k, v in x.items() if k != 'focusAfterEscape')
            elif isinstance(x, list): stack.extend(x)
    return n, ok
cn, cok = esc_from_staged(staged['results'])
gn, gok = grid['summary']['escapes'], grid['summary']['escapesExact']
sh = [p for r in sitehost['results'] for p in (r['observed'].get('passes') or [])]
sn, sok = len(sh), sum(1 for p in sh if p['focusExact'] and p['hasFocus'])
fn, fok = len(f1['runs']), sum(1 for r in f1['runs'] if r.get('focus', {}).get('exact') and r['focus'].get('hasFocus'))
ext = sum(len(r['observed'].get('externalRequests', [])) for r in staged['results'] if isinstance(r.get('observed'), dict)) + \
      sum(len(r['log']['external']) for r in grid['runs'] if 'log' in r) + sum(r['log']['external'] for r in f1['runs'] if 'log' in r) + \
      sum(len(r['observed'].get('externalRequests', [])) for r in site['results']) + sum(len(r['observed'].get('external', []) or []) for r in sitehost['results'])
err = sum(len(r['observed'].get('pageErrors', [])) + len(r['observed'].get('consoleErrors', [])) for r in staged['results'] if isinstance(r.get('observed'), dict)) + \
      sum(len(r['log']['pageErrors']) + len(r['log']['consoleErrors']) for r in grid['runs'] if 'log' in r) + \
      sum(len(r['log']['pageErrors']) + len(r['log']['consoleErrors']) for r in f1['runs'] if 'log' in r) + \
      sum(len(r['observed'].get('pageErrors', [])) + len(r['observed'].get('consoleErrors', [])) for r in site['results']) + \
      sum(len(r['observed'].get('pageErrors', []) or []) + len(r['observed'].get('consoleErrors', []) or []) for r in sitehost['results'])
cnt = lambda rs, k='status': {s: sum(1 for r in rs if r.get(k) == s) for s in sorted({r.get(k) for r in rs})}
F = 'https://drive.google.com/file/d/'
R = {
 'schema': 'gui3.iteration.e03-replay.v1', 'iteration': '0002', 'executor': '03', 'role': 'independent reviewer (staged acceptance + reference review)',
 'recordedAt': '2026-11-30T02:55:14Z', 'cacheUsage': 'unmeasured', 'resultLabel': 'staged acceptance (Atlas r1) — not preflight, not publication readback',
 'supersedes': 'Iteration 0001 QA r2 decision 18EYQHrimfx3Jv5LmHx9mdnr_gPDE5xQn (HOLD, no staged revision) — for the Atlas track only',
 'decisions': {
  'atlas': {'revision': 'r1', 'decision': 'HOLD', 'kind': 'blocked, not failed', 'defectsFound': 0,
    'blockedCheck': 'ID-STAGED (source half): GUI3-Atlas-Iteration-0002-r1-Source.zip 1whSEytW8KN24d2DlWVhKN4PxZGBOG5s8 (27,106,214 B) exceeds the Drive connector 10 MB download limit; Drive ID, revision 0B8rPA87arommTm9HMlBVR3N6b2J0Wmgwc1NiWE9hMlRLU3JjPQ and byte size verified from metadata; SHA-256 d43c8680…65dd NOT verified by Executor 03',
    'passedBytes': {'chooser': 'e54f600a35226b60b67d371dedf5bc02e34fb0cac939e039aa7d475fb85f9858', 'site': '44319562002c39184f6402a118f94894a253e9ef77abf39017b6baebbfdbfaf4', 'routeManifest': '6c17f6e9ddb4530ebec61752ff942a8aee93dee20b1181c953eef913b3587d7d',
      'embeddedCharts': '67be13b8b0ce627792349a787274d5df0d6f60cb03b1e5c66c1ac5074fe0a1b4', 'embeddedHost': '9aa76f319b0c7299bf63421b12a029e9739d7dce645c4eaf8af8d6d562626ff7'},
    'conversionRule': 'Converts to ACCEPT for exactly these bytes, without re-running browser checks, once a connector-downloadable byte-identical copy of the Source ZIP (e.g. split ≤9 MB parts + per-part SHA-256) reassembles to d43c8680bd0ec0df7457913cd46b79a00cc0f0c104acf97c9fa2278042cc65dd and its built chooser equals e54f600a…9858.',
    'scope': 'Shipped fixture only (row 0 [0,2,4,null,3,1], row 1 [1,3,2,4,3,5]); SVG renderer; React 19.2.0 + ECharts 5.6.0-gui3-offline-bridge (bridge-only, not upstream Apache ECharts 5.6.0); offline file:// chooser and 127.0.0.1 Site; not the live Site.'},
  'reference': {'revision': 'r1', 'bundle': '1nVOuCkcXv77EENdXz2YOm3O5wVVVR4Xs', 'sha256': '04f4a7afa74b5e9fa64e6ab8005f9ea3254695ccf3f1f69cd93714c576d252ec', 'decision': 'HOLD', 'kind': 'changes required (attribution of inferred behaviour)',
    'requiredCorrections': ['R-1 Q-preserves-time-span/scroll stated as documented; source only says "Press \'Q\' to toggle the tab drawer."', 'R-2 "collapsible left sidebar (v57.1)"; v57 blog says "the sidebar is collapsible" inside the query-results-grid bullet', 'R-3 "Open Android example"/"Open Chrome example" labels not in source ("Click one of the examples in the \'New Trace\' section of the sidebar")', 'R-4 N12 takeaway asserts Perfetto "provides no per-item DOM focus return target"; docs are silent — state as unmeasured']},
  'indexDiff': {'file': '1Rl3lRWQgb9vpSGujFffEhEnVCezmTrr56pSyvG_fFQ4', 'decision': 'PASS with two required wording corrections (C-1 browser versions + replay binding, C-2 fixture/F-1 scope)', 'applyOnlyAfter': 'Atlas ACCEPT'}},
 'environment': {'host': 'Claude Code cloud container (Linux 6.18), offline browser contexts', 'node': 'v22.23.5', 'playwright': '1.63.0',
   'browsers': staged['browsers'], 'browserBuilds': {'chromium': 'Playwright chromium_headless_shell-1243 (Chrome for Testing 158.0.8127.36)', 'chromium-full': 'Playwright chromium-1243, channel chromium (new headless)',
     'firefox': 'Playwright firefox-1543 (Firefox 155.0), zip sha256 b0905e84427cc162b9a6e4392be14e5e54e0ade911c83639962c8078b273565e, via FIREFOX_EXECUTABLE'},
   'network': 'file:// chooser: context offline, every http(s)/ws request aborted and recorded; Site: served from 127.0.0.1 ephemeral port, every non-origin request aborted and recorded',
   'comparisonToExecutor04Preflight': 'Executor 04 preflight used Chromium 158.0.8127.0 and Firefox 146.0.1; this acceptance used Chromium 158.0.8127.36 and Firefox 155.0.'},
 'harness': {'base': {'name': 'harness-source-v2.zip', 'driveId': '178ZKCIe00e5rfiHeyaa6rwJ7SKO8DLAL', 'sha256': 'b1d603e4eb106ea157ac1252a61163193213ef66c6b109ef7ec021b8996a8c84', 'bytes': 48317},
   'matrix': {'driveId': '1QQxakBweX0H7bUG4HVuL25Lnszn8gmRK', 'sha256': '1d8f0fb2dcf3318e23136aa750dd63b85a616149e4786b2a0c132a8c5bb33a58'},
   'f1Reproducer': {'driveId': '1qz94aAuMD6A1eOS1GLOf1BFcx6sDCEVP', 'sha256': '51578491a6126866db55b507e59f72ff360d739302cfb9ecebb3621f4e4e037c'},
   'extensionsThisRun': {n: H(p) for n, p in [('hostgrid.mjs', f'{S}/run/hostgrid.mjs'), ('rowpass.mjs', f'{S}/run/rowpass.mjs'), ('f1.mjs', f'{S}/run/f1.mjs'), ('sitehost.mjs', f'{S}/run/sitehost.mjs'),
       ('identity.py', f'{S}/scripts/identity.py'), ('config.staged.r1.json', f'{S}/run/config.staged.r1.json'), ('site-config.r1.json', f'{S}/run/site-config.r1.json')]},
   'note': 'Extensions reuse harness v2 lib.mjs assertions unchanged (tabTo sentinel, focusIdentity, readSvgPlot/checkPlot, formatChartNumber, applyPalette).'},
 'inputs': {
  'atlasR1': {
   'handoff': {'file': 'destination-readback.md', 'driveId': '1BbqxFN556gd1HTuExF09d553vNdK3-UW', 'url': F + '1BbqxFN556gd1HTuExF09d553vNdK3-UW/view'},
   'chooser': {'driveId': '1BdzGcTP16U-zFOeDf5cUnt42qym12Zzm', 'revision': '0B8rPA87arommSFR4dDRvOWxUNW5ZSWk0Vk9YYndmZCtWTGRvPQ', 'bytes': 7649156, 'sha256Handoff': 'e54f600a35226b60b67d371dedf5bc02e34fb0cac939e039aa7d475fb85f9858', 'sha256Observed': ident['chooser']['sha256'], 'verified': True},
   'sourceZip': {'driveId': '1whSEytW8KN24d2DlWVhKN4PxZGBOG5s8', 'revision': '0B8rPA87arommTm9HMlBVR3N6b2J0Wmgwc1NiWE9hMlRLU3JjPQ', 'bytes': 27106214, 'sha256Handoff': 'd43c8680bd0ec0df7457913cd46b79a00cc0f0c104acf97c9fa2278042cc65dd', 'sha256Observed': None, 'verified': False, 'blockedBy': 'Drive connector 10 MB download limit; no Drive checksum exposed in metadata'},
   'site': {'driveId': '10XJanochteuplzZ9nZjLre8_k7yeSPq0', 'revision': '0B8rPA87arommNGtUNHBMVFBDdVkzVkxOT21SY2QrY3J3NVhJPQ', 'bytes': 2965281, 'sha256Handoff': '44319562002c39184f6402a118f94894a253e9ef77abf39017b6baebbfdbfaf4', 'sha256Observed': H(f'{S}/r1/site-tar/GUI3-Atlas-Iteration-0002-r1-Site.tar.gz'), 'verified': True, 'files': 55, 'stagedSourceCommit': 'e15fb10f588ed1c96bd302c1cb7ea5e8deb59bae'},
   'routeManifest': {'driveId': '1Tdsx8yLTAk9kroeOGo8uxNpnRxb7lcpW', 'revision': '0B8rPA87arommeU1INHNHdGNGVytTVm03TzJob1NWL0JNOFd3PQ', 'bytes': 25303, 'sha256Handoff': '6c17f6e9ddb4530ebec61752ff942a8aee93dee20b1181c953eef913b3587d7d', 'sha256Observed': H(f'{S}/r1/manifest/route-manifest.json'), 'verified': True},
   'hostedPreflight': {'driveId': '1tat3O_-MtAQk6zeqB4FS5sTTrIg8KX9j', 'sha256Observed': H(f'{S}/r1/preflight/GUI3-Atlas-Iteration-0002-r1-Hosted-Preflight.json'), 'note': 'Executor 04 engineering preflight; read, not relied on'}},
  'reference': {'v11Chooser': {'driveId': '17NSNt_-MDgTSuU2AdbXRqqlZuJRCEMhb', 'sha256': ident['v11']['sha256'], 'bytes': ident['v11']['bytes']},
    'registry': {'driveId': '1_4mjMAaCds4jrzBut98Z9J9lWxeruV6p', 'sha256': H(f'{S}/in/registry/charts.registry.json')},
    'n10OnlyChooser': {'driveId': '1GtohBwBuOFfGKhEiewrTJt6jxRSNNUdJ', 'sha256': H(f'{S}/in/n10only/chooser.html')}, 'n10OnlySource': {'driveId': '19JOhnI1AsAQO-TBD44gDB-eMKnOw5Cwx', 'sha256': H(f'{S}/in/n10only/source.zip')}},
  'slot01': {'indexDiff': '1Rl3lRWQgb9vpSGujFffEhEnVCezmTrr56pSyvG_fFQ4 (Google Doc, read as exported text 2026-11-30T02:4xZ)', 'evidenceLedger': {'driveId': '1WZuQvT-VMvPB9P9Pi3fxSBbTYDRwvfXd', 'sha256': H(f'{S}/in/s01/evidence-ledger.json')}},
  'slot02': {'bundleZip': {'driveId': '1nVOuCkcXv77EENdXz2YOm3O5wVVVR4Xs', 'sha256': H(f'{S}/in/s02/zip/perfetto-reference-bundle-r1.zip'), 'bytes': 13384},
    'members': {p: H(os.path.join(f'{S}/in/s02/x', p)) for p in ['22-telemetry-eda--perfetto-ui--60fps-multi-gb-wasm-kernel-trace-wasd-sql-drawer-screenshots/README.md', '22-telemetry-eda--perfetto-ui--60fps-multi-gb-wasm-kernel-trace-wasd-sql-drawer-screenshots/capture-manifest.json', '22-telemetry-eda--perfetto-ui--60fps-multi-gb-wasm-kernel-trace-wasd-sql-drawer-screenshots/synthetic-master-detail-trace.json', 'proposed-catalog-entry-r1.md']},
    'handoff': '1v0HUKf4Z4Wc8dNRVou_y0I6YrXo3jf9EiiEOhd8xRgg', 'stagedFolder': '1KOUQ4gKa9LScHtDSqVY6YHZ6q9ar3YE4', 'destinationUntouchedAtReview': {'catalogModifiedTime': '2026-11-29T09:50:12.856Z', 'refsAppsChildren': 0}}},
 'summary': {
  'identityChecks': cnt(ident['checks']), 'harnessReplay': staged['summary'], 'hostGrid': grid['summary'], 'siteAssets': cnt(site['results']), 'siteHosted': cnt(sitehost['results']),
  'escapes': {'stagedChooserHarness': f'{cok}/{cn}', 'stagedChooserHostGrid': f'{gok}/{gn}', 'stagedSiteHosted': f'{sok}/{sn}', 'directHostF1Probes (not acceptance)': f'{fok}/{fn}'},
  'externalRequestsTotal': ext, 'pageAndConsoleErrorsTotal': err,
  'permittedLocalSiteAssets': 'same-origin 127.0.0.1 only; per-route lists in raw.siteAssets[*].observed.localAssets; all 200 and equal to route-manifest hostedInventory'},
 'f1': {'renderer': 'ECharts 5.6.0-gui3-offline-bridge, svg', 'shape': 'any isolated valid sample (run of length 1 bounded by null or series end on both sides) is drawn as a bare SVG move-to with no stroke and no symbol (markerCount 0); the accessible table still shows the value',
   'cases': [{k: r.get(k) for k in ('browser', 'file', 'sha256', 'values', 'expect')} | {'invisibleSamples': r['plot']['invisibleSamples'], 'pass': r['plot']['pass'], 'lineD': r['plot']['lineD'], 'tableValues': [x[2] for x in r['table']['rows']], 'focusExact': r['focus']['exact']} for r in f1['runs'] if 'plot' in r],
   'shippedFixtureRegression': False},
 'carriedForward': {'M6-Charts': 'open', 'M6-Table': 'open', 'upstreamApacheECharts560Replay': 'blocked (slot 01)', 'untested': ['native Code-OSS windows / AuxiliaryWindow', 'physical 60 Hz display cadence', 'manual screen reader', 'approved visual baseline', 'OS forced colors', 'live Site (custom owner-only access; v11 remains live; no deployment authorized)', 'source ZIP rebuild parity (not attempted; bytes unavailable)'], 'F-2': 'packed README/THIRD-PARTY-NOTICES still say 0.1.0-alpha.1 (slot 01, nonblocking)'},
 'raw': {'identity': ident['checks'], 'embedded': ident['embedded'], 'harnessReplay': staged, 'hostGrid': grid, 'f1': f1, 'siteAssets': site, 'siteHosted': sitehost},
}
json.dump(R, open(OUT, 'w'), indent=1, ensure_ascii=False); open(OUT, 'a').write('\n')
print(json.dumps(R['summary'], indent=1, ensure_ascii=False))
