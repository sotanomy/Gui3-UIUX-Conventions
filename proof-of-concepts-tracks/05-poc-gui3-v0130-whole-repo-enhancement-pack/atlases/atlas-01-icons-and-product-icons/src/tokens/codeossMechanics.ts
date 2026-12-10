/**
 * Pinned Mechanics & 29-Domain Catalog from CodeOSS-UIUX-Cores (`microsoft/vscode@9093b81`)
 * and upstream VS Code Release `1.150.0` / live `https://vscode.dev/` (`c1c08d4bc39acf595a956a93846b9cd257d466af`).
 * Follows storytold/craft-anything mechanics.schema.json: every delay, size, limit, z-index & threshold
 * is read directly from the pinned Code-OSS source.
 */
export const CODEOSS_PINNED_COMMIT = '9093b81998e7a119b6a11ce7293ec20936f0eb32';
export const VSCODE_RELEASE_TAG = '1.150.0';
export const VSCODE_RELEASE_COMMIT = 'c1c08d4bc39acf595a956a93846b9cd257d466af';

export const CODEOSS_MECHANICS = {
  // 010 SHL — Workbench shell, layout & Modern UI metrics
  statusBarHeightPx: 22,
  modernStatusBarFloatingHeightPx: 28,
  modernStatusBarCompactHeightPx: 26,
  panelDefaultRestoredHeightPx: 300,
  keyboardPartResizeStepPx: 60, // UXB-SHL-018 BaseResizeViewAction.RESIZE_INCREMENT
  floatingOuterGutterPx: 4, // --gui3-wb-spacing-size40
  floatingDefaultGapPx: 4, // --gui3-wb-panels-spacing default

  // 020 SPL — Splits, grids and sashes
  sashHoverDelayMs: 300,
  sashSizePx: 4,

  // 030 TTL — Title bar, menu bar and command center
  titleBarHeightWithCommandCenterPx: 35,
  titleBarHeightWithoutCommandCenterPx: 30,
  dirtyMarkerPrefix: '● ',

  // 040 ACT — Activity bar and composite bars
  activityBarDefaultWidthPx: 48,
  activityBarModernFloatingWidthPx: 44, // 36px item + 8px lane
  activityBarModernCompactWidthPx: 40,
  activityBarDefaultItemHeightPx: 48,
  activityBarModernItemBoxPx: 36,
  activityBarModernIndicatorPx: 32,
  activityBarCompactWidthPx: 36,
  activityBarCompactItemHeightPx: 28,
  activityBarCompactIndicatorPx: 24,
  activityBarDefaultIconPx: 24,
  activityBarCompactIconPx: 16,
  activityBarMinimumPinnedItems: 1,
  activityBadgeAbbreviationThreshold: 999,

  // 050 VEW — View containers and view panes
  paneHeaderHeightPx: 22,
  modernPaneHeaderHeightPx: 28, // MODERN_UI_PANE_HEADER_SIZE = 28
  modernPartTitleHeightPx: 32, // PartLayout.AREA_HEIGHT_MODERN_UI = 32
  paneDefaultWeight: 20,
  viewFilterDebounceMs: 300,

  // 060 PNL — Panel and secondary side bar
  sidebarMinimumWidthPx: 170,
  auxBarMinimumWidthPx: 170,
  auxBarDefaultWidthPx: 300,
  panelMinimumHeightPx: 77,
  panelMinimumWidthPx: 300,

  // 070 EGR & 080 TAB — Editor groups, tabs and breadcrumbs
  recentlyClosedEditorsLimit: 20,
  navigationHistoryLimit: 50,
  centeredMarginMinimumPx: 60,
  tabRowHeightPx: 35,
  tabRowCompactHeightPx: 28,
  pinnedTabCompactWidthPx: 38, // UXB-TAB-013 icon-only sticky tab
  pinnedTabShrinkWidthPx: 80, // UXB-TAB-013 shrink sticky tab
  breadcrumbsHeightPx: 22,

  // 100 NTF — Notifications, banners and progress
  toastsBottomOffsetPx: 25,
  modernNotificationsInlineInsetPx: 8, // notificationsDialogs.css --gui3-wb-spacing-size80
  modernNotificationsBottomInsetPx: 36, // 28px statusBar + 8px gutter (--gui3-wb-spacing-size360)
  modernNotificationsNoStatusBottomInsetPx: 32, // --gui3-wb-spacing-size320
  modernNotificationsTopInsetPx: 36, // 35px custom titlebar + 1px (--gui3-wb-spacing-size360)
  toastsZIndex: 2545,
  toastInfoAutoHideMs: 10000,
  toastWarningAutoHideMs: 12000,
  toastErrorAutoHideMs: 15000,
  maxVisibleToasts: 3,
  maxToastWidthPx: 450,
  notificationCenterMaxWidthPx: 450,
  notificationCenterMaxHeightPx: 400,
  notificationCenterHeaderHeightPx: 35,

  // 110 QIK — Quick input and command palette
  quickInputWidthRatio: 0.62,
  quickInputMaxWidthPx: 600,
  quickInputListMaxHeightPx: 440,
  quickInputZIndex: 2550,
  quickInputRowHeightPx: 22,
  quickInputDetailRowHeightPx: 44,
  quickInputSeparatorRowHeightPx: 24,
  quickInputSnapThresholdPx: 20, // UXB-QIK-005 20px snap threshold

  // 120 MNU — Menus, context menus, action bars and toolbars
  contextViewZIndex: 2575,
  menuBottomMarginPx: 35,
  submenuHoverOpenDelayMs: 250,
  submenuOverlapOffsetPx: 10,

  // 130 HOV — Hovers and tooltips
  hoverDelayMs: 500,
  instantHoverWindowMs: 200,
  hoverMouseOutDebounceMs: 200,
  hoverMaxWidthPx: 700,

  // 140 DLG — Dialogs
  dialogModalZIndex: 2575,
  dialogBackdropColor: 'rgba(0, 0, 0, 0.5)',
  dialogMinWidthPx: 480,

  // 150 LST & 160 SCR — Lists, trees, tables and scrollbars
  treeTypeNavigationResetMs: 800,
  treeFindTopPaddingPx: 30,
  treeFindMaxWidthPx: 200,
  treeIndentDefaultPx: 8,
  listRowHeightPx: 22,
  modernScrollbarSizePx: 8, // MODERN_UI_SCROLLBAR_SIZE = 8

  // 180 FOC — Focus, keyboard navigation and keybinding dispatch
  chordInactivityTimeoutMs: 5000,

  // 210 THM & 220 WIN — Theming, size customizations, zoom and windows
  themePreviewDebounceMs: 200,
  panelsCornerRadiusMinPx: 0,
  panelsCornerRadiusMaxPx: 8,
  panelsCornerRadiusDefaultPx: 8,
  panelsSpacingMinPx: 0,
  panelsSpacingMaxPx: 16,
  panelsSpacingDefaultPx: 4,
  zoomMinLevel: -8,
  zoomMaxLevel: 8,
  zoomFactorPerLevel: 1.2,
  zoomStatusPriority: 102,

  // 280 EXT — Extensions
  extensionRowHeightPx: 72,
  extensionSearchDebounceMs: 500,
} as const;

