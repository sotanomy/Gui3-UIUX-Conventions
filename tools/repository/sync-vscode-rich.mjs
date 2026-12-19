#!/usr/bin/env node
// Canonical Single-Source-of-Truth (SSOT) Synchronizer & Drift/Token-Purity Verifier
// Authority: https://github.com/sotanomy/vscode-rich (c2e:root/vscode-rich, upstream 1.152.0)
//
// Commands:
//   node tools/repository/sync-vscode-rich.mjs --from <path-to-vscode-rich> --write
//   node tools/repository/sync-vscode-rich.mjs --check [--from <path-to-vscode-rich>] [--json]

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

export const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const LOCK_REL = 'config/vscode-rich-source-of-truth.json';
export const TOKEN_MANIFEST_REL = 'packages/gui3-atlas-framework/core/richTokenManifest.json';
export const CORE_CONTRACT_REL = 'packages/gui3-atlas-framework/core/richCoreContract.ts';
export const REACT_UI_REL = 'packages/gui3-atlas-framework/core/richReactUi.tsx';
export const CORE_SEAMS_REL = 'packages/gui3-workbench/fork/core-seams.json';

export const VSCODE_RICH_REPO_URL = 'https://github.com/sotanomy/vscode-rich';
const PRODUCT_RELEASE = 'v0.3.5';
const STUDIO = Object.freeze({
  examples: 'v0.1.2',
  desktop: 'core-dom',
  web: 'contrib',
  apps: ['studio.layers', 'studio.motion', 'studio.color'],
});
// Signal Desk is a separately reviewed release asset, outside the Studio and Atlas catalogs.
const VITE_AUTHORING = Object.freeze({
  examples: 'v0.1.3',
  plugin: '@vscode-rich/vite-vsrix',
  pluginAsset: 'vscode-rich-vite-vsrix-0.3.5.tgz',
  signalDeskAsset: 'example.signal-desk.vsrix',
  signalDeskSha256: 'bff309e98bbc9f564690bbd21df576d7148da6869b265dd97265a8f74125843c',
});
const NAVIGATION = Object.freeze({
  tier: 'core-dom',
  page: 'vscodeRich.openPage',
  view: 'vscodeRich.openView',
  package: 'vscodeRich.openContribution',
  trustedPackage: 'vscodeRich.openTrustedPackage',
  return: 'Promise<boolean>',
});
export const REQUIRED_REACT_UI_EXPORTS = Object.freeze([
  'Codicon',
  'HostBridgeContext',
  'useHostBridge',
  'useThemeTokens',
  'useVSEvent',
  'NativeWidgetSlot',
  'NativeMonacoEditor',
  'WorkbenchErrorBoundary',
  'WorkbenchButton',
  'WorkbenchBadge',
  'WorkbenchInput',
  'DataGrid',
]);

const CUSTOM_TOKEN_RE = /--vscode-vscodeRich-[a-zA-Z0-9_-]*/g;
const CSS_VAR_REF_RE = /var\(\s*(--vscode-[a-zA-Z0-9_-]+)/g;

export function sha256Text(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function walkFiles(dir, exts) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir).sort()) {
    if (entry === 'node_modules' || entry === 'dist' || entry === '.git') continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      out.push(...walkFiles(full, exts));
    } else if (exts.has(extname(full))) {
      out.push(full);
    }
  }
  return out;
}

