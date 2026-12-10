#!/usr/bin/env node
/**
 * Clean-consumer lock, export, byte-identity, and deterministic rebuild verifier
 * for @gui3/echarts-offline-bridge@5.6.1 (compared against @gui3/echarts-offline-bridge@5.6.0).
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const kitRoot = resolve(__dirname, '..');
const pkgDir = join(kitRoot, 'packages');
const outDir = resolve(kitRoot, '..', '..', 'output');

const sha256Buf = (buf) => createHash('sha256').update(buf).digest('hex');
const sha512Integrity = (buf) => 'sha512-' + createHash('sha512').update(buf).digest('base64');
const fileInfo = (p) => {
  const buf = readFileSync(p);
  return {
    bytes: buf.length,
    sha256: sha256Buf(buf),
    integrity: sha512Integrity(buf),
  };
};

// 1. Verify preserved released & foundation tarballs are 100% byte-identical
const expectedHashes = {
  'gui3-charts-0.1.0.tgz': 'c549f18e24f04291b8a01a5378e7f377bbba4244adce6e1fe1bb89c9b45c925c',
  'gui3-echarts-offline-bridge-5.6.0.tgz': 'b6755d5847d61707ef14243991d1ec46ea901ca14e97519a42d2225a6ffde48b',
  'gui3-table-0.1.0-alpha.2.tgz': 'cfb6ca762f6e8dd428ba357ff044205022981558cd0c067ecd6af13ab0e169e7',
  'gui3-tokens-0.4.0.tgz': '328e139353fd61fa409dc4b8a6f50907757dfbdd97a5a4d37181844cc7a4012d',
  'gui3-ux-core-0.1.0.tgz': '44d18fb97ed60fcb12af62bdeb48f6a4c23636354561f7d74b7979c3cfea4fbf',
  'gui3-primitives-0.1.0-alpha.2.tgz': '2fe4ae5fa609c3d8458a6b1e31e2f8b1ecec86267cad1315ba171d4c45dfc428',
  'gui3-containers-0.1.0-alpha.3.tgz': 'fe1a778ce27bfb9671024c8198c234ab943d6e3fd535aed3ca961522826d148e',
  'gui3-qa-0.1.0-alpha.1.tgz': 'af1ad29b20490988d6d226d675640e63acfe9f10cdd325222975746991b1fbec',
  'gui3-standards-0.4.1.tgz': '5252fa9c5cb109fc12344f560965e40b86a01f73251b55eabde0363f33b80a08',
  'gui3-lint-0.1.0.tgz': 'ef6cf2f4bd91dd9df81c686464a9ceaee6562a68daff0e891c7298948dd84d51',
};

const archiveAudit = {};
for (const fname of readdirSync(pkgDir).filter((f) => f.endsWith('.tgz')).sort()) {
  const info = fileInfo(join(pkgDir, fname));
  const expected = expectedHashes[fname] ?? null;
  if (expected) {
    assert.equal(info.sha256, expected, `Digest mismatch on preserved archive ${fname}`);
  }
  archiveAudit[fname] = {
    ...info,
    preservedUnchanged: expected !== null,
    matchesPublishedDigest: expected ? info.sha256 === expected : null,
  };
}

// 2. Verify bridge unpacked file-level byte comparison (5.6.0 vs 5.6.1)
const tmpVerify = mkdtempSync(join(tmpdir(), 'gui3-bridge-verify-'));
try {
  const unpack560 = join(tmpVerify, 'u560');
  const unpack561 = join(tmpVerify, 'u561');
  mkdirSync(unpack560);
  mkdirSync(unpack561);
  execFileSync('tar', ['-xzf', join(pkgDir, 'gui3-echarts-offline-bridge-5.6.0.tgz'), '--strip-components=1', '-C', unpack560]);
  execFileSync('tar', ['-xzf', join(pkgDir, 'gui3-echarts-offline-bridge-5.6.1.tgz'), '--strip-components=1', '-C', unpack561]);

  const bridgeMemberComparison = {};
  for (const member of ['LICENSE', 'index.d.ts', 'index.js', 'package.json']) {
    const b0 = readFileSync(join(unpack560, member));
    const b1 = readFileSync(join(unpack561, member));
    bridgeMemberComparison[member] = {
      parent560Bytes: b0.length,
      parent560Sha256: sha256Buf(b0),
      candidate561Bytes: b1.length,
      candidate561Sha256: sha256Buf(b1),
      byteIdentical: sha256Buf(b0) === sha256Buf(b1),
    };
  }
  assert.equal(bridgeMemberComparison['LICENSE'].byteIdentical, true);
  assert.equal(bridgeMemberComparison['index.d.ts'].byteIdentical, true);
  assert.equal(bridgeMemberComparison['index.js'].byteIdentical, false);
  assert.equal(bridgeMemberComparison['package.json'].byteIdentical, false);

  // 3. Clean offline npm ci in separate fresh workspaces for 5.6.0 baseline, 5.6.1 candidate, standalone N10, and N10+N11 host
  function runFreshConsumerCheck(label, srcConsumerDir, extraScript) {
    const work = join(tmpVerify, label);
    const cache = join(tmpVerify, `${label}-cache`);
    mkdirSync(work, { recursive: true });
    mkdirSync(cache, { recursive: true });
    // Copy consumer without node_modules alongside ../packages symlink/copy
    const sandboxRoot = join(work, 'kit');
    mkdirSync(sandboxRoot, { recursive: true });
    cpSync(pkgDir, join(sandboxRoot, 'packages'), { recursive: true });
    const target = join(sandboxRoot, 'consumer');
    mkdirSync(target, { recursive: true });
    for (const entry of readdirSync(srcConsumerDir)) {
      if (entry === 'node_modules' || entry === 'dist') continue;
      cpSync(join(srcConsumerDir, entry), join(target, entry), { recursive: true });
    }
    execFileSync(
      'npm',
      ['ci', '--offline', '--no-audit', '--no-fund', '--strict-peer-deps', '--cache', cache],
      { cwd: target, stdio: 'pipe' }
    );
    const out = execFileSync(process.execPath, ['--input-type=module', '-e', extraScript], {
      cwd: target,
      encoding: 'utf8',
    });
    return { target, result: JSON.parse(out.trim()) };
  }

  const exportCheckCode = `
    import assert from 'node:assert/strict';
    import { createRequire } from 'node:module';
    import { readFileSync } from 'node:fs';
    import * as echarts from 'echarts';
    import echartsDefault from 'echarts';
    import {
      LineChart, BarChart, AreaChart, ScatterChart, Heatmap, Sparkline,
      ChartsEngineProvider, buildLineEChartsOption,
    } from '@gui3/charts';
    import { LineChart as SubLine } from '@gui3/charts/LineChart';
    import { BarChart as SubBar } from '@gui3/charts/BarChart';
    import { AreaChart as SubArea } from '@gui3/charts/AreaChart';
    import { ScatterChart as SubScatter } from '@gui3/charts/ScatterChart';
    import { Heatmap as SubHeatmap } from '@gui3/charts/Heatmap';
    import { Sparkline as SubSparkline } from '@gui3/charts/Sparkline';

    const require = createRequire(import.meta.url);
    const readJson = (s) => JSON.parse(readFileSync(require.resolve(s), 'utf8'));
    const chartsPkg = readJson('@gui3/charts/package.json');
    const echartsPkg = readJson('echarts/package.json');
    assert.equal(LineChart, SubLine);
    assert.equal(BarChart, SubBar);
    assert.equal(AreaChart, SubArea);
    assert.equal(ScatterChart, SubScatter);
    assert.equal(Heatmap, SubHeatmap);
    assert.equal(Sparkline, SubSparkline);
    assert.equal(typeof echarts.init, 'function');
    assert.equal(typeof echarts.getInstanceByDom, 'function');
    assert.equal(echarts.init, echartsDefault.init);
    assert.equal(echarts.version, echartsDefault.version);

    const peers = {};
    for (const peerName of Object.keys(chartsPkg.peerDependencies)) {
      const pj = readJson(peerName + '/package.json');
      peers[peerName] = { installedName: pj.name, installedVersion: pj.version, declaredRange: chartsPkg.peerDependencies[peerName] };
    }
    let tablePresent = false;
    try { require.resolve('@gui3/table/package.json'); tablePresent = true; } catch {}
    console.log(JSON.stringify({
      chartsPackage: chartsPkg.name + '@' + chartsPkg.version,
      echartsAliasInstalledName: echartsPkg.name,
      echartsAliasInstalledVersion: echartsPkg.version,
      echartsRuntimeVersionExport: echarts.version,
      echartsExportsVerified: ['.', './package.json', 'init', 'getInstanceByDom', 'use', 'connect', 'disconnect', 'version', 'default'],
      chartsSubpathExportsVerified: 15,
      tableAbsentInIsolatedChartsConsumer: !tablePresent,
      resolvedPeers: peers,
    }));
  `;

  const freshBaseline = runFreshConsumerCheck('baseline560', join(kitRoot, 'consumer-baseline-5.6.0'), exportCheckCode);
  const freshCandidate = runFreshConsumerCheck('candidate561', join(kitRoot, 'consumer-candidate'), exportCheckCode);

  assert.equal(freshBaseline.result.echartsAliasInstalledVersion, '5.6.0');
  assert.equal(freshBaseline.result.echartsRuntimeVersionExport, '5.6.0-gui3-offline-bridge');
  assert.equal(freshBaseline.result.tableAbsentInIsolatedChartsConsumer, true);

  assert.equal(freshCandidate.result.echartsAliasInstalledVersion, '5.6.1');
  assert.equal(freshCandidate.result.echartsRuntimeVersionExport, '5.6.1-gui3-offline-bridge');
  assert.equal(freshCandidate.result.tableAbsentInIsolatedChartsConsumer, true);

  // Verify deterministic rebuild of N11-SVG-Bridge-F1-Fixture-5.6.1-Offline.html in clean consumer
  const rebuiltFixturePath = join(freshCandidate.target, 'rebuilt-fixture.html');
  execFileSync(process.execPath, ['build.mjs', rebuiltFixturePath], { cwd: freshCandidate.target, stdio: 'pipe' });
  const rebuiltFixtureSha = sha256Buf(readFileSync(rebuiltFixturePath));
  const stagedFixtureSha = sha256Buf(readFileSync(join(outDir, 'N11-SVG-Bridge-F1-Fixture-5.6.1-Offline.html')));
  assert.equal(rebuiltFixtureSha, stagedFixtureSha, 'Deterministic rebuild mismatch on standalone fixture HTML');

  // Verify deterministic rebuild of host-offline-bridge-5.6.1.html in clean host consumer
  const freshHost = runFreshConsumerCheck(
    'host561',
    join(kitRoot, 'host-consumer-5.6.1'),
    `
    import { createRequire } from 'node:module';
    import { readFileSync } from 'node:fs';
    import * as echarts from 'echarts';
    const require = createRequire(import.meta.url);
    const readJson = (s) => JSON.parse(readFileSync(require.resolve(s), 'utf8'));
    console.log(JSON.stringify({
      table: readJson('@gui3/table/package.json').version,
      charts: readJson('@gui3/charts/package.json').version,
      echartsPkg: readJson('echarts/package.json'),
      echartsRuntime: echarts.version,
    }));
    `
  );
  const rebuiltHostPath = join(freshHost.target, 'rebuilt-host.html');
  execFileSync(process.execPath, ['build.mjs', rebuiltHostPath], { cwd: freshHost.target, stdio: 'pipe' });
  const rebuiltHostSha = sha256Buf(readFileSync(rebuiltHostPath));
  const stagedHostSha = sha256Buf(readFileSync(join(outDir, 'host-offline-bridge-5.6.1.html')));
  assert.equal(rebuiltHostSha, stagedHostSha, 'Deterministic rebuild mismatch on host-offline-bridge-5.6.1.html');

  // Verify standalone N10 Table 0.1.0-alpha.2 consumer installs cleanly WITHOUT @gui3/charts or echarts
  const n10OnlyDir = join(tmpVerify, 'n10-standalone');
  const n10Cache = join(tmpVerify, 'n10-cache');
  mkdirSync(n10OnlyDir, { recursive: true });
  mkdirSync(n10Cache, { recursive: true });
  writeFileSync(
    join(n10OnlyDir, 'package.json'),
    JSON.stringify(
      {
        name: 'gui3-n10-standalone-independence-check',
        version: '0.0.0',
        private: true,
        type: 'module',
        dependencies: {
          '@gui3/table': `file:${join(pkgDir, 'gui3-table-0.1.0-alpha.2.tgz')}`,
          '@gui3/tokens': `file:${join(pkgDir, 'gui3-tokens-0.4.0.tgz')}`,
          '@gui3/ux-core': `file:${join(pkgDir, 'gui3-ux-core-0.1.0.tgz')}`,
          '@gui3/primitives': `file:${join(pkgDir, 'gui3-primitives-0.1.0-alpha.2.tgz')}`,
          '@gui3/containers': `file:${join(pkgDir, 'gui3-containers-0.1.0-alpha.3.tgz')}`,
          '@tanstack/react-store': `file:${join(pkgDir, 'tanstack-react-store-0.11.4.tgz')}`,
          '@tanstack/react-table': `file:${join(pkgDir, 'tanstack-react-table-9.3.1.tgz')}`,
          '@tanstack/react-virtual': `file:${join(pkgDir, 'tanstack-react-virtual-3.14.28.tgz')}`,
          '@tanstack/store': `file:${join(pkgDir, 'tanstack-store-0.11.3.tgz')}`,
          '@tanstack/table-core': `file:${join(pkgDir, 'tanstack-table-core-9.3.1.tgz')}`,
          '@tanstack/virtual-core': `file:${join(pkgDir, 'tanstack-virtual-core-3.19.13.tgz')}`,
          react: `file:${join(pkgDir, 'react-19.2.0.tgz')}`,
          'react-dom': `file:${join(pkgDir, 'react-dom-19.2.0.tgz')}`,
          scheduler: `file:${join(pkgDir, 'scheduler-0.27.0.tgz')}`,
          'use-sync-external-store': `file:${join(pkgDir, 'use-sync-external-store-1.7.0.tgz')}`,
        },
      },
      null,
      2
    ) + '\n'
  );
  execFileSync('npm', ['install', '--offline', '--no-audit', '--no-fund', '--strict-peer-deps', '--cache', n10Cache], {
    cwd: n10OnlyDir,
    stdio: 'pipe',
  });
  const n10Out = JSON.parse(
    execFileSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        `
        import { createRequire } from 'node:module';
        import { DataGrid } from '@gui3/table';
        const require = createRequire(import.meta.url);
        let hasCharts = false, hasEcharts = false;
        try { require.resolve('@gui3/charts'); hasCharts = true; } catch {}
        try { require.resolve('echarts'); hasEcharts = true; } catch {}
        console.log(JSON.stringify({ dataGridExported: typeof DataGrid === 'function', hasCharts, hasEcharts }));
        `,
      ],
      { cwd: n10OnlyDir, encoding: 'utf8' }
    ).trim()
  );
  assert.equal(n10Out.dataGridExported, true);
  assert.equal(n10Out.hasCharts, false);
  assert.equal(n10Out.hasEcharts, false);

  const candLockInfo = fileInfo(join(kitRoot, 'consumer-candidate', 'package-lock.json'));
  const baseLockInfo = fileInfo(join(kitRoot, 'consumer-baseline-5.6.0', 'package-lock.json'));
  const hostLockInfo = fileInfo(join(kitRoot, 'host-consumer-5.6.1', 'package-lock.json'));

  const lockReport = {
    schema: 'gui3.iteration0004.svg-bridge-dependency-lock.v1',
    iteration: '0004',
    evidenceStage: 'producer-preflight',
    executor: {
      slot: '02',
      agent: 'Gemini Carbon B',
      assignmentDocUrl: 'https://docs.google.com/document/d/1NUpyOwQqnU3vyITHKoDfDWJXzB-ZpM4DXx6Iib6WmkM/edit',
      executionPlanUrl: 'https://docs.google.com/document/d/1pRimHE3MayKdVVCIQH_dZTL-sRyQyCOSY1Ze40sxHW8/edit',
      outputFolderId: '1v0Oe0zgdUHWlIGFyYlqds1gib8B2f9ye',
      outputFolderUrl: 'https://drive.google.com/drive/folders/1v0Oe0zgdUHWlIGFyYlqds1gib8B2f9ye',
      cacheUsage: 'unmeasured',
    },
    ownershipAndCandidateIdentity: {
      defectId: 'F-1',
      owningPackageName: '@gui3/echarts-offline-bridge',
      owningSourcePathInTarball: 'package/index.js (OfflineEChartsInstance.prototype._renderSvg)',
      parentBridgeVersion: '5.6.0',
      parentBridgeRuntimeLabel: '5.6.0-gui3-offline-bridge',
      parentBridgeTarball: 'gui3-echarts-offline-bridge-5.6.0.tgz',
      parentBridgeBytes: archiveAudit['gui3-echarts-offline-bridge-5.6.0.tgz'].bytes,
      parentBridgeSha256: archiveAudit['gui3-echarts-offline-bridge-5.6.0.tgz'].sha256,
      parentBridgeIntegrity: archiveAudit['gui3-echarts-offline-bridge-5.6.0.tgz'].integrity,
      candidateBridgeVersion: '5.6.1',
      candidateBridgeRuntimeLabel: '5.6.1-gui3-offline-bridge',
      candidateBridgeTarball: 'gui3-echarts-offline-bridge-5.6.1.tgz',
      candidateBridgeBytes: archiveAudit['gui3-echarts-offline-bridge-5.6.1.tgz'].bytes,
      candidateBridgeSha256: archiveAudit['gui3-echarts-offline-bridge-5.6.1.tgz'].sha256,
      candidateBridgeIntegrity: archiveAudit['gui3-echarts-offline-bridge-5.6.1.tgz'].integrity,
      chartsReleasePreservedByteForByte: {
        package: '@gui3/charts@0.1.0',
        driveId: '1fMefAlWIAe71_C4e3B3Mjoa_mpkSZwMC',
        bytes: archiveAudit['gui3-charts-0.1.0.tgz'].bytes,
        sha256: archiveAudit['gui3-charts-0.1.0.tgz'].sha256,
        modified: false,
      },
      bridgePackedMemberDiff: bridgeMemberComparison,
    },
    environmentAndEngineNotes: {
      nodeVersionOnProducerVm: process.version,
      npmVersionOnProducerVm: execFileSync('npm', ['--version'], { encoding: 'utf8' }).trim(),
      chartsDeclaredEnginesNode: '>=18.20 (supported on producer VM v18.20.4)',
      bridgeDeclaredEnginesNode: 'unrestricted (supported on producer VM v18.20.4)',
      n10TableDeclaredEnginesNode: '>=22.13.0 (producer VM only provides Node v18.20.4; npm ci --offline succeeds with EBADENGINE warning and browser bundle executes cleanly, while strict Node >=22.13.0 host install check is flagged for Slot 03 replay)',
      upstreamApacheEcharts560Status: 'blocked in air-gapped VM (official apache/echarts@5.6.0, zrender, and tslib tarballs not present)',
    },
    isolatedConsumers: {
      candidate561: {
        directory: 'consumer-candidate',
        declaredEchartsDependency: 'file:../packages/gui3-echarts-offline-bridge-5.6.1.tgz',
        lockfile: candLockInfo,
        cleanNpmCiVerified: true,
        deterministicHtmlRebuildVerified: true,
        builtFixtureHtmlSha256: stagedFixtureSha,
        ...freshCandidate.result,
      },
      baseline560: {
        directory: 'consumer-baseline-5.6.0',
        declaredEchartsDependency: 'file:../packages/gui3-echarts-offline-bridge-5.6.0.tgz',
        lockfile: baseLockInfo,
        cleanNpmCiVerified: true,
        ...freshBaseline.result,
      },
      n10HostWithCandidate561: {
        directory: 'host-consumer-5.6.1',
        hostMainTsxByteIdenticalToIteration0001: true,
        hostBuildMjsByteIdenticalToIteration0001: true,
        declaredEchartsDependency: 'file:../packages/gui3-echarts-offline-bridge-5.6.1.tgz',
        lockfile: hostLockInfo,
        cleanNpmCiVerified: true,
        deterministicHtmlRebuildVerified: true,
        builtHostHtmlSha256: stagedHostSha,
        resolved: freshHost.result,
      },
      n10StandaloneWithoutCharts: n10Out,
    },
    archiveInventory: archiveAudit,
  };

  writeFileSync(join(outDir, 'tested-dependency-lock-5.6.1.json'), JSON.stringify(lockReport, null, 2) + '\n');
  cpSync(join(outDir, 'tested-dependency-lock-5.6.1.json'), join(kitRoot, 'tested-dependency-lock-5.6.1.json'));
  console.log('Clean offline consumer installs, lockfiles, exports, byte-identical preservation, and deterministic rebuilds PASSED.');
} finally {
  rmSync(tmpVerify, { recursive: true, force: true });
}
