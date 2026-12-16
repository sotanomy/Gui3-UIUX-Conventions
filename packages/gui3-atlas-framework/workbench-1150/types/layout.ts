import { CodiconName, EditorTab } from './editor';

export type ThemeId =
  | 'light-2026'
  | 'dark-2026'
  | 'dark-modern'
  | 'light-modern'
  | 'dark-plus'
  | 'light-plus'
  | 'hc-dark'
  | 'hc-light';

export type DesktopPlatform = 'windows' | 'mac' | 'linux' | 'web';
export type TitleBarStyle = 'custom' | 'native';
export type WorkbenchShellMode = 'ide' | 'agents';
export type LayoutDensity = 'default' | 'compact';
export type EditorTabStyle = 'connected' | 'pill';
export type EditorTabHeight = 'default' | 'compact';
export type FileIconThemeId = 'vs-seti' | 'vs-minimal' | 'none';

export type WorkbenchPartId =
  | 'workbench.parts.titlebar'
  | 'workbench.parts.banner'
  | 'workbench.parts.activitybar'
  | 'workbench.parts.sidebar'
  | 'workbench.parts.editor'
  | 'workbench.parts.panel'
  | 'workbench.parts.auxiliarybar'
  | 'workbench.parts.statusbar';

export type MenuBarVisibility = 'compact' | 'classic' | 'hidden';
export type ActivityBarLocation = 'side' | 'top' | 'bottom' | 'hidden';
export type VisibleActivityBarLocation = 'side' | 'top' | 'bottom';
export type ActivityBarClickBehavior = 'toggle' | 'focus';
export type SidebarSide = 'left' | 'right';
export type PanelPosition = 'bottom' | 'left' | 'right' | 'top';
export type PanelAlignment = 'center' | 'justify' | 'left' | 'right';
export type TabsMode = 'multiple' | 'wrap' | 'single' | 'none';
export type EditorActionsLocation = 'default' | 'titleBar' | 'hidden';
export type TabActionLocation = 'right' | 'left';
export type TabOpenPositioning = 'right' | 'left' | 'first' | 'last';
export type PinnedTabSizing = 'normal' | 'compact' | 'shrink';
export type LayoutControlType = 'both' | 'toggles' | 'menu';
export type QuickInputAlignment = 'top' | 'center';
export type NotificationsPosition = 'bottom-right' | 'bottom-left' | 'top-right';
export type DebugToolBarLocation = 'floating' | 'docked' | 'commandCenter' | 'hidden';
export type TerminalTabsLocation = 'right' | 'left';
export type HostRegion = 'sidebar' | 'auxbar' | 'panel';

export interface ShellLayoutState {
  desktopPlatform: DesktopPlatform;
  titleBarStyle: TitleBarStyle;
  shellMode: WorkbenchShellMode;
  windowMaximized: boolean;
  windowAlwaysOnTop: boolean;
  frostedGlassEnabled: boolean;
  theme: ThemeId;
  layoutDensity: LayoutDensity;
  editorTabStyle: EditorTabStyle;
  editorTabHeight: EditorTabHeight;
  fileIconTheme: FileIconThemeId;
  menuBarVisibility: MenuBarVisibility;
  activityBarLocation: ActivityBarLocation;
  lastVisibleActivityBarLocation: VisibleActivityBarLocation;
  activityBarCompact: boolean;
  /** GUI3 labeled rail: a short name under each Activity Bar icon. Turning it on turns Compact off. */
  activityBarLabels: boolean;
  activityBarClickBehavior: ActivityBarClickBehavior;
  sidebarSide: SidebarSide;
  sidebarVisible: boolean;
  sidebarWidth: number;
  auxBarVisible: boolean;
  auxBarMaximized: boolean;
  auxBarWidth: number;
  editorVisible: boolean;
  panelVisible: boolean;
  panelMaximized: boolean;
  panelPosition: PanelPosition;
  panelAlignment: PanelAlignment;
  panelSize: number;
  statusBarVisible: boolean;
  bannerVisible: boolean;
  commandCenterVisible: boolean;
  layoutControlEnabled: boolean;
  layoutControlType: LayoutControlType;
  chatAgentsControlVisible: boolean;
  breadcrumbsVisible: boolean;
  centeredEditorLayout: boolean;
  centeredMarginWidth: number;
  tabsMode: TabsMode;
  editorActionsLocation: EditorActionsLocation;
  tabActionLocation: TabActionLocation;
  openPositioning: TabOpenPositioning;
  pinnedTabSizing: PinnedTabSizing;
  pinnedTabsSeparateRow: boolean;
  quickInputAlignment: QuickInputAlignment;
  notificationsPosition: NotificationsPosition;
  notificationsShowInTitleBar: boolean;
  debugToolBarLocation: DebugToolBarLocation;
  terminalTabsLocation: TerminalTabsLocation;
  panelsCornerRadius: number;
  panelsSpacing: number;
  compactFolders: boolean;
  treeStickyScroll: boolean;
  zenMode: boolean;
  zoomLevel: number;
  showUicIds: boolean;
}

/** UXB-WIN-001..006: Detached Desktop Auxiliary Editor Window descriptor */
export interface AuxiliaryEditorWindowDescriptor {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  alwaysOnTop: boolean;
  compact: boolean;
  tabs: EditorTab[];
  activeTabId: string | null;
}

export interface ViewContainerDescriptor {
  id: string;
  title: string;
  icon: CodiconName;
  region: HostRegion;
  defaultRegion?: HostRegion;
  pinned: boolean;
  badge?: number;
  order: number;
  uicId: string;
  /** Short name the labeled Activity Bar shows under the icon; `title` stays the tooltip and accessible name. */
  railLabel?: string;
}

export type ViewPaneKind =
  | 'open-editors'
  | 'explorer-tree'
  | 'outline-tree'
  | 'timeline-list'
  | 'search-view'
  | 'scm-repos'
  | 'scm-changes'
  | 'scm-graph'
  | 'debug-variables'
  | 'debug-watch'
  | 'debug-callstack'
  | 'debug-breakpoints'
  | 'extensions-installed'
  | 'extensions-recommended'
  | 'testing-explorer'
  | 'testing-coverage'
  | 'remote-targets'
  | 'remote-help'
  | 'panel-problems'
  | 'panel-output'
  | 'panel-repl'
  | 'panel-terminal'
  | 'panel-ports'
  | 'panel-comments'
  | 'aux-chat'
  | 'controls-showcase'
  | 'custom-slot';

export interface ViewPaneDescriptor {
  id: string;
  containerId: string;
  defaultContainerId?: string;
  title: string;
  uicId: string;
  kind: ViewPaneKind;
  expanded: boolean;
  sizeWeight: number;
  badge?: number;
  hasFilter?: boolean;
  hideHeaderWhenSingle?: boolean;
}
