import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

import {
  THEMES,
  DENSITIES,
  RAIL_MODES,
  TAB_MODES,
  buildModeMatrix,
  expectedMetricPx,
  evaluateTokenMatrix,
  verifyReducedMotionTokens,
  contrastRatio,
  evaluateRegistryContrast,
  auditRenderedContrast,
  assertZeroHeaderShift,
  assertCompactRibbon,
  assertHostChromeInvariance,
  assertSplitPaneBounds,
  auditAccessibilitySnapshot,
  decodePng,
  diffPngBuffers,
  createQaCommandBridge,
  shouldIsolateKeybinding,
  createConformanceReport,
  formatConformanceMarkdown
} from '../dist/index.js';

const here = dirname(fileURLToPath(import.meta.url));
const workbenchContract = JSON.parse(readFileSync(resolve(here, 'fixtures/workbench.json'), 'utf8'));
const tokensRegistry = JSON.parse(readFileSync(resolve(here, 'fixtures/tokens.registry.json'), 'utf8'));

function makeSolidPng(width, height, [r, g, b, a = 255], overridePixel = null) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const stride = width * 4;
  const raw = Buffer.alloc(height * (stride + 1));
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    for (let x = 0; x < width; x++) {
      const off = y * (stride + 1) + 1 + x * 4;
      if (overridePixel && overridePixel.x === x && overridePixel.y === y) {
        raw[off] = overridePixel.rgba[0];
        raw[off + 1] = overridePixel.rgba[1];
        raw[off + 2] = overridePixel.rgba[2];
        raw[off + 3] = overridePixel.rgba[3] ?? 255;
      } else {
        raw[off] = r;
        raw[off + 1] = g;
        raw[off + 2] = b;
        raw[off + 3] = a;
      }
    }
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const t = Buffer.from(type, 'ascii');
    const crc = Buffer.alloc(4);
    return Buffer.concat([len, t, data, crc]);
  };
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

test('48-mode matrix covers 4 themes × 3 densities × 2 rail × 2 tab modes and validates N01/N03 axis decoupling', () => {
  const modes = buildModeMatrix();
  assert.equal(modes.length, 48);
  assert.equal(THEMES.length * DENSITIES.length * RAIL_MODES.length * TAB_MODES.length, 48);

  const readings = modes.map((mode) => {
    const tokens = {};
    for (const [name, spec] of Object.entries(workbenchContract.metrics)) {
      tokens[`--gui3-${name}`] = expectedMetricPx(name, spec, mode);
    }
    return { mode, tokens };
  });

  const result = evaluateTokenMatrix(readings, workbenchContract);
  assert.equal(result.ok, true);
  assert.equal(result.totalAssertions, 960);
  assert.equal(result.passedAssertions, 960);
  assert.equal(result.axisDecoupled, true);

  const mutated = structuredClone(readings);
  const touchIdx = mutated.findIndex((r) => r.mode.density === 'touch');
  mutated[touchIdx].tokens['--gui3-activity-bar-width'] = '60px';
  const badResult = evaluateTokenMatrix(mutated, workbenchContract);
  assert.equal(badResult.ok, false);
  assert.equal(badResult.axisDecoupled, false);
  assert.ok(badResult.axisViolations.length >= 1);

  assert.equal(verifyReducedMotionTokens({
    '--gui3-motion-fast': '0ms',
    '--gui3-motion-enter': '0ms',
    '--gui3-motion-exit': '0ms'
  }).ok, true);
});

test('QA-REQ-001 contrast engine verifies all 256 N03 registry pairs (4.5:1 text / 3.0:1 indicator) and tracks PRM-REQ-004', () => {
  const audit = evaluateRegistryContrast(tokensRegistry);
  assert.equal(audit.ok, true);
  assert.equal(audit.textPairCount, 46);
  assert.equal(audit.indicatorPairCount, 18);
  assert.equal(audit.totalChecks, 256);
  assert.ok(audit.minTextRatio >= 4.5);
  assert.ok(audit.minIndicatorRatio >= 3.0);

  const prm = audit.openPolicyFindings.find((f) => f.id === 'PRM-REQ-004');
  assert.ok(prm);
  assert.equal(prm.readings.light.ratio, 2.17);
  assert.equal(prm.readings.dark.ratio, 3.35);
  assert.equal(prm.readings.hcLight.meetsWaveTarget45, true);
  assert.equal(prm.readings.hcDark.meetsWaveTarget45, true);

  const badDom = auditRenderedContrast([
    { id: 'bad-label', kind: 'text', foreground: '#888888', background: '#ffffff' }
  ]);
  assert.equal(badDom.ok, false);
  assert.equal(badDom.violations.length, 1);
  assert.ok(contrastRatio('#1f2328', '#ffffff') > 15);
});

