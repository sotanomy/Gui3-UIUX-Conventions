import { ShellLayoutState, ViewContainerDescriptor, ViewPaneDescriptor } from '../types';

/**
 * Default initial state aligned strictly with Desktop VS Code `1.150.0` (`electron-browser`,
 * commit `c1c08d4bc39acf595a956a93846b9cd257d466af`), verified via `storytold/craft-anything`
 * & `morluto/rea` + `CodeOSS-UIUX-Cores.xml`:
 * - Default Desktop Platform: `'windows'` (`138px` 3×46px Minimize/Maximize/Close caption controls; live switchable
 *   to `'mac'` `70px` traffic lights with dirty-dot indicator, `'linux'` Desktop, or `'web'` `vscode.dev`!)
 * - Default Desktop Theme: `'dark-2026'` (`UXB-THM-005`: `isWeb ? 'Light 2026' : 'Dark 2026'`)
 * - Default Desktop Menu Bar: `'classic'` (`UXB-TTL-010`: `isWeb ? 'compact' : 'classic'`)
 * - Frosted Glass Overlays: `frostedGlassEnabled: true` (`modernUI/browser/media/frostedGlass.css` 92% blur)
 * - Switchable `shellMode`: `'ide'` (standard Workbench) <-> `'agents'` (`1.150.0` `DesktopWorkbench` Agents Window!)
 */
export const DEFAULT_SHELL_LAYOUT: ShellLayoutState = {
  desktopPlatform: 'windows',
  titleBarStyle: 'custom',
  shellMode: 'ide',
  windowMaximized: true,
  windowAlwaysOnTop: false,
  frostedGlassEnabled: true,
  theme: 'dark-2026',
  layoutDensity: 'default',
  editorTabStyle: 'connected',
  editorTabHeight: 'default',
  fileIconTheme: 'vs-seti',
  menuBarVisibility: 'classic',
  activityBarLocation: 'side',
  lastVisibleActivityBarLocation: 'side',
  activityBarCompact: false,
  activityBarLabels: false,
  activityBarClickBehavior: 'toggle',
  sidebarSide: 'left',
  sidebarVisible: true,
  sidebarWidth: 260,
  auxBarVisible: true,
  auxBarMaximized: false,
  auxBarWidth: 300,
  editorVisible: true,
  panelVisible: false,
  panelMaximized: false,
  panelPosition: 'bottom',
  panelAlignment: 'center',
  panelSize: 248,
  statusBarVisible: true,
  bannerVisible: false,
  commandCenterVisible: true,
  layoutControlEnabled: true,
  layoutControlType: 'both',
  chatAgentsControlVisible: true,
  breadcrumbsVisible: true,
  centeredEditorLayout: false,
  centeredMarginWidth: 96,
  tabsMode: 'multiple',
  editorActionsLocation: 'default',
  tabActionLocation: 'right',
  openPositioning: 'right',
  pinnedTabSizing: 'normal',
  pinnedTabsSeparateRow: false,
  quickInputAlignment: 'top',
  notificationsPosition: 'bottom-right',
  notificationsShowInTitleBar: false,
  debugToolBarLocation: 'floating',
  terminalTabsLocation: 'right',
  panelsCornerRadius: 8,
  panelsSpacing: 4,
  compactFolders: true,
  treeStickyScroll: true,
  zenMode: false,
  zoomLevel: 0,
  showUicIds: false,
};

