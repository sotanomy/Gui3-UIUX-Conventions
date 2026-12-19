// Canonical `sotanomy/vscode-rich` (1.152.0) Hardpoint Seam & `@vscode-rich/react-ui` Host Bridge Contract.
// SINGLE SOURCE OF TRUTH: https://github.com/sotanomy/vscode-rich (locked in `config/vscode-rich-source-of-truth.json`).
// Generated/verified by `node tools/repository/sync-vscode-rich.mjs`.
// Upstream patches against `microsoft/vscode@1.152.0`:
//   - patches/0001-labeled-activitybar-and-rich-sidebar.patch (hp:vscode-workbench-labeled-rail-and-rich-sidebar@v1)
//   - patches/0002-enterprise-react-tiers-and-diagnostics.patch (hp:vscode-enterprise-react-tiers-and-diagnostics@v2)

export const VSCODE_RICH_PRODUCT_RELEASE = 'v0.3.4' as const;
/** Code-OSS baseline retained for existing Atlas consumers. */
export const VSCODE_RICH_VERSION = '1.152.0' as const;
export const VSCODE_RICH_UPSTREAM_REPO = 'https://github.com/sotanomy/vscode-rich' as const;
export const VSCODE_RICH_HOLON_ID = 'c2e:root/vscode-rich' as const;

export const VSCODE_RICH_SEAM_LOCK = /* @__PURE__ */ Object.freeze({
  sourceOfTruthRepo: 'https://github.com/sotanomy/vscode-rich',
  sourceOfTruthLockPath: 'config/vscode-rich-source-of-truth.json',
  productBaselineSha256: '57083cb3fd6d17b06d8a9e5da357e3bb060d89a72900047fcc0f0cce76347455',
  contractSha256: 'c4b2f8cfea997dd126ff4f520e57f0a6a6a570292265721b26fae43ca1e3f8c4',
  primitivesSha256: 'c08b0e397ecbf660d17c0b9a5c5537a4d905552de71dcd045ea773b7a8fd6141',
  navigationSha256: 'a5e8da18e59ee4cb1e15a24a5c1ab27b9b0cea40fbebc73b849529d1f661c286',
  chromeSeamId: 'hp:vscode-workbench-labeled-rail-and-rich-sidebar@v1',
  chromeSeamSha256: '9fd8894a8908c86669128211e7c01c12f68506313f286e7c649c136baaa09452',
  reactSurfacesSeamId: 'hp:vscode-enterprise-react-tiers-and-diagnostics@v2',
  reactSurfacesSeamSha256: '063455a9e46c36c05f2fb9c8c6f423d5ab43f3de09a4bb200c791794089272c1',
  patch0001Sha256: '4b96a0243c4217c47cd8086664f3d7b91f580e4fccf3ead1b60fa3542bc57d7d',
  patch0002Sha256: 'ff11ee58e05df200bd724de976a636974c15c93030ae4b4bdfaa7e6232fa687b',
  tokenManifestSha256: 'b927641002ded2d2f19805403eeb4c9a391c75a323630f8509de59fd2bc53f73',
  rulesLockSha256: '1052b04bc5448479428061ce05f2201aff65cfc16de365d922afb671527289a9',
  titlebarEdits: 0,
  coreTokensCount: 462,
  customTokensCount: 0,
} as const);

/** Exact `LayoutSettings` keys from `src/vs/workbench/services/layout/browser/layoutService.ts` in `sotanomy/vscode-rich`. */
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
  OPEN_PAGE: 'vscodeRich.openPage',
  OPEN_VIEW: 'vscodeRich.openView',
  OPEN_CONTRIBUTION: 'vscodeRich.openContribution',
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
  kind: 'page' | 'view' | 'contribution',
  id: string,
): Promise<boolean> {
  if (bridge.targetTier !== 'core-dom' || !bridge.navigation || typeof id !== 'string' || !id.trim()) {
    return false;
  }
  switch (kind) {
    case 'page': return bridge.navigation.openPage(id);
    case 'view': return bridge.navigation.openView(id);
    case 'contribution': return bridge.navigation.openContribution(id);
    default: return false;
  }
}