export function renderRichCoreContractTs(lock) {
  const wb = lock.hardpoints.workbenchChrome;
  const rs = lock.hardpoints.reactSurfaces;
  const tk = lock.tokenContract;
  const { release, navigation } = lock.product;
  return `// Canonical \`sotanomy/vscode-rich\` (${lock.upstreamVscodeVersion}) Hardpoint Seam & \`@vscode-rich/react-ui\` Host Bridge Contract.
// SINGLE SOURCE OF TRUTH: ${lock.sourceOfTruthRepo} (locked in \`${LOCK_REL}\`).
// Generated/verified by \`node tools/repository/sync-vscode-rich.mjs\`.
// Upstream patches against \`microsoft/vscode@${lock.upstreamVscodeVersion}\`:
//   - ${wb.patchPath} (${wb.seamId})
//   - ${rs.patchPath} (${rs.seamId})

export const VSCODE_RICH_PRODUCT_RELEASE = '${release}' as const;
/** Code-OSS baseline retained for existing Atlas consumers. */
export const VSCODE_RICH_VERSION = '${lock.upstreamVscodeVersion}' as const;
export const VSCODE_RICH_UPSTREAM_REPO = '${lock.sourceOfTruthRepo}' as const;
export const VSCODE_RICH_HOLON_ID = '${lock.holonId}' as const;

export const VSCODE_RICH_SEAM_LOCK = /* @__PURE__ */ Object.freeze({
  sourceOfTruthRepo: '${lock.sourceOfTruthRepo}',
  sourceOfTruthLockPath: '${LOCK_REL}',
  productBaselineSha256: '${lock.product.baselineSha256}',
  contractSha256: '${lock.product.contractSha256}',
  primitivesSha256: '${lock.product.primitivesSha256}',
  navigationSha256: '${lock.product.navigationSha256}',
  chromeSeamId: '${wb.seamId}',
  chromeSeamSha256: '${wb.seamSha256}',
  reactSurfacesSeamId: '${rs.seamId}',
  reactSurfacesSeamSha256: '${rs.seamSha256}',
  patch0001Sha256: '${wb.patchSha256}',
  patch0002Sha256: '${rs.patchSha256}',
  tokenManifestSha256: '${tk.manifestSha256}',
  rulesLockSha256: '${lock.rulesLock.bundleSha256}',
  titlebarEdits: 0,
  coreTokensCount: ${tk.pureUpstreamColorTokens},
  customTokensCount: ${tk.customColorTokens},
} as const);

/** Exact \`LayoutSettings\` keys from \`src/vs/workbench/services/layout/browser/layoutService.ts\` in \`sotanomy/vscode-rich\`. */
export const LayoutSettings = /* @__PURE__ */ Object.freeze({
  ACTIVITY_BAR_LOCATION: 'workbench.activityBar.location',
  ACTIVITY_BAR_AUTO_HIDE: 'workbench.activityBar.autoHide',
  ACTIVITY_BAR_COMPACT: 'workbench.activityBar.compact',
  ACTIVITY_BAR_SHOW_LABELS: 'workbench.activityBar.showLabels',
  SIDE_BAR_RICH_TITLE: 'workbench.sideBar.richTitle',
  SIDE_BAR_LOCATION: 'workbench.sideBar.location',
  STATUS_BAR_VISIBLE: 'workbench.statusBar.visible',
} as const);

/** Workbench commands and native React navigation registered by the pinned product. */
export const VscodeRichCommands = /* @__PURE__ */ Object.freeze({
  OPEN_PAGE: '${navigation.page}',
  OPEN_VIEW: '${navigation.view}',
  OPEN_CONTRIBUTION: '${navigation.package}',
  OPEN_TRUSTED_PACKAGE: '${navigation.trustedPackage}',
  TOGGLE_ACTIVITY_BAR_LABELS: 'workbench.action.toggleActivityBarLabels',
  CONTEXT_TOGGLE_ACTIVITY_BAR_LABELS: 'workbench.action.activityBar.toggleLabels',
  ACTIVITY_BAR_SIZE_DEFAULT: 'workbench.action.activityBar.size.default',
  ACTIVITY_BAR_SIZE_COMPACT: 'workbench.action.activityBar.size.compact',
  TOGGLE_ACTIVITY_BAR_VISIBILITY: 'workbench.action.toggleActivityBarVisibility',
  TOGGLE_SIDEBAR_RICH_TITLE: 'workbench.action.toggleSideBarRichTitle',
  SIDEBAR_RICH_PREFERENCES: 'workbench.action.sidebar.richPreferences',
  TOGGLE_SIDEBAR_POSITION: 'workbench.action.toggleSidebarPosition',
  TOGGLE_SIDEBAR_VISIBILITY: 'workbench.action.toggleSidebarVisibility',
  TOGGLE_PANEL: 'workbench.action.togglePanel',
  TOGGLE_AUXILIARY_BAR: 'workbench.action.toggleAuxiliaryBar',
  TOGGLE_STATUS_BAR: 'workbench.action.toggleStatusbarVisibility',
  CUSTOMIZE_LAYOUT: 'workbench.action.customizeLayout',
  QUICK_OPEN: 'workbench.action.quickOpen',
  SHOW_COMMANDS: 'workbench.action.showCommands',
  SELECT_THEME: 'workbench.action.selectTheme',
} as const);

export type VSCodeThemeKind = 'dark' | 'light' | 'hcDark' | 'hcLight';

export interface IDisposableLike {
  dispose(): void;
}

export interface INativeCodeEditorMountOptions {
  readonly initialValue: string;
  readonly languageId?: string;
  readonly readOnly?: boolean;
  readonly isSimpleWidget?: boolean;
  readonly onDidChangeValue?: (nextValue: string) => void;
}

export interface INativeCodeEditorHandle extends IDisposableLike {
  getValue(): string;
  setValue(nextValue: string): void;
  focus(): void;
}

export interface IWorkbenchNavigation {
  openPage(id: string): Promise<boolean>;
  openView(id: string): Promise<boolean>;
  openContribution(id: string): Promise<boolean>;
  openTrustedPackage?(id: string, sha256?: string): Promise<boolean>;
}

/** Portable React bridge. Native integrations supply capabilities explicitly. */
export interface IHostBridge {
  readonly surfaceId: string;
  readonly targetTier: 'core-dom' | 'extension-rpc';
  readonly navigation?: IWorkbenchNavigation;
  readonly isDevHmr: boolean;
  readonly isMotionReduced: boolean;
  runCommand<T = unknown>(id: string, ...args: unknown[]): Promise<T | undefined>;
  showQuickPick(items: readonly string[], placeHolder?: string): Promise<string | undefined>;
  getConfiguration<T>(key: string, fallback: T): T;
  onDidChangeConfiguration(keys: readonly string[], listener: () => void): IDisposableLike;
  getThemeKind(): VSCodeThemeKind;
  onDidChangeTheme(listener: (kind: VSCodeThemeKind) => void): IDisposableLike;
  getState(key: string, fallback?: string): string | undefined;
  setState(key: string, value: string): void;
  setDirty(dirty: boolean): void;
  setAppMode(fullScreenAppMode: boolean): void;
  /** Optional editor adapter supplied by the GUI3 Atlas shell. */
  mountCodeEditor?(container: HTMLElement, options: INativeCodeEditorMountOptions): INativeCodeEditorHandle;
  announceAria(message: string, polite?: boolean): void;
  logError(context: string, error: unknown): void;
}

/** Reveal an existing host surface without creating a shell or falling back to an RPC command. */
export async function revealNativeSurface(
  bridge: Pick<IHostBridge, 'targetTier' | 'navigation'>,
  ...target: [kind: 'page' | 'view' | 'contribution', id: string] | [kind: 'trustedPackage', id: string, sha256?: string]
): Promise<boolean> {
  const [kind, id, sha256] = target;
  if (bridge.targetTier !== 'core-dom' || !bridge.navigation || typeof id !== 'string' || !id.trim()) {
    return false;
  }
  switch (kind) {
    case 'page': return bridge.navigation.openPage(id);
    case 'view': return bridge.navigation.openView(id);
    case 'contribution': return bridge.navigation.openContribution(id);
    case 'trustedPackage':
      if (sha256 !== undefined && (typeof sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(sha256))) return false;
      return bridge.navigation.openTrustedPackage?.(id, sha256) ?? false;
    default: return false;
  }
}
`;
}