export const INITIAL_VIEW_CONTAINERS: ViewContainerDescriptor[] = [
  { id: 'vc-explorer', title: 'Explorer', icon: 'files', region: 'sidebar', defaultRegion: 'sidebar', pinned: true, order: 0, uicId: 'UIC-VWS-014' },
  { id: 'vc-search', title: 'Search', icon: 'search', region: 'sidebar', defaultRegion: 'sidebar', pinned: true, order: 1, uicId: 'UIC-SRC-001' },
  { id: 'vc-scm', title: 'Source Control', railLabel: 'Source', icon: 'source-control', region: 'sidebar', defaultRegion: 'sidebar', pinned: true, badge: 2, order: 2, uicId: 'UIC-SCM-001' },
  { id: 'vc-debug', title: 'Run and Debug', railLabel: 'Run', icon: 'debug-alt', region: 'sidebar', defaultRegion: 'sidebar', pinned: true, order: 3, uicId: 'UIC-DBG-001' },
  { id: 'vc-extensions', title: 'Extensions', railLabel: 'Plugins', icon: 'extensions', region: 'sidebar', defaultRegion: 'sidebar', pinned: true, order: 4, uicId: 'UIC-VWS-026' },
  { id: 'vc-testing', title: 'Testing', icon: 'beaker', region: 'sidebar', defaultRegion: 'sidebar', pinned: true, order: 5, uicId: 'UIC-TST-001' },
  { id: 'vc-remote', title: 'Remote Explorer', railLabel: 'Remote', icon: 'remote-explorer', region: 'sidebar', defaultRegion: 'sidebar', pinned: false, order: 6, uicId: 'UIC-VWS-022' },

  // Bottom / Side Panel view containers
  { id: 'panel-problems', title: 'Problems', icon: 'warning', region: 'panel', defaultRegion: 'panel', pinned: true, badge: 2, order: 0, uicId: 'UIC-VWS-019' },
  { id: 'panel-output', title: 'Output', icon: 'output', region: 'panel', defaultRegion: 'panel', pinned: true, order: 1, uicId: 'UIC-VWS-020' },
  { id: 'panel-debug-console', title: 'Debug Console', icon: 'debug-console', region: 'panel', defaultRegion: 'panel', pinned: true, order: 2, uicId: 'UIC-DBG-014' },
  { id: 'panel-terminal', title: 'Terminal', icon: 'terminal', region: 'panel', defaultRegion: 'panel', pinned: true, order: 3, uicId: 'UIC-TRM-001' },
  { id: 'panel-ports', title: 'Ports', icon: 'plug', region: 'panel', defaultRegion: 'panel', pinned: true, order: 4, uicId: 'UIC-VWS-023' },
  { id: 'panel-comments', title: 'Comments', icon: 'comment-discussion', region: 'panel', defaultRegion: 'panel', pinned: false, order: 5, uicId: 'UIC-VWS-021' },

  // Secondary Side Bar (Auxiliary Bar)
  { id: 'aux-chat', title: 'Chat', icon: 'chat-sparkle', region: 'auxbar', defaultRegion: 'auxbar', pinned: true, order: 0, uicId: 'UIC-CHT-002' },
  { id: 'aux-controls', title: 'Desktop 1.150 & UI', icon: 'inspect', region: 'auxbar', defaultRegion: 'auxbar', pinned: false, order: 1, uicId: 'UIC-TOK-007' },
];

