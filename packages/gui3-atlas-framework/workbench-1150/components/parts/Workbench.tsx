import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  canMaximizePanel,
  canUnpinActivityContainer,
  clampZoomLevel,
  collectLeaves,
  computeSashSnap,
  computeToastAutoHideMs,
  cycleWorkbenchPartFocus,
  insertTabWithPositioning,
  removeLeafFromGrid,
  resolveActivityBarLocationChange,
  resolvePanelAlignmentPatch,
  resolveToggleActivityBarCompact,
  resolveToggleActivityBarLabels,
  resolveToggleActivityBarVisibility,
  resolveToggleEditorVisibility,
  splitLeafInGrid,
  updateBranchRatio,
  updateLeafInGrid,
} from '../../behaviors';
import {
  DEFAULT_SHELL_LAYOUT,
  INITIAL_EDITOR_GRID,
  INITIAL_NOTIFICATIONS,
  INITIAL_STATUS_ENTRIES,
  INITIAL_TREE_DATA,
  INITIAL_VIEW_CONTAINERS,
  INITIAL_VIEW_PANES,
} from '../../data';
import { useAriaLiveAnnouncer, useDelayedHover } from '../../hooks';
import {
  CODEOSS_MECHANICS,
  VSCODE_THEMES,
  resolveWorkbenchSizeTokens,
} from '../../tokens';
import {
  ActivityBarLocation,
  AuxiliaryEditorWindowDescriptor,
  ContextMenuRequest,
  DebugToolBarLocation,
  DesktopPlatform,
  DialogRequest,
  DropSplitDirection,
  EditorActionsLocation,
  EditorGridNode,
  EditorGroupLeaf,
  EditorTab,
  EditorTabStyle,
  FileIconThemeId,
  HostRegion,
  CodiconName,
  LayoutDensity,
  MenuBarVisibility,
  NotificationEntry,
  NotificationsPosition,
  PanelAlignment,
  PanelPosition,
  QuickInputPrefix,
  QuickPickEntry,
  ShellLayoutState,
  StatusBarEntry,
  TerminalTabsLocation,
  ThemeId,
  TreeNodeItem,
  ViewContainerDescriptor,
  ViewPaneDescriptor,
  WorkbenchPartId,
} from '../../types';
import { EditorPart } from '../editor';
import {
  A11yLiveRegionHost,
  AuxiliaryEditorWindowsHost,
  ContextMenuHost,
  CustomizeLayoutWidget,
  DialogHost,
  NotificationsHost,
  QuickInputHost,
  WorkbenchHoverHost,
} from '../overlays';
import { Sash } from '../primitives';
import { ActivitybarPart } from './ActivitybarPart';
import { AgentsDesktopWorkbench } from './AgentsDesktopWorkbench';
import { BannerPart } from './BannerPart';
import { MiddleSectionGrid } from './MiddleSectionGrid';
import { PaneCompositePart } from './PaneCompositePart';
import { StatusbarPart } from './StatusbarPart';
import { TitlebarPart } from './TitlebarPart';

/** An atlas-supplied Activity Bar entry whose Side Bar body the atlas renders itself. */
export interface CustomSidebarContainer {
  id: string;
  title: string;
  icon: CodiconName;
  badge?: number;
  /** Short name for the labeled Activity Bar; `title` stays the tooltip and accessible name. */
  label?: string;
  render: () => React.ReactNode;
}

export interface WorkbenchAtlasExtensionProps {
  topSuiteBar?: React.ReactNode;
  atlasTitle?: string;
  commandCenterTitle?: string;
  auxTitle?: string;
  initialTheme?: ThemeId;
  initialQuickOpen?: boolean;
  initialQuickQuery?: string;
  initialTabs?: EditorTab[];
  activeTabOverrideId?: string;
  onSelectTabOverride?: (tabId: string) => void;
  renderEditorSlot?: (tab: EditorTab, group?: EditorGroupLeaf) => React.ReactNode;
  customExplorerSlot?: React.ReactNode;
  customAuxSlot?: React.ReactNode;
  customPanelSlot?: React.ReactNode;
  extraQuickPickEntries?: QuickPickEntry[];
  onRunCustomQuickAction?: (action: string) => boolean;
  /**
   * Opt-in: replaces the stock Side Bar containers with atlas families. Each
   * gets one Activity Bar entry and one full-height pane rendered by `render`.
   */
  customSidebarContainers?: CustomSidebarContainer[];
  onActiveSidebarContainerChange?: (containerId: string) => void;
  /** Opt-in: the atlas names the active Side Bar family (one of `customSidebarContainers`). */
  activeSidebarContainerId?: string;
  /** Opt-in: start with a labeled Activity Bar. The user can still turn labels off from the rail's menu. */
  initialActivityBarLabels?: boolean;
  /** Opt-in: tabs that `activeTabOverrideId` may open when they are not open yet. */
  availableTabs?: EditorTab[];
  /** Opt-in: bump to re-open `activeTabOverrideId` after the user closed it. */
  tabOpenRequest?: number;
  /** Opt-in: reports the active editor tab whenever it changes, closes included. */
  onActiveEditorTabChange?: (tabId: string | null) => void;
  /** Opt-in: starting layout, merged over the 1.150 default (for example a hidden Side Bar or an open Panel). */
  initialLayout?: Partial<ShellLayoutState>;
  /** Opt-in: the Explorer's workspace tree. */
  initialTreeData?: TreeNodeItem[];
  /** Opt-in: the Explorer's workspace folder name. */
  workspaceTitle?: string;
  /** Opt-in: starting editor grid, for atlases that open with several editor groups. */
  initialEditorGrid?: EditorGridNode;
  /** Opt-in: the group that starts active; defaults to the first group of the grid. */
  initialActiveGroupId?: string;
  /** Opt-in: starting Status Bar entries. */
  initialStatusEntries?: StatusBarEntry[];
  /** Opt-in: body for stock view panes, keyed by pane id. The pane keeps its header, actions and place. */
  customPaneSlots?: Record<string, React.ReactNode>;
  /** Opt-in: the Panel view container that starts active. */
  initialPanelContainerId?: string;
  /** Opt-in: views that start in another container, in order, as if the user had dragged them there. */
  initialPaneMoves?: Array<{ paneId: string; containerId: string }>;
}

const applyInitialPanes = (
  panes: ViewPaneDescriptor[],
  workspaceTitle: string | undefined,
  moves: Array<{ paneId: string; containerId: string }> | undefined
): ViewPaneDescriptor[] => {
  let next = workspaceTitle
    ? panes.map((p) => (p.id === 'vp-workspace-tree' ? { ...p, title: workspaceTitle } : p))
    : panes;
  for (const move of moves ?? []) {
    const pane = next.find((p) => p.id === move.paneId);
    if (!pane) continue;
    next = [...next.filter((p) => p.id !== move.paneId), { ...pane, containerId: move.containerId, expanded: true }];
  }
  return next;
};

const buildCustomSidebarState = (
  custom: CustomSidebarContainer[] | undefined,
  baseContainers: ViewContainerDescriptor[],
  basePanes: ViewPaneDescriptor[]
): { containers: ViewContainerDescriptor[]; panes: ViewPaneDescriptor[] } => {
  if (!custom || custom.length === 0) return { containers: baseContainers, panes: basePanes };
  const sidebarIds = new Set(baseContainers.filter((c) => c.region === 'sidebar').map((c) => c.id));
  const containers: ViewContainerDescriptor[] = [
    ...custom.map((c, order) => ({
      id: c.id,
      title: c.title,
      icon: c.icon,
      region: 'sidebar' as const,
      defaultRegion: 'sidebar' as const,
      pinned: true,
      badge: c.badge,
      railLabel: c.label,
      order,
      uicId: `UIC-ATLAS-${c.id}`,
    })),
    ...baseContainers.filter((c) => !sidebarIds.has(c.id)),
  ];
  const panes: ViewPaneDescriptor[] = [
    ...custom.map((c) => ({
      id: `vp-${c.id}`,
      containerId: c.id,
      defaultContainerId: c.id,
      title: c.title,
      uicId: `UIC-ATLAS-${c.id}`,
      kind: 'custom-slot' as const,
      expanded: true,
      sizeWeight: 100,
      hideHeaderWhenSingle: true,
    })),
    ...basePanes.filter((p) => !sidebarIds.has(p.containerId)),
  ];
  return { containers, panes };
};

