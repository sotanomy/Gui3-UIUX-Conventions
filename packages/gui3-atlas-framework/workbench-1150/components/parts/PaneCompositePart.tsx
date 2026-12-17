import React, { useRef, useState } from 'react';
import { Codicon, VSCODE_THEMES } from '../../tokens';
import {
  ContextMenuRequest,
  EditorTab,
  HostRegion,
  ShellLayoutState,
  TreeNodeItem,
  ViewContainerDescriptor,
  ViewPaneDescriptor,
} from '../../types';
import { WorkbenchTree } from '../collections';
import {
  BaseControlsShowcase,
  Sash,
  ScrollableArea,
  UicTag,
  VscButton,
  VscCountBadge,
  VscIconButton,
  VscProgressBar,
} from '../primitives';
import { AuxChatView } from '../views/chat';
import {
  DebugBreakpointsPane,
  DebugCallStackPane,
  DebugLaunchBar,
  DebugVariablesPane,
  DebugWatchPane,
} from '../views/debug';
import { OpenEditorsPane, OutlineTreePane, TimelineListPane } from '../views/explorer';
import { ExtensionsListPane, ExtensionsSearchHeader } from '../views/extensions';
import {
  CommentsPanelView,
  DebugConsoleReplView,
  OutputPanelView,
  PortsTablePanelView,
  ProblemsPanelView,
  TerminalSplitPanelView,
} from '../views/panel';
import { RemoteExplorerPane } from '../views/remote';
import { ScmChangesPane, ScmGraphPane, ScmReposPane } from '../views/scm';
import { SearchViewlet } from '../views/search';
import { TestingCoveragePane, TestingExplorerPane } from '../views/testing';

export interface PaneCompositePartProps {
  customExplorerSlot?: React.ReactNode;
  customAuxSlot?: React.ReactNode;
  customPanelSlot?: React.ReactNode;
  /** Opt-in: body for each atlas-supplied sidebar container, keyed by container id. */
  customContainerSlots?: Record<string, React.ReactNode>;
  /** Opt-in: body for stock view panes, keyed by pane id. */
  customPaneSlots?: Record<string, React.ReactNode>;
  region: HostRegion;
  layout: ShellLayoutState;
  containers: ViewContainerDescriptor[];
  activeContainerId: string;
  panes: ViewPaneDescriptor[];
  showTopCompositeIcons: boolean;
  showBottomCompositeIcons?: boolean;
  isPanelHorizontalStrip: boolean;
  maximized?: boolean;
  showUicIds?: boolean;
  activeFileName: string;
  activeTabId?: string | null;
  extSearchQuery: string;
  onExtSearchChange: (q: string) => void;
  floatingDebugBar: boolean;
  onToggleFloatingDebugBar: () => void;
  treeNodes: TreeNodeItem[];
  compactFolders: boolean;
  treeStickyScroll: boolean;
  treeFindOpen: boolean;
  allOpenTabs: Array<{ groupId: string; tab: EditorTab }>;
  onSelectContainer: (id: string) => void;
  onReorderContainers: (draggedId: string, targetId: string) => void;
  onTogglePaneExpanded: (paneId: string) => void;
  onResizeAdjacentPanes: (upperPaneId: string, lowerPaneId: string, deltaPx: number) => void;
  onResetPaneWeights: (containerId: string) => void;
  onMoveViewPane: (draggedPaneId: string, targetContainerId: string, beforePaneId?: string) => void;
  onToggleMaximize?: () => void;
  onCloseRegion: () => void;
  onToggleTreeFind: (open: boolean) => void;
  onToggleFolder: (folderId: string) => void;
  onCollapseAllFolders: () => void;
  onCreateTreeItem: (type: 'file' | 'folder') => void;
  onOpenTreeFile: (node: TreeNodeItem, keepOpen: boolean) => void;
  onOpenVirtualFile: (fileId: string, fileName: string) => void;
  onRenameTreeNode: (nodeId: string, newName: string) => void;
  onDeleteTreeNode: (nodeId: string) => void;
  onFocusOpenTab: (groupId: string, tabId: string) => void;
  onCloseOpenTab: (groupId: string, tabId: string) => void;
  onTriggerToast: (msg: string) => void;
  onContextMenu: (req: ContextMenuRequest) => void;
}

/**
 * Connected Tab Shoulder helper (`connectedPaneTabs.css`: `--modern-ui-connected-tab-shoulder-radius: 7px`)
 */
const ConnectedShoulder: React.FC<{
  side: 'left' | 'right';
  footer?: boolean;
  surfaceBg: string;
  stripBg: string;
  borderColor: string;
}> = ({ side, footer = false, surfaceBg, stripBg, borderColor }) => (
  <span
    aria-hidden="true"
    className="pointer-events-none absolute w-[7px] h-[7px] z-20"
    style={{
      [side]: '-7px',
      [footer ? 'top' : 'bottom']: 0,
      backgroundColor: surfaceBg,
    }}
  >
    <span
      className="block w-full h-full"
      style={{
        backgroundColor: stripBg,
        borderColor,
        borderStyle: 'solid',
        borderTopWidth: footer ? '1px' : 0,
        borderBottomWidth: footer ? 0 : '1px',
        borderRightWidth: side === 'left' ? '1px' : 0,
        borderLeftWidth: side === 'right' ? '1px' : 0,
        borderBottomRightRadius: !footer && side === 'left' ? '7px' : undefined,
        borderBottomLeftRadius: !footer && side === 'right' ? '7px' : undefined,
        borderTopRightRadius: footer && side === 'left' ? '7px' : undefined,
        borderTopLeftRadius: footer && side === 'right' ? '7px' : undefined,
      }}
    />
  </span>
);