export const INITIAL_VIEW_PANES: ViewPaneDescriptor[] = [
  // Explorer stacked panes
  { id: 'vp-open-editors', containerId: 'vc-explorer', defaultContainerId: 'vc-explorer', title: 'Open Editors', uicId: 'UIC-VWS-015', kind: 'open-editors', expanded: false, sizeWeight: 18 },
  { id: 'vp-workspace-tree', containerId: 'vc-explorer', defaultContainerId: 'vc-explorer', title: 'gui3-1.150', uicId: 'UIC-VWS-014', kind: 'explorer-tree', expanded: true, sizeWeight: 68 },
  { id: 'vp-outline', containerId: 'vc-explorer', defaultContainerId: 'vc-explorer', title: 'Outline', uicId: 'UIC-VWS-017', kind: 'outline-tree', expanded: false, sizeWeight: 16, hasFilter: true },
  { id: 'vp-timeline', containerId: 'vc-explorer', defaultContainerId: 'vc-explorer', title: 'Timeline', uicId: 'UIC-VWS-018', kind: 'timeline-list', expanded: false, sizeWeight: 16 },

  // Search view
  { id: 'vp-search-main', containerId: 'vc-search', defaultContainerId: 'vc-search', title: 'Search', uicId: 'UIC-SRC-001', kind: 'search-view', expanded: true, sizeWeight: 100, hideHeaderWhenSingle: true },

  // Source Control stacked panes
  { id: 'vp-scm-repos', containerId: 'vc-scm', defaultContainerId: 'vc-scm', title: 'Repositories', uicId: 'UIC-SCM-003', kind: 'scm-repos', expanded: false, sizeWeight: 15 },
  { id: 'vp-scm-changes', containerId: 'vc-scm', defaultContainerId: 'vc-scm', title: 'Changes', uicId: 'UIC-SCM-002', kind: 'scm-changes', expanded: true, sizeWeight: 55, badge: 2 },
  { id: 'vp-scm-graph', containerId: 'vc-scm', defaultContainerId: 'vc-scm', title: 'Graph', uicId: 'UIC-SCM-004', kind: 'scm-graph', expanded: true, sizeWeight: 30 },

  // Run and Debug stacked panes
  { id: 'vp-dbg-vars', containerId: 'vc-debug', defaultContainerId: 'vc-debug', title: 'Variables', uicId: 'UIC-DBG-002', kind: 'debug-variables', expanded: true, sizeWeight: 34 },
  { id: 'vp-dbg-watch', containerId: 'vc-debug', defaultContainerId: 'vc-debug', title: 'Watch', uicId: 'UIC-DBG-003', kind: 'debug-watch', expanded: false, sizeWeight: 22 },
  { id: 'vp-dbg-stack', containerId: 'vc-debug', defaultContainerId: 'vc-debug', title: 'Call Stack', uicId: 'UIC-DBG-004', kind: 'debug-callstack', expanded: true, sizeWeight: 22 },
  { id: 'vp-dbg-bp', containerId: 'vc-debug', defaultContainerId: 'vc-debug', title: 'Breakpoints', uicId: 'UIC-DBG-005', kind: 'debug-breakpoints', expanded: true, sizeWeight: 22 },

  // Extensions stacked panes
  { id: 'vp-ext-installed', containerId: 'vc-extensions', defaultContainerId: 'vc-extensions', title: 'Installed', uicId: 'UIC-VWS-027', kind: 'extensions-installed', expanded: true, sizeWeight: 60, badge: 4 },
  { id: 'vp-ext-rec', containerId: 'vc-extensions', defaultContainerId: 'vc-extensions', title: 'Recommended', uicId: 'UIC-VWS-027', kind: 'extensions-recommended', expanded: false, sizeWeight: 40, badge: 2 },

  // Testing stacked panes
  { id: 'vp-test-tree', containerId: 'vc-testing', defaultContainerId: 'vc-testing', title: 'Test Explorer', uicId: 'UIC-TST-002', kind: 'testing-explorer', expanded: true, sizeWeight: 65 },
  { id: 'vp-test-cov', containerId: 'vc-testing', defaultContainerId: 'vc-testing', title: 'Test Coverage', uicId: 'UIC-TST-006', kind: 'testing-coverage', expanded: false, sizeWeight: 35 },

  // Remote Explorer stacked panes
  { id: 'vp-remote-targets', containerId: 'vc-remote', defaultContainerId: 'vc-remote', title: 'SSH / WSL Targets', uicId: 'UIC-VWS-022', kind: 'remote-targets', expanded: true, sizeWeight: 65 },
  { id: 'vp-remote-help', containerId: 'vc-remote', defaultContainerId: 'vc-remote', title: 'Help and Feedback', uicId: 'UIC-VWS-024', kind: 'remote-help', expanded: false, sizeWeight: 35 },

  // Panel views
  { id: 'vp-panel-problems', containerId: 'panel-problems', defaultContainerId: 'panel-problems', title: 'Problems', uicId: 'UIC-VWS-019', kind: 'panel-problems', expanded: true, sizeWeight: 100, hasFilter: true, hideHeaderWhenSingle: true },
  { id: 'vp-panel-output', containerId: 'panel-output', defaultContainerId: 'panel-output', title: 'Output', uicId: 'UIC-VWS-020', kind: 'panel-output', expanded: true, sizeWeight: 100, hasFilter: true, hideHeaderWhenSingle: true },
  { id: 'vp-panel-repl', containerId: 'panel-debug-console', defaultContainerId: 'panel-debug-console', title: 'Debug Console', uicId: 'UIC-DBG-014', kind: 'panel-repl', expanded: true, sizeWeight: 100, hasFilter: true, hideHeaderWhenSingle: true },
  { id: 'vp-panel-terminal', containerId: 'panel-terminal', defaultContainerId: 'panel-terminal', title: 'Terminal', uicId: 'UIC-TRM-002', kind: 'panel-terminal', expanded: true, sizeWeight: 100, hideHeaderWhenSingle: true },
  { id: 'vp-panel-ports', containerId: 'panel-ports', defaultContainerId: 'panel-ports', title: 'Ports', uicId: 'UIC-VWS-023', kind: 'panel-ports', expanded: true, sizeWeight: 100, hideHeaderWhenSingle: true },
  { id: 'vp-panel-comments', containerId: 'panel-comments', defaultContainerId: 'panel-comments', title: 'Comments', uicId: 'UIC-VWS-021', kind: 'panel-comments', expanded: true, sizeWeight: 100, hasFilter: true, hideHeaderWhenSingle: true },

  // Secondary Side Bar (AuxBar)
  { id: 'vp-aux-chat', containerId: 'aux-chat', defaultContainerId: 'aux-chat', title: 'Chat', uicId: 'UIC-CHT-001', kind: 'aux-chat', expanded: true, sizeWeight: 100, hideHeaderWhenSingle: true },
  { id: 'vp-aux-controls', containerId: 'aux-controls', defaultContainerId: 'aux-controls', title: 'Desktop 1.150.0 (Craft Anything + REA)', uicId: 'UIC-TOK-007', kind: 'controls-showcase', expanded: true, sizeWeight: 100 },
];
