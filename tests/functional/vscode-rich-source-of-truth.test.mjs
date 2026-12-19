// Single-Source-of-Truth Gate: https://github.com/sotanomy/vscode-rich -> Gui3-UIUX-Conventions
// Verifies positive alignment (Hardpoint seams 0001 + 0002, 462 pure --vscode-* tokens, 0 custom tokens,
// @vscode-rich/react-ui exports, and cross-package 1.152.0 baseline) plus deliberate-fault detection.

import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import {
  auditVscodeRichTokensInText,
  CORE_CONTRACT_REL,
  CORE_SEAMS_REL,
  LOCK_REL,
  REACT_UI_REL,
  REPO_ROOT,
  REQUIRED_REACT_UI_EXPORTS,
  sha256Text,
  syncFromVscodeRichCheckout,
  TOKEN_MANIFEST_REL,
  verifyVscodeRichSourceOfTruth,
  VSCODE_RICH_REPO_URL,
} from '../../tools/repository/sync-vscode-rich.mjs';

const studioIds = ['studio.layers', 'studio.motion', 'studio.color'];

test('sotanomy/vscode-rich is the verified single source of truth for Gui3-UIUX-Conventions', () => {
  const report = verifyVscodeRichSourceOfTruth(REPO_ROOT);
  assert.deepEqual(report.problems, [], report.problems.join('\n'));
  assert.equal(report.ok, true);
  assert.equal(report.sourceOfTruth, VSCODE_RICH_REPO_URL);
  assert.equal(report.productRelease, 'v0.3.5');
  assert.equal(report.version, '1.152.0');
  assert.equal(report.chromeSeamId, 'hp:vscode-workbench-labeled-rail-and-rich-sidebar@v1');
  assert.equal(report.reactSurfacesSeamId, 'hp:vscode-enterprise-react-tiers-and-diagnostics@v2');
  assert.equal(report.pureUpstreamColorTokens, 462);
  assert.equal(report.customColorTokens, 0);
});

test('Studio destinations and the existing 21-app Atlas catalog are pinned independently', () => {
  const { product } = JSON.parse(readFileSync(join(REPO_ROOT, LOCK_REL), 'utf8'));
  assert.equal(product.atlasCatalogSha256, '92c2bfa2b23524fb1156d69e6756ea313ec71f11a175849054c8cf587f4a1aea');
  assert.equal(product.studioCatalogSha256, 'c1809369165c47ee2964b14e5be3b7de2d1eff80731c034e54835053f8c5afe2');
  assert.equal(product.viteAuthoring.examples, 'v0.1.3');
  assert.equal(product.viteAuthoring.signalDeskSha256, 'bff309e98bbc9f564690bbd21df576d7148da6869b265dd97265a8f74125843c');
  assert.deepEqual(product.studio, { examples: 'v0.1.2', desktop: 'core-dom', web: 'contrib', apps: studioIds });
});

// The repository's dependency-free source checks run on Node 22. Older CLI users can still run the lock checks.
const typeScript = { skip: !process.features.typescript && 'Requires Node with TypeScript support' };
async function loadNavigation() {
  const root = join(REPO_ROOT, 'packages/gui3-atlas-framework');
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const path = join(root, pkg.exports['./core/navigation']);
  assert.equal(path, join(REPO_ROOT, CORE_CONTRACT_REL));
  return import(pathToFileURL(path).href);
}

test('native navigation calls exactly one host method and returns the host result', typeScript, async () => {
  const api = await loadNavigation();
  assert.equal(api.VSCODE_RICH_VERSION, '1.152.0');
  assert.equal(api.VSCODE_RICH_PRODUCT_RELEASE, 'v0.3.5');
  const calls = [];
  const bridge = {
    targetTier: 'core-dom',
    runCommand: () => assert.fail('unexpected fallback'),
    navigation: {
      async openPage(id) { calls.push(['page', id]); return true; },
      async openView(id) { calls.push(['view', id]); return true; },
      async openContribution(id) { calls.push(['contribution', id]); return id === 'gui3.atlas-00' || studioIds.includes(id); },
    },
  };
  const routes = [
    ['page', 'workbench', 'OPEN_PAGE', 'vscodeRich.openPage'],
    ['view', 'vscodeRich.quickTasks', 'OPEN_VIEW', 'vscodeRich.openView'],
    ['contribution', 'gui3.atlas-00', 'OPEN_CONTRIBUTION', 'vscodeRich.openContribution'],
    ...studioIds.map(id => ['page', id, 'OPEN_PAGE', 'vscodeRich.openPage']),
    ...studioIds.map(id => ['contribution', id, 'OPEN_CONTRIBUTION', 'vscodeRich.openContribution']),
  ];
  for (const [kind, id, key, command] of routes) {
    assert.equal(api.VscodeRichCommands[key], command);
    assert.equal(await api.revealNativeSurface(bridge, kind, id), true);
  }
  assert.deepEqual(calls, routes.map(([kind, id]) => [kind, id]));
  assert.equal(await api.revealNativeSurface(bridge, 'contribution', 'unknown'), false);
  bridge.navigation.openPage = async () => { throw new Error('host failed'); };
  await assert.rejects(api.revealNativeSurface(bridge, 'page', 'workbench'), /host failed/);
});

