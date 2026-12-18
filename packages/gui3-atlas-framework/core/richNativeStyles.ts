// Canonical `sotanomy/vscode-rich` (1.152.0) Core `--vscode-*` Token Dictionary, Native Workbench Stylesheet, and Tree Helpers.
import {
  LABELED_ACTIVITY_BAR,
  LABELED_ACTIVITY_BAR_INACTIVE_LABEL,
} from '../workbench-1150/behaviors/workbenchBehaviors';
import { VSCODE_THEMES } from '../workbench-1150/tokens/themeTokens1150';
import type { ThemeId } from '../workbench-1150/types';
import { CORE_GLYPH_HEX } from './coreGlyphMap';
import type { VSCodeThemeKind } from './richCoreContract';
import type { AtlasTreeLeaf } from './types';

export const FOLDER_WINDOW_CAP = 80;

export const ALL_THEME_IDS: readonly ThemeId[] = [
  'dark-2026',
  'light-2026',
  'dark-modern',
  'light-modern',
  'dark-plus',
  'light-plus',
  'hc-black',
  'hc-light',
];

export function themeIdToKind(id: ThemeId): VSCodeThemeKind {
  if (id === 'hc-black') return 'hcDark';
  if (id === 'hc-light') return 'hcLight';
  if (id.includes('light')) return 'light';
  return 'dark';
}

/** Build full `:root` / `.monaco-workbench` `--vscode-*` CSS token dictionary + `--gui3-wb-*` / `--gui3-host-*` aliases. */
export function buildVscodeCoreTokenMap(themeId: ThemeId): Record<string, string> {
  const theme = VSCODE_THEMES[themeId] ?? VSCODE_THEMES['dark-2026'];
  const out: Record<string, string> = {
    '--vscode-font-family': '-apple-system, BlinkMacSystemFont, "Segoe WPC", "Segoe UI", system-ui, sans-serif',
    '--vscode-font-size': '13px',
    '--vscode-font-weight': 'normal',
    '--vscode-editor-font-family': '"SF Mono", Monaco, Menlo, Consolas, "Ubuntu Mono", monospace',
    '--vscode-editor-font-size': '12px',
  };
  for (const [k, val] of Object.entries(theme.tokens)) {
    if (k.startsWith('--gui3-wb-')) {
      const suffix = k.slice('--gui3-wb-'.length);
      const vscKey = `--vscode-${suffix}`;
      out[vscKey] = val;
      out[k] = `var(${vscKey})`;
      out[`--gui3-host-${suffix}`] = `var(${vscKey})`;
    } else if (k.startsWith('--vscode-')) {
      const suffix = k.slice('--vscode-'.length);
      out[k] = val;
      out[`--gui3-wb-${suffix}`] = `var(${k})`;
      out[`--gui3-host-${suffix}`] = `var(${k})`;
    }
  }
  const defaults: Record<string, string> = {
    '--vscode-icon-foreground': out['--vscode-foreground'] ?? 'currentColor',
    '--vscode-editorWidget-background': out['--vscode-editorWidget-background'] ?? out['--vscode-sideBar-background'] ?? '#252526',
    '--vscode-editorWidget-border': out['--vscode-editorWidget-border'] ?? out['--vscode-widget-border'] ?? out['--vscode-panel-border'] ?? '#454545',
    '--vscode-menu-background': out['--vscode-menu-background'] ?? out['--vscode-editorWidget-background'] ?? '#252526',
    '--vscode-menu-foreground': out['--vscode-menu-foreground'] ?? out['--vscode-foreground'] ?? '#cccccc',
    '--vscode-menu-border': out['--vscode-menu-border'] ?? out['--vscode-editorWidget-border'] ?? '#454545',
    '--vscode-menu-selectionBackground': out['--vscode-menu-selectionBackground'] ?? out['--vscode-list-activeSelectionBackground'] ?? '#0078d4',
    '--vscode-menu-selectionForeground': out['--vscode-menu-selectionForeground'] ?? out['--vscode-list-activeSelectionForeground'] ?? '#ffffff',
    '--vscode-menu-separatorBackground': out['--vscode-menu-separatorBackground'] ?? out['--vscode-panel-border'] ?? 'rgba(128,128,128,0.35)',
    '--vscode-sideBarTitle-border': out['--vscode-sideBar-border'] ?? 'transparent',
    '--vscode-toolbar-hoverBackground': out['--vscode-toolbar-hoverBackground'] ?? out['--vscode-list-hoverBackground'] ?? 'rgba(128,128,128,0.18)',
    '--vscode-tree-indentGuidesStroke': out['--vscode-tree-indentGuidesStroke'] ?? 'rgba(128,128,128,0.28)',
  };
  for (const [k, v] of Object.entries(defaults)) {
    if (!out[k]) out[k] = v;
  }
  return out;
}

