// Canonical `sotanomy/vscode-rich` (1.152.0) Hardpoint Seam & `@vscode-rich/react-ui` Host Bridge Contract.
// SINGLE SOURCE OF TRUTH: https://github.com/sotanomy/vscode-rich (locked in `config/vscode-rich-source-of-truth.json`).
// Generated/verified by `node tools/repository/sync-vscode-rich.mjs`.
// Upstream patches against `microsoft/vscode@1.152.0`:
//   - patches/0001-labeled-activitybar-and-rich-sidebar.patch (hp:vscode-workbench-labeled-rail-and-rich-sidebar@v1)
//   - patches/0002-enterprise-react-tiers-and-diagnostics.patch (hp:vscode-enterprise-react-tiers-and-diagnostics@v2)

export const VSCODE_RICH_VERSION = '1.152.0' as const;
export const VSCODE_RICH_UPSTREAM_REPO = 'https://github.com/sotanomy/vscode-rich' as const;
export const VSCODE_RICH_HOLON_ID = 'c2e:root/vscode-rich' as const;

export const VSCODE_RICH_SEAM_LOCK = Object.freeze({
  sourceOfTruthRepo: 'https://github.com/sotanomy/vscode-rich',
  sourceOfTruthLockPath: 'config/vscode-rich-source-of-truth.json',
  chromeSeamId: 'hp:vscode-workbench-labeled-rail-and-rich-sidebar@v1',
  chromeSeamSha256: 'cb014d1b3a165c525dc5508e6b4116666c9ddbf2d52d0c76004cf0a85899ce44',
  reactSurfacesSeamId: 'hp:vscode-enterprise-react-tiers-and-diagnostics@v2',
  reactSurfacesSeamSha256: '24e7f3d0ed66ad17944803436d752705724a9b56852d48268e95e0affc4bd1f7',
  patch0001Sha256: '9c758c32e8ff3647fde57bd33f98c93e941119ea99d171b7e6adb84137105ece',
  patch0002Sha256: '717dfb336d876d892b87b1876a9afaeef484eb5c7415c5eb3ce9dea7d1965208',
  tokenManifestSha256: 'b927641002ded2d2f19805403eeb4c9a391c75a323630f8509de59fd2bc53f73',
  rulesLockSha256: '0093e3f239eebbd48a5236f952394128f23bc585b864f7c963fc9f8643af3eca',
  titlebarEdits: 0,
  coreTokensCount: 462,
  customTokensCount: 0,
} as const);

/** Exact `LayoutSettings` keys from `src/vs/workbench/services/layout/browser/layoutService.ts` in `sotanomy/vscode-rich`. */
export const LayoutSettings = Object.freeze({
  ACTIVITY_BAR_LOCATION: 'workbench.activityBar.location',
  ACTIVITY_BAR_AUTO_HIDE: 'workbench.activityBar.autoHide',
  ACTIVITY_BAR_COMPACT: 'workbench.activityBar.compact',
  ACTIVITY_BAR_SHOW_LABELS: 'workbench.activityBar.showLabels',
  SIDE_BAR_RICH_TITLE: 'workbench.sideBar.richTitle',
  SIDE_BAR_LOCATION: 'workbench.sideBar.location',
  STATUS_BAR_VISIBLE: 'workbench.statusBar.visible',
} as const);

/** Exact `Action2` command IDs registered in `activitybarPart.ts` & `sidebarActions.ts` in `sotanomy/vscode-rich`. */
export const VscodeRichCommands = Object.freeze({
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

/** Exact `@vscode-rich/react-ui` `IHostBridge` contract for dual React 19 and Native TypeScript surfaces. */
export interface IHostBridge {
  readonly surfaceId: string;
  readonly targetTier: 'core-dom' | 'extension-rpc';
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
  mountCodeEditor(container: HTMLElement, options: INativeCodeEditorMountOptions): INativeCodeEditorHandle;
  announceAria(message: string, polite?: boolean): void;
  logError(context: string, error: unknown): void;
}