test('trusted package navigation reveals a prior desktop grant and forwards its optional exact digest', typeScript, async () => {
  const { revealNativeSurface, VscodeRichCommands } = await loadNavigation();
  assert.equal(VscodeRichCommands.OPEN_TRUSTED_PACKAGE, 'vscodeRich.openTrustedPackage');
  const id = 'example.signal-desk';
  const pin = 'a'.repeat(64);
  const calls = [];
  const bridge = { targetTier: 'core-dom', navigation: {
    async openTrustedPackage(requested, sha256) {
      calls.push([requested, sha256]);
      return requested === id && (sha256 === undefined || sha256 === pin);
    },
  } };
  assert.equal(await revealNativeSurface(bridge, 'trustedPackage', id), true);
  assert.equal(await revealNativeSurface(bridge, 'trustedPackage', id, pin), true);
  assert.equal(await revealNativeSurface(bridge, 'trustedPackage', id, 'b'.repeat(64)), false);
  assert.equal(await revealNativeSurface(bridge, 'trustedPackage', id, 'invalid'), false);
  assert.equal(await revealNativeSurface({ ...bridge, targetTier: 'extension-rpc' }, 'trustedPackage', id, pin), false);
  assert.equal(await revealNativeSurface({ ...bridge, navigation: {} }, 'trustedPackage', id), false);
  assert.deepEqual(calls, [[id, undefined], [id, pin], [id, 'b'.repeat(64)]]);
});

test('standalone, isolated and invalid routes never dispatch a command', typeScript, async () => {
  const { revealNativeSurface } = await loadNavigation();
  const unexpected = () => assert.fail('unexpected dispatch');
  const standalone = { targetTier: 'core-dom', runCommand: unexpected };
  const native = { ...standalone, navigation: { openPage: unexpected, openContribution: unexpected } };
  assert.equal(await revealNativeSurface({ ...native, targetTier: 'extension-rpc' }, 'contribution', studioIds[0]), false);
  assert.equal(await revealNativeSurface(standalone, 'page', 'workbench'), false);
  assert.equal(await revealNativeSurface({ ...native, targetTier: 'extension-rpc' }, 'page', 'workbench'), false);
  assert.equal(await revealNativeSurface(native, 'unknown', 'workbench'), false);
  for (const invalid of ['', '  ', undefined, 0]) {
    assert.equal(await revealNativeSurface(native, 'page', invalid), false);
  }
});

