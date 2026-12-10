import React, { useEffect, useState } from 'react';
import { computeEditorDropZone } from '../../behaviors';
import { CODEOSS_MECHANICS, Codicon, FileIcon, VSCODE_THEMES } from '../../tokens';
import { DropSplitDirection, EditorGroupLeaf, EditorTab } from '../../types';
import { UicTag, VscIconButton, VscKeybindingLabel, VscProgressBar } from '../primitives';
import type { EditorPartProps } from './EditorPart';

const getEventDropZone = (e: React.DragEvent<HTMLDivElement>): DropSplitDirection => {
  const rect = e.currentTarget.getBoundingClientRect();
  const rx = (e.clientX - rect.left) / Math.max(1, rect.width);
  const ry = (e.clientY - rect.top) / Math.max(1, rect.height);
  return computeEditorDropZone(rx, ry, e.altKey || e.shiftKey);
};

/**
 * Connected Editor Tab Concave 7px Shoulder (`connectedEditorTabs.css`)
 */
const EditorTabShoulder: React.FC<{
  side: 'left' | 'right';
  surfaceBg: string;
  stripBg: string;
  borderColor: string;
}> = ({ side, surfaceBg, stripBg, borderColor }) => (
  <span
    aria-hidden="true"
    className="pointer-events-none absolute bottom-0 w-[7px] h-[7px] z-20"
    style={{
      [side]: '-7px',
      backgroundColor: surfaceBg,
    }}
  >
    <span
      className="block w-full h-full"
      style={{
        backgroundColor: stripBg,
        borderColor,
        borderStyle: 'solid',
        borderBottomWidth: '1px',
        borderRightWidth: side === 'left' ? '1px' : 0,
        borderLeftWidth: side === 'right' ? '1px' : 0,
        borderBottomRightRadius: side === 'left' ? '7px' : undefined,
        borderBottomLeftRadius: side === 'right' ? '7px' : undefined,
      }}
    />
  </span>
);

export const EditorGroupView: React.FC<
  EditorPartProps & {
    group: EditorGroupLeaf;
    isFocusedGroup: boolean;
    canCloseGroup: boolean;
  }