function checkSourceHash(path, text, manifest) {
  const hash = sha256Text(text);
  if (manifest.sourceSha256?.[path] !== hash) throw new Error(`Source SHA-256 mismatch for ${path}`);
  return hash;
}

function validPersonalContract(personal) {
  return personal?.default === 'extension-rpc' && personal.native === 'desktop-only' && personal.scope === 'window' &&
    isDeepStrictEqual(personal.binding, ['id', 'sha256']) && personal.trust === 'vscodeRich.trustNative' &&
    personal.revoke === 'vscodeRich.revokeNative';
}

function readProduct(srcRoot, chromeSeam, reactSeam, pinnedFiles) {
  const read = path => readFileSync(join(srcRoot, path), 'utf8');
  const baselineRaw = read('gui3-baseline.json');
  const baseline = JSON.parse(baselineRaw);
  const reactUi = JSON.parse(read('packages/react-ui/package.json'));
  if (baseline.repository !== VSCODE_RICH_REPO_URL || baseline.release !== PRODUCT_RELEASE ||
      reactUi.name !== '@vscode-rich/react-ui' || `v${reactUi.version}` !== PRODUCT_RELEASE) {
    throw new Error(`Expected ${VSCODE_RICH_REPO_URL} and React UI at ${PRODUCT_RELEASE}`);
  }
  for (const { upstream_baseline: seam } of [chromeSeam, reactSeam]) {
    if (['repository', 'version', 'commit'].some(key => seam[key] !== baseline.upstream[key])) {
      throw new Error('Product and hardpoints must share the same Code-OSS revision');
    }
  }
  for (const [path, text] of Object.entries(pinnedFiles)) checkSourceHash(path, text, baseline);
  const contractPath = 'packages/vsrix/contract.json';
  const contractRaw = read(contractPath);
  const contractSha256 = checkSourceHash(contractPath, contractRaw, baseline);
  const contract = JSON.parse(contractRaw);
  if (baseline.vsrix?.contract !== contractPath || !isDeepStrictEqual(contract.navigation, NAVIGATION) ||
      baseline.commands?.page !== NAVIGATION.page || baseline.commands?.view !== NAVIGATION.view ||
      baseline.commands?.nativePackage !== NAVIGATION.package ||
      baseline.commands?.openTrustedPackage !== NAVIGATION.trustedPackage) {
    throw new Error('Product and VSRIX contract must agree on native navigation');
  }
  const personal = contract.personal;
  if (!validPersonalContract(personal) || baseline.commands.trustNative !== personal.trust ||
      baseline.commands.revokeNative !== personal.revoke) {
    throw new Error('Expected desktop window grants bound to the package ID and digest');
  }
  const vite = JSON.parse(read('packages/vite-vsrix/package.json'));
  if (vite.name !== VITE_AUTHORING.plugin || `v${vite.version}` !== PRODUCT_RELEASE ||
      baseline.vsrix.examples !== 'https://github.com/sotanomy/vscode-rich-extension-examples/releases/tag/' + VITE_AUTHORING.examples ||
      baseline.assets?.vitePlugin !== VITE_AUTHORING.pluginAsset || baseline.assets?.signalDesk !== VITE_AUTHORING.signalDeskAsset) {
    throw new Error('Host must identify the reviewed Vite plugin and Signal Desk release assets');
  }
  const primitives = 'packages/react-ui/src/primitives.tsx';
  const navigation = 'packages/react-ui/src/navigation.ts';
  const studioPath = 'studio.lock.json';
  const studioRaw = read(studioPath);
  const studioCatalogSha256 = checkSourceHash(studioPath, studioRaw, baseline);
  const entries = JSON.parse(studioRaw);
  if (baseline.assets?.studioCatalog !== studioPath || !isDeepStrictEqual(baseline.studio, STUDIO) ||
      !Array.isArray(entries) || !isDeepStrictEqual(entries.map(entry => entry.id), STUDIO.apps) ||
      entries.some(entry => `v${entry.version}` !== STUDIO.examples || !/^[a-f0-9]{64}$/.test(entry.sha256))) {
    throw new Error('Studio catalog must match the reviewed apps, versions and native routes');
  }
  if (baseline.vsrix.apps !== 21 || !/^[a-f0-9]{64}$/.test(baseline.vsrix.catalogSha256)) {
    throw new Error('Expected the separate 21-app GUI3 Atlas catalog');
  }
  return {
    release: baseline.release,
    atlasCatalogSha256: baseline.vsrix.catalogSha256,
    studioCatalogSha256,
    studio: baseline.studio,
    baselineSha256: sha256Text(baselineRaw),
    contractSha256,
    primitivesSha256: checkSourceHash(primitives, read(primitives), contract),
    navigationSha256: checkSourceHash(navigation, read(navigation), contract),
    navigation: contract.navigation,
    personal,
    viteAuthoring: VITE_AUTHORING,
  };
}