test('source checks catch edited bridge bytes, mismatched commands and lock drift without modifying the lock', t => {
  const root = mkdtempSync(join(tmpdir(), 'gui3-nav-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const source = join(root, 'product');
  function put(base, path, data) {
    const file = join(base, path);
    mkdirSync(dirname(file), { recursive: true });
    const raw = typeof data === 'string' ? data : JSON.stringify(data);
    writeFileSync(file, raw);
    return sha256Text(raw);
  }
  const mirror = path => readFileSync(join(REPO_ROOT, path), 'utf8');
  const lock = JSON.parse(mirror(LOCK_REL));
  const upstream = { repository: lock.upstreamVscodeRepository, version: lock.upstreamVscodeVersion, commit: 'a'.repeat(40) };
  const navigation = lock.product.navigation;
  const personal = lock.product.personal;
  const commands = { page: navigation.page, view: navigation.view, nativePackage: navigation.package,
    openTrustedPackage: navigation.trustedPackage, trustNative: personal.trust, revokeNative: personal.revoke };
  const contractPath = 'packages/vsrix/contract.json';
  const typesPath = 'packages/react-ui/src/navigation.ts';
  const studioPath = 'studio.lock.json';
  const studio = lock.product.studio;
  const entries = studio.apps.map(id => ({ id, version: studio.examples.slice(1), sha256: sha256Text(id) }));
  const product = {
    repository: lock.sourceOfTruthRepo, release: lock.product.release, upstream, commands,
    vsrix: { contract: contractPath, apps: 21, catalogSha256: lock.product.atlasCatalogSha256,
      examples: 'https://github.com/sotanomy/vscode-rich-extension-examples/releases/tag/' + lock.product.viteAuthoring.examples },
    assets: { studioCatalog: studioPath, signalDesk: lock.product.viteAuthoring.signalDeskAsset,
      vitePlugin: lock.product.viteAuthoring.pluginAsset },
    studio,
    sourceSha256: {
      [studioPath]: put(source, studioPath, entries),
      [lock.tokenContract.sourcePath]: put(source, lock.tokenContract.sourcePath, mirror(TOKEN_MANIFEST_REL)),
      [contractPath]: put(source, contractPath, { navigation, personal, sourceSha256: {
        [lock.reactUiContract.sourcePath]: put(source, lock.reactUiContract.sourcePath, 'fixture primitives'),
        [typesPath]: put(source, typesPath, 'fixture navigation'),
      } }),
    },
  };
  for (const seam of Object.values(lock.hardpoints)) {
    const sha = put(source, seam.patchPath, 'fixture patch');
    product.sourceSha256[seam.patchPath] = sha;
    put(source, seam.seamPath, {
      seam_id: seam.seamId, holon_urn: seam.holonUrn, upstream_baseline: upstream,
      patch_sha256: sha, write_cone_files: [], configuration_seams: [],
    });
  }
  put(source, 'packages/vite-vsrix/package.json', { name: lock.product.viteAuthoring.plugin, version: lock.product.release.slice(1) });
  put(source, 'packages/react-ui/package.json', { name: lock.reactUiContract.packageName, version: lock.product.release.slice(1) });
  put(source, lock.rulesLock.sourcePath, '{}');
  put(source, 'gui3-baseline.json', product);
  put(root, CORE_SEAMS_REL, '{}');
  put(root, REACT_UI_REL, mirror(REACT_UI_REL));
  syncFromVscodeRichCheckout(source, root);
  const lockedBytes = () => readFileSync(join(root, LOCK_REL), 'utf8');
  const before = lockedBytes();
  const check = () => verifyVscodeRichSourceOfTruth(root, source).problems.join('\n');
  assert.equal(check(), '');
  put(source, 'gui3-baseline.json', { ...product, assets: { ...product.assets, signalDesk: 'other.vsrix' } });
  assert.match(check(), /Vite plugin and Signal Desk/);
  put(source, 'gui3-baseline.json', product);
  put(source, studioPath, entries.slice(1));
  assert.match(check(), /SHA-256 mismatch.*studio\.lock\.json/);
  put(source, studioPath, entries);
  put(source, 'gui3-baseline.json', { ...product, studio: { ...studio, web: 'core-dom' } });
  assert.match(check(), /Studio catalog/);
  put(source, 'gui3-baseline.json', { ...product, vsrix: { ...product.vsrix, apps: 24 } });
  assert.match(check(), /21-app GUI3 Atlas catalog/);
  put(source, 'gui3-baseline.json', product);
  put(source, typesPath, 'changed navigation');
  assert.match(check(), /SHA-256 mismatch.*navigation\.ts/);
  put(source, typesPath, 'fixture navigation');
  put(source, 'gui3-baseline.json', { ...product, commands: { ...commands, page: 'wrong' } });
  assert.match(check(), /must agree on native navigation/);
  put(source, 'gui3-baseline.json', { ...product, extra: 'changed' });
  assert.match(check(), /lock differs/);
  assert.equal(lockedBytes(), before);
  const fault = JSON.parse(before);
  fault.product.navigation.tier = 'extension-rpc';
  put(root, LOCK_REL, fault);
  assert.equal(verifyVscodeRichSourceOfTruth(root).ok, false);
});

test('richTokenManifest.json mirrors all 462 pure upstream --vscode-* tokens and @vscode-rich/react-ui exports', () => {
  const lock = JSON.parse(readFileSync(join(REPO_ROOT, LOCK_REL), 'utf8'));
  const manifest = JSON.parse(readFileSync(join(REPO_ROOT, TOKEN_MANIFEST_REL), 'utf8'));
  assert.equal(manifest.upstream_version, '1.152.0');
  assert.equal(manifest.count, 462);
  assert.equal(manifest.custom_tokens, 0);
  assert.deepEqual(lock.reactUiContract.exports, [...REQUIRED_REACT_UI_EXPORTS]);
});

test('deliberate faults: custom --vscode-vscodeRich-* or non-manifest --vscode-* tokens are rejected', () => {
  const manifest = JSON.parse(readFileSync(join(REPO_ROOT, TOKEN_MANIFEST_REL), 'utf8'));
  const valid = new Set(manifest.tokens);

  const ok = auditVscodeRichTokensInText(
    'fixture.css',
    '.ok { background: var(--vscode-editor-background); color: var(--vscode-editor-foreground); }',
    valid,
  );
  assert.deepEqual(ok, []);

  const customFault = auditVscodeRichTokensInText(
    'fault-custom.css',
    '.bad { background: var(--vscode-vscodeRich-accent); }',
    valid,
  );
  assert.ok(customFault.some((p) => p.includes('forbidden custom token --vscode-vscodeRich-accent')));

  const nonManifestFault = auditVscodeRichTokensInText(
    'fault-unknown.css',
    '.bad { color: var(--vscode-inventedNonExistentToken-foreground); }',
    valid,
  );
  assert.ok(nonManifestFault.some((p) => p.includes('non-upstream VS Code token --vscode-inventedNonExistentToken-foreground')));
});
