// Canonical `sotanomy/vscode-rich` (1.152.0) Hardpoint Seam & `@vscode-rich/react-ui` Host Bridge Contract.
// Shared across all 21 separated GUI3 Atlases (`@gui3/atlas-framework`) and `@gui3/workbench` (`N16`).
// Upstream patches against `microsoft/vscode@1.152.0`:
//   - 0001-labeled-activitybar-and-rich-sidebar.patch (hp:vscode-workbench-labeled-rail-and-rich-sidebar@v1)
//   - 0002-enterprise-react-tiers-and-diagnostics.patch (hp:vscode-react-surfaces@v1)

export const VSCODE_RICH_VERSION = '1.152.0' as const;
export const VSCODE_RICH_UPSTREAM_REPO = 'https://github.com/sotanomy/vscode-rich' as const;

export const VSCODE_RICH_SEAM_LOCK = Object.freeze({
  chromeSeamId: 'hp:vscode-workbench-labeled-rail-and-rich-sidebar@v1',
  reactSurfacesSeamId: 'hp:vscode-react-surfaces@v1',
  patch0001Sha256: '9c758c32e8ff3647fde57bd33f98c93e941119ea99d171b7e6adb84137105ece',
  patch0002Sha256: '434f3053e7ba424449a6fbe6d60dfc59de9face65cf63ef5e668435bcd4d5afa',
  titlebarEdits: 0,
  coreTokensCount: 462,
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
  announceAria(message: string): void;
  logError(context: string, error: unknown): void;
}