function readSource(vscodeRichRoot) {
  const srcRoot = resolve(vscodeRichRoot);
  const chromeSeamPath = join(srcRoot, 'hardpoints/hp-vscode-workbench-chrome.seam.json');
  const reactSeamPath = join(srcRoot, 'hardpoints/hp-vscode-react-surfaces.seam.json');
  const patch0001Path = join(srcRoot, 'patches/0001-labeled-activitybar-and-rich-sidebar.patch');
  const patch0002Path = join(srcRoot, 'patches/0002-enterprise-react-tiers-and-diagnostics.patch');
  const tokenManifestPath = join(srcRoot, 'packages/react-ui/src/tokens.manifest.json');
  const rulesLockPath = join(srcRoot, 'rules/rules.lock.json');

  for (const required of [chromeSeamPath, reactSeamPath, patch0001Path, patch0002Path, tokenManifestPath, rulesLockPath]) {
    if (!existsSync(required)) {
      throw new Error(`Missing required vscode-rich source-of-truth artifact: ${required}`);
    }
  }

  const chromeSeamRaw = readFileSync(chromeSeamPath, 'utf8');
  const reactSeamRaw = readFileSync(reactSeamPath, 'utf8');
  const patch0001Raw = readFileSync(patch0001Path, 'utf8');
  const patch0002Raw = readFileSync(patch0002Path, 'utf8');
  const tokenManifestRaw = readFileSync(tokenManifestPath, 'utf8');
  const rulesLockRaw = readFileSync(rulesLockPath, 'utf8');

  const chromeSeam = JSON.parse(chromeSeamRaw);
  const reactSeam = JSON.parse(reactSeamRaw);
  const tokenManifest = JSON.parse(tokenManifestRaw);

  const patch0001Sha = sha256Text(patch0001Raw);
  const patch0002Sha = sha256Text(patch0002Raw);
  if (chromeSeam.patch_sha256 !== patch0001Sha) {
    throw new Error(`vscode-rich patch 0001 sha256 mismatch: ${chromeSeam.patch_sha256} vs ${patch0001Sha}`);
  }
  if (reactSeam.patch_sha256 !== patch0002Sha) {
    throw new Error(`vscode-rich patch 0002 sha256 mismatch: ${reactSeam.patch_sha256} vs ${patch0002Sha}`);
  }

  const lock = {
    schema: 'gui3/vscode-rich-source-of-truth/v1',
    sourceOfTruthRepo: VSCODE_RICH_REPO_URL,
    holonId: 'c2e:root/vscode-rich',
    spineRepo: 'https://github.com/sotanomy/vscode-rich-C2E',
    docsRepo: 'https://github.com/sotanomy/vscode-rich-docs',
    githubProjectUrl: 'https://github.com/users/sotanomy/projects/23',
    upstreamVscodeRepository: chromeSeam.upstream_baseline.repository,
    upstreamVscodeVersion: chromeSeam.upstream_baseline.version,
    product: readProduct(srcRoot, chromeSeam, reactSeam, {
      'patches/0001-labeled-activitybar-and-rich-sidebar.patch': patch0001Raw,
      'patches/0002-enterprise-react-tiers-and-diagnostics.patch': patch0002Raw,
      'packages/react-ui/src/tokens.manifest.json': tokenManifestRaw,
    }),
    hardpoints: {
      workbenchChrome: {
        seamId: chromeSeam.seam_id,
        holonUrn: chromeSeam.holon_urn,
        seamPath: 'hardpoints/hp-vscode-workbench-chrome.seam.json',
        seamSha256: sha256Text(chromeSeamRaw),
        patchPath: 'patches/0001-labeled-activitybar-and-rich-sidebar.patch',
        patchSha256: patch0001Sha,
        forbiddenChromeFiles: ['titlebarPart.ts', 'viewPaneContainer.ts', 'paneview.ts', 'vscodeRichColors.ts'],
        configurationSeams: chromeSeam.configuration_seams,
        writeConeFiles: chromeSeam.write_cone_files,
      },
      reactSurfaces: {
        seamId: reactSeam.seam_id,
        holonUrn: reactSeam.holon_urn,
        seamPath: 'hardpoints/hp-vscode-react-surfaces.seam.json',
        seamSha256: sha256Text(reactSeamRaw),
        patchPath: 'patches/0002-enterprise-react-tiers-and-diagnostics.patch',
        patchSha256: patch0002Sha,
        writeConeFiles: reactSeam.write_cone_files,
      },
    },
    tokenContract: {
      sourcePath: 'packages/react-ui/src/tokens.manifest.json',
      localMirrorPath: TOKEN_MANIFEST_REL,
      manifestSha256: sha256Text(tokenManifestRaw),
      upstreamVersion: tokenManifest.upstream_version,
      pureUpstreamColorTokens: tokenManifest.count,
      customColorTokens: tokenManifest.custom_tokens,
    },
    reactUiContract: {
      packageName: '@vscode-rich/react-ui',
      sourcePath: 'packages/react-ui/src/primitives.tsx',
      localMirrorPath: REACT_UI_REL,
      exports: [...REQUIRED_REACT_UI_EXPORTS],
    },
    rulesLock: {
      sourcePath: 'rules/rules.lock.json',
      bundleSha256: sha256Text(rulesLockRaw),
    },
  };

  return { lock, tokenManifestRaw };
}