export const VSCODE_RICH_NATIVE_CSS = `
.monaco-workbench.vscode-rich-core {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100dvh;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
  font-family: var(--vscode-font-family);
  font-size: var(--vscode-font-size);
  color: var(--vscode-foreground);
  background-color: var(--vscode-editor-background);
}
.monaco-workbench.vscode-rich-core *, .monaco-workbench.vscode-rich-core *::before, .monaco-workbench.vscode-rich-core *::after {
  box-sizing: border-box;
}
/* 1. 100% Stock https://vscode.dev/ Title Bar (35px, 0 non-standard buttons) */
.monaco-workbench.vscode-rich-core > .part.titlebar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 35px;
  min-height: 35px;
  padding: 0 8px;
  gap: 6px;
  background-color: var(--vscode-titleBar-activeBackground);
  color: var(--vscode-titleBar-activeForeground);
  border-bottom: 1px solid var(--vscode-titleBar-border, var(--vscode-panel-border, transparent));
  user-select: none;
  flex-shrink: 0;
}
.vr-tb-left, .vr-tb-right {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}
.vr-tb-center {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1 1 auto;
  min-width: 0;
}
.vr-command-center {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: min(460px, 100%);
  min-height: 24px;
  height: 24px;
  padding: 0 10px;
  border-radius: 6px;
  border: 1px solid var(--vscode-commandCenter-border, var(--vscode-widget-border, transparent));
  background-color: var(--vscode-commandCenter-background, var(--vscode-input-background));
  color: var(--vscode-commandCenter-foreground, var(--vscode-titleBar-activeForeground));
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  overflow: hidden;
}
.vr-command-center:hover {
  background-color: var(--vscode-commandCenter-activeBackground, var(--vscode-toolbar-hoverBackground));
}
.vr-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 26px;
  min-height: 26px;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 11px;
  cursor: pointer;
  flex-shrink: 0;
}
.vr-icon-btn:hover {
  background-color: var(--vscode-toolbar-hoverBackground);
}
.vr-icon-btn[aria-pressed="true"], .vr-icon-btn[aria-expanded="true"] {
  background-color: var(--vscode-inputOption-activeBackground, var(--vscode-toolbar-hoverBackground));
  border-color: var(--vscode-inputOption-activeBorder, transparent);
}
.monaco-workbench.vscode-rich-core :focus-visible {
  outline: 1px solid var(--vscode-focusBorder);
  outline-offset: -1px;
}

/* 2. Middle Workbench Body Grid (supports Left or Right Side Bar position) */
.vr-workbench-body {
  display: flex;
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}
.vr-workbench-body.sidebar-right {
  flex-direction: row-reverse;
}

/* 3. Native vscode-rich Activity Bar: 48px Stock <-> 36px Compact <-> 64px Labeled (56x56 square tile + 32x32 square .activity-chip) */
.monaco-workbench.vscode-rich-core .part.activitybar {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  width: 48px;
  padding: 4px 0;
  background-color: var(--vscode-activityBar-background);
  color: var(--vscode-activityBar-foreground);
  border-right: 1px solid var(--vscode-activityBar-border, var(--vscode-panel-border, transparent));
  user-select: none;
  flex-shrink: 0;
}
.vr-workbench-body.sidebar-right .part.activitybar {
  border-right: none;
  border-left: 1px solid var(--vscode-activityBar-border, var(--vscode-panel-border, transparent));
}
.monaco-workbench.vscode-rich-core .part.activitybar.compact {
  width: 36px;
}
.monaco-workbench.vscode-rich-core .part.activitybar.labeled {
  width: var(--gui3-activity-labeled-width, ${LABELED_ACTIVITY_BAR.barWidth}px);
}
.vr-ab-top, .vr-ab-bottom {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  gap: 4px;
}
.part.activitybar.labeled .vr-ab-bottom {
  border-top: 1px solid var(--vscode-activityBar-border, color-mix(in srgb, var(--vscode-activityBar-foreground) 16%, transparent));
  padding-top: 4px;
}
.vr-ab-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  min-height: 48px;
  padding: 0;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--vscode-activityBar-inactiveForeground, color-mix(in srgb, var(--vscode-activityBar-foreground) 72%, var(--vscode-activityBar-background)));
  font: inherit;
  cursor: pointer;
  gap: 2px;
}
.part.activitybar.compact .vr-ab-item {
  width: 28px;
  height: 28px;
  min-height: 28px;
}
/* Exact GUI3 workbench-standard.md & separated-atlases-playwright.test.mjs square 56x56px tile */
.part.activitybar.labeled .vr-ab-item.activity-item.labeled {
  width: ${LABELED_ACTIVITY_BAR.itemWidth}px;
  height: ${LABELED_ACTIVITY_BAR.itemHeight}px;
  min-height: ${LABELED_ACTIVITY_BAR.itemHeight}px;
  max-height: ${LABELED_ACTIVITY_BAR.itemHeight}px;
  padding: 2px 0;
  gap: 2px;
}
.vr-ab-item:hover, .vr-ab-item[aria-pressed="true"] {
  color: var(--vscode-activityBar-foreground);
}
.vr-ab-pill.activity-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 6px;
  background: transparent;
  flex-shrink: 0;
  transition: background-color 80ms ease-out;
}
.part.activitybar.compact .vr-ab-pill.activity-chip {
  width: 24px;
  height: 24px;
  border-radius: 4px;
}
/* Exact 32x32px square icon chip on labeled Activity Bar (hover & selection fill only the chip) */
.part.activitybar.labeled .vr-ab-pill.activity-chip {
  width: ${LABELED_ACTIVITY_BAR.chipSize}px;
  height: ${LABELED_ACTIVITY_BAR.chipSize}px;
  border-radius: 6px;
}
.vr-ab-pill > .codicon {
  --gui3-icon-px: 24px;
}
.part.activitybar.compact .vr-ab-pill > .codicon {
  --gui3-icon-px: 16px;
}
.part.activitybar.labeled .vr-ab-pill > .codicon {
  --gui3-icon-px: ${LABELED_ACTIVITY_BAR.iconSize}px;
}
.part.statusbar .codicon {
  --gui3-icon-px: 14px;
}
.vr-ab-item:hover .vr-ab-pill.activity-chip {
  background-color: var(--vscode-toolbar-hoverBackground);
}
.vr-ab-item[aria-pressed="true"] .vr-ab-pill.activity-chip {
  background-color: var(--vscode-activityBar-activeBackground, var(--vscode-toolbar-activeBackground, var(--vscode-toolbar-hoverBackground)));
}
/* Stock icon-only rail uses the classic 2px vertical active border; labeled rail highlights the 32x32 chip per workbench-standard.md */
.part.activitybar:not(.labeled) .vr-ab-item[aria-pressed="true"]::before {
  content: "";
  position: absolute;
  left: 0;
  top: 8px;
  bottom: 8px;
  width: 2px;
  border-radius: 2px;
  background-color: var(--vscode-activityBar-activeBorder, var(--vscode-focusBorder));
}
.vr-ab-item .activity-label {
  display: block;
  width: 54px;
  max-width: 54px;
  overflow: hidden;
  white-space: nowrap;
  text-align: center;
  font-size: 11px;
  line-height: 15px;
  font-weight: 500;
  color: ${LABELED_ACTIVITY_BAR_INACTIVE_LABEL};
  pointer-events: none;
}
.vr-ab-item:hover .activity-label,
.vr-ab-item[aria-pressed="true"] .activity-label {
  color: var(--vscode-activityBar-foreground);
  font-weight: 600;
}
.vr-ab-badge {
  position: absolute;
  top: 3px;
  right: 5px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 999px;
  background-color: var(--vscode-activityBarBadge-background);
  color: var(--vscode-activityBarBadge-foreground);
  font-size: 10px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.part.activitybar.labeled .vr-ab-badge {
  top: 2px;
  right: 7px;
}
.vr-ab-global-btn {
  width: 36px;
  height: 36px;
  min-width: 36px;
  min-height: 36px;
  color: var(--vscode-activityBar-inactiveForeground, var(--vscode-activityBar-foreground));
}
.vr-ab-global-btn:hover {
  color: var(--vscode-activityBar-foreground);
}
.vr-ab-global-btn > .codicon {
  --gui3-icon-px: 20px;
}

/* 4. Native vscode-rich Primary Side Bar (44px Rich Header <-> 35px Stock Header + Multi-Level Explorer Tree) */
.monaco-workbench.vscode-rich-core .part.sidebar {
  display: flex;
  flex-direction: column;
  width: 284px;
  min-width: 200px;
  max-width: 420px;
  background-color: var(--vscode-sideBar-background);
  color: var(--vscode-sideBar-foreground, var(--vscode-foreground));
  border-right: 1px solid var(--vscode-sideBar-border, var(--vscode-panel-border, transparent));
  flex-shrink: 0;
  min-height: 0;
}
.vr-workbench-body.sidebar-right .part.sidebar {
  border-right: none;
  border-left: 1px solid var(--vscode-sideBar-border, var(--vscode-panel-border, transparent));
}
.part.sidebar > .title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 35px;
  min-height: 35px;
  padding: 0 8px 0 12px;
  border-bottom: 1px solid var(--vscode-sideBarTitle-border, transparent);
  flex-shrink: 0;
}
.part.sidebar.rich-title > .title {
  height: 44px;
  min-height: 44px;
  padding-left: 10px;
  border-bottom-color: var(--vscode-sideBar-border, var(--vscode-panel-border, transparent));
}
.part.sidebar > .title > .title-label .rich-title-chevron {
  display: none;
}
.part.sidebar.rich-title > .title > .title-label .rich-title-chevron {
  display: inline-flex;
  --gui3-icon-px: 13px;
}
.vr-sb-switcher.title-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 8px;
  margin-left: -4px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--vscode-sideBarTitle-foreground, var(--vscode-foreground));
  font: inherit;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  cursor: pointer;
  min-width: 0;
  max-width: 72%;
}
.part.sidebar.rich-title .vr-sb-switcher.title-label {
  font-size: 14px;
  font-weight: 700;
  letter-spacing: -0.01em;
  text-transform: none;
}
.vr-sb-switcher.title-label:hover {
  background-color: var(--vscode-toolbar-hoverBackground);
}
.vr-sb-actions.global-actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.vr-sb-action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--vscode-icon-foreground, var(--vscode-foreground));
  cursor: pointer;
}
.part.sidebar.rich-title .vr-sb-action-btn[data-primary-sb-action="true"] {
  background-color: var(--vscode-toolbar-hoverBackground);
}
.vr-sb-action-btn:hover {
  background-color: var(--vscode-toolbar-activeBackground, var(--vscode-toolbar-hoverBackground));
}
.part.sidebar > .content {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
}
.vr-sb-filter-wrap {
  padding: 6px 8px;
  flex-shrink: 0;
}
.vr-sb-filter {
  width: 100%;
  height: 26px;
  padding: 2px 8px;
  border-radius: 4px;
  border: 1px solid var(--vscode-input-border, var(--vscode-editorWidget-border, transparent));
  background-color: var(--vscode-input-background);
  color: var(--vscode-input-foreground);
  font: inherit;
  font-size: 12px;
}
.vr-sb-filter::placeholder {
  color: color-mix(in srgb, var(--vscode-input-foreground, var(--vscode-foreground)) 72%, var(--vscode-input-background));
}
/* Intact Native Collapsible Sidebar Groups (.pane > .pane-header + .pane-body) */
.vr-paneview {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
}
.vr-pane {
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--vscode-sideBarSectionHeader-border, transparent);
}
.vr-pane > .pane-header {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  min-height: 24px;
  padding: 0 8px;
  background-color: var(--vscode-sideBarSectionHeader-background, transparent);
  color: var(--vscode-sideBarSectionHeader-foreground, var(--vscode-foreground));
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  cursor: pointer;
  user-select: none;
}
.vr-pane > .pane-header:hover {
  background-color: var(--vscode-list-hoverBackground);
}
.vr-pane-count {
  margin-left: auto;
  min-width: 18px;
  height: 16px;
  padding: 0 6px;
  border-radius: 12px;
  background-color: var(--vscode-badge-background);
  color: var(--vscode-badge-foreground);
  font-size: 10px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.vr-tree-row {
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  height: 24px;
  min-height: 24px;
  padding: 0 8px;
  font-size: 13px;
  color: var(--vscode-sideBar-foreground, var(--vscode-foreground));
  cursor: pointer;
  user-select: none;
}
.vr-tree-row:hover {
  background-color: var(--vscode-list-hoverBackground);
}
.vr-tree-row[aria-selected="true"] {
  background-color: var(--vscode-list-activeSelectionBackground);
  color: var(--vscode-list-activeSelectionForeground);
}
.vr-tree-guides {
  display: inline-flex;
  align-items: stretch;
  height: 100%;
  flex-shrink: 0;
}
.vr-tree-guide {
  width: 12px;
  height: 100%;
  border-left: 1px solid var(--vscode-tree-indentGuidesStroke, rgba(128,128,128,0.28));
  margin-left: 6px;
}
.vr-tree-twistie {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}
.vr-tree-twistie-leaf {
  width: 12px;
  height: 16px;
  flex-shrink: 0;
}
.vr-tree-glyph {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  --gui3-icon-px: 16px;
}
.vr-tree-row-detail {
  margin-left: auto;
  padding-left: 6px;
  font-family: var(--vscode-editor-font-family);
  font-size: 11px;
  color: color-mix(in srgb, var(--vscode-sideBar-foreground, var(--vscode-foreground)) 78%, var(--vscode-sideBar-background));
  flex-shrink: 0;
}
.vr-tree-row[aria-selected="true"] .vr-tree-row-detail,
.vr-tree-row[aria-selected="true"] .vr-tree-row-badge {
  color: inherit;
}
.vr-tree-row-badge {
  margin-left: auto;
  padding-left: 6px;
  font-size: 11px;
  color: color-mix(in srgb, var(--vscode-sideBar-foreground, var(--vscode-foreground)) 78%, var(--vscode-sideBar-background));
  flex-shrink: 0;
}
.vr-tree-more {
  color: var(--vscode-textLink-foreground, var(--vscode-focusBorder));
  font-size: 12px;
}

/* 5. Native Editor Group + RichReactEditorPane Mount */
.vr-center-stack {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}
.part.editor {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  background-color: var(--vscode-editor-background);
  color: var(--vscode-editor-foreground, var(--vscode-foreground));
}
.vr-tabs-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 35px;
  min-height: 35px;
  background-color: var(--vscode-editorGroupHeader-tabsBackground, var(--vscode-sideBar-background));
  border-bottom: 1px solid var(--vscode-editorGroupHeader-tabsBorder, var(--vscode-tab-border, var(--vscode-panel-border, transparent)));
  overflow: hidden;
  flex-shrink: 0;
}
.vr-tablist {
  display: flex;
  align-items: stretch;
  flex: 1 1 auto;
  height: 100%;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}
.vr-tablist::-webkit-scrollbar {
  display: none;
}
.vr-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 100%;
  padding: 0 12px;
  border: none;
  border-right: 1px solid var(--vscode-tab-border, transparent);
  border-top: 1px solid transparent;
  background-color: var(--vscode-tab-inactiveBackground, transparent);
  color: color-mix(in srgb, var(--vscode-foreground) 80%, var(--vscode-editorGroupHeader-tabsBackground, var(--vscode-sideBar-background)));
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}
.vr-tab:hover {
  background-color: var(--vscode-tab-hoverBackground, var(--vscode-list-hoverBackground));
}
.vr-tab[aria-selected="true"] {
  background-color: var(--vscode-tab-activeBackground, var(--vscode-editor-background));
  color: var(--vscode-tab-activeForeground, var(--vscode-foreground));
  border-top-color: var(--vscode-tab-activeBorderTop, var(--vscode-focusBorder));
}
.vr-editor-actions {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 0 6px;
  flex-shrink: 0;
}
.vr-breadcrumbs {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  min-height: 22px;
  padding: 0 12px;
  font-size: 11px;
  color: color-mix(in srgb, var(--vscode-foreground) 78%, var(--vscode-editor-background));
  background-color: var(--vscode-breadcrumb-background, var(--vscode-editor-background));
  border-bottom: 1px solid var(--vscode-panel-border, transparent);
  overflow: hidden;
  white-space: nowrap;
  flex-shrink: 0;
}
.rich-react-page-editor {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background-color: var(--vscode-editor-background);
}
.rich-react-surface-body {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: auto;
}

/* 6. Bottom Panel, Right Auxiliary Inspector & 22px Status Bar */
.part.panel {
  display: flex;
  flex-direction: column;
  height: 176px;
  min-height: 110px;
  background-color: var(--vscode-panel-background, var(--vscode-editor-background));
  border-top: 1px solid var(--vscode-panel-border, var(--vscode-editorWidget-border));
  flex-shrink: 0;
}
.vr-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 30px;
  padding: 0 8px;
  border-bottom: 1px solid var(--vscode-panel-border, transparent);
  flex-shrink: 0;
}
.vr-panel-tabs {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.vr-panel-tab {
  height: 24px;
  padding: 0 8px;
  border: none;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: color-mix(in srgb, var(--vscode-foreground) 78%, var(--vscode-panel-background, var(--vscode-editor-background)));
  font: inherit;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  cursor: pointer;
}
.vr-panel-tab[aria-selected="true"] {
  color: var(--vscode-panelTitle-activeForeground, var(--vscode-foreground));
  border-bottom-color: var(--vscode-panelTitle-activeBorder, var(--vscode-focusBorder));
}
.vr-panel-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
}
.part.auxiliarybar {
  display: flex;
  flex-direction: column;
  width: 280px;
  min-width: 220px;
  background-color: var(--vscode-sideBar-background);
  border-left: 1px solid var(--vscode-sideBar-border, var(--vscode-panel-border, transparent));
  flex-shrink: 0;
  min-height: 0;
}
.vr-workbench-body.sidebar-right .part.auxiliarybar {
  border-left: none;
  border-right: 1px solid var(--vscode-sideBar-border, var(--vscode-panel-border, transparent));
}
.vr-aux-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 35px;
  padding: 0 8px 0 12px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--vscode-sideBarTitle-foreground, var(--vscode-foreground));
  border-bottom: 1px solid var(--vscode-sideBar-border, transparent);
  flex-shrink: 0;
}
.vr-aux-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
}
.part.statusbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 24px;
  min-height: 24px;
  padding: 0 8px;
  font-size: 11px;
  background-color: var(--vscode-statusBar-background);
  color: var(--vscode-statusBar-foreground);
  border-top: 1px solid var(--vscode-statusBar-border, transparent);
  user-select: none;
  flex-shrink: 0;
  overflow: hidden;
}
.vr-status-side {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  overflow: hidden;
}
.vr-status-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  min-height: 24px;
  min-width: 24px;
  padding: 0 6px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 11px;
  cursor: pointer;
  white-space: nowrap;
}
.vr-status-item:hover {
  background-color: var(--vscode-statusBarItem-hoverBackground, rgba(255,255,255,0.12));
}

.monaco-workbench.vscode-rich-core [hidden] { display: none !important; }

/* 7. Native VS Code Context Menu (.monaco-menu-container, 100% --vscode-menu-* tokens) */
.vr-context-backdrop {
  position: fixed;
  inset: 0;
  z-index: 950;
  background: transparent;
}
.vr-context-menu {
  position: fixed;
  z-index: 951;
  min-width: 236px;
  max-width: min(320px, calc(100vw - 16px));
  max-height: calc(100dvh - 24px);
  overflow-y: auto;
  padding: 4px;
  border-radius: 6px;
  background-color: var(--vscode-menu-background, var(--vscode-editorWidget-background));
  color: var(--vscode-menu-foreground, var(--vscode-foreground));
  border: 1px solid var(--vscode-menu-border, var(--vscode-widget-border, var(--vscode-editorWidget-border)));
  box-shadow: 0 6px 20px var(--vscode-widget-shadow, rgba(0, 0, 0, 0.36));
  font-size: 12px;
  user-select: none;
}
.vr-menu-section {
  padding: 4px 10px 2px 28px;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: color-mix(in srgb, var(--vscode-menu-foreground, var(--vscode-foreground)) 72%, var(--vscode-menu-background));
}
.vr-menu-sep {
  height: 1px;
  margin: 4px 6px;
  background-color: var(--vscode-menu-separatorBackground, var(--vscode-panel-border));
}
.vr-menu-item {
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 26px;
  padding: 2px 10px 2px 6px;
  gap: 6px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
}
.vr-menu-item:hover:not(:disabled),
.vr-menu-item:focus-visible:not(:disabled) {
  background-color: var(--vscode-menu-selectionBackground, var(--vscode-list-activeSelectionBackground));
  color: var(--vscode-menu-selectionForeground, var(--vscode-list-activeSelectionForeground));
}
.vr-menu-item:disabled {
  opacity: 0.45;
  cursor: default;
}
.vr-menu-check {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}
.vr-menu-check > .codicon {
  --gui3-icon-px: 14px;
}
.vr-menu-label {
  flex: 1 1 auto;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.vr-menu-shortcut {
  margin-left: 12px;
  font-size: 11px;
  opacity: 0.82;
  flex-shrink: 0;
}

/* 8. Native Quick Open & Customize Layout Dialogs (DOM-detached when closed for Playwright & WCAG 2.2 AA) */
.vr-quickopen-backdrop {
  position: fixed;
  inset: 0;
  z-index: 920;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 38px;
  background: rgba(0, 0, 0, 0.25);
}
.vr-quickopen-dialog {
  width: min(560px, calc(100vw - 20px));
  max-height: min(440px, calc(100dvh - 56px));
  display: flex;
  flex-direction: column;
  border-radius: 6px;
  background-color: var(--vscode-quickInput-background, var(--vscode-editorWidget-background));
  color: var(--vscode-quickInput-foreground, var(--vscode-foreground));
  border: 1px solid var(--vscode-widget-border, var(--vscode-editorWidget-border));
  box-shadow: 0 8px 24px var(--vscode-widget-shadow, rgba(0,0,0,0.36));
  overflow: hidden;
}
.vr-quickopen-input {
  width: 100%;
  height: 34px;
  padding: 0 10px;
  border: none;
  border-bottom: 1px solid var(--vscode-widget-border, var(--vscode-panel-border));
  background-color: var(--vscode-input-background);
  color: var(--vscode-input-foreground);
  font: inherit;
  font-size: 13px;
}
.vr-quickopen-list {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 4px;
}
.vr-quickopen-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 28px;
  padding: 4px 8px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
  gap: 8px;
}
.vr-quickopen-row:hover, .vr-quickopen-row[aria-selected="true"] {
  background-color: var(--vscode-quickInputList-focusBackground, var(--vscode-list-activeSelectionBackground));
  color: var(--vscode-quickInputList-focusForeground, var(--vscode-list-activeSelectionForeground));
}
.vr-layout-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  font-size: 12px;
  font-weight: 600;
  border-bottom: 1px solid var(--vscode-widget-border, var(--vscode-panel-border));
}
.vr-layout-body {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 6px;
  overflow-y: auto;
}
.vr-layout-row {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 30px;
  padding: 4px 8px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
}
.vr-layout-row:hover {
  background-color: var(--vscode-list-hoverBackground);
}
.vr-layout-select-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 8px;
  font-size: 12px;
}
.vr-layout-select {
  height: 26px;
  padding: 0 8px;
  border-radius: 4px;
  border: 1px solid var(--vscode-dropdown-border, var(--vscode-input-border, var(--vscode-editorWidget-border)));
  background-color: var(--vscode-dropdown-background, var(--vscode-input-background));
  color: var(--vscode-dropdown-foreground, var(--vscode-input-foreground));
  font: inherit;
  font-size: 12px;
}

@media (max-width: 959px) {
  .monaco-workbench.vscode-rich-core .part.auxiliarybar { display: none !important; }
}
@media (max-width: 640px) {
  .monaco-workbench.vscode-rich-core .part.sidebar { width: 204px; min-width: 160px; }
  .vr-tb-nav { display: none !important; }
}
@media (max-width: 480px) {
  .monaco-workbench.vscode-rich-core .part.sidebar { display: none !important; }
  .vr-tb-center { display: none !important; }
  .vr-status-right { display: none !important; }
}
`;

