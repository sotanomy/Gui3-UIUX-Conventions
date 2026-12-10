import React, { useRef, useState } from 'react';
import { CODEOSS_MECHANICS, Codicon } from '../../tokens';
import {
  ContextMenuRequest,
  DropSplitDirection,
  EditorGridNode,
  EditorTab,
  ShellLayoutState,
  TreeNodeItem,
} from '../../types';
import { Sash, UicTag, VscIconButton } from '../primitives';
import { EditorBranchSplitItems } from './EditorBranchSplit';
import { EditorGroupView } from './EditorGroupView';

export interface EditorPartProps {
  grid: EditorGridNode;
  activeGroupId: string;
  layout: ShellLayoutState;
  isOuterLeft?: boolean;
  treeNodes: TreeNodeItem[];
  partFocused?: boolean;
  floatingDebugBar: boolean;
  onStopFloatingDebugBar: () => void;
  onNavigateHistory?: (dir: 'back' | 'forward') => void;
  onFocusGroup: (groupId: string) => void;
  onSelectTab: (groupId: string, tabId: string) => void;
  onKeepTab: (groupId: string, tabId: string) => void;
  onTogglePinTab: (groupId: string, tabId: string) => void;
  onToggleDirtyTab: (groupId: string, tabId: string) => void;
  onRequestCloseTab: (groupId: string, tab: EditorTab) => void;
  onCloseGroupTabs: (groupId: string, mode: 'others' | 'right' | 'saved' | 'all', refTabId?: string) => void;
  onAddUntitledTab: (groupId: string) => void;
  onSplitGroup: (groupId: string, direction: 'left' | 'right' | 'up' | 'down') => void;
  onCloseEmptyGroup: (groupId: string) => void;
  onResizeBranch: (branchId: string, ratio: number) => void;
  onDropTabOnTab: (srcGroupId: string, tabId: string, dstGroupId: string, beforeTabId: string) => void;
  onDropTabOnZone: (
    srcGroupId: string,
    tabId: string,
    dstGroupId: string,
    zone: DropSplitDirection,
    copyMode?: boolean
  ) => void;
  onSelectBreadcrumbNode: (node: TreeNodeItem) => void;
  onUpdateCenteredMargin: (nextWidth: number) => void;
  onTriggerToast: (msg: string) => void;
  onContextMenu: (req: ContextMenuRequest) => void;
  onRunWatermarkCommand?: (action: string) => void;
  renderEditorSlot?: (tab: EditorTab, group: any) => React.ReactNode;
}

/**
 * UIC-EDA-001..017 & VS Code 1.150.0 `modernUI/browser/media/editorBorder.css`:
 * - Uses `--gui3-wb-editorArea-cornerRadius` (`0px` in Compact density, omits left border on shared seam).
 * - Shows floating draggable `DebugToolBar` only when `debug.toolBarLocation === 'floating'` (`UXB-DBG-001`).
 * - Authentic `#workbench.parts.editor` DOM hierarchy:
 *   `#workbench.parts.editor > div.content > div > div > div > div > div.monaco-scrollable-element`
 *     `> div.split-view-container > div > div > div.editor-container > div` (strictly empty/ignored!).
 */