export function syncFromVscodeRichCheckout(vscodeRichRoot, gui3Root = REPO_ROOT) {
  const { lock, tokenManifestRaw } = readSource(vscodeRichRoot);
  const lockFile = join(gui3Root, LOCK_REL);
  mkdirSync(dirname(lockFile), { recursive: true });
  writeFileSync(lockFile, `${JSON.stringify(lock, null, 2)}\n`, 'utf8');
  writeFileSync(join(gui3Root, TOKEN_MANIFEST_REL), tokenManifestRaw, 'utf8');
  writeFileSync(join(gui3Root, CORE_CONTRACT_REL), renderRichCoreContractTs(lock), 'utf8');

  const seamsPath = join(gui3Root, CORE_SEAMS_REL);
  const existingSeams = JSON.parse(readFileSync(seamsPath, 'utf8'));
  const updatedSeams = {
    ...existingSeams,
    upstreamBaseline: lock.upstreamVscodeVersion,
    upstream: lock.sourceOfTruthRepo,
    sourceOfTruthLock: LOCK_REL,
    coreEngine: 'vscode-rich',
    vscodeRichSeams: {
      productRelease: lock.product.release,
      productBaselineSha256: lock.product.baselineSha256,
      chromeSeamId: lock.hardpoints.workbenchChrome.seamId,
      chromeSeamSha256: lock.hardpoints.workbenchChrome.seamSha256,
      reactSurfacesSeamId: lock.hardpoints.reactSurfaces.seamId,
      reactSurfacesSeamSha256: lock.hardpoints.reactSurfaces.seamSha256,
      patch0001Sha256: lock.hardpoints.workbenchChrome.patchSha256,
      patch0002Sha256: lock.hardpoints.reactSurfaces.patchSha256,
      tokenManifestSha256: lock.tokenContract.manifestSha256,
      pureUpstreamColorTokens: lock.tokenContract.pureUpstreamColorTokens,
      customColorTokens: lock.tokenContract.customColorTokens,
    },
  };
  writeFileSync(seamsPath, `${JSON.stringify(updatedSeams, null, 2)}\n`, 'utf8');

  return lock;
}