export function codiconEl(name: string, glyphCharOverride?: string): HTMLElement {
  const clean = name.replace(/^\.?codicon-|^\.?icon-/, '').toLowerCase();
  const span = document.createElement('span');
  span.className = 'codicon gui3-icon';
  span.setAttribute('data-codicon', clean);
  span.setAttribute('aria-hidden', 'true');
  if (glyphCharOverride) {
    span.textContent = glyphCharOverride;
  } else {
    const hex = CORE_GLYPH_HEX[clean] ?? CORE_GLYPH_HEX['symbol-misc'] ?? 'ea74';
    span.textContent = String.fromCodePoint(parseInt(hex, 16));
  }
  return span;
}

export function treeNodeMatches(node: AtlasTreeLeaf, q: string): boolean {
  const hay = `${node.label} ${node.detail ?? ''} ${node.badge ?? ''} ${node.searchText ?? ''}`.toLowerCase();
  if (hay.includes(q)) return true;
  return Boolean(node.children?.some((child) => treeNodeMatches(child, q)));
}

export function filterTreeNodes(nodes: readonly AtlasTreeLeaf[], q: string): AtlasTreeLeaf[] {
  const out: AtlasTreeLeaf[] = [];
  for (const node of nodes) {
    const selfHit = `${node.label} ${node.detail ?? ''} ${node.badge ?? ''} ${node.searchText ?? ''}`
      .toLowerCase()
      .includes(q);
    if (node.children && node.children.length > 0) {
      const childHits = filterTreeNodes(node.children, q);
      if (childHits.length > 0) {
        out.push({ ...node, children: childHits });
      } else if (selfHit) {
        out.push(node);
      }
    } else if (selfHit) {
      out.push(node);
    }
  }
  return out;
}