export const EditorPart: React.FC<EditorPartProps> = (props) => {
  const {
    grid,
    activeGroupId,
    layout,
    isOuterLeft = false,
    partFocused = false,
    floatingDebugBar,
    onStopFloatingDebugBar,
    onNavigateHistory,
    onUpdateCenteredMargin,
    onTriggerToast,
  } = props;

  const marginStartRef = useRef<number>(layout.centeredMarginWidth);
  const [debugXOffset, setDebugXOffset] = useState<number>(0);
  const debugDragStartRef = useRef<{ startX: number; origOffset: number } | null>(null);

  const isCompactDensity = layout.layoutDensity === 'compact';

  const renderSplitViewChildren = (node: EditorGridNode, hasSiblings: boolean): React.ReactNode => {
    if (node.type === 'leaf') {
      return (
        <div className="split-view-view flex-1 flex min-w-0 min-h-0 overflow-hidden">
          <EditorGroupView
            renderEditorSlot={props.renderEditorSlot}
            group={node}
            isFocusedGroup={node.id === activeGroupId}
            canCloseGroup={hasSiblings}
            {...props}
          />
        </div>
      );
    }
    return (
      <EditorBranchSplitItems
        branch={node}
        onResizeBranch={props.onResizeBranch}
        renderNode={(child) =>
          child.type === 'leaf' ? (
            <EditorGroupView
              group={child}
              isFocusedGroup={child.id === activeGroupId}
              canCloseGroup
              {...props}
            />
          ) : (
            <div className="monaco-grid-branch-node flex-1 flex min-w-0 min-h-0 overflow-hidden">
              <div className="monaco-split-view2 flex-1 flex min-w-0 min-h-0 overflow-hidden">
                <div className="monaco-scrollable-element flex-1 flex min-w-0 min-h-0 overflow-hidden">
                  <div
                    className={`split-view-container flex-1 flex min-w-0 min-h-0 overflow-hidden ${
                      child.direction === 'horizontal' ? 'flex-row' : 'flex-col'
                    }`}
                  >
                    {renderSplitViewChildren(child, true)}
                  </div>
                </div>
              </div>
            </div>
          )
        }
      />
    );
  };

  const rootSplitDir =
    grid.type === 'branch' && grid.direction === 'vertical' ? 'flex-col' : 'flex-row';

  return (
    <main
      id="workbench.parts.editor"
      role="main"
      aria-label="Editor Part"
      onMouseUp={(e) => {
        if (e.button === 3) {
          e.preventDefault();
          onNavigateHistory?.('back');
        } else if (e.button === 4) {
          e.preventDefault();
          onNavigateHistory?.('forward');
        }
      }}
      style={{
        backgroundColor: 'var(--gui3-wb-editor-background)',
        borderColor: 'var(--gui3-wb-editorGroup-border, var(--gui3-wb-surface-border))',
        borderRadius: isCompactDensity
          ? 0
          : 'var(--gui3-wb-editorArea-cornerRadius, var(--gui3-wb-cornerRadius-large, 8px))',
      }}
      className={`part editor ${
        isOuterLeft ? 'floating-editor-outer-left' : ''
      } relative flex-1 flex min-w-0 min-h-0 overflow-hidden select-none ${
        isCompactDensity
          ? isOuterLeft
            ? 'border'
            : 'border-t border-r border-b'
          : 'border'
      } ${partFocused ? 'monaco-part-focused' : ''}`}
    >
      {/* UXB-DBG-001: Floating Draggable DebugToolBar when debug.toolBarLocation === 'floating' */}
      {floatingDebugBar && layout.debugToolBarLocation === 'floating' && (
        <div
          style={{
            transform: `translateX(calc(-50% + ${debugXOffset}px))`,
            backgroundColor: 'var(--gui3-wb-debugToolBar-background, var(--gui3-wb-editorWidget-background))',
            borderColor: 'var(--gui3-wb-debugToolBar-border, var(--gui3-wb-widget-border))',
            boxShadow: 'var(--gui3-wb-shadow-lg)',
          }}
          className="vsc-frosted-overlay absolute top-1.5 left-1/2 z-40 h-[28px] px-1.5 rounded-[var(--gui3-wb-cornerRadius-medium,6px)] border flex items-center gap-0.5"
        >
          <span
            role="presentation"
            title="Drag Debug Toolbar (Double-click to reset to center)"
            onDoubleClick={(e) => {
              e.stopPropagation();
              setDebugXOffset(0);
            }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              debugDragStartRef.current = { startX: e.clientX, origOffset: debugXOffset };
            }}
            onPointerMove={(e) => {
              if (!debugDragStartRef.current) return;
              const dx = e.clientX - debugDragStartRef.current.startX;
              setDebugXOffset(Math.max(-240, Math.min(240, debugDragStartRef.current.origOffset + dx)));
            }}
            onPointerUp={() => {
              debugDragStartRef.current = null;
            }}
            className="px-0.5 cursor-grab opacity-60 hover:opacity-100 flex items-center"
          >
            <Codicon name="gripper" size={14} />
          </span>
          <VscIconButton
            icon="debug-pause"
            title="Pause (F6)"
            size={14}
            onClick={() => onTriggerToast('Paused on breakpoint in workbench.ts:139')}
          />
          <VscIconButton
            icon="debug-step-over"
            title="Step Over (F10)"
            size={14}
            onClick={() => onTriggerToast('Stepped over statement in workbench.ts')}
          />
          <VscIconButton
            icon="debug-restart"
            title="Restart (Ctrl+Shift+F5)"
            size={14}
            onClick={() => onTriggerToast('Restarted Web Extension Host session')}
          />
          <VscIconButton
            icon="debug-stop"
            title="Stop (Shift+F5)"
            size={14}
            onClick={onStopFloatingDebugBar}
          />
        </div>
      )}

      {/* CenteredViewLayout Resizable Left Gutter */}
      {layout.centeredEditorLayout && (
        <>
          <div
            style={{
              width: `${layout.centeredMarginWidth}px`,
              backgroundColor: 'var(--gui3-wb-editor-background)',
              borderRight: '1px solid var(--gui3-wb-editorGroup-border)',
            }}
            className="hidden lg:flex items-center justify-center shrink-0 text-[10px] opacity-40"
          >
            <UicTag id="UIC-LAY-009" show={layout.showUicIds} />
          </div>
          <Sash
            orientation="vertical"
            className="hidden lg:flex"
            onDragStart={() => {
              marginStartRef.current = layout.centeredMarginWidth;
            }}
            onDragDelta={(dx) =>
              onUpdateCenteredMargin(
                Math.min(280, Math.max(CODEOSS_MECHANICS.centeredMarginMinimumPx, marginStartRef.current + dx))
              )
            }
            onReset={() => onUpdateCenteredMargin(96)}
          />
        </>
      )}

      {/* Exact live vscode.dev EditorPart DOM chain:
          #workbench.parts.editor > div.content > div > div > div > div > div.monaco-scrollable-element > div.split-view-container */}
      <div className="content flex-1 flex min-w-0 min-h-0 overflow-hidden">
        <div className="monaco-grid-view flex-1 flex min-w-0 min-h-0 overflow-hidden">
          <div className="monaco-grid-branch-node flex-1 flex min-w-0 min-h-0 overflow-hidden">
            <div className="monaco-split-view2 flex-1 flex min-w-0 min-h-0 overflow-hidden">
              <div className="monaco-editor-grid-layout flex-1 flex min-w-0 min-h-0 overflow-hidden">
                <div className="monaco-scrollable-element flex-1 flex min-w-0 min-h-0 overflow-hidden">
                  <div
                    className={`split-view-container flex-1 flex min-w-0 min-h-0 overflow-hidden ${rootSplitDir}`}
                  >
                    {renderSplitViewChildren(grid, grid.type === 'branch')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CenteredViewLayout Resizable Right Gutter */}
      {layout.centeredEditorLayout && (
        <>
          <Sash
            orientation="vertical"
            className="hidden lg:flex"
            onDragStart={() => {
              marginStartRef.current = layout.centeredMarginWidth;
            }}
            onDragDelta={(dx) =>
              onUpdateCenteredMargin(
                Math.min(280, Math.max(CODEOSS_MECHANICS.centeredMarginMinimumPx, marginStartRef.current - dx))
              )
            }
            onReset={() => onUpdateCenteredMargin(96)}
          />
          <div
            style={{
              width: `${layout.centeredMarginWidth}px`,
              backgroundColor: 'var(--gui3-wb-editor-background)',
              borderLeft: '1px solid var(--gui3-wb-editorGroup-border)',
            }}
            className="hidden lg:block shrink-0"
          />
        </>
      )}
    </main>
  );
};