test('QA-REQ-002 geometry & zero-shift assertions enforce 0px popover shift, 320x40 compact ribbon, and split bounds', () => {
  const zeroShift = assertZeroHeaderShift({ y: 75, height: 28 }, { y: 75, height: 28 }, { y: 75, height: 28 });
  assert.equal(zeroShift.ok, true);
  assert.equal(zeroShift.maxObserved, 0);

  const badShift = assertZeroHeaderShift({ y: 75, height: 28 }, { y: 83, height: 28 }, { y: 75, height: 28 });
  assert.equal(badShift.ok, false);

  const ribbon320 = assertCompactRibbon({
    density: 'compact',
    expectedWidth: 320,
    width: 320,
    height: 40,
    top: 0,
    bottom: 40,
    scrollWidth: 320,
    clientWidth: 320,
    shortIdentityVisible: true,
    commandLabelsVisible: false,
    controls: [
      { accessibleName: 'Search signals', width: 96, height: 28, top: 6, bottom: 34, isPrimaryControl: true },
      { accessibleName: 'Filter', width: 28, height: 28, top: 6, bottom: 34 },
      { accessibleName: 'Sort', width: 28, height: 28, top: 6, bottom: 34 }
    ]
  });
  assert.equal(ribbon320.ok, true);

  const chromeCheck = assertHostChromeInvariance(
    { activityBarWidth: 48, tabHeight: 35, statusBarHeight: 22 },
    { activityBarWidth: 48, tabHeight: 35, statusBarHeight: 22 }
  );
  assert.equal(chromeCheck.ok, true);

  const splitCheck = assertSplitPaneBounds({
    minWidth: 170,
    maxWidth: 640,
    samples: [320, 225, 170, 415],
    separatorRole: 'separator',
    ariaOrientation: 'vertical',
    ariaValueNow: 320,
    initialWidth: 320,
    cancelledWidth: 320,
    selectedIdBefore: 'CAP-01',
    selectedIdAfter: 'CAP-01',
    remounted: false
  });
  assert.equal(splitCheck.ok, true);
});

test('QA-REQ-001 ARIA tree validator catches unnamed controls, unhidden decorative icons, and orphan menu items', () => {
  const valid = auditAccessibilitySnapshot([
    { tag: 'div', role: 'toolbar', selector: 'div.ribbon', accessibleName: 'Commands' },
    { tag: 'button', role: 'button', selector: 'button#filter', accessibleName: 'Filter', parentRole: 'toolbar' },
    { tag: 'svg', role: '', selector: 'svg.icon', isDecorativeIcon: true, ariaHiddenAttr: 'true' },
    { tag: 'div', role: 'separator', selector: 'div.sash', tabIndex: 0, ariaOrientation: 'vertical', ariaValueNow: 320 }
  ]);
  assert.equal(valid.ok, true);

  const invalid = auditAccessibilitySnapshot([
    { tag: 'button', role: 'button', selector: 'button#mystery', accessibleName: '' },
    { tag: 'svg', role: '', selector: 'svg.leak', isDecorativeIcon: true, ariaHiddenAttr: null },
    { tag: 'div', role: 'menuitem', selector: 'div.orphan', accessibleName: 'Delete', parentRole: 'toolbar' }
  ]);
  assert.equal(invalid.ok, false);
  assert.equal(invalid.violations.length, 3);
});

test('QA-REQ-003 pure-Node PNG visual regression diff enforces <0.1% pixel area drift threshold', () => {
  const basePng = makeSolidPng(100, 100, [255, 255, 255, 255]);
  const samePng = makeSolidPng(100, 100, [255, 255, 255, 255]);
  assert.equal(decodePng(basePng).width, 100);
  assert.equal(diffPngBuffers(basePng, samePng).ok, true);

  const minorPng = makeSolidPng(100, 100, [255, 255, 255, 255], { x: 10, y: 10, rgba: [0, 0, 0, 255] });
  const minorDiff = diffPngBuffers(basePng, minorPng);
  assert.equal(minorDiff.ok, true);
  assert.equal(minorDiff.mismatchedPixels, 1);
  assert.equal(minorDiff.mismatchRatio, 0.0001);

  const darkPng = makeSolidPng(100, 100, [30, 35, 42, 255]);
  const majorDiff = diffPngBuffers(basePng, darkPng);
  assert.equal(majorDiff.ok, false);
  assert.equal(majorDiff.mismatchRatio, 1);
});