export interface CodeOssDomainSummary {
  order: number;
  code: string;
  title: string;
  behaviors: number;
  sampleId: string;
}

export const CODEOSS_BEHAVIOR_DOMAINS: CodeOssDomainSummary[] = [
  { order: 10, code: 'SHL', title: 'Workbench shell and layout', behaviors: 24, sampleId: 'UXB-SHL-001' },
  { order: 20, code: 'SPL', title: 'Splits, grids and sashes', behaviors: 7, sampleId: 'UXB-SPL-001' },
  { order: 30, code: 'TTL', title: 'Title bar, menu bar and command center', behaviors: 19, sampleId: 'UXB-TTL-003' },
  { order: 40, code: 'ACT', title: 'Activity bar and composite bars', behaviors: 20, sampleId: 'UXB-ACT-002' },
  { order: 50, code: 'VEW', title: 'View containers and view panes', behaviors: 20, sampleId: 'UXB-VEW-002' },
  { order: 60, code: 'PNL', title: 'Panel and secondary side bar', behaviors: 17, sampleId: 'UXB-PNL-002' },
  { order: 70, code: 'EGR', title: 'Editor part and editor groups (chrome)', behaviors: 25, sampleId: 'UXB-EGR-014' },
  { order: 80, code: 'TAB', title: 'Editor tabs and breadcrumbs', behaviors: 25, sampleId: 'UXB-TAB-005' },
  { order: 90, code: 'STB', title: 'Status bar', behaviors: 17, sampleId: 'UXB-STB-013' },
  { order: 100, code: 'NTF', title: 'Notifications, banners and progress', behaviors: 22, sampleId: 'UXB-NTF-002' },
  { order: 110, code: 'QIK', title: 'Quick input and command palette', behaviors: 23, sampleId: 'UXB-QIK-001' },
  { order: 120, code: 'MNU', title: 'Menus, context menus, action bars and toolbars', behaviors: 22, sampleId: 'UXB-MNU-001' },
  { order: 130, code: 'HOV', title: 'Hovers and tooltips', behaviors: 12, sampleId: 'UXB-HOV-001' },
  { order: 140, code: 'DLG', title: 'Dialogs', behaviors: 14, sampleId: 'UXB-DLG-001' },
  { order: 150, code: 'LST', title: 'Lists, trees and tables', behaviors: 26, sampleId: 'UXB-LST-004' },
  { order: 160, code: 'SCR', title: 'Scrolling and scrollbars', behaviors: 22, sampleId: 'UXB-SCR-001' },
  { order: 170, code: 'CTL', title: 'Controls and input widgets', behaviors: 19, sampleId: 'UXB-CTL-001' },
  { order: 180, code: 'FOC', title: 'Focus, keyboard navigation and keybinding dispatch', behaviors: 21, sampleId: 'UXB-FOC-011' },
  { order: 190, code: 'DND', title: 'Drag and drop', behaviors: 21, sampleId: 'UXB-DND-003' },
  { order: 200, code: 'A11Y', title: 'Accessibility', behaviors: 27, sampleId: 'UXB-A11Y-001' },
  { order: 210, code: 'THM', title: 'Theming, icons, zoom and appearance', behaviors: 18, sampleId: 'UXB-THM-001' },
  { order: 220, code: 'WIN', title: 'Windows, auxiliary windows and lifecycle', behaviors: 22, sampleId: 'UXB-WIN-012' },
  { order: 230, code: 'EXP', title: 'Explorer and file views', behaviors: 21, sampleId: 'UXB-EXP-008' },
  { order: 240, code: 'SRC', title: 'Search, SCM, problems, output, outline and timeline views', behaviors: 17, sampleId: 'UXB-SRC-001' },
  { order: 250, code: 'TRM', title: 'Terminal panel chrome', behaviors: 18, sampleId: 'UXB-TRM-002' },
  { order: 260, code: 'DBG', title: 'Debug UI chrome', behaviors: 14, sampleId: 'UXB-DBG-002' },
  { order: 270, code: 'CHT', title: 'Chat and agent UI (views and overlays)', behaviors: 26, sampleId: 'UXB-CHT-001' },
  { order: 280, code: 'EXT', title: 'Extensions view, accounts, profiles and sync UI', behaviors: 21, sampleId: 'UXB-EXT-005' },
  { order: 290, code: 'LBL', title: 'Labels, decorations and badges', behaviors: 23, sampleId: 'UXB-LBL-001' },
];