/** Port of sotanomy/vscode-rich/src/vscode_rich/audit.py token purity check. */
export function auditVscodeRichTokensInText(relPath, text, validTokensSet) {
  const problems = [];
  for (const m of text.matchAll(CUSTOM_TOKEN_RE)) {
    problems.push(`${relPath}: forbidden custom token ${m[0]} (must use pure upstream --vscode-* tokens from sotanomy/vscode-rich)`);
  }
  for (const m of text.matchAll(CSS_VAR_REF_RE)) {
    const varName = m[1];
    if (!validTokensSet.has(varName)) {
      problems.push(`${relPath}: non-upstream VS Code token ${varName} (absent from sotanomy/vscode-rich 462-token manifest)`);
    }
  }
  return problems;
}

export function verifyVscodeRichSourceOfTruth(gui3Root = REPO_ROOT, sourceRoot) {
  const problems = [];
  const lockPath = join(gui3Root, LOCK_REL);
  const manifestPath = join(gui3Root, TOKEN_MANIFEST_REL);
  const contractPath = join(gui3Root, CORE_CONTRACT_REL);
  const reactUiPath = join(gui3Root, REACT_UI_REL);
  const seamsPath = join(gui3Root, CORE_SEAMS_REL);

  for (const [rel, full] of [
    [LOCK_REL, lockPath],
    [TOKEN_MANIFEST_REL, manifestPath],
    [CORE_CONTRACT_REL, contractPath],
    [REACT_UI_REL, reactUiPath],
    [CORE_SEAMS_REL, seamsPath],
  ]) {
    if (!existsSync(full)) problems.push(`Missing ${rel}`);
  }
  if (problems.length) return { ok: false, problems };

  const lock = JSON.parse(readFileSync(lockPath, 'utf8'));
  const product = lock.product;
  if (product?.release !== PRODUCT_RELEASE || !isDeepStrictEqual(product.navigation, NAVIGATION) ||
      !isDeepStrictEqual(product.studio, STUDIO) || !validPersonalContract(product.personal) ||
      !isDeepStrictEqual(product.viteAuthoring, VITE_AUTHORING) ||
      !['baselineSha256', 'contractSha256', 'primitivesSha256', 'navigationSha256', 'atlasCatalogSha256', 'studioCatalogSha256']
        .every(key => /^[a-f0-9]{64}$/.test(product[key]))) {
    return { ok: false, problems: [`${LOCK_REL}: invalid ${PRODUCT_RELEASE} native navigation contract or fingerprint`] };
  }
  if (sourceRoot) {
    try {
      if (!isDeepStrictEqual(lock, readSource(sourceRoot).lock)) {
        problems.push(`${LOCK_REL}: lock differs from the supplied product checkout`);
      }
    } catch (error) {
      problems.push(error.message);
    }
  }
  const manifestRaw = readFileSync(manifestPath, 'utf8');
  const manifest = JSON.parse(manifestRaw);
  const contractRaw = readFileSync(contractPath, 'utf8');
  const reactUiRaw = readFileSync(reactUiPath, 'utf8');
  const seams = JSON.parse(readFileSync(seamsPath, 'utf8'));

  if (lock.sourceOfTruthRepo !== VSCODE_RICH_REPO_URL) {
    problems.push(`${LOCK_REL}: sourceOfTruthRepo must be ${VSCODE_RICH_REPO_URL}`);
  }
  if (lock.upstreamVscodeVersion !== '1.152.0') {
    problems.push(`${LOCK_REL}: upstreamVscodeVersion must be 1.152.0`);
  }
  if (sha256Text(manifestRaw) !== lock.tokenContract.manifestSha256) {
    problems.push(`${TOKEN_MANIFEST_REL}: SHA-256 drift vs ${LOCK_REL}`);
  }
  if (manifest.count !== 462 || manifest.tokens?.length !== 462 || manifest.custom_tokens !== 0) {
    problems.push(`${TOKEN_MANIFEST_REL}: expected 462 pure --vscode-* tokens and 0 custom tokens`);
  }

  const expectedContract = renderRichCoreContractTs(lock);
  if (contractRaw !== expectedContract) {
    problems.push(`${CORE_CONTRACT_REL}: out of sync with ${LOCK_REL} (run npm run sync:vscode-rich)`);
  }

  for (const sym of REQUIRED_REACT_UI_EXPORTS) {
    const exportRe = new RegExp(`export\\s+(?:function|const|class)\\s+${sym}\\b`);
    if (!exportRe.test(reactUiRaw)) {
      problems.push(`${REACT_UI_REL}: missing @vscode-rich/react-ui export ${sym}`);
    }
  }

  const rs = seams.vscodeRichSeams ?? {};
  if (
    seams.upstream !== VSCODE_RICH_REPO_URL ||
    seams.upstreamBaseline !== lock.upstreamVscodeVersion ||
    rs.productRelease !== product.release ||
    rs.productBaselineSha256 !== product.baselineSha256 ||
    rs.chromeSeamSha256 !== lock.hardpoints.workbenchChrome.seamSha256 ||
    rs.reactSurfacesSeamSha256 !== lock.hardpoints.reactSurfaces.seamSha256 ||
    rs.chromeSeamId !== lock.hardpoints.workbenchChrome.seamId ||
    rs.reactSurfacesSeamId !== lock.hardpoints.reactSurfaces.seamId ||
    rs.patch0001Sha256 !== lock.hardpoints.workbenchChrome.patchSha256 ||
    rs.patch0002Sha256 !== lock.hardpoints.reactSurfaces.patchSha256 ||
    rs.tokenManifestSha256 !== lock.tokenContract.manifestSha256
  ) {
    problems.push(`${CORE_SEAMS_REL}: drifted from ${LOCK_REL}`);
  }

  // Verify cross-package baseline alignment to vscode-rich 1.152.0
  for (const rel of [
    'packages/gui3-graph/graph.json',
    'packages/gui3-workbench/registry/workbench.registry.json',
    'packages/gui3-host-bridge/registry/host-bridge.registry.json',
  ]) {
    const full = join(gui3Root, rel);
    if (existsSync(full)) {
      const obj = JSON.parse(readFileSync(full, 'utf8'));
      if (obj.upstreamBaseline !== lock.upstreamVscodeVersion) {
        problems.push(`${rel}: upstreamBaseline is "${obj.upstreamBaseline}", expected "${lock.upstreamVscodeVersion}"`);
      }
    }
  }

  const coworkPath = join(gui3Root, 'config/atlas-cowork.json');
  if (existsSync(coworkPath)) {
    const cowork = JSON.parse(readFileSync(coworkPath, 'utf8'));
    if (cowork.core_workbench !== `sotanomy/vscode-rich@${lock.upstreamVscodeVersion}`) {
      problems.push(`config/atlas-cowork.json: core_workbench must be sotanomy/vscode-rich@${lock.upstreamVscodeVersion}`);
    }
  }

  // Audit every var(--vscode-*) reference in @gui3/atlas-framework/core and all 21 atlases/apps against richTokenManifest.json
  const validTokens = new Set(manifest.tokens);
  const exts = new Set(['.ts', '.tsx', '.css']);
  for (const scanDir of ['packages/gui3-atlas-framework/core', 'atlases/apps']) {
    for (const file of walkFiles(join(gui3Root, scanDir), exts)) {
      const rel = relative(gui3Root, file).split(sep).join('/');
      problems.push(...auditVscodeRichTokensInText(rel, readFileSync(file, 'utf8'), validTokens));
    }
  }

  return {
    ok: problems.length === 0,
    sourceOfTruth: lock.sourceOfTruthRepo,
    version: lock.upstreamVscodeVersion,
    productRelease: product.release,
    chromeSeamId: lock.hardpoints.workbenchChrome.seamId,
    reactSurfacesSeamId: lock.hardpoints.reactSurfaces.seamId,
    pureUpstreamColorTokens: manifest.count,
    customColorTokens: manifest.custom_tokens,
    problems,
  };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const argv = process.argv.slice(2);
  const fromIdx = argv.indexOf('--from');
  const fromDir =
    fromIdx >= 0
      ? argv[fromIdx + 1]
      : process.env.VSCODE_RICH_HOME || resolve(REPO_ROOT, '../holon_repos/vscode-rich');

  if (fromIdx >= 0 && (!fromDir || fromDir.startsWith('--'))) {
    throw new Error('--from requires a path to the product checkout');
  }
  if (argv.includes('--write') && argv.includes('--check')) {
    throw new Error('Choose either --write or --check');
  }
  if (argv.includes('--write')) {
    const lock = syncFromVscodeRichCheckout(fromDir, REPO_ROOT);
    console.log(
      `Synced Gui3-UIUX-Conventions from ${lock.sourceOfTruthRepo}@${lock.product.release} (Code-OSS ${lock.upstreamVscodeVersion}, ${lock.tokenContract.pureUpstreamColorTokens} pure --vscode-* tokens).`,
    );
  }

  const report = verifyVscodeRichSourceOfTruth(REPO_ROOT, fromIdx >= 0 ? fromDir : undefined);
  if (argv.includes('--json')) {
    console.log(JSON.stringify(report, null, 2));
  } else if (report.ok) {
    console.log(
      `vscode-rich source-of-truth check PASS: ${report.sourceOfTruth}@${report.productRelease} · Code-OSS ${report.version} · ${report.pureUpstreamColorTokens} pure --vscode-* tokens (0 custom) · seams ${report.chromeSeamId} & ${report.reactSurfacesSeamId}`,
    );
  } else {
    console.error(`vscode-rich source-of-truth check FAILED (${report.problems.length} problem(s)):`);
    for (const p of report.problems) console.error(`  - ${p}`);
  }
  process.exit(report.ok ? 0 : 1);
}