> = ({
  group,
  isFocusedGroup,
  canCloseGroup,
  layout,
  treeNodes,
  onFocusGroup,
  onSelectTab,
  onKeepTab,
  onTogglePinTab,
  onRequestCloseTab,
  onCloseGroupTabs,
  onAddUntitledTab,
  onSplitGroup,
  onCloseEmptyGroup,
  onDropTabOnTab,
  onDropTabOnZone,
  renderEditorSlot,
  onSelectBreadcrumbNode,
  onContextMenu,
  onRunWatermarkCommand,
}) => {
  const [groupProgress, setGroupProgress] = useState(false);
  const [dropZone, setDropZone] = useState<DropSplitDirection | null>(null);
  const [dragOverTabId, setDragOverTabId] = useState<string | null>(null);
  const [breadcrumbOpenIdx, setBreadcrumbOpenIdx] = useState<number | null>(null);
  const [altHeld, setAltHeld] = useState(false);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'Alt') setAltHeld(true);
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'Alt') setAltHeld(false);
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  const themeMeta = VSCODE_THEMES[layout.theme];
  const isConnected = layout.editorTabStyle === 'connected';
  const isCompactDensity = layout.layoutDensity === 'compact';
  const tabRowHeight =
    layout.editorTabHeight === 'compact'
      ? CODEOSS_MECHANICS.tabRowCompactHeightPx
      : CODEOSS_MECHANICS.tabRowHeightPx;

  const pinnedTabs = group.tabs.filter((t) => t.pinned);
  const regularTabs = group.tabs.filter((t) => !t.pinned);
  const orderedTabs = [...pinnedTabs, ...regularTabs];
  const activeTab = group.tabs.find((t) => t.id === group.activeTabId) || orderedTabs[0] || null;

  const stripBg = isConnected
    ? 'var(--gui3-wb-editorGroupHeader-connectedTabsBackground, var(--gui3-wb-editorGroupHeader-tabsBackground))'
    : 'var(--gui3-wb-editorGroupHeader-tabsBackground)';
  const editorSurfaceBg = 'var(--gui3-wb-editor-background)';
  const connectedBorderColor = themeMeta.isHighContrast
    ? 'var(--gui3-wb-focusBorder)'
    : 'var(--gui3-wb-modernPanel-border, var(--gui3-wb-editorGroupHeader-tabsBorder, var(--gui3-wb-tab-border)))';

  const pulseGroupProgress = () => {
    setGroupProgress(true);
    window.setTimeout(() => setGroupProgress(false), 850);
  };

  const renderTabActionButton = (tab: EditorTab, isActive: boolean) => {
    if (tab.pinned) {
      if (layout.pinnedTabSizing === 'compact') return null;
      return (
        <span
          role="none"
          aria-hidden="true"
          title="Unpin Editor (Ctrl+K Shift+Enter)"
          onClick={(e) => {
            e.stopPropagation();
            onTogglePinTab(group.id, tab.id);
          }}
          className="w-[20px] h-[20px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] flex items-center justify-center shrink-0 hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
        >
          <Codicon name={tab.dirty ? 'pinned-dirty' : 'pinned'} size={14} />
        </span>
      );
    }

    // UXB-TAB-011: Holding Alt over a tab changes Close into Close Others
    const closeTitle = altHeld
      ? 'Close Others (Alt+Click)'
      : tab.dirty
      ? 'Unsaved Changes — Close (Ctrl+W)'
      : 'Close (Ctrl+W)';

    return (
      <span
        role="none"
        aria-hidden="true"
        title={closeTitle}
        onClick={(e) => {
          e.stopPropagation();
          if (e.altKey) {
            onCloseGroupTabs(group.id, 'others', tab.id);
          } else {
            onRequestCloseTab(group.id, tab);
          }
        }}
        className={`w-[20px] h-[20px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] flex items-center justify-center shrink-0 hover:bg-[var(--gui3-wb-toolbar-hoverBackground)] ${
          tab.dirty || isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}
      >
        {tab.dirty && !altHeld ? (
          <>
            <span className="group-hover:hidden flex items-center justify-center">
              <Codicon name="circle-filled" size={9} />
            </span>
            <span className="hidden group-hover:flex items-center justify-center">
              <Codicon name="close" size={15} />
            </span>
          </>
        ) : (
          <Codicon name={altHeld ? 'close-all' : 'close'} size={15} />
        )}
      </span>
    );
  };

  const renderTabElement = (tab: EditorTab, idx: number, rowTabs: EditorTab[], isUpperRow = false) => {
    const isActive = activeTab?.id === tab.id;
    const isFirst = idx === 0;
    const prevIsActive = idx > 0 && rowTabs[idx - 1]?.id === activeTab?.id;
    const showDivider = isConnected
      ? !isActive && !isFirst && !prevIsActive && !(isUpperRow && themeMeta.isHighContrast)
      : !isFirst && !themeMeta.isHighContrast;

    const fg = isActive
      ? isFocusedGroup
        ? 'var(--gui3-wb-modernEditorTab-activeForeground, var(--gui3-wb-tab-activeForeground))'
        : 'var(--gui3-wb-tab-unfocusedActiveForeground)'
      : isFocusedGroup
      ? 'var(--gui3-wb-tab-inactiveForeground)'
      : 'var(--gui3-wb-tab-unfocusedInactiveForeground)';

    const gitColor =
      tab.gitBadge === 'M'
        ? 'var(--gui3-wb-gitDecoration-modifiedResourceForeground)'
        : tab.gitBadge === 'A'
        ? 'var(--gui3-wb-gitDecoration-addedResourceForeground)'
        : tab.gitBadge === 'U'
        ? 'var(--gui3-wb-gitDecoration-untrackedResourceForeground)'
        : undefined;

    const roundLeft = !(isFirst && isCompactDensity);
    const isCompactSticky = tab.pinned && layout.pinnedTabSizing === 'compact';
    const isShrinkSticky = tab.pinned && layout.pinnedTabSizing === 'shrink';

    return (
      <div
        key={tab.id}
        role="tab"
        aria-selected={isActive}
        draggable
        onClick={(e) => {
          e.stopPropagation();
          onFocusGroup(group.id);
          onSelectTab(group.id, tab.id);
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          onKeepTab(group.id, tab.id);
        }}
        onAuxClick={(e) => {
          if (e.button === 1 && !tab.pinned) {
            e.preventDefault();
            e.stopPropagation();
            onRequestCloseTab(group.id, tab);
          }
        }}
        onDragStart={(e) => {
          e.dataTransfer.setData('text/vsc-tab', JSON.stringify({ groupId: group.id, tabId: tab.id }));
          e.dataTransfer.effectAllowed = 'copyMove';
        }}
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes('text/vsc-tab')) {
            e.preventDefault();
            e.stopPropagation();
            setDragOverTabId(tab.id);
          }
        }}
        onDragLeave={() => setDragOverTabId(null)}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDragOverTabId(null);
          try {
            const payload = JSON.parse(e.dataTransfer.getData('text/vsc-tab'));
            if (payload?.tabId) {
              onDropTabOnTab(payload.groupId, payload.tabId, group.id, tab.id);
            }
          } catch {
            // ignore
          }
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onFocusGroup(group.id);
          onContextMenu({
            x: e.clientX,
            y: e.clientY,
            ariaLabel: `Tab ${tab.title}`,
            entries: [
              {
                id: 'tc-close',
                label: 'Close',
                disabled: tab.pinned,
                shortcut: ['Ctrl+W'],
                action: `tab-close:${group.id}:${tab.id}`,
              },
              {
                id: 'tc-others',
                label: 'Close Others',
                disabled: group.tabs.length <= 1,
                action: `tab-close-others:${group.id}:${tab.id}`,
              },
              {
                id: 'tc-right',
                label: 'Close to the Right',
                disabled: idx >= rowTabs.length - 1,
                action: `tab-close-right:${group.id}:${tab.id}`,
              },
              { id: 'tc-saved', label: 'Close Saved', shortcut: ['Ctrl+K U'], action: `tab-close-saved:${group.id}` },
              { id: 'tc-all', label: 'Close All', shortcut: ['Ctrl+K W'], action: `tab-close-all:${group.id}` },
              { id: 'tc-reopen', label: 'Reopen Closed Editor', shortcut: ['Ctrl+Shift+T'], action: 'reopen-closed-tab' },
              { id: 'tc-sep1', label: '', separator: true },
              {
                id: 'tc-keep',
                label: 'Keep Open',
                disabled: !tab.preview,
                shortcut: ['Ctrl+K Enter'],
                action: `tab-keep:${group.id}:${tab.id}`,
              },
              {
                id: 'tc-pin',
                label: tab.pinned ? 'Unpin' : 'Pin',
                shortcut: ['Ctrl+K Shift+Enter'],
                action: `tab-pin:${group.id}:${tab.id}`,
              },
              {
                id: 'tc-dirty',
                label: tab.dirty ? 'Mark Clean' : 'Simulate Unsaved Changes (●)',
                action: `tab-dirty:${group.id}:${tab.id}`,
              },
              { id: 'tc-sep2', label: '', separator: true },
              { id: 'tc-sr', label: 'Split Right', shortcut: ['Ctrl+\\'], action: `group-split:${group.id}:right` },
              { id: 'tc-sd', label: 'Split Down', action: `group-split:${group.id}:down` },
              { id: 'tc-sep3', label: '', separator: true },
              { id: 'tc-mv-aux', label: 'Move into New Window', action: `tab-move-aux:${group.id}:${tab.id}` },
              { id: 'tc-cp-aux', label: 'Copy into New Window', shortcut: ['Ctrl+K O'], action: `tab-copy-aux:${group.id}:${tab.id}` },
            ],
          });
        }}
        style={{
          height: isUpperRow ? '28px' : `${tabRowHeight}px`,
          width: isCompactSticky
            ? `${CODEOSS_MECHANICS.pinnedTabCompactWidthPx}px`
            : isShrinkSticky
            ? `${CODEOSS_MECHANICS.pinnedTabShrinkWidthPx}px`
            : undefined,
          color: gitColor || fg,
          borderLeft: dragOverTabId === tab.id ? '2px solid var(--gui3-wb-focusBorder)' : undefined,
        }}
        className={`tab group relative flex items-center ${
          isCompactSticky
            ? 'justify-center px-1'
            : layout.tabActionLocation === 'left'
            ? 'gap-[5px] pl-[6px] pr-[10px]'
            : 'gap-[6px] pl-[10px] pr-[6px]'
        } shrink-0 cursor-pointer text-[13px]`}
      >
        {showDivider && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-1/2 -mt-[8px] w-px h-[16px]"
            style={{ backgroundColor: 'var(--gui3-wb-tab-divider, var(--gui3-wb-tab-border))' }}
          />
        )}

        {/* Tab Background Fill: Connected Tab with 7px Shoulders OR Modern Pill Tab */}
        {isConnected ? (
          isActive ? (
            isUpperRow ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-[2px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] z-0"
                style={{ backgroundColor: editorSurfaceBg }}
              />
            ) : (
              <>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 -top-px bottom-0 z-10"
                  style={{
                    backgroundColor: editorSurfaceBg,
                    borderColor: connectedBorderColor,
                    borderStyle: 'solid',
                    borderTopWidth: '1px',
                    borderRightWidth: '1px',
                    borderLeftWidth: isFirst ? 0 : '1px',
                    borderTopLeftRadius: roundLeft ? '7px' : 0,
                    borderTopRightRadius: '7px',
                  }}
                />
                {!isFirst && (
                  <EditorTabShoulder
                    side="left"
                    surfaceBg={editorSurfaceBg}
                    stripBg={stripBg}
                    borderColor={connectedBorderColor}
                  />
                )}
                <EditorTabShoulder
                  side="right"
                  surfaceBg={editorSurfaceBg}
                  stripBg={stripBg}
                  borderColor={connectedBorderColor}
                />
              </>
            )
          ) : (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-[2px] top-[2px] bottom-[2px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] opacity-0 group-hover:opacity-100 transition-opacity z-0"
              style={{
                backgroundColor:
                  'var(--gui3-wb-modernEditorTab-hoverBackground, rgba(128, 128, 128, 0.1))',
              }}
            />
          )
        ) : (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-[2px] top-[3px] bottom-[3px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] transition-opacity z-0 ${
              isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
            style={{
              backgroundColor: isActive
                ? 'var(--gui3-wb-modernEditorTab-activeBackground, var(--gui3-wb-list-inactiveSelectionBackground))'
                : 'var(--gui3-wb-modernEditorTab-hoverBackground, var(--gui3-wb-list-hoverBackground))',
              border: themeMeta.isHighContrast
                ? `1px ${isActive ? 'solid' : 'dashed'} var(--gui3-wb-contrastActiveBorder)`
                : undefined,
            }}
          />
        )}

        {/* UXB-TAB-011: Left Tab Action Location (`workbench.editor.tabActionLocation === 'left'`) */}
        {layout.tabActionLocation === 'left' && !isCompactSticky && (
          <span className="relative z-20 flex items-center">{renderTabActionButton(tab, isActive)}</span>
        )}

        {/* Genuine Seti File Icon */}
        <span
          className="relative z-20 flex items-center shrink-0"
          title={
            isCompactSticky
              ? `${tab.title} (Pinned — Right-click to Unpin)`
              : undefined
          }
        >
          <FileIcon
            fileName={tab.title}
            isLightTheme={themeMeta.isLight}
            iconTheme={layout.fileIconTheme}
            fallbackCodicon={tab.icon}
          />
        </span>

        {/* Tab Label (hidden in compact sticky mode; ellipsized in shrink sticky mode; italic when preview) */}
        {!isCompactSticky && (
          <span
            className={`relative z-20 ${
              isShrinkSticky ? 'flex-1 min-w-0' : 'max-w-[160px]'
            } truncate leading-[22px] ${tab.preview && !tab.pinned ? 'italic' : ''}`}
            title={`${tab.description ? `${tab.description}/` : ''}${tab.title}${
              tab.preview && !tab.pinned ? ' (preview)' : ''
            }`}
          >
            {tab.title}
          </span>
        )}

        {/* UXB-TAB-011: Right Tab Action Location (`workbench.editor.tabActionLocation === 'right'`, default) */}
        {layout.tabActionLocation === 'right' && !isCompactSticky && (
          <span className="relative z-20 flex items-center ml-[2px]">
            {renderTabActionButton(tab, isActive)}
          </span>
        )}
      </div>
    );
  };

  const dropZoneClass =
    dropZone === 'left'
      ? 'inset-y-0 left-0 w-1/2'
      : dropZone === 'right'
      ? 'inset-y-0 right-0 w-1/2'
      : dropZone === 'up'
      ? 'inset-x-0 top-0 h-1/2'
      : dropZone === 'down'
      ? 'inset-x-0 bottom-0 h-1/2'
      : 'inset-0';

  const hasTwoRows =
    layout.pinnedTabsSeparateRow &&
    pinnedTabs.length > 0 &&
    regularTabs.length > 0 &&
    layout.tabsMode === 'multiple';
  const mainRowTabs = hasTwoRows ? regularTabs : orderedTabs;

  // UXB-EGR-010: Hide group header actions when moved to Title Bar or set to hidden
  const showGroupEditorActions = layout.editorActionsLocation === 'default';

  return (
    <div
      onClick={() => onFocusGroup(group.id)}
      className="editor-group-container relative flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden"
      style={{ backgroundColor: editorSurfaceBg }}
    >
      {/* 1. div.title.tabs — Connected / Pill EditorTitleControl */}
      {layout.tabsMode !== 'none' && group.tabs.length > 0 && (
        <div style={{ backgroundColor: stripBg }} className="title tabs relative flex flex-col shrink-0">
          {hasTwoRows && (
            <div className="flex items-center pl-[2px] pt-[2px] overflow-x-auto">
              {pinnedTabs.map((t, i) => renderTabElement(t, i, pinnedTabs, true))}
              <UicTag id="UIC-EDA-008" show={layout.showUicIds} className="ml-2" />
            </div>
          )}

          <div
            onDoubleClick={() => onAddUntitledTab(group.id)}
            style={{ minHeight: `${tabRowHeight}px` }}
            className="tabs-and-actions-container relative flex items-center justify-between"
          >
            {isConnected && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 right-0 h-px z-0"
                style={{ backgroundColor: connectedBorderColor }}
              />
            )}

            {layout.tabsMode === 'single' && activeTab ? (
              <div
                style={{ height: `${tabRowHeight}px` }}
                className="relative z-10 px-3 flex items-center gap-2 text-[13px] min-w-0"
              >
                <FileIcon
                  fileName={activeTab.title}
                  isLightTheme={themeMeta.isLight}
                  iconTheme={layout.fileIconTheme}
                  fallbackCodicon={activeTab.icon}
                />
                <span className="font-medium truncate">{activeTab.title}</span>
                <UicTag id="UIC-EDA-006" show={layout.showUicIds} />
              </div>
            ) : (
              <>
                <div
                  role="tablist"
                  aria-label="Open Editor Tabs"
                  aria-multiselectable="true"
                  tabIndex={0}
                  onWheel={(e) => {
                    if (layout.tabsMode !== 'wrap' && e.deltaY !== 0) {
                      e.currentTarget.scrollLeft += e.deltaY;
                    }
                  }}
                  className={`tabs-container flex items-center min-w-0 flex-1 pr-[4px] ${
                    !isConnected ? 'pl-[2px]' : ''
                  } ${layout.tabsMode === 'wrap' ? 'flex-wrap' : 'overflow-x-auto'}`}
                >
                  {mainRowTabs.map((t, i) => renderTabElement(t, i, mainRowTabs, false))}
                </div>
                <button
                  type="button"
                  aria-label="New File"
                  title="New File... (Double-click empty tab bar)"
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddUntitledTab(group.id);
                  }}
                  className="relative z-10 w-[24px] h-[24px] mx-[4px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] flex items-center justify-center hover:bg-[var(--gui3-wb-toolbar-hoverBackground)] shrink-0"
                >
                  <Codicon name="add" size={15} />
                </button>
              </>
            )}

            {showGroupEditorActions && (
              <div
                className="editor-actions relative z-10 flex items-center gap-[4px] px-[6px] shrink-0"
                onDoubleClick={(e) => e.stopPropagation()}
              >
                <UicTag id="UIC-EDA-002" show={layout.showUicIds} className="mr-1" />
                <VscIconButton
                  icon="split-horizontal"
                  title="Split Editor Right (Ctrl+\) [Alt+Click to Split Down]"
                  size={16}
                  onClick={(e) => {
                    onSplitGroup(group.id, e.altKey ? 'down' : 'right');
                  }}
                />
                <VscIconButton
                  icon="ellipsis"
                  title="More Actions..."
                  size={16}
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    pulseGroupProgress();
                    onContextMenu({
                      x: Math.max(8, rect.left - 190),
                      y: rect.bottom + 2,
                      entries: [
                        { id: 'ga-sr', label: 'Split Right', shortcut: ['Ctrl+\\'], action: `group-split:${group.id}:right` },
                        { id: 'ga-sd', label: 'Split Down', action: `group-split:${group.id}:down` },
                        { id: 'ga-sep0', label: '', separator: true },
                        {
                          id: 'ga-conn',
                          label: isConnected ? 'Switch to Pill Tabs' : 'Switch to Connected Tabs',
                          action: isConnected ? 'tab-style:pill' : 'tab-style:connected',
                        },
                        {
                          id: 'ga-ealoc',
                          label: 'Move Editor Actions to Title Bar',
                          action: 'editor-actions-loc:titleBar',
                        },
                        { id: 'ga-reopen', label: 'Reopen Closed Editor', shortcut: ['Ctrl+Shift+T'], action: 'reopen-closed-tab' },
                        { id: 'ga-sep1', label: '', separator: true },
                        { id: 'ga-saved', label: 'Close Saved', shortcut: ['Ctrl+K U'], action: `tab-close-saved:${group.id}` },
                        { id: 'ga-all', label: 'Close All', shortcut: ['Ctrl+K W'], action: `tab-close-all:${group.id}` },
                      ],
                    });
                  }}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. div.breadcrumbs-below-tabs — BreadcrumbsControl (22px, Seti file icon on file crumb) */}
      {layout.breadcrumbsVisible && activeTab && (
        <div
          style={{
            height: `${CODEOSS_MECHANICS.breadcrumbsHeightPx}px`,
            backgroundColor: 'var(--gui3-wb-breadcrumb-background)',
            color: 'var(--gui3-wb-breadcrumb-foreground)',
            borderBottom: themeMeta.isHighContrast
              ? '1px solid var(--gui3-wb-contrastBorder)'
              : undefined,
          }}
          className="breadcrumbs-below-tabs relative flex items-center gap-[2px] px-3 text-[12px] shrink-0"
        >
          {activeTab.breadcrumbs.map((crumb, idx) => {
            const isFileCrumb = idx === activeTab.breadcrumbs.length - 1;
            return (
              <React.Fragment key={`${crumb}-${idx}`}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setBreadcrumbOpenIdx(breadcrumbOpenIdx === idx ? null : idx);
                  }}
                  className="px-1 h-[18px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] inline-flex items-center gap-1 hover:bg-[var(--gui3-wb-toolbar-hoverBackground)] hover:text-[var(--gui3-wb-breadcrumb-focusForeground)] truncate"
                >
                  {isFileCrumb && (
                    <FileIcon
                      fileName={crumb}
                      isLightTheme={themeMeta.isLight}
                      iconTheme={layout.fileIconTheme}
                      fallbackCodicon={activeTab.icon}
                      size={12}
                    />
                  )}
                  <span>{crumb}</span>
                </button>
                <Codicon name="chevron-right" size={14} className="opacity-60" />
              </React.Fragment>
            );
          })}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setBreadcrumbOpenIdx(breadcrumbOpenIdx === 99 ? null : 99);
            }}
            title="Outline Symbols"
            className="px-1 h-[18px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] inline-flex items-center hover:bg-[var(--gui3-wb-toolbar-hoverBackground)] opacity-75 hover:opacity-100"
          >
            <span>...</span>
          </button>

          <UicTag id="UIC-NAV-008" show={layout.showUicIds} className="ml-2" />

          {breadcrumbOpenIdx !== null && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setBreadcrumbOpenIdx(null)} />
              <div
                style={{
                  backgroundColor: 'var(--gui3-wb-breadcrumbPicker-background)',
                  borderColor: 'var(--gui3-wb-widget-border)',
                  boxShadow: 'var(--gui3-wb-shadow-lg)',
                }}
                className="vsc-frosted-overlay absolute left-4 top-full mt-0.5 z-50 w-64 max-h-56 overflow-y-auto p-1 rounded-[var(--gui3-wb-cornerRadius-large,8px)] border text-[12px]"
              >
                <UicTag id="UIC-NAV-009" show={layout.showUicIds} className="m-1" />
                {(treeNodes[4]?.children?.[0]?.children?.[2]?.children?.[0]?.children || treeNodes).map(
                  (item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setBreadcrumbOpenIdx(null);
                        onSelectBreadcrumbNode(item);
                      }}
                      className="w-full px-2 h-[22px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] flex items-center gap-1.5 text-left hover:bg-[var(--gui3-wb-list-hoverBackground)]"
                    >
                      {item.type === 'folder' ? (
                        <Codicon name="chevron-right" size={14} className="opacity-75" />
                      ) : (
                        <FileIcon
                          fileName={item.name}
                          isLightTheme={themeMeta.isLight}
                          iconTheme={layout.fileIconTheme}
                        />
                      )}
                      <span className="truncate">{item.name}</span>
                    </button>
                  )
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* 3. div.monaco-progress-container */}
      <div className="monaco-progress-container shrink-0">
        <VscProgressBar active={groupProgress} />
      </div>

      {/* 4. div.editor-container > div (Out-of-scope inner editor mount left strictly empty!) */}
      <div
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes('text/vsc-tab')) {
            e.preventDefault();
            setDropZone(getEventDropZone(e));
          }
        }}
        onDragLeave={() => setDropZone(null)}
        onDrop={(e) => {
          if (!e.dataTransfer.types.includes('text/vsc-tab')) return;
          e.preventDefault();
          const zone = getEventDropZone(e);
          const copyMode = e.ctrlKey;
          setDropZone(null);
          try {
            const payload = JSON.parse(e.dataTransfer.getData('text/vsc-tab'));
            if (payload?.tabId) {
              onDropTabOnZone(payload.groupId, payload.tabId, group.id, zone, copyMode);
            }
          } catch {
            // ignore
          }
        }}
        className="editor-container relative flex-1 flex flex-col min-h-0 overflow-hidden"
      >
        {dropZone && (
          <div
            aria-hidden="true"
            style={{
              backgroundColor: 'var(--gui3-wb-editorGroup-dropBackground)',
            }}
            className={`pointer-events-none absolute z-30 transition-all ${dropZoneClass}`}
          />
        )}

        {!activeTab ? (
          <div
            style={{ backgroundColor: 'var(--gui3-wb-editorGroup-emptyBackground, var(--gui3-wb-editor-background))' }}
            className="editor-group-watermark flex-1 flex flex-col items-center justify-center p-6 gap-5"
          >
            <svg
              aria-hidden="true"
              viewBox="172 172 680 680"
              width="176"
              height="176"
              style={{
                color: themeMeta.isHighContrast
                  ? themeMeta.isLight
                    ? '#d9d9d9'
                    : '#3c3c3c'
                  : themeMeta.isLight
                  ? 'rgba(0, 0, 0, 0.07)'
                  : 'rgba(0, 0, 0, 0.28)',
              }}
            >
              <path
                fill="currentColor"
                fillRule="evenodd"
                transform="skewX(-10) translate(90 0)"
                d="M442 172H582A120 120 0 0 1 702 292V732A120 120 0 0 1 582 852H442A120 120 0 0 1 322 732V292A120 120 0 0 1 442 172ZM450 350H490A14 14 0 0 1 504 364V424A14 14 0 0 1 490 438H450A14 14 0 0 1 436 424V364A14 14 0 0 1 450 350ZM574 350H614A14 14 0 0 1 628 364V424A14 14 0 0 1 614 438H574A14 14 0 0 1 560 424V364A14 14 0 0 1 574 350Z"
              />
            </svg>

            <UicTag id="UIC-EDA-011" show={layout.showUicIds} />

            <div className="w-full max-w-[290px] flex flex-col text-[13px]">
              {[
                { label: 'Show All Commands', icon: 'list-selection', chords: ['F1'], action: 'quick-commands' },
                { label: 'Go to File', icon: 'go-to-file', chords: ['Ctrl', 'P'], action: 'quick-files' },
                { label: 'Find in Files', icon: 'search', chords: ['Ctrl', 'Shift', 'F'], action: 'focus-search' },
                { label: 'Start Debugging', icon: 'debug-alt', chords: ['F5'], action: 'toggle-debug-toolbar' },
                { label: 'Toggle Terminal', icon: 'terminal', chords: ['Ctrl', 'J'], action: 'toggle-panel' },
              ].map((row) => (
                <button
                  key={row.label}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRunWatermarkCommand?.(row.action);
                  }}
                  className="flex items-center gap-[8px] h-[28px] px-[8px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] cursor-pointer text-left hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
                >
                  <span style={{ color: 'var(--gui3-wb-descriptionForeground)' }} className="flex items-center">
                    <Codicon name={row.icon} size={16} />
                  </span>
                  <span className="flex-1 truncate" style={{ color: 'var(--gui3-wb-foreground)' }}>
                    {row.label}
                  </span>
                  <VscKeybindingLabel chords={row.chords} />
                </button>
              ))}
            </div>

            {canCloseGroup && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseEmptyGroup(group.id);
                }}
                className="text-[12px] px-2.5 py-1 rounded-[var(--gui3-wb-cornerRadius-small,4px)] hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
                style={{ color: 'var(--gui3-wb-textLink-foreground, var(--gui3-wb-focusBorder))' }}
              >
                Close Empty Group
              </button>
            )}
          </div>
        ) : (
          /* Exact out-of-scope inner selector target strictly left empty per user request:
             #workbench.parts.editor > div.content > div > div > div > div > div.monaco-scrollable-element
               > div.split-view-container > div > div > div.editor-container > div */
          renderEditorSlot ? (
            <div className="w-full h-full flex-1 overflow-auto select-text" data-editor-mount="atlas-domain" tabIndex={0}>
              {renderEditorSlot(activeTab, group)}
            </div>
          ) : (
            <div className="w-full h-full flex-1" data-editor-mount="ignored" />
          )
        )}
      </div>
    </div>
  );
};