/**
 * UIC-SHL-008..012, UIC-VWS-001..027 & VS Code 1.150.0 `padding.css`, `paneHeaders.css`, `connectedPaneTabs.css`:
 * - Part Title (`PartLayout.AREA_HEIGHT_MODERN_UI`): 32px height, 12px Semibold (`--gui3-wb-fontSize-label1`)
 * - Collapsible ViewPane Headers (`MODERN_UI_PANE_HEADER_SIZE`): 28px height, `mx-[4px]`, `rounded-[var(--gui3-wb-cornerRadius-small)]`,
 *   12px Semibold, 1px inset top separator, hover/focus-only toolbar actions, plus right-click `Move View` / `Reset Location` (`UXB-VEW-009..010`)
 * - Panel & AuxBar Composite Title: 32px height, Connected Sentence-Case Tabs (`13px`) with 7px curved shoulders,
 *   Panel Position & Align Panel context submenus (`UXB-PNL-008`), and Container Move To / Reset Location (`UXB-ACT-012`).
 */
export const PaneCompositePart: React.FC<PaneCompositePartProps> = (allProps) => {
  const props = allProps;
  const {
  region,
  layout,
  containers,
  activeContainerId,
  panes,
  showTopCompositeIcons,
  showBottomCompositeIcons = false,
  isPanelHorizontalStrip,
  maximized = false,
  showUicIds,
  activeFileName,
  activeTabId,
  extSearchQuery,
  onExtSearchChange,
  floatingDebugBar,
  onToggleFloatingDebugBar,
  treeNodes,
  compactFolders,
  treeStickyScroll,
  treeFindOpen,
  allOpenTabs,
  onSelectContainer,
  onReorderContainers,
  onTogglePaneExpanded,
  onResizeAdjacentPanes,
  onResetPaneWeights,
  onMoveViewPane,
  onToggleMaximize,
  onCloseRegion,
  onToggleTreeFind,
  onToggleFolder,
  onCollapseAllFolders,
  onCreateTreeItem,
  onOpenTreeFile,
  onOpenVirtualFile,
  onRenameTreeNode,
  onDeleteTreeNode,
  onFocusOpenTab,
  onCloseOpenTab,
  onTriggerToast,
  onContextMenu,
  } = allProps;
  const [scopedProgress, setScopedProgress] = useState(false);
  const [filterQuery, setFilterQuery] = useState('');
  const [outputChannel, setOutputChannel] = useState('Window');
  const [explorerWelcomeMode, setExplorerWelcomeMode] = useState(false);
  const [dragOverPaneId, setDragOverPaneId] = useState<string | null>(null);
  const [hoveredPaneId, setHoveredPaneId] = useState<string | null>(null);
  const [emptyDropHover, setEmptyDropHover] = useState(false);

  const lastPaneDeltaRef = useRef<number>(0);

  const themeMeta = VSCODE_THEMES[layout.theme];
  const isCompactDensity = layout.layoutDensity === 'compact';

  const pinnedContainers = [...containers].filter((c) => c.pinned).sort((a, b) => a.order - b.order);
  const activeContainer =
    pinnedContainers.find((c) => c.id === activeContainerId) || pinnedContainers[0] || containers[0];
  const containerPanes = panes.filter((p) => p.containerId === activeContainer?.id);
  // Code-OSS lays out several views of a bottom or top Panel side by side, with a vertical sash between them.
  const horizontalPanes =
    region === 'panel' &&
    containerPanes.length > 1 &&
    (layout.panelPosition === 'bottom' || layout.panelPosition === 'top');

  const triggerRefreshPulse = () => {
    setScopedProgress(true);
    window.setTimeout(() => setScopedProgress(false), 750);
  };

  const regionBg =
    region === 'panel' ? 'var(--gui3-wb-panel-background)' : 'var(--gui3-wb-sideBar-background)';
  const regionFg =
    region === 'panel' ? 'var(--gui3-wb-foreground)' : 'var(--gui3-wb-sideBar-foreground)';
  const stripBg =
    'var(--gui3-wb-editorGroupHeader-connectedTabsBackground, var(--gui3-wb-editorGroupHeader-tabsBackground, #2b2b2b))';
  const connectedBorder = themeMeta.isHighContrast
    ? 'var(--gui3-wb-contrastBorder)'
    : 'var(--gui3-wb-modernPanel-border, var(--gui3-wb-surface-border, var(--gui3-wb-panel-border)))';

  const renderCompactActivityIconBar = (footer: boolean) => (
    <div
      style={{ backgroundColor: stripBg }}
      className="relative h-[32px] flex items-center shrink-0 overflow-x-auto"
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 right-0 h-px ${
          footer ? 'top-0' : 'bottom-0'
        }`}
        style={{ backgroundColor: connectedBorder }}
      />
      {pinnedContainers.map((vc, idx) => {
        const active = vc.id === activeContainer?.id;
        const first = idx === 0;
        const roundLeft = !(first && isCompactDensity);
        return (
          <button
            key={vc.id}
            type="button"
            title={vc.title}
            onClick={() => onSelectContainer(vc.id)}
            className="group relative w-[36px] h-[32px] flex items-center justify-center shrink-0 cursor-pointer"
            style={{
              color: active
                ? 'var(--gui3-wb-activityBarTop-foreground, var(--gui3-wb-foreground))'
                : 'var(--gui3-wb-activityBarTop-inactiveForeground, var(--gui3-wb-descriptionForeground))',
            }}
          >
            {active ? (
              <>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 z-10"
                  style={{
                    top: footer ? 0 : '-1px',
                    bottom: footer ? '-1px' : 0,
                    backgroundColor: regionBg,
                    borderColor: connectedBorder,
                    borderStyle: 'solid',
                    borderTopWidth: footer ? 0 : '1px',
                    borderBottomWidth: footer ? '1px' : 0,
                    borderRightWidth: '1px',
                    borderLeftWidth: first ? 0 : '1px',
                    borderTopLeftRadius: !footer && roundLeft ? '7px' : undefined,
                    borderTopRightRadius: !footer ? '7px' : undefined,
                    borderBottomLeftRadius: footer && roundLeft ? '7px' : undefined,
                    borderBottomRightRadius: footer ? '7px' : undefined,
                  }}
                />
                {!first && (
                  <ConnectedShoulder
                    side="left"
                    footer={footer}
                    surfaceBg={regionBg}
                    stripBg={stripBg}
                    borderColor={connectedBorder}
                  />
                )}
                <ConnectedShoulder
                  side="right"
                  footer={footer}
                  surfaceBg={regionBg}
                  stripBg={stripBg}
                  borderColor={connectedBorder}
                />
              </>
            ) : (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute w-[24px] h-[24px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] opacity-0 group-hover:opacity-100 transition-opacity"
                style={{
                  backgroundColor: 'var(--gui3-wb-modernTab-hoverBackground, var(--gui3-wb-list-hoverBackground))',
                }}
              />
            )}
            <span className="relative z-20 flex items-center justify-center">
              <Codicon name={vc.icon} size={16} />
            </span>
          </button>
        );
      })}
    </div>
  );

  const renderPaneBody = (pane: ViewPaneDescriptor) => {
    const paneSlot = props.customPaneSlots?.[pane.id];
    if (paneSlot !== undefined) {
      return <div className="flex-1 min-h-0 overflow-auto select-text" tabIndex={0}>{paneSlot}</div>;
    }
    switch (pane.kind) {
      case 'open-editors':
        return (
          <OpenEditorsPane
            allOpenTabs={allOpenTabs}
            activeTabId={activeTabId}
            isLightTheme={themeMeta.isLight}
            fileIconTheme={layout.fileIconTheme}
            onFocusTab={onFocusOpenTab}
            onCloseTab={onCloseOpenTab}
          />
        );

      case 'custom-slot':
        return (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            {props.customContainerSlots?.[pane.containerId] ?? null}
          </div>
        );

      case 'explorer-tree':
        if (props.customExplorerSlot) return <div className="flex-1 min-h-0 overflow-auto select-text" tabIndex={0}>{props.customExplorerSlot}</div>;
        if (explorerWelcomeMode) {
          return (
            <ScrollableArea>
              <div className="p-4 space-y-3 text-[13px]" style={{ color: 'var(--gui3-wb-foreground)' }}>
                <p className="leading-relaxed">You have not yet opened a folder.</p>
                <VscButton
                  className="w-full"
                  onClick={() => {
                    setExplorerWelcomeMode(false);
                    onTriggerToast('Opened workspace folder vscode.');
                  }}
                >
                  Open Folder
                </VscButton>
                <p className="leading-relaxed text-[12px]" style={{ color: 'var(--gui3-wb-descriptionForeground)' }}>
                  You can clone a repository locally.
                </p>
                <VscButton
                  className="w-full"
                  icon="repo-clone"
                  onClick={() => {
                    setExplorerWelcomeMode(false);
                    onTriggerToast('Cloned repository microsoft/vscode.');
                  }}
                >
                  Clone Repository
                </VscButton>
              </div>
            </ScrollableArea>
          );
        }
        return (
          <WorkbenchTree
            nodes={treeNodes}
            compactFolders={compactFolders}
            stickyScrollEnabled={treeStickyScroll}
            isLightTheme={themeMeta.isLight}
            fileIconTheme={layout.fileIconTheme}
            layoutDensity={layout.layoutDensity}
            showUicIds={showUicIds}
            findOpen={treeFindOpen}
            onToggleFind={onToggleTreeFind}
            onToggleFolder={onToggleFolder}
            onOpenFile={onOpenTreeFile}
            onCreateItem={onCreateTreeItem}
            onRenameNode={onRenameTreeNode}
            onDeleteNode={onDeleteTreeNode}
            onContextMenu={onContextMenu}
          />
        );

      case 'outline-tree':
        return <OutlineTreePane filterText={filterQuery} />;

      case 'timeline-list':
        return <TimelineListPane />;

      case 'search-view':
        return (
          <SearchViewlet
            isLightTheme={themeMeta.isLight}
            fileIconTheme={layout.fileIconTheme}
            onOpenMatchFile={onOpenVirtualFile}
            onTriggerToast={onTriggerToast}
          />
        );

      case 'scm-repos':
        return <ScmReposPane />;

      case 'scm-changes':
        return (
          <ScmChangesPane
            isLightTheme={themeMeta.isLight}
            fileIconTheme={layout.fileIconTheme}
            onOpenFile={onOpenVirtualFile}
            onTriggerToast={onTriggerToast}
          />
        );

      case 'scm-graph':
        return <ScmGraphPane />;

      case 'debug-variables':
        return <DebugVariablesPane />;

      case 'debug-watch':
        return <DebugWatchPane />;

      case 'debug-callstack':
        return <DebugCallStackPane />;

      case 'debug-breakpoints':
        return <DebugBreakpointsPane />;

      case 'extensions-installed':
        return (
          <ExtensionsListPane
            query={extSearchQuery}
            onTriggerToast={onTriggerToast}
            onContextMenu={onContextMenu}
          />
        );

      case 'extensions-recommended':
        return (
          <ExtensionsListPane
            recommendedOnly
            query={extSearchQuery}
            onTriggerToast={onTriggerToast}
            onContextMenu={onContextMenu}
          />
        );

      case 'testing-explorer':
        return <TestingExplorerPane onTriggerToast={onTriggerToast} />;

      case 'testing-coverage':
        return <TestingCoveragePane />;

      case 'remote-targets':
        return <RemoteExplorerPane />;

      case 'remote-help':
        return <RemoteExplorerPane isHelp />;

      case 'panel-problems':
        return (
          <ProblemsPanelView
            filterText={filterQuery}
            isLightTheme={themeMeta.isLight}
            fileIconTheme={layout.fileIconTheme}
            onOpenFile={onOpenVirtualFile}
          />
        );

      case 'panel-output':
        return <OutputPanelView channel={outputChannel} />;

      case 'panel-repl':
        return <DebugConsoleReplView />;

      case 'panel-terminal':
        if (props.customPanelSlot) return <div className="flex-1 min-h-0 overflow-auto select-text" tabIndex={0}>{props.customPanelSlot}</div>;
        return (
          <TerminalSplitPanelView
            tabsLocation={layout.terminalTabsLocation}
            onContextMenu={onContextMenu}
          />
        );

      case 'panel-ports':
        return <PortsTablePanelView />;

      case 'panel-comments':
        return <CommentsPanelView />;

      case 'aux-chat':
        if (props.customAuxSlot) return <div className="flex-1 min-h-0 overflow-auto select-text" tabIndex={0}>{props.customAuxSlot}</div>;
        return <AuxChatView activeFileName={activeFileName} />;

      case 'controls-showcase':
      default:
        return (
          <ScrollableArea>
            <BaseControlsShowcase onTriggerToast={onTriggerToast} />
          </ScrollableArea>
        );
    }
  };

  const usesConnectedCompositeHeader =
    isPanelHorizontalStrip || region === 'panel' || (region === 'auxbar' && pinnedContainers.length > 1);

  return (
    <div
      style={{ backgroundColor: regionBg, color: regionFg }}
      className="pane-composite-part flex flex-col w-full h-full min-w-0 min-h-0 overflow-hidden select-none"
    >
      {/* Compact Activity Bar at Top when activityBarLocation === 'top' */}
      {region === 'sidebar' && showTopCompositeIcons && renderCompactActivityIconBar(false)}

      {/* Composite Title Bar: 32px Connected Panel/Aux Tabs OR 32px Sentence-Case Side Bar Title */}
      {usesConnectedCompositeHeader ? (
        <div
          style={{ backgroundColor: stripBg }}
          className="title relative flex items-center justify-between pr-1.5 h-[32px] shrink-0"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-px"
            style={{ backgroundColor: connectedBorder }}
          />

          <div className="flex items-center h-full overflow-x-auto min-w-0">
            {pinnedContainers.map((vc, idx) => {
              const active = vc.id === activeContainer?.id;
              const first = idx === 0;
              const prevActive = idx > 0 && pinnedContainers[idx - 1]?.id === activeContainer?.id;
              const showDivider = !active && !first && !prevActive && !themeMeta.isHighContrast;
              const roundLeft = !(first && isCompactDensity);

              return (
                <button
                  key={vc.id}
                  type="button"
                  draggable
                  onClick={() => onSelectContainer(vc.id)}
                  onDragStart={(e) => e.dataTransfer.setData('text/vsc-panel-vc', vc.id)}
                  onDragOver={(e) => {
                    if (e.dataTransfer.types.includes('text/vsc-panel-vc')) e.preventDefault();
                  }}
                  onDrop={(e) => {
                    const dragged = e.dataTransfer.getData('text/vsc-panel-vc');
                    if (dragged && dragged !== vc.id) onReorderContainers(dragged, vc.id);
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    onContextMenu({
                      x: e.clientX,
                      y: e.clientY,
                      ariaLabel: `${region === 'panel' ? 'Panel' : 'Secondary Side Bar'} Tab Context Menu`,
                      entries: [
                        {
                          id: `move-pvc-${vc.id}`,
                          label: 'Move To',
                          submenu: [
                            ...(region !== 'sidebar'
                              ? [{ id: `mvp-sb-${vc.id}`, label: 'Primary Side Bar', action: `move-vc:${vc.id}:sidebar` }]
                              : []),
                            ...(region !== 'auxbar'
                              ? [{ id: `mvp-ax-${vc.id}`, label: 'Secondary Side Bar', action: `move-vc:${vc.id}:auxbar` }]
                              : []),
                            ...(region !== 'panel'
                              ? [{ id: `mvp-pn-${vc.id}`, label: 'Panel', action: `move-vc:${vc.id}:panel` }]
                              : []),
                          ],
                        },
                        ...(vc.defaultRegion && vc.defaultRegion !== vc.region
                          ? [{ id: `rst-pvc-${vc.id}`, label: 'Reset Location', action: `reset-vc-loc:${vc.id}` }]
                          : []),
                        { id: 'pnl-sep-mv', label: '', separator: true },
                        ...containers.map((c) => ({
                          id: `pnl-vis-${c.id}`,
                          label: c.title,
                          checked: c.pinned,
                          action: `toggle-pin-vc:${c.id}`,
                        })),
                        ...(region === 'panel'
                          ? [
                              { id: 'pnl-sep-pos', label: '', separator: true },
                              {
                                id: 'pnl-pos-sub',
                                label: 'Panel Position',
                                submenu: [
                                  { id: 'pnp-b', label: 'Bottom', checked: layout.panelPosition === 'bottom', action: 'panel-pos:bottom' },
                                  { id: 'pnp-t', label: 'Top', checked: layout.panelPosition === 'top', action: 'panel-pos:top' },
                                  { id: 'pnp-l', label: 'Left', checked: layout.panelPosition === 'left', action: 'panel-pos:left' },
                                  { id: 'pnp-r', label: 'Right', checked: layout.panelPosition === 'right', action: 'panel-pos:right' },
                                ],
                              },
                              {
                                id: 'pnl-aln-sub',
                                label: 'Align Panel',
                                submenu: [
                                  { id: 'pna-c', label: 'Center', checked: layout.panelAlignment === 'center', action: 'panel-align:center' },
                                  { id: 'pna-j', label: 'Justify', checked: layout.panelAlignment === 'justify', action: 'panel-align:justify' },
                                  { id: 'pna-l', label: 'Left', checked: layout.panelAlignment === 'left', action: 'panel-align:left' },
                                  { id: 'pna-r', label: 'Right', checked: layout.panelAlignment === 'right', action: 'panel-align:right' },
                                ],
                              },
                            ]
                          : []),
                      ],
                    });
                  }}
                  className="group relative h-full px-4 inline-flex items-center gap-1.5 text-[13px] shrink-0 cursor-pointer"
                  style={{
                    color: active
                      ? 'var(--gui3-wb-panelTitle-activeForeground)'
                      : 'var(--gui3-wb-panelTitle-inactiveForeground)',
                  }}
                >
                  {showDivider && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-0 top-1/2 -mt-[8px] w-px h-[16px]"
                      style={{ backgroundColor: 'var(--gui3-wb-tab-divider, var(--gui3-wb-tab-border))' }}
                    />
                  )}

                  {active ? (
                    <>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 -top-px bottom-0 z-10"
                        style={{
                          backgroundColor: regionBg,
                          borderColor: connectedBorder,
                          borderStyle: 'solid',
                          borderTopWidth: '1px',
                          borderRightWidth: '1px',
                          borderLeftWidth: first ? 0 : '1px',
                          borderTopLeftRadius: roundLeft ? '7px' : 0,
                          borderTopRightRadius: '7px',
                        }}
                      />
                      {!first && (
                        <ConnectedShoulder
                          side="left"
                          surfaceBg={regionBg}
                          stripBg={stripBg}
                          borderColor={connectedBorder}
                        />
                      )}
                      <ConnectedShoulder
                        side="right"
                        surfaceBg={regionBg}
                        stripBg={stripBg}
                        borderColor={connectedBorder}
                      />
                    </>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-[2px] top-[4px] h-[24px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{
                        backgroundColor:
                          'var(--gui3-wb-modernTab-hoverBackground, var(--gui3-wb-list-hoverBackground))',
                      }}
                    />
                  )}

                  <span className="relative z-20 whitespace-nowrap">{vc.title}</span>
                  {vc.badge !== undefined && vc.badge > 0 && (
                    <span
                      className="relative z-20 min-w-[16px] h-[16px] px-[5px] rounded-[var(--gui3-wb-cornerRadius-circle,9999px)] text-[10px] font-medium inline-flex items-center justify-center leading-none"
                      style={{
                        backgroundColor: 'var(--gui3-wb-activityBarBadge-background)',
                        color: 'var(--gui3-wb-activityBarBadge-foreground)',
                      }}
                    >
                      {vc.badge}
                    </span>
                  )}
                </button>
              );
            })}
            <UicTag id="UIC-VWS-013" show={showUicIds} className="ml-2 relative z-20" />
          </div>

          <div className="relative z-20 flex items-center gap-[4px] shrink-0 ml-2">
            {region === 'panel' && activeContainer?.id === 'panel-output' && (
              <select
                aria-label="Output Channel"
                value={outputChannel}
                onChange={(e) => setOutputChannel(e.target.value)}
                className="h-[22px] px-1.5 text-[11px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] outline-none"
                style={{
                  backgroundColor: 'var(--gui3-wb-dropdown-background)',
                  color: 'var(--gui3-wb-dropdown-foreground)',
                  border: '1px solid var(--gui3-wb-dropdown-border)',
                }}
              >
                <option value="Window">Window</option>
                <option value="GitHub Repositories">GitHub Repositories</option>
                <option value="TypeScript Language Server (Web)">TypeScript (Web)</option>
                <option value="Extension Host (Worker)">Extension Host (Worker)</option>
              </select>
            )}

            {region === 'panel' && containerPanes[0]?.hasFilter && (
              <input aria-label="Workbench input control"
                type="text"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="Filter (e.g. text, !exclude)"
                className="hidden sm:block w-[160px] h-[22px] px-2 text-[11px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] outline-none"
                style={{
                  backgroundColor: 'var(--gui3-wb-input-background)',
                  color: 'var(--gui3-wb-input-foreground)',
                  border: '1px solid var(--gui3-wb-input-border)',
                }}
              />
            )}

            {((region === 'panel' && activeContainer?.id === 'panel-output') ||
              (region === 'panel' && containerPanes[0]?.hasFilter)) && (
              <span
                aria-hidden="true"
                className="w-px h-[16px] mx-[2px]"
                style={{ backgroundColor: 'var(--gui3-wb-disabledForeground)' }}
              />
            )}

            {onToggleMaximize && (
              <VscIconButton
                icon={maximized ? 'chevron-down' : 'chevron-up'}
                title={maximized ? 'Restore Panel Size' : 'Maximize Panel Size'}
                size={16}
                onClick={onToggleMaximize}
              />
            )}
            <VscIconButton
              icon="close"
              title={region === 'auxbar' ? 'Hide Secondary Side Bar (Ctrl+Alt+B)' : 'Hide Panel (Ctrl+J)'}
              size={16}
              onClick={onCloseRegion}
            />
          </div>
        </div>
      ) : (
        /* Side Bar / Single-View AuxBar Title: 32px height, 12px Semibold Sentence-Case (`fontRamp.css` & `padding.css`) */
        <div
          className="title relative flex items-center justify-between h-[32px] pl-3 pr-1.5 shrink-0"
          style={{
            borderBottom: themeMeta.isHighContrast
              ? '1px solid var(--gui3-wb-sideBarTitle-border, var(--gui3-wb-contrastBorder))'
              : undefined,
          }}
        >
          <div className="title-label flex items-center gap-1.5 min-w-0 truncate">
            <h2
              className="text-[12px] font-semibold leading-[32px] truncate m-0"
              style={{ color: 'var(--gui3-wb-sideBarTitle-foreground)' }}
            >
              {activeContainer?.title}
            </h2>
            {activeContainer && <UicTag id={activeContainer.uicId} show={showUicIds} />}
          </div>

          <div className="title-actions flex items-center gap-[2px] shrink-0">
            {region === 'auxbar' && onToggleMaximize && (
              <VscIconButton
                icon={maximized ? 'screen-normal' : 'screen-full'}
                title={maximized ? 'Restore Secondary Side Bar' : 'Maximize Secondary Side Bar'}
                size={15}
                onClick={onToggleMaximize}
              />
            )}

            <VscIconButton
              icon="ellipsis"
              title="Views and More Actions..."
              size={16}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                onContextMenu({
                  x: Math.max(8, rect.left - 160),
                  y: rect.bottom + 2,
                  entries: [
                    ...containerPanes.map((p) => ({
                      id: `vp-exp-${p.id}`,
                      label: p.title,
                      checked: p.expanded,
                      action: `toggle-pane:${p.id}`,
                    })),
                    ...(activeContainer
                      ? [
                          { id: 'vp-sep-mv', label: '', separator: true },
                          {
                            id: `vp-mv-${activeContainer.id}`,
                            label: 'Move Container To',
                            submenu: [
                              ...(region !== 'sidebar'
                                ? [{ id: `vpmv-sb-${activeContainer.id}`, label: 'Primary Side Bar', action: `move-vc:${activeContainer.id}:sidebar` }]
                                : []),
                              ...(region !== 'auxbar'
                                ? [{ id: `vpmv-ax-${activeContainer.id}`, label: 'Secondary Side Bar', action: `move-vc:${activeContainer.id}:auxbar` }]
                                : []),
                              { id: `vpmv-pn-${activeContainer.id}`, label: 'Panel', action: `move-vc:${activeContainer.id}:panel` },
                            ],
                          },
                          ...(activeContainer.defaultRegion && activeContainer.defaultRegion !== activeContainer.region
                            ? [{ id: `vp-rst-${activeContainer.id}`, label: 'Reset Container Location', action: `reset-vc-loc:${activeContainer.id}` }]
                            : []),
                        ]
                      : []),
                    ...(activeContainer?.id === 'vc-explorer'
                      ? [
                          { id: 'vp-sep-w', label: '', separator: true },
                          {
                            id: 'vp-welcome',
                            label: explorerWelcomeMode ? 'Restore Opened Folder' : 'Close Folder (Show Welcome View)',
                            action: 'toggle-explorer-welcome',
                          },
                        ]
                      : []),
                    { id: 'vp-sep', label: '', separator: true },
                    { id: 'vp-pulse', label: 'Refresh Viewlet', action: `pulse:${region}` },
                    {
                      id: 'vp-hide',
                      label: `Hide ${region === 'auxbar' ? 'Secondary Side Bar' : 'Primary Side Bar'}`,
                      action: `hide-region:${region}`,
                    },
                  ],
                });
              }}
            />

            {region === 'auxbar' && (
              <VscIconButton
                icon="close"
                title="Hide Secondary Side Bar (Ctrl+Alt+B)"
                size={15}
                onClick={onCloseRegion}
              />
            )}
          </div>
        </div>
      )}

      {/* UIC-NTF-008: ScopedProgressIndicator */}
      <VscProgressBar active={scopedProgress} />

      {/* Viewlet Container-Level Sub-Headers */}
      {activeContainer?.id === 'vc-debug' && (
        <DebugLaunchBar
          floatingBarOpen={floatingDebugBar}
          dockedDebugToolbar={layout.debugToolBarLocation === 'docked'}
          onToggleFloatingBar={onToggleFloatingDebugBar}
          onOpenLaunchConfig={() => onOpenVirtualFile('file-launch', 'launch.json')}
          onTriggerToast={onTriggerToast}
        />
      )}

      {activeContainer?.id === 'vc-extensions' && (
        <ExtensionsSearchHeader
          query={extSearchQuery}
          onChange={onExtSearchChange}
          onContextMenu={onContextMenu}
        />
      )}

      {/* Stacked Collapsible & Sash-Resizable PaneView */}
      {containerPanes.length === 0 ? (
        <div
          onDragOver={(e) => {
            if (e.dataTransfer.types.includes('text/vsc-viewpane')) {
              e.preventDefault();
              setEmptyDropHover(true);
            }
          }}
          onDragLeave={() => setEmptyDropHover(false)}
          onDrop={(e) => {
            e.preventDefault();
            setEmptyDropHover(false);
            const paneId = e.dataTransfer.getData('text/vsc-viewpane');
            if (paneId && activeContainer) {
              onMoveViewPane(paneId, activeContainer.id);
            }
          }}
          style={{
            backgroundColor: emptyDropHover ? 'var(--gui3-wb-editorGroup-dropBackground)' : 'transparent',
          }}
          className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-2"
        >
          <div className="text-[13px]" style={{ color: 'var(--gui3-wb-descriptionForeground)' }}>
            Drag a view here to display.
          </div>
          <UicTag id="UIC-VWS-011" show={showUicIds} />
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            if (e.dataTransfer.types.includes('text/vsc-viewpane')) {
              e.preventDefault();
            }
          }}
          onDrop={(e) => {
            const paneId = e.dataTransfer.getData('text/vsc-viewpane');
            if (paneId && activeContainer && !dragOverPaneId) {
              e.preventDefault();
              onMoveViewPane(paneId, activeContainer.id);
            }
          }}
          className={`monaco-pane-view flex-1 flex ${horizontalPanes ? 'flex-row' : 'flex-col'} min-h-0 min-w-0 overflow-hidden ${
            isCompactDensity ? 'pb-[1px]' : 'pb-[5px]'
          }`}
        >
          {containerPanes.map((pane, idx) => {
            const showPaneHeader =
              !(pane.hideHeaderWhenSingle && containerPanes.length === 1) &&
              (region !== 'panel' || containerPanes.length > 1);
            const prevExpanded = containerPanes
              .slice(0, idx)
              .reverse()
              .find((p) => p.expanded);
            const hasResizableSashAbove = pane.expanded && Boolean(prevExpanded);
            const isPaneHovered = hoveredPaneId === pane.id;

            return (
              <React.Fragment key={pane.id}>
                {hasResizableSashAbove && prevExpanded && (
                  <Sash
                    orientation={horizontalPanes ? 'vertical' : 'horizontal'}
                    onDragStart={() => {
                      lastPaneDeltaRef.current = 0;
                    }}
                    onDragDelta={(dy) => {
                      const step = dy - lastPaneDeltaRef.current;
                      if (Math.abs(step) >= 2) {
                        lastPaneDeltaRef.current = dy;
                        onResizeAdjacentPanes(prevExpanded.id, pane.id, step);
                      }
                    }}
                    onReset={() => activeContainer && onResetPaneWeights(activeContainer.id)}
                  />
                )}

                <div
                  onMouseEnter={() => setHoveredPaneId(pane.id)}
                  onMouseLeave={() => setHoveredPaneId((prev) => (prev === pane.id ? null : prev))}
                  style={{
                    flex: pane.expanded ? `${Math.max(10, pane.sizeWeight)} 1 0%` : '0 0 auto',
                    ...(horizontalPanes && idx > 0
                      ? { borderLeft: '1px solid var(--gui3-wb-panel-border, var(--gui3-wb-surface-border))' }
                      : {}),
                  }}
                  className="pane flex flex-col min-h-0 min-w-0 overflow-hidden"
                >
                  {showPaneHeader && (
                    <div
                      draggable
                      onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onContextMenu({
                          x: e.clientX,
                          y: e.clientY,
                          ariaLabel: `View ${pane.title} Context Menu`,
                          entries: [
                            {
                              id: `mv-pane-${pane.id}`,
                              label: 'Move View',
                              submenu: [
                                { id: `mvp-exp-${pane.id}`, label: 'Explorer (Primary Side Bar)', action: `move-pane:${pane.id}:vc-explorer` },
                                { id: `mvp-chat-${pane.id}`, label: 'Chat (Secondary Side Bar)', action: `move-pane:${pane.id}:aux-chat` },
                                { id: `mvp-trm-${pane.id}`, label: 'Terminal (Panel)', action: `move-pane:${pane.id}:panel-terminal` },
                              ],
                            },
                            ...(pane.defaultContainerId && pane.defaultContainerId !== pane.containerId
                              ? [
                                  {
                                    id: `rst-pane-${pane.id}`,
                                    label: 'Reset Location',
                                    action: `reset-pane-loc:${pane.id}`,
                                  },
                                ]
                              : []),
                            { id: `sep-pane-${pane.id}`, label: '', separator: true },
                            {
                              id: `hide-pane-${pane.id}`,
                              label: pane.expanded ? `Collapse '${pane.title}'` : `Expand '${pane.title}'`,
                              action: `toggle-pane:${pane.id}`,
                            },
                          ],
                        });
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onTogglePaneExpanded(pane.id);
                        } else if (e.key === 'ArrowLeft' && pane.expanded) {
                          e.preventDefault();
                          onTogglePaneExpanded(pane.id);
                        } else if (e.key === 'ArrowRight' && !pane.expanded) {
                          e.preventDefault();
                          onTogglePaneExpanded(pane.id);
                        }
                      }}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/vsc-viewpane', pane.id);
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragOver={(e) => {
                        if (e.dataTransfer.types.includes('text/vsc-viewpane')) {
                          e.preventDefault();
                          e.stopPropagation();
                          setDragOverPaneId(pane.id);
                        }
                      }}
                      onDragLeave={() => setDragOverPaneId(null)}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setDragOverPaneId(null);
                        const draggedPane = e.dataTransfer.getData('text/vsc-viewpane');
                        if (draggedPane && activeContainer) {
                          onMoveViewPane(draggedPane, activeContainer.id, pane.id);
                        }
                      }}
                      style={{
                        backgroundColor:
                          dragOverPaneId === pane.id
                            ? 'var(--gui3-wb-sideBar-dropBackground)'
                            : undefined,
                        color: 'var(--gui3-wb-sideBarSectionHeader-foreground)',
                      }}
                      className="pane-header group monaco-focus-outline relative flex items-center justify-between mx-[4px] pl-[4px] pr-[4px] h-[28px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] shrink-0 cursor-pointer text-[12px] font-semibold hover:bg-[var(--gui3-wb-list-hoverBackground)]"
                    >
                      {idx > 0 && !horizontalPanes && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-0 left-[4px] right-[4px] h-px"
                          style={{
                            backgroundColor:
                              'var(--gui3-wb-sideBarSectionHeader-border, var(--gui3-wb-surface-border))',
                          }}
                        />
                      )}

                      <button
                        type="button"
                        aria-expanded={pane.expanded}
                        onClick={() => onTogglePaneExpanded(pane.id)}
                        className="flex items-center gap-[2px] min-w-0 truncate flex-1 text-left bg-transparent"
                      >
                        <span className="w-[16px] h-[16px] mx-[2px] flex items-center justify-center shrink-0">
                          <Codicon
                            name={pane.expanded ? 'chevron-down' : 'chevron-right'}
                            size={16}
                          />
                        </span>
                        <span className="title truncate">{pane.title}</span>
                        <UicTag id={pane.uicId} show={showUicIds} className="ml-1" />
                      </button>

                      <div
                        className="flex items-center gap-[2px] shrink-0 ml-auto"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {pane.kind === 'explorer-tree' && pane.expanded && isPaneHovered && (
                          <>
                            <VscIconButton
                              icon="new-file"
                              title="New File..."
                              size={15}
                              onClick={() => onCreateTreeItem('file')}
                            />
                            <VscIconButton
                              icon="new-folder"
                              title="New Folder..."
                              size={15}
                              onClick={() => onCreateTreeItem('folder')}
                            />
                            <VscIconButton
                              icon="refresh"
                              title="Refresh Explorer"
                              size={15}
                              onClick={triggerRefreshPulse}
                            />
                            <VscIconButton
                              icon="collapse-all"
                              title="Collapse Folders in Explorer"
                              size={15}
                              onClick={onCollapseAllFolders}
                            />
                          </>
                        )}

                        {pane.badge !== undefined && pane.badge > 0 && (
                          <VscCountBadge count={pane.badge} />
                        )}
                      </div>
                    </div>
                  )}

                  {pane.expanded && (
                    <div className="pane-body flex-1 flex flex-col min-h-0 overflow-hidden">
                      {renderPaneBody(pane)}
                    </div>
                  )}
                </div>
              </React.Fragment>
            );
          })}
        </div>
      )}

      {/* Compact Activity Bar at Bottom when activityBarLocation === 'bottom' */}
      {region === 'sidebar' && showBottomCompositeIcons && renderCompactActivityIconBar(true)}
    </div>
  );
};