export const Workbench: React.FC<WorkbenchAtlasExtensionProps> = (extProps = {}) => {
  const [layout, setLayout] = useState<ShellLayoutState>(() => ({
    ...DEFAULT_SHELL_LAYOUT,
    ...(extProps.initialTheme ? { theme: extProps.initialTheme } : {}),
    ...(extProps.customAuxSlot ? { auxBarVisible: true } : {}),
    ...(extProps.initialActivityBarLabels ? { activityBarLabels: true, activityBarCompact: false } : {}),
    ...(extProps.initialLayout ?? {}),
  }));
  const [previewTheme, setPreviewTheme] = useState<ThemeId | null>(null);

  const [initialSidebarState] = useState(() => {
    const built = buildCustomSidebarState(
      extProps.customSidebarContainers,
      extProps.auxTitle
        ? INITIAL_VIEW_CONTAINERS.map((vc) => (vc.id === 'aux-chat' ? { ...vc, title: extProps.auxTitle! } : vc))
        : INITIAL_VIEW_CONTAINERS,
      applyInitialPanes(INITIAL_VIEW_PANES, extProps.workspaceTitle, extProps.initialPaneMoves)
    );
    // Like Code-OSS, a container whose only view moved away leaves the tab strip.
    const emptied = new Set(
      (extProps.initialPaneMoves ?? [])
        .map((m) => INITIAL_VIEW_PANES.find((p) => p.id === m.paneId)?.containerId)
        .filter((id): id is string => Boolean(id) && !built.panes.some((p) => p.containerId === id))
    );
    return emptied.size === 0
      ? built
      : { ...built, containers: built.containers.map((vc) => (emptied.has(vc.id) ? { ...vc, pinned: false } : vc)) };
  });
  const [containers, setContainers] = useState<ViewContainerDescriptor[]>(initialSidebarState.containers);
  const [panes, setPanes] = useState<ViewPaneDescriptor[]>(initialSidebarState.panes);
  const [activeSidebarVc, setActiveSidebarVcRaw] = useState<string>(
    (extProps.activeSidebarContainerId &&
      extProps.customSidebarContainers?.some((c) => c.id === extProps.activeSidebarContainerId) &&
      extProps.activeSidebarContainerId) ||
      extProps.customSidebarContainers?.[0]?.id ||
      'vc-explorer'
  );
  const customSidebarIds = useMemo(
    () => (extProps.customSidebarContainers ? new Set(extProps.customSidebarContainers.map((c) => c.id)) : null),
    [extProps.customSidebarContainers]
  );
  // With atlas families in place, stock view shortcuts (Ctrl+Shift+E and friends) have no container to show.
  const setActiveSidebarVc = useCallback(
    (id: string) => {
      if (customSidebarIds && !customSidebarIds.has(id)) return;
      setActiveSidebarVcRaw(id);
    },
    [customSidebarIds]
  );
  // The atlas may move the active family itself (a page or editor tab chose it); the rail follows.
  const requestedSidebarVc = extProps.activeSidebarContainerId;
  useEffect(() => {
    if (requestedSidebarVc && customSidebarIds?.has(requestedSidebarVc)) setActiveSidebarVcRaw(requestedSidebarVc);
  }, [requestedSidebarVc, customSidebarIds]);
  // Titles, rail labels, icons and badges of atlas families can change while the rail keeps its order and pins.
  const customSidebarProp = extProps.customSidebarContainers;
  useEffect(() => {
    if (!customSidebarProp) return;
    const byId = new Map(customSidebarProp.map((c) => [c.id, c]));
    setContainers((prev) => {
      let changed = false;
      const next = prev.map((vc) => {
        const c = byId.get(vc.id);
        if (!c || (vc.title === c.title && vc.icon === c.icon && vc.badge === c.badge && vc.railLabel === c.label)) return vc;
        changed = true;
        return { ...vc, title: c.title, icon: c.icon, badge: c.badge, railLabel: c.label };
      });
      return changed ? next : prev;
    });
  }, [customSidebarProp]);
  const onActiveSidebarContainerChange = extProps.onActiveSidebarContainerChange;
  useEffect(() => {
    onActiveSidebarContainerChange?.(activeSidebarVc);
  }, [activeSidebarVc, onActiveSidebarContainerChange]);
  const [activePanelVc, setActivePanelVc] = useState<string>(extProps.initialPanelContainerId || 'panel-terminal');
  const [activeAuxVc, setActiveAuxVc] = useState<string>('aux-chat');

  const [extSearchQuery, setExtSearchQuery] = useState<string>('');
  const [floatingDebugBar, setFloatingDebugBar] = useState<boolean>(false);

  const [treeNodes, setTreeNodes] = useState<TreeNodeItem[]>(extProps.initialTreeData ?? INITIAL_TREE_DATA);
  const [treeFindOpen, setTreeFindOpen] = useState<boolean>(false);

  const [editorGrid, setEditorGrid] = useState<EditorGridNode>(() =>
    extProps.initialEditorGrid
      ? extProps.initialEditorGrid
      : extProps.initialTabs && extProps.initialTabs.length > 0
      ? {
          type: 'leaf',
          id: 'group-1',
          tabs: extProps.initialTabs,
          activeTabId: extProps.activeTabOverrideId || extProps.initialTabs[0].id,
        }
      : INITIAL_EDITOR_GRID
  );
  const [initialFocus] = useState(() => {
    if (!extProps.initialEditorGrid) return { groupId: 'group-1', tabId: 'tab-workbench' };
    const leaves = collectLeaves(extProps.initialEditorGrid);
    const leaf = leaves.find((l) => l.id === extProps.initialActiveGroupId) ?? leaves[0];
    return { groupId: leaf?.id ?? 'group-1', tabId: leaf?.activeTabId ?? '' };
  });
  const [activeGroupId, setActiveGroupId] = useState<string>(initialFocus.groupId);
  const [closedTabsStack, setClosedTabsStack] = useState<EditorTab[]>([]);
  const [auxWindows, setAuxWindows] = useState<AuxiliaryEditorWindowDescriptor[]>([]);
  // New groups take the next free number, so a starting grid with several groups keeps unique ids.
  const groupCounterRef = useRef<number>(
    extProps.initialEditorGrid
      ? Math.max(1, ...collectLeaves(extProps.initialEditorGrid).map((l) => Number(l.id.replace(/\D/g, '')) || 0)) + 1
      : 2
  );
  const untitledCounterRef = useRef<number>(1);
  const auxWindowCounterRef = useRef<number>(1);

  const [navHistory, setNavHistory] = useState<Array<{ groupId: string; tabId: string }>>([initialFocus]);
  const [navIndex, setNavIndex] = useState<number>(0);

  const [focusedPart, setFocusedPart] = useState<WorkbenchPartId | null>(null);
  const [chordPending, setChordPending] = useState<boolean>(false);
  const [chordMessage, setChordMessage] = useState<string | null>(null);
  const chordTimerRef = useRef<number | null>(null);

  const { activeHover, requestHover, dismissHover } = useDelayedHover();
  const { politeSlotA, politeSlotB, alertLiveMsg, announcePolite, announceAlert } = useAriaLiveAnnouncer();

  const [contextMenu, setContextMenu] = useState<ContextMenuRequest | null>(null);
  const [quickOpen, setQuickOpen] = useState<boolean>(Boolean(extProps.initialQuickOpen));
  const [quickPrefix, setQuickPrefix] = useState<QuickInputPrefix>((extProps.initialQuickQuery as QuickInputPrefix) || '');
  const [customizeOpen, setCustomizeOpen] = useState<boolean>(false);
  const [dialog, setDialog] = useState<DialogRequest | null>(null);
  const [statusEntries, setStatusEntries] = useState<StatusBarEntry[]>(extProps.initialStatusEntries ?? INITIAL_STATUS_ENTRIES);
  const [syncSpinning, setSyncSpinning] = useState<boolean>(false);
  const [notifications, setNotifications] = useState<NotificationEntry[]>(INITIAL_NOTIFICATIONS);
  const [notifCenterOpen, setNotifCenterOpen] = useState<boolean>(false);
  const [doNotDisturb, setDoNotDisturb] = useState<boolean>(false);

  const sidebarDragOriginRef = useRef<{ width: number; visible: boolean }>({ width: 260, visible: true });
  const auxDragOriginRef = useRef<{ width: number; visible: boolean }>({ width: 300, visible: true });
  const panelDragOriginRef = useRef<{ size: number; visible: boolean }>({ size: 248, visible: false });

  const updateLayout = useCallback((patch: Partial<ShellLayoutState>) => {
    setLayout((prev) => ({ ...prev, ...patch }));
  }, []);

  const pushToast = useCallback(
    (message: string, severity: NotificationEntry['severity'] = 'info', progress?: 'infinite' | number) => {
      if (severity === 'error') {
        announceAlert(message);
      } else {
        announcePolite(message);
      }
      setNotifications((prev) => [
        {
          id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          severity,
          message,
          source:
            layout.desktopPlatform === 'web'
              ? 'Code - OSS Web (1.150.0)'
              : 'Code - OSS Desktop (1.150.0)',
          progress,
          autoHideMs: computeToastAutoHideMs(severity, progress !== undefined),
          createdAt: 'Just now',
        },
        ...prev,
      ]);
    },
    [announcePolite, announceAlert, layout.desktopPlatform]
  );

  const applyPlatformPreset = useCallback((platform: DesktopPlatform) => {
    if (platform === 'web') {
      setLayout((prev) => ({
        ...prev,
        desktopPlatform: 'web',
        theme: 'light-2026',
        menuBarVisibility: 'compact',
        shellMode: 'ide',
        windowMaximized: true,
        windowAlwaysOnTop: false,
      }));
      setStatusEntries((prev) =>
        prev.map((s) =>
          s.id === 'st-remote'
            ? {
                ...s,
                text: 'vscode.dev',
                tooltip: 'Running on Code - OSS Web (1.150.0)',
              }
            : s
        )
      );
    } else {
      setLayout((prev) => ({
        ...prev,
        desktopPlatform: platform,
        theme: 'dark-2026',
        menuBarVisibility: 'classic',
      }));
      setStatusEntries((prev) =>
        prev.map((s) =>
          s.id === 'st-remote'
            ? {
                ...s,
                text: '',
                tooltip: 'Open a Remote Window (WSL / Dev Containers / SSH)',
              }
            : s
        )
      );
    }
  }, []);

  const recordNavigation = useCallback(
    (groupId: string, tabId: string) => {
      setNavHistory((prev) => {
        const sliced = prev.slice(0, navIndex + 1);
        if (sliced[sliced.length - 1]?.tabId === tabId && sliced[sliced.length - 1]?.groupId === groupId) {
          return sliced;
        }
        const next = [...sliced, { groupId, tabId }].slice(-CODEOSS_MECHANICS.navigationHistoryLimit);
        setNavIndex(next.length - 1);
        return next;
      });
    },
    [navIndex]
  );

  const isDesktop = layout.desktopPlatform !== 'web';
  const effectiveSidebarVis = !layout.zenMode && layout.sidebarVisible;
  const effectiveAuxVis = !layout.zenMode && layout.auxBarVisible;
  const effectivePanelVis = !layout.zenMode && layout.panelVisible;
  const effectiveEditorVis = layout.editorVisible && !layout.panelMaximized && !layout.auxBarMaximized;
  const effectiveStatusVis = !layout.zenMode && layout.statusBarVisible;
  const hasSideActivityRail = !layout.zenMode && layout.activityBarLocation === 'side';
  const isCompactDensity = layout.layoutDensity === 'compact';

  const visiblePartsOrder = useMemo<WorkbenchPartId[]>(() => {
    const list: WorkbenchPartId[] = [];
    if (!layout.zenMode) list.push('workbench.parts.titlebar');
    if (hasSideActivityRail) list.push('workbench.parts.activitybar');
    if (effectiveSidebarVis) list.push('workbench.parts.sidebar');
    if (effectiveEditorVis) list.push('workbench.parts.editor');
    if (effectivePanelVis) list.push('workbench.parts.panel');
    if (effectiveAuxVis) list.push('workbench.parts.auxiliarybar');
    if (effectiveStatusVis) list.push('workbench.parts.statusbar');
    return list;
  }, [
    layout.zenMode,
    hasSideActivityRail,
    effectiveSidebarVis,
    effectiveEditorVis,
    effectivePanelVis,
    effectiveAuxVis,
    effectiveStatusVis,
  ]);

  const allLeaves = useMemo(() => collectLeaves(editorGrid), [editorGrid]);
  const focusedLeaf = allLeaves.find((g) => g.id === activeGroupId) || allLeaves[0];
  const activeEditorTab =
    focusedLeaf?.tabs.find((t) => t.id === focusedLeaf.activeTabId) || focusedLeaf?.tabs[0];
  const activeEditorTabId = activeEditorTab?.id ?? null;
  const onActiveEditorTabChange = extProps.onActiveEditorTabChange;
  useEffect(() => {
    onActiveEditorTabChange?.(activeEditorTabId);
  }, [activeEditorTabId, onActiveEditorTabChange]);

  const allOpenTabs = useMemo(
    () =>
      allLeaves.flatMap((g) =>
        g.tabs.map((tab) => ({
          groupId: g.id,
          tab,
        }))
      ),
    [allLeaves]
  );

  const anyDirty = useMemo(
    () =>
      allOpenTabs.some(({ tab }) => Boolean(tab.dirty)) ||
      auxWindows.some((w) => w.tabs.some((t) => Boolean(t.dirty))),
    [allOpenTabs, auxWindows]
  );

  const spawnAuxWindow = useCallback(
    (srcGroupId = activeGroupId, targetTabId?: string, copyMode = false) => {
      const leaf = allLeaves.find((g) => g.id === srcGroupId) || focusedLeaf;
      const seed =
        (targetTabId ? leaf?.tabs.find((t) => t.id === targetTabId) : undefined) ||
        leaf?.tabs.find((t) => t.id === leaf.activeTabId) ||
        leaf?.tabs[0];

      const num = auxWindowCounterRef.current++;
      const detachedTab: EditorTab = seed
        ? {
            ...seed,
            id: copyMode ? `${seed.id}-aux-${Date.now()}` : seed.id,
            preview: false,
          }
        : {
            id: `tab-aux-untitled-${Date.now()}`,
            resourceId: `aux-untitled-${num}`,
            title: `Untitled-${untitledCounterRef.current++}`,
            breadcrumbs: ['Auxiliary Window'],
            icon: 'file',
            preview: false,
            pinned: false,
            dirty: false,
            slotKind: 'container-slot',
          };

      if (seed && !copyMode && leaf) {
        setEditorGrid((prev) =>
          updateLeafInGrid(prev, leaf.id, (l) => {
            const remaining = l.tabs.filter((t) => t.id !== seed.id);
            return {
              ...l,
              tabs: remaining,
              activeTabId:
                l.activeTabId === seed.id ? remaining[remaining.length - 1]?.id || null : l.activeTabId,
            };
          })
        );
      }

      const stagger = ((num - 1) % 5) * 26;
      setAuxWindows((prev) => [
        ...prev,
        {
          id: `aux-win-${num}`,
          x: 108 + stagger,
          y: 74 + stagger,
          width: 530,
          height: 336,
          alwaysOnTop: true,
          compact: false,
          tabs: [detachedTab],
          activeTabId: detachedTab.id,
        },
      ]);
      announcePolite(`Opened Auxiliary Editor Window for ${detachedTab.title}`);
    },
    [activeGroupId, allLeaves, focusedLeaf, announcePolite]
  );

  const mergeAndCloseAuxWindow = useCallback(
    (winId: string) => {
      const win = auxWindows.find((w) => w.id === winId);
      if (!win) return;
      setAuxWindows((prev) => prev.filter((w) => w.id !== winId));
      if (win.tabs.length > 0) {
        setEditorGrid((prev) =>
          updateLeafInGrid(prev, activeGroupId, (l) => {
            const existingIds = new Set(l.tabs.map((t) => t.id));
            const merged = [
              ...l.tabs,
              ...win.tabs.map((t) =>
                existingIds.has(t.id) ? { ...t, id: `${t.id}-dock-${Date.now()}` } : t
              ),
            ];
            return {
              ...l,
              tabs: merged,
              activeTabId: merged[merged.length - 1]?.id || l.activeTabId,
            };
          })
        );
        announcePolite('Merged Auxiliary Window editors back into main window');
      }
    },
    [auxWindows, activeGroupId, announcePolite]
  );

  const closeSingleAuxTab = useCallback(
    (winId: string, tab: EditorTab) => {
      const win = auxWindows.find((w) => w.id === winId);
      if (!win) return;
      const remaining = win.tabs.filter((t) => t.id !== tab.id);
      if (remaining.length === 0) {
        mergeAndCloseAuxWindow(winId);
        return;
      }
      setAuxWindows((prev) =>
        prev.map((w) =>
          w.id === winId
            ? {
                ...w,
                tabs: remaining,
                activeTabId: w.activeTabId === tab.id ? remaining[remaining.length - 1].id : w.activeTabId,
              }
            : w
        )
      );
      setEditorGrid((prev) =>
        updateLeafInGrid(prev, activeGroupId, (l) => ({
          ...l,
          tabs: [...l.tabs, { ...tab, id: `${tab.id}-ret-${Date.now()}` }],
        }))
      );
    },
    [auxWindows, activeGroupId, mergeAndCloseAuxWindow]
  );

  const handleRequestWindowClose = useCallback(() => {
    if (anyDirty) {
      setDialog({
        severity: 'warning',
        title: 'Do you want to save the changes to your modified editors before closing?',
        detail:
          'Desktop Hot Exit (files.hotExit = "onExit") backs up unsaved buffers automatically, or you can save/discard explicitly now (UXB-WIN-019 / UXB-WIN-020).',
        checkboxLabel: 'Always preserve unsaved buffers via Desktop Hot Exit',
        buttons: [
          { label: 'Save All & Keep Open', primary: true, action: 'save-all-dirty' },
          { label: "Don't Save", action: 'discard-all-dirty' },
          { label: 'Cancel', action: 'close-dialog' },
        ],
      });
    } else {
      setDialog({
        severity: 'info',
        title:
          layout.desktopPlatform === 'mac'
            ? 'Quit Code - OSS Desktop 1.150.0?'
            : 'Close Code - OSS Desktop Window (1.150.0)?',
        detail:
          'All editors are clean. Closing the primary Electron BrowserWindow persists workbench layout bounds and merges any open Auxiliary Windows (UXB-WIN-005).',
        buttons: [
          { label: 'Stay in Demo Window', primary: true, action: 'close-dialog' },
          { label: 'Reset Desktop Layout', action: 'reset-desktop-defaults' },
        ],
      });
    }
  }, [anyDirty, layout.desktopPlatform]);

  useEffect(() => {
    const clearChordTimer = () => {
      if (chordTimerRef.current !== null) {
        window.clearTimeout(chordTimerRef.current);
        chordTimerRef.current = null;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (chordPending) {
        if (e.key === 'Control' || e.key === 'Meta' || e.key === 'Shift' || e.key === 'Alt') return;
        e.preventDefault();
        clearChordTimer();
        setChordPending(false);
        const k = e.key.toLowerCase();
        if (k === 'z') {
          setChordMessage(null);
          dispatchAction('toggle-zen');
        } else if (k === 't') {
          setChordMessage(null);
          dispatchAction('quick-themes');
        } else if (k === 'o') {
          setChordMessage(null);
          spawnAuxWindow(activeGroupId, activeEditorTab?.id, true);
        } else if (k === 'u' && focusedLeaf) {
          setChordMessage(null);
          dispatchAction(`tab-close-saved:${focusedLeaf.id}`);
        } else if (k === 'w' && focusedLeaf) {
          setChordMessage(null);
          dispatchAction(`tab-close-all:${focusedLeaf.id}`);
        } else if (e.key === 'Enter' && e.shiftKey && activeEditorTab && focusedLeaf) {
          setChordMessage(null);
          dispatchAction(`tab-pin:${focusedLeaf.id}:${activeEditorTab.id}`);
        } else if (e.key === 'Enter' && activeEditorTab && focusedLeaf) {
          setChordMessage(null);
          dispatchAction(`tab-keep:${focusedLeaf.id}:${activeEditorTab.id}`);
        } else if (k === '\\') {
          setChordMessage(null);
          handleSplitGroup(activeGroupId, 'down');
        } else {
          const msg = `The key combination (Ctrl+K, ${e.key.toUpperCase()}) is not a command.`;
          setChordMessage(msg);
          announcePolite(msg);
          chordTimerRef.current = window.setTimeout(() => setChordMessage(null), 10000);
        }
        return;
      }

      if (e.isComposing || (e as unknown as { keyCode?: number }).keyCode === 229) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        e.stopPropagation();
        clearChordTimer();
        setChordPending(false);
        setChordMessage(null);
        setQuickPrefix('');
        setQuickOpen((prev) => !prev);
        return;
      }

      if (e.key === 'F6') {
        e.preventDefault();
        const nextPart = cycleWorkbenchPartFocus(
          focusedPart || 'workbench.parts.editor',
          e.shiftKey ? -1 : 1,
          visiblePartsOrder
        );
        setFocusedPart(nextPart);
        announcePolite(`Focused ${nextPart}`);
        return;
      }

      if (e.key === 'F5') {
        e.preventDefault();
        dispatchAction('toggle-debug-toolbar');
      } else if (e.key === 'F1' || ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'p')) {
        e.preventDefault();
        setQuickPrefix('>');
        setQuickOpen(true);
      } else if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setQuickPrefix('');
        setQuickOpen(true);
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        dispatchAction('focus-explorer');
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        dispatchAction('focus-search');
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        dispatchAction('toggle-problems');
      } else if ((e.ctrlKey || e.metaKey) && e.key === '`') {
        e.preventDefault();
        dispatchAction('focus-terminal');
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        dispatchAction('reopen-closed-tab');
      } else if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setLayout((l) => ({ ...l, sidebarVisible: !l.sidebarVisible }));
      } else if ((e.ctrlKey || e.metaKey) && e.altKey && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setLayout((l) => ({ ...l, auxBarVisible: !l.auxBarVisible }));
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        dispatchAction('toggle-panel');
      } else if ((e.ctrlKey || e.metaKey) && e.key === '\\') {
        e.preventDefault();
        handleSplitGroup(activeGroupId, 'right');
      } else if ((e.ctrlKey || e.metaKey) && (e.key === '=' || e.key === '+')) {
        e.preventDefault();
        dispatchAction('zoom-in');
      } else if ((e.ctrlKey || e.metaKey) && e.key === '-') {
        e.preventDefault();
        dispatchAction('zoom-out');
      } else if ((e.ctrlKey || e.metaKey) && e.key === '0') {
        e.preventDefault();
        setLayout((l) => ({ ...l, sidebarVisible: true }));
        setFocusedPart('workbench.parts.sidebar');
      } else if ((e.ctrlKey || e.metaKey) && /^[1-8]$/.test(e.key)) {
        e.preventDefault();
        const idx = parseInt(e.key, 10) - 1;
        if (allLeaves[idx]) {
          setActiveGroupId(allLeaves[idx].id);
          setFocusedPart('workbench.parts.editor');
        }
      } else if (e.key === 'Escape' && layout.zenMode && !quickOpen && !dialog && !contextMenu) {
        setLayout((l) => ({ ...l, zenMode: false }));
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  });

  // Atlases that report the active tab back (onActiveEditorTabChange) key the override on the
  // override alone: re-applying it on every group focus would fight that report and loop.
  const activeGroupIdRef = useRef(activeGroupId);
  activeGroupIdRef.current = activeGroupId;
  const overrideGroupKey = extProps.onActiveEditorTabChange ? null : activeGroupId;
  useEffect(() => {
    if (!extProps.activeTabOverrideId) return;
    setEditorGrid((prev) =>
      updateLeafInGrid(prev, activeGroupIdRef.current, (leaf) => {
        if (leaf.tabs.some((t) => t.id === extProps.activeTabOverrideId)) {
          return { ...leaf, activeTabId: extProps.activeTabOverrideId! };
        }
        return leaf;
      })
    );
  }, [extProps.activeTabOverrideId, overrideGroupKey]);

  // Opt-in: open the requested tab from `availableTabs`. Keyed on the request alone, so moving
  // focus to another editor group never opens a tab there (a stale override would fight the
  // active-tab report and loop).
  useEffect(() => {
    const id = extProps.activeTabOverrideId;
    const openable = id ? extProps.availableTabs?.find((t) => t.id === id) : undefined;
    if (!openable) return;
    setEditorGrid((prev) =>
      updateLeafInGrid(prev, activeGroupIdRef.current, (leaf) => {
        // A split leaves a `<id>-clone-<n>` copy in the new group; that copy is this page, so select it.
        const have = leaf.tabs.find((t) => t.id === openable.id || t.id.startsWith(`${openable.id}-clone-`));
        return have ? { ...leaf, activeTabId: have.id } : { ...leaf, tabs: [...leaf.tabs, openable], activeTabId: openable.id };
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [extProps.activeTabOverrideId, extProps.tabOpenRequest]);

  const findTreeNodeWithPath = useCallback(
    (nodeId: string, list: TreeNodeItem[], trail: string[] = []): { node: TreeNodeItem; crumbs: string[] } | null => {
      for (const n of list) {
        const nextTrail = [...trail, n.name];
        if (n.id === nodeId) return { node: n, crumbs: nextTrail };
        if (n.children) {
          const hit = findTreeNodeWithPath(nodeId, n.children, nextTrail);
          if (hit) return hit;
        }
      }
      return null;
    },
    []
  );

  const toggleFolder = (folderId: string) => {
    const walk = (list: TreeNodeItem[]): TreeNodeItem[] =>
      list.map((n) =>
        n.id === folderId
          ? { ...n, expanded: !n.expanded }
          : n.children
          ? { ...n, children: walk(n.children) }
          : n
      );
    setTreeNodes((prev) => walk(prev));
  };

  const collapseAllFolders = () => {
    const walk = (list: TreeNodeItem[]): TreeNodeItem[] =>
      list.map((n) =>
        n.type === 'folder'
          ? { ...n, expanded: false, children: n.children ? walk(n.children) : undefined }
          : n
      );
    setTreeNodes((prev) => walk(prev));
  };

  const renameTreeNode = (nodeId: string, newName: string) => {
    const walk = (list: TreeNodeItem[]): TreeNodeItem[] =>
      list.map((n) =>
        n.id === nodeId
          ? { ...n, name: newName }
          : n.children
          ? { ...n, children: walk(n.children) }
          : n
      );
    setTreeNodes((prev) => walk(prev));
  };

  const deleteTreeNode = (nodeId: string) => {
    const walk = (list: TreeNodeItem[]): TreeNodeItem[] =>
      list
        .filter((n) => n.id !== nodeId)
        .map((n) => (n.children ? { ...n, children: walk(n.children) } : n));
    setTreeNodes((prev) => walk(prev));
  };

  const promptCreateTreeItem = (type: 'file' | 'folder') => {
    setDialog({
      severity: 'info',
      title: `New ${type === 'file' ? 'File' : 'Folder'}`,
      detail: 'Enter a name. Ending with "/" creates a folder automatically.',
      inputPlaceholder: type === 'file' ? 'widget.ts' : 'components',
      initialInputValue: type === 'file' ? `component-${untitledCounterRef.current}.tsx` : 'widgets',
      buttons: [
        { label: 'Create', primary: true, action: `create-tree:${type}` },
        { label: 'Cancel', action: 'close-dialog' },
      ],
    });
  };

  const openFileInGroup = (node: TreeNodeItem, keepOpen: boolean, targetGroupId = activeGroupId) => {
    const foundPath = findTreeNodeWithPath(node.id, treeNodes);
    const crumbs = foundPath ? foundPath.crumbs : [node.name];
    const dirDesc = crumbs.length > 1 ? crumbs.slice(0, -1).join('/') : '.';

    if (!layout.editorVisible) {
      updateLayout({ editorVisible: true });
    }

    setEditorGrid((prev) =>
      updateLeafInGrid(prev, targetGroupId, (leaf) => {
        const existing = leaf.tabs.find((t) => t.resourceId === node.id);
        if (existing) {
          const updatedTabs = leaf.tabs.map((t) =>
            t.id === existing.id ? { ...t, preview: keepOpen ? false : t.preview } : t
          );
          recordNavigation(leaf.id, existing.id);
          return { ...leaf, tabs: updatedTabs, activeTabId: existing.id };
        }

        const newTab: EditorTab = {
          id: `tab-${node.id}-${Date.now()}`,
          resourceId: node.id,
          title: node.name,
          description: dirDesc,
          breadcrumbs: crumbs,
          icon:
            node.icon ||
            (node.name.endsWith('.json') ? 'json' : node.name.endsWith('.md') ? 'markdown' : 'file-code'),
          preview: !keepOpen,
          pinned: false,
          dirty: false,
          gitBadge: node.gitBadge,
          slotKind: 'container-slot',
        };

        const existingPreviewIdx = !keepOpen
          ? leaf.tabs.findIndex((t) => t.preview && !t.pinned && !t.dirty)
          : -1;

        let nextTabs: EditorTab[];
        if (existingPreviewIdx !== -1) {
          nextTabs = [...leaf.tabs];
          nextTabs[existingPreviewIdx] = newTab;
        } else {
          nextTabs = insertTabWithPositioning(
            leaf.tabs,
            newTab,
            leaf.activeTabId,
            layout.openPositioning
          );
        }
        recordNavigation(leaf.id, newTab.id);
        return { ...leaf, tabs: nextTabs, activeTabId: newTab.id };
      })
    );
  };

  const openVirtualFileById = (fileId: string, fallbackName: string) => {
    const hit = findTreeNodeWithPath(fileId, treeNodes);
    if (hit) {
      openFileInGroup(hit.node, false);
    } else {
      openFileInGroup(
        {
          id: fileId,
          name: fallbackName,
          type: 'file',
          icon: fallbackName.endsWith('.json') ? 'json' : 'file-code',
        },
        false
      );
    }
  };

  const closeTabImmediately = (groupId: string, tabId: string) => {
    const targetLeaf = allLeaves.find((l) => l.id === groupId);
    const closingTab = targetLeaf?.tabs.find((t) => t.id === tabId);
    if (closingTab) {
      setClosedTabsStack((prev) =>
        [closingTab, ...prev].slice(0, CODEOSS_MECHANICS.recentlyClosedEditorsLimit)
      );
    }
    setEditorGrid((prev) =>
      updateLeafInGrid(prev, groupId, (leaf) => {
        const remaining = leaf.tabs.filter((t) => t.id !== tabId);
        const nextActive =
          leaf.activeTabId === tabId
            ? remaining[remaining.length - 1]?.id || null
            : leaf.activeTabId;
        return { ...leaf, tabs: remaining, activeTabId: nextActive };
      })
    );
  };

  const handleRequestCloseTab = (groupId: string, tab: EditorTab) => {
    if (tab.dirty) {
      setDialog({
        severity: 'warning',
        title: `Do you want to save the changes you made to ${tab.title}?`,
        detail: "Your changes will be lost if you don't save them.",
        checkboxLabel: 'Do not ask me again for this session',
        targetGroupId: groupId,
        targetTabId: tab.id,
        buttons: [
          { label: 'Save', primary: true, action: 'confirm-save-close' },
          { label: "Don't Save", action: 'confirm-discard-close' },
          { label: 'Cancel', action: 'close-dialog' },
        ],
      });
      return;
    }
    closeTabImmediately(groupId, tab.id);
  };

  const handleSplitGroup = (
    groupId: string,
    direction: 'left' | 'right' | 'up' | 'down',
    tabToMove?: EditorTab
  ) => {
    const targetLeaf = allLeaves.find((l) => l.id === groupId);
    if (!targetLeaf) return;
    const seedTab =
      tabToMove ||
      targetLeaf.tabs.find((t) => t.id === targetLeaf.activeTabId) ||
      targetLeaf.tabs[0];

    const newGroupId = `group-${groupCounterRef.current++}`;
    const clonedTab: EditorTab | null = seedTab
      ? {
          ...seedTab,
          id: tabToMove ? seedTab.id : `${seedTab.id}-clone-${Date.now()}`,
          preview: false,
        }
      : null;

    const newLeaf: EditorGroupLeaf = {
      type: 'leaf',
      id: newGroupId,
      tabs: clonedTab ? [clonedTab] : [],
      activeTabId: clonedTab ? clonedTab.id : null,
    };

    setEditorGrid((prev) => splitLeafInGrid(prev, groupId, direction, newLeaf));
    setActiveGroupId(newGroupId);
  };

  const handleDropTabOnTab = (
    srcGroupId: string,
    tabId: string,
    dstGroupId: string,
    beforeTabId: string
  ) => {
    if (srcGroupId === dstGroupId && tabId === beforeTabId) return;
    const srcLeaf = allLeaves.find((g) => g.id === srcGroupId);
    const draggedTab = srcLeaf?.tabs.find((t) => t.id === tabId);
    if (!draggedTab) return;

    setEditorGrid((prev) => {
      let next = prev;
      if (srcGroupId === dstGroupId) {
        next = updateLeafInGrid(next, dstGroupId, (leaf) => {
          const without = leaf.tabs.filter((t) => t.id !== tabId);
          const idx = without.findIndex((t) => t.id === beforeTabId);
          const inserted = [...without];
          inserted.splice(idx === -1 ? inserted.length : idx, 0, draggedTab);
          return { ...leaf, tabs: inserted, activeTabId: draggedTab.id };
        });
      } else {
        next = updateLeafInGrid(next, srcGroupId, (leaf) => {
          const remaining = leaf.tabs.filter((t) => t.id !== tabId);
          return {
            ...leaf,
            tabs: remaining,
            activeTabId:
              leaf.activeTabId === tabId ? remaining[remaining.length - 1]?.id || null : leaf.activeTabId,
          };
        });
        next = updateLeafInGrid(next, dstGroupId, (leaf) => {
          const idx = leaf.tabs.findIndex((t) => t.id === beforeTabId);
          const inserted = [...leaf.tabs];
          inserted.splice(idx === -1 ? inserted.length : idx, 0, { ...draggedTab, preview: false });
          return { ...leaf, tabs: inserted, activeTabId: draggedTab.id };
        });
      }
      return next;
    });
    setActiveGroupId(dstGroupId);
  };

  const handleDropTabOnZone = (
    srcGroupId: string,
    tabId: string,
    dstGroupId: string,
    zone: DropSplitDirection,
    copyMode = false
  ) => {
    const srcLeaf = allLeaves.find((g) => g.id === srcGroupId);
    const draggedTab = srcLeaf?.tabs.find((t) => t.id === tabId);
    if (!draggedTab) return;

    if (zone === 'center') {
      if (srcGroupId === dstGroupId && !copyMode) return;
      const insertedTab: EditorTab = {
        ...draggedTab,
        id: copyMode ? `${draggedTab.id}-copy-${Date.now()}` : draggedTab.id,
        preview: false,
      };
      setEditorGrid((prev) => {
        let next = prev;
        if (!copyMode) {
          next = updateLeafInGrid(next, srcGroupId, (leaf) => {
            const remaining = leaf.tabs.filter((t) => t.id !== tabId);
            return {
              ...leaf,
              tabs: remaining,
              activeTabId:
                leaf.activeTabId === tabId ? remaining[remaining.length - 1]?.id || null : leaf.activeTabId,
            };
          });
        }
        next = updateLeafInGrid(next, dstGroupId, (leaf) => ({
          ...leaf,
          tabs: [...leaf.tabs, insertedTab],
          activeTabId: insertedTab.id,
        }));
        return next;
      });
      setActiveGroupId(dstGroupId);
      return;
    }

    const newGroupId = `group-${groupCounterRef.current++}`;
    const movedTab: EditorTab = {
      ...draggedTab,
      id: copyMode ? `${draggedTab.id}-copy-${Date.now()}` : draggedTab.id,
      preview: false,
    };
    const newLeaf: EditorGroupLeaf = {
      type: 'leaf',
      id: newGroupId,
      tabs: [movedTab],
      activeTabId: movedTab.id,
    };

    setEditorGrid((prev) => {
      let next = prev;
      if (!copyMode && (srcGroupId !== dstGroupId || (srcLeaf && srcLeaf.tabs.length > 1))) {
        next = updateLeafInGrid(next, srcGroupId, (leaf) => {
          const remaining = leaf.tabs.filter((t) => t.id !== tabId);
          return {
            ...leaf,
            tabs: remaining,
            activeTabId:
              leaf.activeTabId === tabId ? remaining[remaining.length - 1]?.id || null : leaf.activeTabId,
          };
        });
      }
      return splitLeafInGrid(next, dstGroupId, zone, newLeaf);
    });
    setActiveGroupId(newGroupId);
  };

  const reorderViewContainers = (draggedId: string, targetId: string) => {
    setContainers((prev) => {
      const a = prev.find((c) => c.id === draggedId);
      const b = prev.find((c) => c.id === targetId);
      if (!a || !b || a.region !== b.region) return prev;
      const regionItems = prev
        .filter((c) => c.region === a.region)
        .sort((x, y) => x.order - y.order);
      const without = regionItems.filter((c) => c.id !== draggedId);
      const idx = without.findIndex((c) => c.id === targetId);
      without.splice(idx === -1 ? without.length : idx, 0, a);
      const orderMap = new Map(without.map((c, i) => [c.id, i]));
      return prev.map((c) => (orderMap.has(c.id) ? { ...c, order: orderMap.get(c.id)! } : c));
    });
  };

  const moveViewContainerToRegion = (vcId: string, destRegion: HostRegion) => {
    setContainers((prev) => {
      const target = prev.find((c) => c.id === vcId);
      if (!target || target.region === destRegion) return prev;
      const maxOrder = prev
        .filter((c) => c.region === destRegion)
        .reduce((m, c) => Math.max(m, c.order), -1);
      return prev.map((c) =>
        c.id === vcId ? { ...c, region: destRegion, pinned: true, order: maxOrder + 1 } : c
      );
    });
    if (destRegion === 'sidebar') {
      setActiveSidebarVc(vcId);
      updateLayout({ sidebarVisible: true });
    } else if (destRegion === 'auxbar') {
      setActiveAuxVc(vcId);
      updateLayout({ auxBarVisible: true });
    } else {
      setActivePanelVc(vcId);
      updateLayout({ panelVisible: true });
    }
  };

  const moveViewPane = (draggedPaneId: string, targetContainerId: string, beforePaneId?: string) => {
    setPanes((prev) => {
      const dragged = prev.find((p) => p.id === draggedPaneId);
      if (!dragged) return prev;
      const without = prev.filter((p) => p.id !== draggedPaneId);
      const updatedDragged = { ...dragged, containerId: targetContainerId, expanded: true };
      if (!beforePaneId) return [...without, updatedDragged];
      const idx = without.findIndex((p) => p.id === beforePaneId);
      const next = [...without];
      next.splice(idx === -1 ? next.length : idx, 0, updatedDragged);
      return next;
    });
  };

  const resizeFocusedPartByStep = (delta: number) => {
    const target = focusedPart || 'workbench.parts.sidebar';
    if (target === 'workbench.parts.sidebar') {
      updateLayout({
        sidebarVisible: true,
        sidebarWidth: Math.min(540, Math.max(CODEOSS_MECHANICS.sidebarMinimumWidthPx, layout.sidebarWidth + delta)),
      });
    } else if (target === 'workbench.parts.auxiliarybar') {
      updateLayout({
        auxBarVisible: true,
        auxBarWidth: Math.min(540, Math.max(CODEOSS_MECHANICS.auxBarMinimumWidthPx, layout.auxBarWidth + delta)),
      });
    } else if (target === 'workbench.parts.panel') {
      const minSize =
        layout.panelPosition === 'bottom' || layout.panelPosition === 'top'
          ? CODEOSS_MECHANICS.panelMinimumHeightPx
          : CODEOSS_MECHANICS.panelMinimumWidthPx;
      updateLayout({
        panelVisible: true,
        panelSize: Math.min(520, Math.max(minSize, layout.panelSize + delta)),
      });
    }
  };

  const dispatchAction = (action: string) => {
    if (action.startsWith('open-atlas:')) {
        const href = action.slice('open-atlas:'.length);
        if (href && typeof window !== 'undefined') {
          window.location.assign(href);
        }
        return;
      }
      if (extProps.onRunCustomQuickAction && extProps.onRunCustomQuickAction(action)) return;
    if (action.startsWith('platform:')) {
      applyPlatformPreset(action.split(':')[1] as DesktopPlatform);
      return;
    }
    if (action.startsWith('tab-move-aux:')) {
      const [, gid, tid] = action.split(':');
      spawnAuxWindow(gid, tid, false);
      return;
    }
    if (action.startsWith('tab-copy-aux:')) {
      const [, gid, tid] = action.split(':');
      spawnAuxWindow(gid, tid, true);
      return;
    }
    if (action.startsWith('density:')) {
      updateLayout({ layoutDensity: action.split(':')[1] as LayoutDensity });
      return;
    }
    if (action.startsWith('tab-style:')) {
      updateLayout({ editorTabStyle: action.split(':')[1] as EditorTabStyle });
      return;
    }
    if (action.startsWith('file-icons:')) {
      updateLayout({ fileIconTheme: action.split(':')[1] as FileIconThemeId });
      return;
    }
    if (action.startsWith('menubar:')) {
      updateLayout({ menuBarVisibility: action.split(':')[1] as MenuBarVisibility });
      return;
    }
    if (action.startsWith('editor-actions-loc:')) {
      updateLayout({ editorActionsLocation: action.split(':')[1] as EditorActionsLocation });
      return;
    }
    if (action.startsWith('terminal-tabs-loc:')) {
      updateLayout({ terminalTabsLocation: action.split(':')[1] as TerminalTabsLocation });
      return;
    }
    if (action.startsWith('debug-loc:')) {
      updateLayout({ debugToolBarLocation: action.split(':')[1] as DebugToolBarLocation });
      return;
    }
    if (action.startsWith('notif-pos:')) {
      updateLayout({ notificationsPosition: action.split(':')[1] as NotificationsPosition });
      return;
    }
    if (action.startsWith('panel-pos:')) {
      const pos = action.split(':')[1] as PanelPosition;
      updateLayout({
        panelPosition: pos,
        panelVisible: true,
        ...((pos === 'left' || pos === 'right') && layout.panelAlignment !== 'center'
          ? { panelAlignment: 'center', panelMaximized: false }
          : {}),
      });
      return;
    }
    if (action.startsWith('panel-align:')) {
      const aln = action.split(':')[1] as PanelAlignment;
      updateLayout(resolvePanelAlignmentPatch(aln, layout.panelPosition, layout.panelMaximized));
      return;
    }
    if (action.startsWith('move-vc:')) {
      const [, vcId, destRegion] = action.split(':');
      moveViewContainerToRegion(vcId, destRegion as HostRegion);
      return;
    }
    if (action.startsWith('reset-vc-loc:')) {
      const vcId = action.split(':')[1];
      const target = containers.find((c) => c.id === vcId);
      if (target?.defaultRegion) {
        moveViewContainerToRegion(vcId, target.defaultRegion);
      }
      return;
    }
    if (action.startsWith('move-pane:')) {
      const [, paneId, destVcId] = action.split(':');
      moveViewPane(paneId, destVcId);
      const destVc = containers.find((c) => c.id === destVcId);
      if (destVc) {
        dispatchAction(`open-vc:${destVc.region}:${destVc.id}`);
      }
      return;
    }
    if (action.startsWith('reset-pane-loc:')) {
      const paneId = action.split(':')[1];
      const pane = panes.find((p) => p.id === paneId);
      if (pane?.defaultContainerId) {
        moveViewPane(paneId, pane.defaultContainerId);
      }
      return;
    }
    if (action.startsWith('copy-path:')) {
      const copied = action.slice('copy-path:'.length);
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        navigator.clipboard.writeText(copied).catch(() => undefined);
      }
      announcePolite(`Copied path ${copied}`);
      return;
    }
    if (action === 'toggle-accounts-icon') {
      window.dispatchEvent(new Event('vsc-toggle-accounts-icon'));
      return;
    }
    if (action === 'toggle-explorer-welcome') {
      pushToast('Use Views and More Actions in Explorer to toggle workspace folder state.');
      return;
    }
    if (action === 'create-tree-file') {
      promptCreateTreeItem('file');
      return;
    }
    if (action === 'create-tree-folder') {
      promptCreateTreeItem('folder');
      return;
    }
    if (action.startsWith('pulse:') || action.startsWith('group-progress:') || action === 'noop') {
      pushToast('Refreshed container view state.', 'info', 65);
      return;
    }
    if (action.startsWith('focus-part:')) {
      const targetPart = action.slice('focus-part:'.length) as WorkbenchPartId;
      setFocusedPart(targetPart);
      announcePolite(`Focused ${targetPart}`);
      return;
    }
    if (action.startsWith('open-vc:')) {
      const [, reg, vcId] = action.split(':');
      if (reg === 'sidebar') {
        setActiveSidebarVc(vcId);
        updateLayout({ sidebarVisible: true });
      } else if (reg === 'panel') {
        setActivePanelVc(vcId);
        updateLayout({ panelVisible: true });
      } else if (reg === 'auxbar') {
        setActiveAuxVc(vcId);
        updateLayout({ auxBarVisible: true });
      }
      return;
    }
    if (action.startsWith('ext-filter:')) {
      const filterTag = action.slice('ext-filter:'.length);
      setExtSearchQuery(filterTag);
      setActiveSidebarVc('vc-extensions');
      updateLayout({ sidebarVisible: true });
      return;
    }
    if (action.startsWith('toggle-pin-vc:')) {
      const id = action.split(':')[1];
      setContainers((prev) => {
        const target = prev.find((c) => c.id === id);
        if (!target) return prev;
        const regionPinnedCount = prev.filter((c) => c.region === target.region && c.pinned).length;
        if (target.region === 'sidebar' && !canUnpinActivityContainer(regionPinnedCount, target.pinned)) {
          return prev;
        }
        return prev.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c));
      });
      return;
    }
    if (action.startsWith('activitybar-loc:')) {
      const loc = action.split(':')[1] as ActivityBarLocation;
      updateLayout(
        resolveActivityBarLocationChange(
          layout.activityBarLocation,
          layout.lastVisibleActivityBarLocation,
          loc
        )
      );
      return;
    }
    if (action.startsWith('toggle-status-item:')) {
      const id = action.split(':')[1];
      setStatusEntries((prev) =>
        prev.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s))
      );
      return;
    }
    if (action.startsWith('toggle-pane:')) {
      const paneId = action.split(':')[1];
      setPanes((prev) => prev.map((p) => (p.id === paneId ? { ...p, expanded: !p.expanded } : p)));
      return;
    }
    if (action.startsWith('hide-region:')) {
      const reg = action.split(':')[1] as HostRegion;
      if (reg === 'sidebar') updateLayout({ sidebarVisible: false });
      if (reg === 'auxbar') updateLayout({ auxBarVisible: false, auxBarMaximized: false });
      if (reg === 'panel') {
        updateLayout({
          panelVisible: false,
          panelMaximized: false,
          ...(!layout.editorVisible ? { editorVisible: true } : {}),
        });
      }
      return;
    }
    if (action.startsWith('tab-close:')) {
      const [, gid, tid] = action.split(':');
      const leaf = allLeaves.find((g) => g.id === gid);
      const tab = leaf?.tabs.find((t) => t.id === tid);
      if (tab && !tab.pinned) handleRequestCloseTab(gid, tab);
      return;
    }
    if (action.startsWith('tab-close-others:')) {
      const [, gid, tid] = action.split(':');
      setEditorGrid((prev) =>
        updateLeafInGrid(prev, gid, (l) => ({
          ...l,
          tabs: l.tabs.filter((t) => t.id === tid || t.pinned),
          activeTabId: tid,
        }))
      );
      return;
    }
    if (action.startsWith('tab-close-right:')) {
      const [, gid, tid] = action.split(':');
      setEditorGrid((prev) =>
        updateLeafInGrid(prev, gid, (l) => {
          const idx = l.tabs.findIndex((t) => t.id === tid);
          const kept = idx === -1 ? l.tabs : l.tabs.filter((t, i) => i <= idx || t.pinned);
          return { ...l, tabs: kept, activeTabId: tid };
        })
      );
      return;
    }
    if (action.startsWith('tab-close-saved:')) {
      const [, gid] = action.split(':');
      setEditorGrid((prev) =>
        updateLeafInGrid(prev, gid, (l) => {
          const kept = l.tabs.filter((t) => t.dirty || t.pinned);
          return { ...l, tabs: kept, activeTabId: kept[0]?.id || null };
        })
      );
      return;
    }
    if (action.startsWith('tab-close-all:')) {
      const [, gid] = action.split(':');
      setEditorGrid((prev) =>
        updateLeafInGrid(prev, gid, (l) => {
          const kept = l.tabs.filter((t) => t.pinned);
          return { ...l, tabs: kept, activeTabId: kept[0]?.id || null };
        })
      );
      return;
    }
    if (action.startsWith('tab-keep:')) {
      const [, gid, tid] = action.split(':');
      setEditorGrid((prev) =>
        updateLeafInGrid(prev, gid, (l) => ({
          ...l,
          tabs: l.tabs.map((t) => (t.id === tid ? { ...t, preview: false } : t)),
        }))
      );
      return;
    }
    if (action.startsWith('tab-pin:')) {
      const [, gid, tid] = action.split(':');
      setEditorGrid((prev) =>
        updateLeafInGrid(prev, gid, (l) => ({
          ...l,
          tabs: l.tabs.map((t) => (t.id === tid ? { ...t, pinned: !t.pinned, preview: false } : t)),
        }))
      );
      return;
    }
    if (action.startsWith('tab-dirty:')) {
      const [, gid, tid] = action.split(':');
      setEditorGrid((prev) =>
        updateLeafInGrid(prev, gid, (l) => ({
          ...l,
          tabs: l.tabs.map((t) => (t.id === tid ? { ...t, dirty: !t.dirty, preview: false } : t)),
        }))
      );
      return;
    }
    if (action.startsWith('group-split:')) {
      const [, gid, dir] = action.split(':');
      handleSplitGroup(gid, dir as 'right' | 'down');
      return;
    }
    if (action.startsWith('goto-line:')) {
      const ln = action.split(':')[1];
      setStatusEntries((prev) =>
        prev.map((s) => (s.id === 'st-cursor' ? { ...s, text: `Ln ${ln}, Col 1` } : s))
      );
      return;
    }
    if (action.startsWith('open-file:') || action.startsWith('open-file-side:')) {
      const isSide = action.startsWith('open-file-side:');
      const nodeId = action.split(':')[1];
      const hit = findTreeNodeWithPath(nodeId, treeNodes);
      if (hit) {
        if (isSide) {
          handleSplitGroup(activeGroupId, 'right', {
            id: `tab-${hit.node.id}-${Date.now()}`,
            resourceId: hit.node.id,
            title: hit.node.name,
            breadcrumbs: hit.crumbs,
            icon: hit.node.icon || 'file-code',
            preview: false,
            pinned: false,
            dirty: false,
            slotKind: 'container-slot',
          });
        } else {
          openFileInGroup(hit.node, true);
        }
      }
      return;
    }
    if (action.startsWith('tree-')) {
      const [cmd, nodeId] = action.split(':');
      if (cmd === 'tree-delete') deleteTreeNode(nodeId);
      else dispatchAction(`${cmd === 'tree-side' ? 'open-file-side' : 'open-file'}:${nodeId}`);
      return;
    }

    switch (action) {
      case 'new-aux-window':
        spawnAuxWindow(activeGroupId, activeEditorTab?.id, false);
        break;
      case 'toggle-agents-window':
        updateLayout({
          shellMode: layout.shellMode === 'agents' ? 'ide' : 'agents',
          ...(layout.desktopPlatform === 'web' ? { desktopPlatform: 'windows', theme: 'dark-2026', menuBarVisibility: 'classic' } : {}),
        });
        break;
      case 'toggle-always-on-top':
        updateLayout({ windowAlwaysOnTop: !layout.windowAlwaysOnTop });
        break;
      case 'toggle-frosted-glass':
        updateLayout({ frostedGlassEnabled: !layout.frostedGlassEnabled });
        break;
      case 'minimize-window':
        pushToast('Desktop Electron BrowserWindow minimize IPC (vscode:minimizeWindow) triggered.');
        break;
      case 'toggle-maximize-window':
        updateLayout({ windowMaximized: !layout.windowMaximized });
        break;
      case 'request-window-close':
        handleRequestWindowClose();
        break;
      case 'new-tab': {
        const num = untitledCounterRef.current++;
        const newTab: EditorTab = {
          id: `tab-untitled-${Date.now()}`,
          resourceId: `untitled-${num}`,
          title: `Untitled-${num}`,
          breadcrumbs: [`Untitled-${num}`],
          icon: 'file',
          preview: false,
          pinned: false,
          dirty: true,
          slotKind: 'container-slot',
        };
        if (!layout.editorVisible) {
          updateLayout({ editorVisible: true });
        }
        setEditorGrid((prev) =>
          updateLeafInGrid(prev, activeGroupId, (l) => ({
            ...l,
            tabs: insertTabWithPositioning(l.tabs, newTab, l.activeTabId, layout.openPositioning),
            activeTabId: newTab.id,
          }))
        );
        break;
      }
      case 'reopen-closed-tab': {
        const [mostRecent, ...rest] = closedTabsStack;
        if (mostRecent) {
          setClosedTabsStack(rest);
          const reopened: EditorTab = { ...mostRecent, id: `${mostRecent.id}-reopen-${Date.now()}` };
          setEditorGrid((prev) =>
            updateLeafInGrid(prev, activeGroupId, (l) => ({
              ...l,
              tabs: insertTabWithPositioning(l.tabs, reopened, l.activeTabId, layout.openPositioning),
              activeTabId: reopened.id,
            }))
          );
          recordNavigation(activeGroupId, reopened.id);
        } else {
          pushToast('No recently closed editors to reopen.', 'info');
        }
        break;
      }
      case 'open-controls-tab':
        if (layout.shellMode === 'agents') {
          updateLayout({ shellMode: 'ide', auxBarVisible: true });
        } else {
          updateLayout({ auxBarVisible: true });
        }
        setContainers((prev) =>
          prev.map((c) => (c.id === 'aux-controls' ? { ...c, pinned: true } : c))
        );
        setActiveAuxVc('aux-controls');
        break;
      case 'focus-explorer':
        updateLayout({ sidebarVisible: true });
        setActiveSidebarVc('vc-explorer');
        break;
      case 'focus-search':
        updateLayout({ sidebarVisible: true });
        setActiveSidebarVc('vc-search');
        break;
      case 'focus-scm':
        updateLayout({ sidebarVisible: true });
        setActiveSidebarVc('vc-scm');
        break;
      case 'focus-debug':
        updateLayout({ sidebarVisible: true });
        setActiveSidebarVc('vc-debug');
        break;
      case 'focus-extensions':
        updateLayout({ sidebarVisible: true });
        setActiveSidebarVc('vc-extensions');
        break;
      case 'toggle-debug-toolbar':
        setFloatingDebugBar((v) => !v);
        break;
      case 'toggle-activitybar-compact':
        updateLayout(resolveToggleActivityBarCompact(layout.activityBarCompact));
        break;
      case 'toggle-activitybar-labels':
        updateLayout(resolveToggleActivityBarLabels(layout.activityBarLabels));
        break;
      case 'toggle-activitybar-visibility':
        updateLayout(
          resolveToggleActivityBarVisibility(
            layout.activityBarLocation,
            layout.lastVisibleActivityBarLocation
          )
        );
        break;
      case 'toggle-editor-area':
        updateLayout(resolveToggleEditorVisibility(layout.editorVisible, layout.panelVisible));
        break;
      case 'toggle-layout-controls':
        updateLayout({ layoutControlEnabled: !layout.layoutControlEnabled });
        break;
      case 'toggle-chat-control':
        updateLayout({ chatAgentsControlVisible: !layout.chatAgentsControlVisible });
        break;
      case 'toggle-titlebar-notifications':
        updateLayout({ notificationsShowInTitleBar: !layout.notificationsShowInTitleBar });
        break;
      case 'increase-view-size':
        resizeFocusedPartByStep(CODEOSS_MECHANICS.keyboardPartResizeStepPx);
        break;
      case 'decrease-view-size':
        resizeFocusedPartByStep(-CODEOSS_MECHANICS.keyboardPartResizeStepPx);
        break;
      case 'zoom-in':
        updateLayout({ zoomLevel: clampZoomLevel(layout.zoomLevel + 1) });
        break;
      case 'zoom-out':
        updateLayout({ zoomLevel: clampZoomLevel(layout.zoomLevel - 1) });
        break;
      case 'zoom-reset':
        updateLayout({ zoomLevel: 0 });
        break;
      case 'focus-next-part': {
        const nextPart = cycleWorkbenchPartFocus(
          focusedPart || 'workbench.parts.editor',
          1,
          visiblePartsOrder
        );
        setFocusedPart(nextPart);
        announcePolite(`Focused ${nextPart}`);
        break;
      }
      case 'close-active-tab':
        if (activeEditorTab && focusedLeaf && !activeEditorTab.pinned) {
          handleRequestCloseTab(focusedLeaf.id, activeEditorTab);
        }
        break;
      case 'split-right':
        handleSplitGroup(activeGroupId, 'right');
        break;
      case 'split-down':
        handleSplitGroup(activeGroupId, 'down');
        break;
      case 'split-left':
        handleSplitGroup(activeGroupId, 'left');
        break;
      case 'split-up':
        handleSplitGroup(activeGroupId, 'up');
        break;
      case 'reset-single-group':
        if (focusedLeaf) setEditorGrid(focusedLeaf);
        break;
      case 'quick-commands':
        setQuickPrefix('>');
        setQuickOpen(true);
        break;
      case 'quick-files':
        setQuickPrefix('');
        setQuickOpen(true);
        break;
      case 'quick-views':
        setQuickPrefix('view ');
        setQuickOpen(true);
        break;
      case 'quick-symbols':
        setQuickPrefix('@');
        setQuickOpen(true);
        break;
      case 'quick-ws-symbols':
        setQuickPrefix('#');
        setQuickOpen(true);
        break;
      case 'quick-line':
        setQuickPrefix(':');
        setQuickOpen(true);
        break;
      case 'quick-themes':
        setQuickPrefix('theme:');
        setQuickOpen(true);
        break;
      case 'open-customize-layout':
        setCustomizeOpen(true);
        break;
      case 'tree-find':
        updateLayout({ sidebarVisible: true });
        setActiveSidebarVc('vc-explorer');
        setTreeFindOpen(true);
        break;
      case 'toggle-compact-folders':
        updateLayout({ compactFolders: !layout.compactFolders });
        break;
      case 'toggle-tree-sticky':
        updateLayout({ treeStickyScroll: !layout.treeStickyScroll });
        break;
      case 'toggle-zen':
        updateLayout({
          zenMode: !layout.zenMode,
          centeredEditorLayout: !layout.zenMode ? true : layout.centeredEditorLayout,
        });
        break;
      case 'toggle-centered':
        updateLayout({ centeredEditorLayout: !layout.centeredEditorLayout });
        break;
      case 'toggle-sidebar':
        updateLayout({ sidebarVisible: !layout.sidebarVisible });
        break;
      case 'toggle-auxbar':
        updateLayout({ auxBarVisible: !layout.auxBarVisible });
        break;
      case 'toggle-panel':
        if (layout.panelVisible && !layout.editorVisible) {
          updateLayout({ panelVisible: false, panelMaximized: false, editorVisible: true });
        } else {
          updateLayout({ panelVisible: !layout.panelVisible, panelMaximized: false });
        }
        break;
      case 'toggle-statusbar':
        updateLayout({ statusBarVisible: !layout.statusBarVisible });
        break;
      case 'toggle-banner':
        updateLayout({ bannerVisible: !layout.bannerVisible });
        break;
      case 'toggle-command-center':
        updateLayout({ commandCenterVisible: !layout.commandCenterVisible });
        break;
      case 'toggle-uic-ids':
        updateLayout({ showUicIds: !layout.showUicIds });
        break;
      case 'flip-sidebar-side':
        updateLayout({ sidebarSide: layout.sidebarSide === 'left' ? 'right' : 'left' });
        break;
      case 'focus-terminal':
        updateLayout({ panelVisible: true });
        setActivePanelVc('panel-terminal');
        break;
      case 'toggle-problems':
        updateLayout({ panelVisible: true });
        setActivePanelVc('panel-problems');
        break;
      case 'maximize-panel': {
        if (layout.panelMaximized) {
          updateLayout({ panelMaximized: false });
        } else {
          const check = canMaximizePanel(layout.panelPosition, layout.panelAlignment);
          if (!check.allowed && check.reason) {
            pushToast(check.reason, 'warning');
          } else {
            updateLayout({ panelVisible: true, panelMaximized: true });
          }
        }
        break;
      }
      case 'sync-pulse':
        setSyncSpinning(true);
        window.setTimeout(() => setSyncSpinning(false), 1100);
        break;
      case 'push-progress-toast':
        pushToast('Synchronizing Desktop 1.150.0 workspace & extension host metadata...', 'info', 'infinite');
        break;
      case 'push-sync-toast':
        pushToast('Settings Sync state verified for Code - OSS Desktop 1.150.0.', 'info');
        break;
      case 'dialog-save':
        setDialog({
          severity: 'warning',
          title: `Do you want to save the changes you made to ${activeEditorTab?.title || 'desktop.main.ts'}?`,
          detail: "Your changes will be lost if you don't save them.",
          checkboxLabel: 'Remember my choice for this workspace',
          buttons: [
            { label: 'Save', primary: true, action: 'close-dialog' },
            { label: "Don't Save", action: 'close-dialog' },
            { label: 'Cancel', action: 'close-dialog' },
          ],
        });
        break;
      case 'dialog-info':
        setDialog({
          severity: 'info',
          title: 'Code - OSS Desktop 1.150.0 Workbench Shell (Craft Anything + REA Verified)',
          detail:
            'Strictly aligned with microsoft/vscode@1.150.0 Desktop (Dark 2026 default, 138px Win/Linux & 70px macOS window controls, classic menu bar, frostedGlass.css blur, Auxiliary Editor Windows, and 1.150.0 Desktop Agents Window) plus live Web vscode.dev and CodeOSS-UIUX-Cores.xml, while leaving div.editor-container > div strictly empty.',
          buttons: [{ label: 'OK', primary: true, action: 'close-dialog' }],
        });
        break;
      case 'nav-back':
        if (navIndex > 0) {
          const target = navHistory[navIndex - 1];
          setNavIndex(navIndex - 1);
          setActiveGroupId(target.groupId);
          setEditorGrid((prev) =>
            updateLeafInGrid(prev, target.groupId, (l) => ({ ...l, activeTabId: target.tabId }))
          );
        }
        break;
      case 'nav-forward':
        if (navIndex < navHistory.length - 1) {
          const target = navHistory[navIndex + 1];
          setNavIndex(navIndex + 1);
          setActiveGroupId(target.groupId);
          setEditorGrid((prev) =>
            updateLeafInGrid(prev, target.groupId, (l) => ({ ...l, activeTabId: target.tabId }))
          );
        }
        break;
      default:
        break;
    }
  };

  const quickFileEntries = useMemo<QuickPickEntry[]>(() => {
    const out: QuickPickEntry[] = [];
    const walk = (list: TreeNodeItem[], dirPath: string) => {
      for (const n of list) {
        if (n.type === 'file') {
          out.push({
            id: `qf-${n.id}`,
            label: n.name,
            description: dirPath || undefined,
            icon: n.icon || 'file-code',
            action: `open-file:${n.id}`,
            buttons: [
              {
                icon: 'split-horizontal',
                tooltip: 'Open to the Side',
                action: `open-file-side:${n.id}`,
              },
            ],
          });
        } else if (n.children) {
          walk(n.children, dirPath ? `${dirPath}/${n.name}` : n.name);
        }
      }
    };
    walk(treeNodes, '');
    return out;
  }, [treeNodes]);

  const quickCommandEntries = useMemo<QuickPickEntry[]>(
    () => [
      { id: 'qc-agents-win', label: 'Sessions: Toggle Desktop Agents Window (1.150.0)', icon: 'sparkle', action: 'toggle-agents-window' },
      { id: 'qc-aux-win', label: 'View: Move Editor into New Auxiliary Window', shortcut: ['Ctrl+K', 'O'], icon: 'empty-window', action: 'new-aux-window' },
      { id: 'qc-plat-win', label: 'Desktop Target: Switch to Windows 1.150.0 Frame (Dark 2026)', icon: 'device-desktop', action: 'platform:windows' },
      { id: 'qc-plat-mac', label: 'Desktop Target: Switch to macOS 1.150.0 Frame (Traffic Lights)', icon: 'device-desktop', action: 'platform:mac' },
      { id: 'qc-plat-lnx', label: 'Desktop Target: Switch to Linux 1.150.0 Frame', icon: 'device-desktop', action: 'platform:linux' },
      { id: 'qc-plat-web', label: 'Web Target: Switch to vscode.dev Frame (Light 2026, Compact Menu)', icon: 'globe', action: 'platform:web' },
      { id: 'qc-aot', label: 'Window: Toggle Always on Top (Desktop UXB-WIN-004)', icon: 'pin', action: 'toggle-always-on-top' },
      { id: 'qc-frost', label: 'Appearance: Toggle Frosted Glass Overlays (frostedGlass.css)', icon: 'sparkle', action: 'toggle-frosted-glass' },
      { id: 'qc-layout', label: 'View: Customize Layout...', icon: 'layout', action: 'open-customize-layout' },
      { id: 'qc-theme', label: 'Preferences: Color Theme', shortcut: ['Ctrl+K', 'Ctrl+T'], icon: 'symbol-color', action: 'prefix:theme:' },
      { id: 'qc-seti', label: 'Preferences: File Icon Theme (Seti)', icon: 'file-media', action: 'file-icons:vs-seti' },
      { id: 'qc-min', label: 'Preferences: File Icon Theme (Minimal)', icon: 'folder', action: 'file-icons:vs-minimal' },
      { id: 'qc-d-def', label: 'View: Set Layout Density to Default (Floating Cards)', action: 'density:default' },
      { id: 'qc-d-cmp', label: 'View: Set Layout Density to Compact (Joined Seams)', action: 'density:compact' },
      { id: 'qc-mb-cmp', label: 'View: Set Menu Bar to Compact (vscode.dev Default)', action: 'menubar:compact' },
      { id: 'qc-mb-cls', label: 'View: Set Menu Bar to Classic (Desktop Default)', action: 'menubar:classic' },
      { id: 'qc-ab-cmp', label: 'View: Toggle Compact Activity Bar Icons', icon: 'layout-sidebar-left', action: 'toggle-activitybar-compact' },
      { id: 'qc-ab-lbl', label: 'View: Toggle Activity Bar Labels', icon: 'layout-sidebar-left', action: 'toggle-activitybar-labels' },
      { id: 'qc-ab-vis', label: 'View: Toggle Activity Bar Visibility', action: 'toggle-activitybar-visibility' },
      { id: 'qc-ed-vis', label: 'View: Toggle Editor Area Visibility', action: 'toggle-editor-area' },
      { id: 'qc-inc-sz', label: 'View: Increase Current View Size (+60px)', action: 'increase-view-size' },
      { id: 'qc-dec-sz', label: 'View: Decrease Current View Size (-60px)', action: 'decrease-view-size' },
      { id: 'qc-t-con', label: 'View: Use Connected Editor Tabs', action: 'tab-style:connected' },
      { id: 'qc-t-pil', label: 'View: Use Pill Editor Tabs', action: 'tab-style:pill' },
      { id: 'qc-views', label: 'View: Open View...', icon: 'window', action: 'prefix:view ' },
      { id: 'qc-reopen', label: 'View: Reopen Closed Editor', shortcut: ['Ctrl+Shift', 'T'], icon: 'history', action: 'reopen-closed-tab' },
      { id: 'qc-sr', label: 'View: Split Editor Right', shortcut: ['Ctrl', '\\'], icon: 'split-horizontal', action: 'split-right' },
      { id: 'qc-sd', label: 'View: Split Editor Down', icon: 'split-vertical', action: 'split-down' },
      { id: 'qc-sb', label: 'View: Toggle Primary Side Bar', shortcut: ['Ctrl', 'B'], icon: 'toggle-sidebar', action: 'toggle-sidebar' },
      { id: 'qc-aux', label: 'View: Toggle Secondary Side Bar', shortcut: ['Ctrl+Alt', 'B'], action: 'toggle-auxbar' },
      { id: 'qc-pnl', label: 'View: Toggle Panel', shortcut: ['Ctrl', 'J'], action: 'toggle-panel' },
      { id: 'qc-pnl-max', label: 'View: Toggle Maximized Panel', action: 'maximize-panel' },
      { id: 'qc-trm', label: 'Terminal: Focus on Terminal View', shortcut: ['Ctrl', '`'], icon: 'terminal', action: 'focus-terminal' },
      { id: 'qc-prb', label: 'View: Focus Problems (Errors, Warnings)', shortcut: ['Ctrl+Shift', 'M'], icon: 'warning', action: 'toggle-problems' },
      { id: 'qc-src', label: 'View: Show Search', shortcut: ['Ctrl+Shift', 'F'], icon: 'search', action: 'focus-search' },
      { id: 'qc-scm', label: 'View: Show Source Control', shortcut: ['Ctrl+Shift', 'G'], icon: 'source-control', action: 'focus-scm' },
      { id: 'qc-dbg', label: 'Debug: Start / Toggle Debug Toolbar', shortcut: ['F5'], icon: 'debug-alt', action: 'toggle-debug-toolbar' },
      { id: 'qc-f6', label: 'View: Focus Next Part', shortcut: ['F6'], action: 'focus-next-part' },
      { id: 'qc-side', label: 'View: Toggle Primary Side Bar Position', action: 'flip-sidebar-side' },
      { id: 'qc-cent', label: 'View: Toggle Centered Layout', action: 'toggle-centered' },
      { id: 'qc-zen', label: 'View: Toggle Zen Mode', shortcut: ['Ctrl+K', 'Z'], action: 'toggle-zen' },
      { id: 'qc-uic', label: 'Developer: Toggle UIC-XXX-NNN Container Badges', action: 'toggle-uic-ids' },
      { id: 'qc-ctl', label: 'Developer: Open Desktop 1.150.0 (Craft Anything + REA) Dossier', icon: 'inspect', action: 'open-controls-tab' },
      { id: 'qc-dlg', label: 'Developer: Show Save Confirmation Modal', action: 'dialog-save' },
      { id: 'qc-tst', label: 'Developer: Show Progress Notification Toast', action: 'push-progress-toast' },
    ],
    []
  );

  const effectiveThemeId = previewTheme || layout.theme;
  const themeMeta = VSCODE_THEMES[effectiveThemeId];
  const themeTokens = themeMeta.tokens;
  const sizeTokens = useMemo(
    () =>
      resolveWorkbenchSizeTokens(
        {
          panelsCornerRadius: layout.panelsCornerRadius,
          panelsSpacing: layout.panelsSpacing,
        },
        isCompactDensity
      ),
    [layout.panelsCornerRadius, layout.panelsSpacing, isCompactDensity]
  );

  const showRestoredWindowFrame = isDesktop && !layout.windowMaximized && !layout.zenMode;

  // UXB-SHL-001, desktop.main.ts & ModernUIContribution: Exact root `.monaco-workbench` layout, OS, & frosted-glass classes
  const rootClassNames = [
    'monaco-workbench modern-ui floating-panels modern-ui-tabs modern-ui-notifications-dialogs flex flex-col overflow-hidden',
    showRestoredWindowFrame ? 'w-[calc(100%-16px)] h-[calc(100vh-16px)] m-2 rounded-[8px] border shadow-2xl' : 'w-full h-screen',
    isDesktop ? layout.desktopPlatform : 'web',
    layout.frostedGlassEnabled ? 'modern-ui-frosted-glass' : '',
    layout.windowMaximized ? 'maximized' : 'border',
    themeMeta.uiTheme,
    layout.editorTabStyle === 'connected' ? 'modern-ui-connected-editor-tabs' : '',
    isCompactDensity ? 'modern-ui-compact' : '',
    `panel-position-${layout.panelPosition}`,
    `panel-alignment-${layout.panelAlignment}`,
    !effectiveSidebarVis ? 'nosidebar' : '',
    !effectiveEditorVis ? 'nomaineditorarea' : '',
    !effectivePanelVis ? 'nopanel' : '',
    !effectiveAuxVis ? 'noauxiliarybar' : '',
    layout.activityBarLocation === 'hidden' || layout.zenMode || layout.shellMode === 'agents'
      ? 'noactivitybar'
      : '',
    !effectiveStatusVis || layout.shellMode === 'agents' ? 'nostatusbar' : '',
    layout.zenMode ? 'fullscreen' : '',
    dialog ? 'modal-dialog-visible' : '',
    contextMenu ? 'context-menu-visible' : '',
    layout.fileIconTheme !== 'none' ? 'show-file-icons' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const zoomScaleStyle: React.CSSProperties =
    layout.zoomLevel !== 0
      ? { zoom: Math.pow(CODEOSS_MECHANICS.zoomFactorPerLevel, layout.zoomLevel) }
      : {};

  // Only the visible family renders; the others mount when their Activity Bar entry is chosen.
  const customContainerSlots = extProps.customSidebarContainers
    ? Object.fromEntries(
        extProps.customSidebarContainers.filter((c) => c.id === activeSidebarVc).map((c) => [c.id, c.render()])
      )
    : undefined;

  const sharedPaneProps = {
    customExplorerSlot: extProps.customExplorerSlot,
    customAuxSlot: extProps.customAuxSlot,
    customPanelSlot: extProps.customPanelSlot,
    customContainerSlots: customContainerSlots,
    customPaneSlots: extProps.customPaneSlots,
    layout: { ...layout, theme: effectiveThemeId },
    panes,
    showUicIds: layout.showUicIds,
    activeFileName: activeEditorTab?.title || 'desktop.main.ts',
    activeTabId: activeEditorTab?.id || null,
    extSearchQuery,
    onExtSearchChange: setExtSearchQuery,
    floatingDebugBar,
    onToggleFloatingDebugBar: () => setFloatingDebugBar((v) => !v),
    treeNodes,
    compactFolders: layout.compactFolders,
    treeStickyScroll: layout.treeStickyScroll,
    treeFindOpen,
    allOpenTabs,
    onReorderContainers: reorderViewContainers,
    onTogglePaneExpanded: (paneId: string) =>
      setPanes((prev) => prev.map((p) => (p.id === paneId ? { ...p, expanded: !p.expanded } : p))),
    onResizeAdjacentPanes: (upperId: string, lowerId: string, deltaPx: number) =>
      setPanes((prev) =>
        prev.map((p) => {
          if (p.id === upperId) return { ...p, sizeWeight: Math.max(10, p.sizeWeight + deltaPx * 0.25) };
          if (p.id === lowerId) return { ...p, sizeWeight: Math.max(10, p.sizeWeight - deltaPx * 0.25) };
          return p;
        })
      ),
    onResetPaneWeights: (cid: string) =>
      setPanes((prev) =>
        prev.map((p) => (p.containerId === cid ? { ...p, sizeWeight: CODEOSS_MECHANICS.paneDefaultWeight } : p))
      ),
    onMoveViewPane: moveViewPane,
    onToggleTreeFind: setTreeFindOpen,
    onToggleFolder: toggleFolder,
    onCollapseAllFolders: collapseAllFolders,
    onCreateTreeItem: promptCreateTreeItem,
    onOpenTreeFile: (node: TreeNodeItem, keep: boolean) => openFileInGroup(node, keep),
    onOpenVirtualFile: openVirtualFileById,
    onRenameTreeNode: renameTreeNode,
    onDeleteTreeNode: deleteTreeNode,
    onFocusOpenTab: (gid: string, tid: string) => {
      setActiveGroupId(gid);
      setEditorGrid((prev) => updateLeafInGrid(prev, gid, (l) => ({ ...l, activeTabId: tid })));
      recordNavigation(gid, tid);
    },
    onCloseOpenTab: (gid: string, tid: string) => {
      const g = allLeaves.find((x) => x.id === gid);
      const t = g?.tabs.find((x) => x.id === tid);
      if (t) handleRequestCloseTab(gid, t);
    },
    onTriggerToast: (msg: string) => pushToast(msg),
    onContextMenu: setContextMenu,
  };

  const interCardGapPx = isCompactDensity ? 0 : layout.panelsSpacing;
  const auxSide = layout.sidebarSide === 'left' ? 'right' : 'left';

  const activityRailNode = hasSideActivityRail && (
    <ActivitybarPart
      containers={containers.filter((c) => c.region === 'sidebar')}
      activeContainerId={activeSidebarVc}
      layout={{ ...layout, theme: effectiveThemeId, sidebarVisible: effectiveSidebarVis }}
      canGoBack={navIndex > 0}
      canGoForward={navIndex < navHistory.length - 1}
      debuggingActive={floatingDebugBar}
      partFocused={focusedPart === 'workbench.parts.activitybar'}
      onSelectContainer={(id) => {
        if (id === activeSidebarVc && layout.sidebarVisible) {
          if (layout.activityBarClickBehavior === 'toggle') {
            updateLayout({ sidebarVisible: false });
          } else {
            setFocusedPart('workbench.parts.sidebar');
          }
        } else {
          setActiveSidebarVc(id);
          updateLayout({ sidebarVisible: true });
        }
      }}
      onReorderContainers={reorderViewContainers}
      onContextMenu={setContextMenu}
      onHoverEnter={requestHover}
      onHoverLeave={dismissHover}
    />
  );

  // `floatingPanels.css` lines 69..86: Primary Side Bar drops facing border & corner radius where attached to ActivityBar
  const primaryR = 'var(--gui3-wb-primarySideBar-cornerRadius, var(--gui3-wb-cornerRadius-large, 8px))';
  const primarySidebarRadiusStyle: React.CSSProperties = isCompactDensity
    ? { borderRadius: 0 }
    : hasSideActivityRail
    ? layout.sidebarSide === 'left'
      ? { borderTopLeftRadius: 0, borderBottomLeftRadius: 0, borderTopRightRadius: primaryR, borderBottomRightRadius: primaryR }
      : { borderTopLeftRadius: primaryR, borderBottomLeftRadius: primaryR, borderTopRightRadius: 0, borderBottomRightRadius: 0 }
    : { borderRadius: primaryR };

  const primarySidebarBorderClass = isCompactDensity
    ? layout.sidebarSide === 'left'
      ? 'border-r'
      : 'border-l'
    : hasSideActivityRail
    ? layout.sidebarSide === 'left'
      ? 'border-t border-b border-r'
      : 'border-t border-b border-l'
    : 'border';

  const primarySidebarNode = effectiveSidebarVis && !layout.auxBarMaximized && (
    <aside
      id="workbench.parts.sidebar"
      role="complementary"
      aria-label="Primary Side Bar"
      style={{
        width: `${layout.sidebarWidth}px`,
        borderColor: 'var(--gui3-wb-modernSideBar-border, var(--gui3-wb-surface-border, var(--gui3-wb-sideBar-border)))',
        ...primarySidebarRadiusStyle,
      }}
      className={`part sidebar ${layout.sidebarSide} flex flex-col shrink-0 overflow-hidden ${primarySidebarBorderClass} ${
        focusedPart === 'workbench.parts.sidebar' ? 'monaco-part-focused' : ''
      }`}
    >
      <PaneCompositePart
        region="sidebar"
        containers={containers.filter((c) => c.region === 'sidebar')}
        activeContainerId={activeSidebarVc}
        showTopCompositeIcons={layout.activityBarLocation === 'top'}
        showBottomCompositeIcons={layout.activityBarLocation === 'bottom'}
        isPanelHorizontalStrip={false}
        onSelectContainer={setActiveSidebarVc}
        onCloseRegion={() => updateLayout({ sidebarVisible: false })}
        {...sharedPaneProps}
      />
    </aside>
  );

  const sidebarSashNode = !layout.zenMode && !layout.auxBarMaximized && (effectiveSidebarVis || hasSideActivityRail) && (
    <Sash
      orientation="vertical"
      gapPx={interCardGapPx}
      showGripper={!isCompactDensity && effectiveSidebarVis}
      onDragStart={() => {
        sidebarDragOriginRef.current = {
          width: layout.sidebarVisible ? layout.sidebarWidth : 0,
          visible: layout.sidebarVisible,
        };
      }}
      onDragDelta={(dx) => {
        const signed = layout.sidebarSide === 'left' ? dx : -dx;
        const raw = sidebarDragOriginRef.current.width + signed;
        const snapped = computeSashSnap(raw, CODEOSS_MECHANICS.sidebarMinimumWidthPx, 540);
        updateLayout({
          sidebarVisible: snapped.visible,
          ...(snapped.visible ? { sidebarWidth: snapped.sizePx } : {}),
        });
      }}
      onReset={() => updateLayout({ sidebarVisible: true, sidebarWidth: 260 })}
    />
  );

  const auxBarNode = effectiveAuxVis && (
    <aside
      id="workbench.parts.auxiliarybar"
      role="complementary"
      aria-label="Secondary Side Bar"
      style={{
        width: layout.auxBarMaximized ? '100%' : `${layout.auxBarWidth}px`,
        borderColor: 'var(--gui3-wb-modernSideBar-border, var(--gui3-wb-surface-border, var(--gui3-wb-sideBar-border)))',
        borderRadius: isCompactDensity
          ? 0
          : 'var(--gui3-wb-secondarySideBar-cornerRadius, var(--gui3-wb-cornerRadius-large, 8px))',
      }}
      className={`part auxiliarybar ${auxSide} flex flex-col shrink-0 overflow-hidden ${
        isCompactDensity ? (auxSide === 'right' ? 'border-l' : 'border-r') : 'border'
      } ${focusedPart === 'workbench.parts.auxiliarybar' ? 'monaco-part-focused' : ''}`}
    >
      <PaneCompositePart
        region="auxbar"
        containers={containers.filter((c) => c.region === 'auxbar')}
        activeContainerId={activeAuxVc}
        showTopCompositeIcons={false}
        isPanelHorizontalStrip={false}
        maximized={layout.auxBarMaximized}
        onSelectContainer={setActiveAuxVc}
        onToggleMaximize={() => updateLayout({ auxBarMaximized: !layout.auxBarMaximized })}
        onCloseRegion={() => updateLayout({ auxBarVisible: false, auxBarMaximized: false })}
        {...sharedPaneProps}
      />
    </aside>
  );

  const auxSashNode = effectiveAuxVis && !layout.auxBarMaximized && (
    <Sash
      orientation="vertical"
      gapPx={interCardGapPx}
      showGripper={!isCompactDensity}
      onDragStart={() => {
        auxDragOriginRef.current = { width: layout.auxBarWidth, visible: layout.auxBarVisible };
      }}
      onDragDelta={(dx) => {
        const signed = layout.sidebarSide === 'left' ? -dx : dx;
        const raw = auxDragOriginRef.current.width + signed;
        const snapped = computeSashSnap(raw, CODEOSS_MECHANICS.auxBarMinimumWidthPx, 540);
        updateLayout({
          auxBarVisible: snapped.visible,
          ...(snapped.visible ? { auxBarWidth: snapped.sizePx } : {}),
        });
      }}
      onReset={() => updateLayout({ auxBarVisible: true, auxBarWidth: 300 })}
    />
  );

  const isHorizontalPanel = layout.panelPosition === 'bottom' || layout.panelPosition === 'top';
  const panelFillsEditor = layout.panelMaximized || !layout.editorVisible;

  const panelNode = effectivePanelVis && !layout.auxBarMaximized && (
    <section
      id="workbench.parts.panel"
      role="complementary"
      aria-label="Panel"
      style={{
        [isHorizontalPanel ? 'height' : 'width']: panelFillsEditor
          ? '100%'
          : `${layout.panelSize}px`,
        borderColor: 'var(--gui3-wb-modernPanel-border, var(--gui3-wb-surface-border, var(--gui3-wb-panel-border)))',
        borderRadius: isCompactDensity
          ? 0
          : 'var(--gui3-wb-toolsPanel-cornerRadius, var(--gui3-wb-cornerRadius-large, 8px))',
      }}
      className={`part panel ${layout.panelPosition} ${
        panelFillsEditor ? 'flex-1' : 'shrink-0'
      } flex flex-col overflow-hidden ${
        isCompactDensity
          ? layout.panelPosition === 'bottom'
            ? 'border-t'
            : layout.panelPosition === 'top'
            ? 'border-b'
            : layout.panelPosition === 'left'
            ? 'border-r'
            : 'border-l'
          : 'border'
      } ${focusedPart === 'workbench.parts.panel' ? 'monaco-part-focused' : ''}`}
    >
      <PaneCompositePart
        region="panel"
        containers={containers.filter((c) => c.region === 'panel')}
        activeContainerId={activePanelVc}
        showTopCompositeIcons={false}
        isPanelHorizontalStrip
        maximized={layout.panelMaximized}
        onSelectContainer={setActivePanelVc}
        onToggleMaximize={() => dispatchAction('maximize-panel')}
        onCloseRegion={() => dispatchAction('hide-region:panel')}
        {...sharedPaneProps}
      />
    </section>
  );

  const panelSashNode = effectivePanelVis && !panelFillsEditor && !layout.auxBarMaximized && (
    <Sash
      orientation={isHorizontalPanel ? 'horizontal' : 'vertical'}
      gapPx={interCardGapPx}
      showGripper={!isCompactDensity}
      onDragStart={() => {
        panelDragOriginRef.current = { size: layout.panelSize, visible: layout.panelVisible };
      }}
      onDragDelta={(delta) => {
        const signed =
          layout.panelPosition === 'bottom' || layout.panelPosition === 'right' ? -delta : delta;
        const raw = panelDragOriginRef.current.size + signed;
        const minPanel = isHorizontalPanel
          ? CODEOSS_MECHANICS.panelMinimumHeightPx
          : CODEOSS_MECHANICS.panelMinimumWidthPx;
        const snapped = computeSashSnap(raw, minPanel, 520);
        updateLayout({
          panelVisible: snapped.visible,
          ...(snapped.visible ? { panelSize: snapped.sizePx } : {}),
        });
      }}
      onReset={() =>
        updateLayout({
          panelVisible: true,
          panelSize: isHorizontalPanel ? 248 : 300,
        })
      }
    />
  );

  const editorIsOuterLeft =
    (layout.sidebarSide === 'left'
      ? !effectiveSidebarVis && !hasSideActivityRail
      : !effectiveAuxVis) &&
    !(effectivePanelVis && layout.panelPosition === 'left');

  const editorNode = effectiveEditorVis && (
    <EditorPart
      renderEditorSlot={extProps.renderEditorSlot}
      grid={editorGrid}
      activeGroupId={activeGroupId}
      layout={{ ...layout, theme: effectiveThemeId }}
      isOuterLeft={editorIsOuterLeft}
      treeNodes={treeNodes}
      partFocused={focusedPart === 'workbench.parts.editor'}
      floatingDebugBar={floatingDebugBar}
      onStopFloatingDebugBar={() => setFloatingDebugBar(false)}
      onNavigateHistory={(dir) => dispatchAction(dir === 'back' ? 'nav-back' : 'nav-forward')}
      onFocusGroup={setActiveGroupId}
      onSelectTab={(gid, tid) => {
        setEditorGrid((prev) => updateLeafInGrid(prev, gid, (l) => ({ ...l, activeTabId: tid })));
        recordNavigation(gid, tid);
        if (extProps.onSelectTabOverride) extProps.onSelectTabOverride(tid);
      }}
      onKeepTab={(gid, tid) => dispatchAction(`tab-keep:${gid}:${tid}`)}
      onTogglePinTab={(gid, tid) => dispatchAction(`tab-pin:${gid}:${tid}`)}
      onToggleDirtyTab={(gid, tid) => dispatchAction(`tab-dirty:${gid}:${tid}`)}
      onRequestCloseTab={handleRequestCloseTab}
      onCloseGroupTabs={(gid, mode, refId) =>
        dispatchAction(
          mode === 'others'
            ? `tab-close-others:${gid}:${refId}`
            : mode === 'right'
            ? `tab-close-right:${gid}:${refId}`
            : mode === 'saved'
            ? `tab-close-saved:${gid}`
            : `tab-close-all:${gid}`
        )
      }
      onAddUntitledTab={() => dispatchAction('new-tab')}
      onSplitGroup={(gid, dir) => handleSplitGroup(gid, dir)}
      onCloseEmptyGroup={(gid) => {
        const next = removeLeafFromGrid(editorGrid, gid);
        if (next) {
          setEditorGrid(next);
          const firstRemaining = collectLeaves(next)[0];
          if (firstRemaining) setActiveGroupId(firstRemaining.id);
        }
      }}
      onResizeBranch={(bid, ratio) => setEditorGrid((prev) => updateBranchRatio(prev, bid, ratio))}
      onDropTabOnTab={handleDropTabOnTab}
      onDropTabOnZone={handleDropTabOnZone}
      onSelectBreadcrumbNode={(node) => {
        if (node.type === 'file') openFileInGroup(node, false);
      }}
      onUpdateCenteredMargin={(w) => updateLayout({ centeredMarginWidth: w })}
      onTriggerToast={(msg) => pushToast(msg)}
      onContextMenu={setContextMenu}
      onRunWatermarkCommand={dispatchAction}
    />
  );

  const hideStatusBarBell =
    layout.notificationsShowInTitleBar || layout.notificationsPosition === 'top-right';

  const appAriaLabel =
    extProps.atlasTitle ||
    (isDesktop ? 'GUI3 Sovereign Desktop 1.150.0 Workbench' : 'GUI3 Sovereign Web 1.150.0 Workbench');
  const combinedRootClass = `gui3-root g3af-frame ${rootClassNames}`;
  const combinedRootStyle: React.CSSProperties = {
    ...(sizeTokens as React.CSSProperties),
    ...(themeTokens as React.CSSProperties),
    ...(showRestoredWindowFrame
      ? {
          margin: '18px auto',
          borderColor:
            layout.desktopPlatform === 'windows'
              ? 'var(--gui3-wb-focusBorder)'
              : 'var(--gui3-wb-surface-border)',
        }
      : {}),
    ...zoomScaleStyle,
  };

  const [mountedIntoGui3Root] = useState<boolean>(
    () => typeof document !== 'undefined' && Boolean(document.getElementById('gui3-workbench'))
  );

  useLayoutEffect(() => {
    if (!mountedIntoGui3Root || typeof document === 'undefined') return;
    const host = document.getElementById('gui3-workbench');
    if (!host) return;
    host.className = combinedRootClass;
    host.setAttribute('role', 'application');
    host.setAttribute('aria-label', appAriaLabel);
    host.setAttribute('data-gui3-theme', effectiveThemeId);
    host.setAttribute('data-gui3-version', '0.18.1');
    host.setAttribute('data-gui3-host-baseline', '1.152.0');
    host.setAttribute('data-gui3-base', 'workbench-1150');
    // Apply all sovereign --gui3-wb-* size & theme variables directly onto #gui3-workbench
    for (const [k, v] of Object.entries(combinedRootStyle)) {
      if (v === undefined || v === null) continue;
      if (k.startsWith('--')) {
        host.style.setProperty(k, String(v));
      } else {
        (host.style as unknown as Record<string, string>)[k] = String(v);
      }
    }
    if (!showRestoredWindowFrame) {
      host.style.margin = '';
      host.style.borderColor = '';
    }
    document.documentElement.setAttribute('data-gui3-theme', effectiveThemeId);
    document.body.style.backgroundColor = showRestoredWindowFrame ? '#0c0e13' : '';
  }, [mountedIntoGui3Root, combinedRootClass, appAriaLabel, effectiveThemeId, showRestoredWindowFrame, sizeTokens, themeTokens, zoomScaleStyle]);

  const workbenchInner = (
    <>
        <A11yLiveRegionHost
          politeSlotA={politeSlotA}
          politeSlotB={politeSlotB}
          alertMessage={alertLiveMsg}
        />

        {layout.zenMode && (
          <button
            type="button"
            onClick={() => updateLayout({ zenMode: false })}
            className="fixed top-2 right-3 z-50 px-2.5 py-1 rounded-[var(--gui3-wb-cornerRadius-small,4px)] text-[11px] border opacity-75 hover:opacity-100"
            style={{
              backgroundColor: 'var(--gui3-wb-editorWidget-background)',
              borderColor: 'var(--gui3-wb-focusBorder)',
            }}
          >
            Exit Zen Mode (Esc or Ctrl+K Z)
          </button>
        )}

        {layout.shellMode === 'agents' && !layout.zenMode ? (
          <AgentsDesktopWorkbench
            layout={{ ...layout, theme: effectiveThemeId }}
            anyDirty={anyDirty}
            onReturnToIde={() => updateLayout({ shellMode: 'ide' })}
            onOpenQuickInput={() => {
              setQuickPrefix('>');
              setQuickOpen(true);
            }}
            onOpenCustomizeLayout={() => setCustomizeOpen(true)}
            onMinimizeWindow={() => dispatchAction('minimize-window')}
            onToggleMaximizeWindow={() => dispatchAction('toggle-maximize-window')}
            onRequestCloseWindow={handleRequestWindowClose}
          />
        ) : (
          <>
            {/* 1. #workbench.parts.titlebar */}
            {!layout.zenMode && (
              <TitlebarPart
                layout={{ ...layout, theme: effectiveThemeId }}
                activeEditorTitle={activeEditorTab?.title || ''}
                commandCenterTitle={extProps.commandCenterTitle}
                activeEditorDirty={Boolean(activeEditorTab?.dirty)}
                anyDirty={anyDirty}
                activeGroupId={activeGroupId}
                debuggingActive={floatingDebugBar}
                notificationCount={notifications.length}
                doNotDisturb={doNotDisturb}
                partFocused={focusedPart === 'workbench.parts.titlebar'}
                canGoBack={navIndex > 0}
                canGoForward={navIndex < navHistory.length - 1}
                onGoBack={() => dispatchAction('nav-back')}
                onGoForward={() => dispatchAction('nav-forward')}
                onOpenQuickInput={(prefix) => {
                  setQuickPrefix(prefix);
                  setQuickOpen(true);
                }}
                onOpenCustomizeLayout={() => setCustomizeOpen(true)}
                onToggleChatAux={() => {
                  if (layout.auxBarVisible && activeAuxVc === 'aux-chat') {
                    updateLayout({ auxBarVisible: false });
                  } else {
                    setActiveAuxVc('aux-chat');
                    updateLayout({ auxBarVisible: true });
                  }
                }}
                onToggleNotifications={() => setNotifCenterOpen((o) => !o)}
                onMinimizeWindow={() => dispatchAction('minimize-window')}
                onToggleMaximizeWindow={() => dispatchAction('toggle-maximize-window')}
                onRequestCloseWindow={handleRequestWindowClose}
                onUpdateLayout={updateLayout}
                onMenuAction={dispatchAction}
                onContextMenu={setContextMenu}
              />
            )}

            {/* 2. #workbench.parts.banner */}
            {!layout.zenMode && (
              <BannerPart
                visible={layout.bannerVisible}
                showUicIds={layout.showUicIds}
                onOpenCustomizeLayout={() => setCustomizeOpen(true)}
                onOpenThemes={() => {
                  setQuickPrefix('theme:');
                  setQuickOpen(true);
                }}
                onDismiss={() => updateLayout({ bannerVisible: false })}
              />
            )}

            {/* 3. Middle Section Floating / Compact Card Grid */}
            <MiddleSectionGrid
              layoutDensity={layout.layoutDensity}
              sidebarSide={layout.sidebarSide}
              panelPosition={layout.panelPosition}
              panelAlignment={layout.panelAlignment}
              statusBarVisible={effectiveStatusVis}
              isHorizontalPanel={isHorizontalPanel}
              activityRailNode={activityRailNode}
              primarySidebarNode={primarySidebarNode}
              sidebarSashNode={sidebarSashNode}
              auxBarNode={auxBarNode}
              auxSashNode={auxSashNode}
              panelNode={panelNode}
              panelSashNode={panelSashNode}
              editorNode={editorNode}
            />

            {/* 4. #workbench.parts.statusbar */}
            {effectiveStatusVis && (
              <StatusbarPart
                entries={statusEntries}
                theme={effectiveThemeId}
                layoutDensity={layout.layoutDensity}
                notificationCount={notifications.length}
                doNotDisturb={doNotDisturb}
                hideNotificationsBell={hideStatusBarBell}
                syncSpinning={syncSpinning}
                debuggingActive={floatingDebugBar}
                chordMessage={chordMessage}
                zoomLevel={layout.zoomLevel}
                partFocused={focusedPart === 'workbench.parts.statusbar'}
                showUicIds={layout.showUicIds}
                onEntryClick={(entry) => entry.action && dispatchAction(entry.action)}
                onResetZoom={() => updateLayout({ zoomLevel: 0 })}
                onToggleNotifications={() => setNotifCenterOpen((o) => !o)}
                onContextMenu={setContextMenu}
              />
            )}
          </>
        )}

        {/* 5. Detached Floating Auxiliary Editor Windows (`UXB-WIN-001..006`) */}
        <AuxiliaryEditorWindowsHost
          renderEditorSlot={extProps.renderEditorSlot ? (t) => extProps.renderEditorSlot!(t) : undefined}
          windows={auxWindows}
          layout={{ ...layout, theme: effectiveThemeId }}
          onUpdateWindow={(id, patch) =>
            setAuxWindows((prev) => prev.map((w) => (w.id === id ? { ...w, ...patch } : w)))
          }
          onSelectAuxTab={(winId, tabId) =>
            setAuxWindows((prev) =>
              prev.map((w) => (w.id === winId ? { ...w, activeTabId: tabId } : w))
            )
          }
          onCloseAuxTab={closeSingleAuxTab}
          onMergeAndCloseWindow={mergeAndCloseAuxWindow}
        />

        {/* 6. Platform Overlay Hosts */}
        <WorkbenchHoverHost hover={activeHover} />

        <ContextMenuHost
          request={contextMenu}
          showUicIds={layout.showUicIds}
          onSelectAction={dispatchAction}
          onClose={() => setContextMenu(null)}
        />

        <QuickInputHost
          open={quickOpen}
          initialPrefix={quickPrefix}
          alignment={layout.quickInputAlignment}
          currentTheme={effectiveThemeId}
          fileIconTheme={layout.fileIconTheme}
          fileEntries={[...(extProps.extraQuickPickEntries || []), ...quickFileEntries]}
          commandEntries={[...(extProps.extraQuickPickEntries || []), ...quickCommandEntries]}
          viewContainers={containers}
          showUicIds={layout.showUicIds}
          onPreviewTheme={(th) => setPreviewTheme(th)}
          onCommitTheme={(th) => {
            setPreviewTheme(null);
            updateLayout({ theme: th });
          }}
          onRunAction={dispatchAction}
          onClose={() => {
            setPreviewTheme(null);
            setQuickOpen(false);
          }}
        />

        <CustomizeLayoutWidget
          open={customizeOpen}
          layout={layout}
          onUpdate={updateLayout}
          onSelectPlatform={applyPlatformPreset}
          onSpawnAuxWindow={() => spawnAuxWindow(activeGroupId, activeEditorTab?.id, false)}
          onResetDefault={() => {
            setLayout(DEFAULT_SHELL_LAYOUT);
            setStatusEntries(INITIAL_STATUS_ENTRIES);
          }}
          onClose={() => setCustomizeOpen(false)}
        />

        <DialogHost
          dialog={dialog}
          showUicIds={layout.showUicIds}
          onClose={() => setDialog(null)}
          onAction={(act, inputVal) => {
            if (act === 'confirm-save-close' || act === 'confirm-discard-close') {
              if (dialog?.targetGroupId && dialog?.targetTabId) {
                closeTabImmediately(dialog.targetGroupId, dialog.targetTabId);
                if (act === 'confirm-save-close') pushToast('Saved changes before closing tab.');
              }
            } else if (act === 'save-all-dirty' || act === 'discard-all-dirty') {
              const clearDirty = (node: EditorGridNode): EditorGridNode =>
                node.type === 'leaf'
                  ? { ...node, tabs: node.tabs.map((t) => ({ ...t, dirty: false })) }
                  : { ...node, first: clearDirty(node.first), second: clearDirty(node.second) };
              setEditorGrid((prev) => clearDirty(prev));
              setAuxWindows((prev) =>
                prev.map((w) => ({ ...w, tabs: w.tabs.map((t) => ({ ...t, dirty: false })) }))
              );
              pushToast(
                act === 'save-all-dirty'
                  ? 'Saved all modified editors across Desktop & Auxiliary Windows.'
                  : 'Discarded unsaved changes across Desktop & Auxiliary Windows.'
              );
            } else if (act === 'reset-desktop-defaults') {
              setLayout(DEFAULT_SHELL_LAYOUT);
              setAuxWindows([]);
              setStatusEntries(INITIAL_STATUS_ENTRIES);
            } else if (act.startsWith('create-tree:') && inputVal?.trim()) {
              const rawTrimmed = inputVal.trim();
              const isTrailingFolder = rawTrimmed.endsWith('/');
              const kind = isTrailingFolder ? 'folder' : (act.split(':')[1] as 'file' | 'folder');
              const clean = rawTrimmed.replace(/\/+$/, '');
              if (clean) {
                setTreeNodes((prev) => [
                  ...prev,
                  {
                    id: `created-${Date.now()}`,
                    name: clean,
                    type: kind,
                    icon: kind === 'file' ? 'file-code' : undefined,
                    expanded: kind === 'folder' ? true : undefined,
                    children: kind === 'folder' ? [] : undefined,
                  },
                ]);
              }
            }
            setDialog(null);
          }}
        />

        <NotificationsHost
          items={notifications}
          centerOpen={notifCenterOpen}
          doNotDisturb={doNotDisturb}
          position={layout.notificationsPosition}
          statusBarVisible={effectiveStatusVis}
          showUicIds={layout.showUicIds}
          onDismiss={(id) => setNotifications((prev) => prev.filter((n) => n.id !== id))}
          onClearAll={() => {
            setNotifications([]);
            setNotifCenterOpen(false);
          }}
          onToggleDnd={() => setDoNotDisturb((d) => !d)}
          onCyclePosition={() => {
            const order: NotificationsPosition[] = ['bottom-right', 'bottom-left', 'top-right'];
            const next = order[(order.indexOf(layout.notificationsPosition) + 1) % order.length];
            updateLayout({ notificationsPosition: next });
          }}
          onCloseCenter={() => setNotifCenterOpen(false)}
          onAction={(act) => dispatchAction(act)}
        />
    </>
  );

  if (mountedIntoGui3Root) {
    return workbenchInner;
  }

  return (
    <div
      id="gui3-workbench"
      data-gui3-theme={effectiveThemeId}
      data-gui3-version="0.18.1"
      data-gui3-host-baseline="1.152.0"
      data-gui3-base="workbench-1150"
      role="application"
      aria-label={appAriaLabel}
      className={combinedRootClass}
      style={combinedRootStyle}
    >
      {workbenchInner}
    </div>
  );
};