test('Code-OSS ICommandService bridge (ui.inspect & engine.execute) verifies focus restoration, disposal, and firewall', async () => {
  const bridge = createQaCommandBridge({ hostKind: 'codeoss-mock-host' });

  await bridge.executeCommand('engine.execute', { action: 'mountSurface', surfaceId: 'pane-1' });
  await bridge.executeCommand('engine.execute', { action: 'focus', targetId: 'filter-btn', tag: 'button' });
  await bridge.executeCommand('engine.execute', {
    action: 'openOverlay',
    overlayId: 'filter-popover',
    triggerId: 'filter-btn',
    initialFocusId: 'filter-input',
    documentId: 'aux-win-1'
  });
  await bridge.executeCommand('engine.execute', {
    action: 'openOverlay',
    overlayId: 'nested-menu',
    triggerId: 'filter-input',
    initialFocusId: 'menu-item-0',
    documentId: 'aux-win-1'
  });

  const snapOpen = await bridge.executeCommand('ui.inspect');
  assert.equal(snapOpen.openOverlays.length, 2);
  assert.equal(snapOpen.activeFocusId, 'menu-item-0');

  const esc1 = await bridge.executeCommand('engine.execute', { action: 'escape', documentId: 'aux-win-1' });
  assert.equal(esc1.dismissed, 'nested-menu');
  assert.equal(esc1.restoredFocusId, 'filter-input');

  const esc2 = await bridge.executeCommand('engine.execute', { action: 'escape', documentId: 'aux-win-1' });
  assert.equal(esc2.dismissed, 'filter-popover');
  assert.equal(esc2.restoredFocusId, 'filter-btn');

  assert.deepEqual(shouldIsolateKeybinding({ insideGui3Root: true, isTextEntry: true }, 'f'), {
    gui3InputFocus: true,
    suppressWorkbenchSingleKey: true
  });
  assert.deepEqual(shouldIsolateKeybinding({ insideGui3Root: true, isTextEntry: true }, 'Escape'), {
    gui3InputFocus: true,
    suppressWorkbenchSingleKey: false
  });
  assert.deepEqual(shouldIsolateKeybinding({ insideGui3Root: true, isTextEntry: true }, 'p', { ctrlKey: true }), {
    gui3InputFocus: true,
    suppressWorkbenchSingleKey: false
  });

  const disp = await bridge.executeCommand('engine.execute', { action: 'disposeSurface', surfaceId: 'pane-1' });
  assert.equal(disp.retainedSurfaceCount, 0);
  assert.equal(disp.retainedListeners, 0);
  bridge.dispose();
});

test('QA-REQ-004 & QA-REQ-005 Honest Scope Reporter separates browser vs native Code-OSS host and checks <30s budget', () => {
  const report = createConformanceReport({
    version: '0.1.0-alpha.1',
    durationMs: 4200,
    standaloneBrowser: {
      executed: true,
      engine: 'HeadlessChrome/156.0.0.0',
      platform: 'linux x64',
      offlineVerified: true,
      externalRequests: 0,
      uncaughtErrors: 0,
      matrix48Passed: true,
      contrastPassed: true,
      a11yPassed: true,
      zeroShiftPassed: true,
      visualDiffPassed: true,
      maxVisualDriftRatio: 0
    },
    browserAuxiliaryWindow: {
      executed: true,
      passed: true
    },
    nativeCodeOssHost: {
      executed: false
    }
  });

  assert.equal(report.withinSmokeBudget, true);
  assert.equal(report.standaloneM4Ready, true);
  assert.equal(report.fullMultiHostCertified, false);
  assert.equal(report.honestScope.nativeCodeOssHost.status, 'pending_native_host');

  const md = formatConformanceMarkdown(report);
  assert.match(md, /Standalone Browser/);
  assert.match(md, /Native Code-OSS Host/);
  assert.match(md, /pending_native_host/);
});
