import React, { useRef } from 'react';
import { Codicon, FileIcon, VSCODE_THEMES } from '../../tokens';
import {
  AuxiliaryEditorWindowDescriptor,
  EditorTab,
  ShellLayoutState,
} from '../../types';
import { UicTag } from '../primitives';

export interface AuxiliaryEditorWindowsHostProps {
  windows: AuxiliaryEditorWindowDescriptor[];
  layout: ShellLayoutState;
  onUpdateWindow: (id: string, patch: Partial<AuxiliaryEditorWindowDescriptor>) => void;
  onSelectAuxTab: (winId: string, tabId: string) => void;
  onCloseAuxTab: (winId: string, tab: EditorTab) => void;
  onMergeAndCloseWindow: (winId: string) => void;
  renderEditorSlot?: (tab: EditorTab) => React.ReactNode;
}

/**
 * UXB-WIN-001..006 & UXB-TTL-019 (`220-windows.toml`, `auxiliaryWindowService.ts`):
 * - Detached floating Desktop Electron `BrowserWindow` hosting an `EditorPart` (no menu bar, no Command Center).
 * - Supports `Always on Top` pin (`UXB-WIN-004`), `Auxiliary Window Compact Mode` (`UXB-WIN-003` — slims title bar & drops status bar),
 *   draggable window header, bottom-right resize handle, Connected/Pill Seti tabs, Breadcrumbs, and strictly empty `div.editor-container > div`!
 * - Closing the auxiliary window returns all its editors cleanly into the main window's active editor group (`UXB-WIN-005`).
 */
export const AuxiliaryEditorWindowsHost: React.FC<AuxiliaryEditorWindowsHostProps> = ({
  windows,
  layout,
  onUpdateWindow,
  onSelectAuxTab,
  onCloseAuxTab,
  onMergeAndCloseWindow,
  renderEditorSlot,
}) => {
  const dragRef = useRef<{ id: string; startX: number; startY: number; origX: number; origY: number } | null>(null);
  const resizeRef = useRef<{ id: string; startX: number; startY: number; origW: number; origH: number } | null>(null);

  if (windows.length === 0) return null;

  const themeMeta = VSCODE_THEMES[layout.theme];
  const isMac = layout.desktopPlatform === 'mac';

  return (
    <>
      {windows.map((win, idx) => {
        const activeTab = win.tabs.find((t) => t.id === win.activeTabId) || win.tabs[0] || null;
        const anyDirty = win.tabs.some((t) => t.dirty);
        const zIndex = win.alwaysOnTop ? 2535 + idx : 2480 + idx;

        return (
          <div
            key={win.id}
            role="dialog"
            aria-label={`Auxiliary Editor Window — ${activeTab?.title || 'Empty'}`}
            style={{
              left: `${win.x}px`,
              top: `${win.y}px`,
              width: `${win.width}px`,
              height: `${win.height}px`,
              zIndex,
              backgroundColor: 'var(--gui3-wb-editor-background)',
              borderColor: win.alwaysOnTop
                ? 'var(--gui3-wb-focusBorder)'
                : 'var(--gui3-wb-widget-border, var(--gui3-wb-surface-border))',
              boxShadow: '0 16px 44px rgba(0, 0, 0, 0.38)',
            }}
            className="fixed rounded-[var(--gui3-wb-cornerRadius-large,8px)] border flex flex-col overflow-hidden select-none"
          >
            {/* UXB-TTL-019: Auxiliary Window Title Bar (no menu bar, no command center) */}
            <div
              onPointerDown={(e) => {
                if ((e.target as HTMLElement).closest('button')) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                dragRef.current = {
                  id: win.id,
                  startX: e.clientX,
                  startY: e.clientY,
                  origX: win.x,
                  origY: win.y,
                };
              }}
              onPointerMove={(e) => {
                if (!dragRef.current || dragRef.current.id !== win.id) return;
                const nx = Math.max(12, Math.min(window.innerWidth - 220, dragRef.current.origX + (e.clientX - dragRef.current.startX)));
                const ny = Math.max(12, Math.min(window.innerHeight - 120, dragRef.current.origY + (e.clientY - dragRef.current.startY)));
                onUpdateWindow(win.id, { x: nx, y: ny });
              }}
              onPointerUp={() => {
                dragRef.current = null;
              }}
              style={{
                height: win.compact ? '28px' : '32px',
                backgroundColor: 'var(--gui3-wb-titleBar-activeBackground)',
                color: 'var(--gui3-wb-titleBar-activeForeground)',
                borderBottom: '1px solid var(--gui3-wb-titleBar-border, var(--gui3-wb-surface-border))',
              }}
              className="flex items-center justify-between cursor-grab active:cursor-grabbing shrink-0"
            >
              <div className="flex items-center gap-2 pl-2.5 min-w-0">
                {isMac && (
                  <button
                    type="button"
                    title="Close Auxiliary Window (Merge Editors Back)"
                    onClick={() => onMergeAndCloseWindow(win.id)}
                    className="w-[12px] h-[12px] rounded-full flex items-center justify-center mr-1"
                    style={{ backgroundColor: '#ff5f57', color: '#4d0000' }}
                  >
                    {anyDirty && <span className="w-[4px] h-[4px] rounded-full bg-[#4d0000]" />}
                  </button>
                )}
                <span className="text-[12px] truncate">
                  {activeTab ? `${activeTab.dirty ? '● ' : ''}${activeTab.title} — vscode (Auxiliary Window)` : 'Auxiliary Window'}
                </span>
                <UicTag id="UIC-WIN-002" show={layout.showUicIds} />
              </div>

              <div className="flex items-center h-full shrink-0">
                {/* UXB-WIN-003: Compact Auxiliary Mode Toggle */}
                <button
                  type="button"
                  title={win.compact ? 'Disable Compact Auxiliary Window Mode' : 'Enable Compact Auxiliary Window Mode (UXB-WIN-003)'}
                  onClick={() => onUpdateWindow(win.id, { compact: !win.compact })}
                  className="w-[24px] h-[22px] mr-0.5 rounded-[4px] flex items-center justify-center hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
                >
                  <Codicon name={win.compact ? 'screen-normal' : 'screen-full'} size={14} />
                </button>

                {/* UXB-WIN-004: Always on Top Pin Toggle */}
                <button
                  type="button"
                  title={win.alwaysOnTop ? 'Disable Always on Top (UXB-WIN-004)' : 'Enable Always on Top (UXB-WIN-004)'}
                  onClick={() => onUpdateWindow(win.id, { alwaysOnTop: !win.alwaysOnTop })}
                  className="w-[24px] h-[22px] mr-1 rounded-[4px] flex items-center justify-center hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
                  style={{
                    color: win.alwaysOnTop ? 'var(--gui3-wb-focusBorder)' : undefined,
                  }}
                >
                  <Codicon name={win.alwaysOnTop ? 'pinned' : 'pin'} size={14} />
                </button>

                {!isMac && (
                  <button
                    type="button"
                    title="Close Auxiliary Window & Return Editors to Main Window (UXB-WIN-005)"
                    onClick={() => onMergeAndCloseWindow(win.id)}
                    className="w-[40px] h-full flex items-center justify-center hover:bg-[#e81123] hover:text-white transition-colors"
                  >
                    <Codicon name="chrome-close" size={15} />
                  </button>
                )}
              </div>
            </div>

            {/* Auxiliary Window Tab Strip */}
            <div
              style={{
                backgroundColor:
                  'var(--gui3-wb-editorGroupHeader-connectedTabsBackground, var(--gui3-wb-editorGroupHeader-tabsBackground))',
                borderBottom: '1px solid var(--gui3-wb-editorGroupHeader-tabsBorder, var(--gui3-wb-surface-border))',
              }}
              className="h-[34px] flex items-center justify-between px-1.5 shrink-0"
            >
              <div className="flex items-center gap-1 overflow-x-auto min-w-0 h-full">
                {win.tabs.map((t) => {
                  const isActive = activeTab?.id === t.id;
                  return (
                    <div
                      key={t.id}
                      onClick={() => onSelectAuxTab(win.id, t.id)}
                      style={{
                        backgroundColor: isActive ? 'var(--gui3-wb-editor-background)' : 'transparent',
                        color: isActive ? 'var(--gui3-wb-tab-activeForeground)' : 'var(--gui3-wb-tab-inactiveForeground)',
                      }}
                      className="h-[28px] px-2.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] flex items-center gap-1.5 text-[12.5px] cursor-pointer shrink-0 hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
                    >
                      <FileIcon
                        fileName={t.title}
                        isLightTheme={themeMeta.isLight}
                        iconTheme={layout.fileIconTheme}
                        fallbackCodicon={t.icon}
                      />
                      <span className={`truncate max-w-[140px] ${t.preview ? 'italic' : ''}`}>{t.title}</span>
                      <button
                        type="button"
                        title="Return Tab to Main Window / Close"
                        onClick={(e) => {
                          e.stopPropagation();
                          onCloseAuxTab(win.id, t);
                        }}
                        className="w-[18px] h-[18px] rounded-[3px] flex items-center justify-center hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
                      >
                        <Codicon name={t.dirty ? 'circle-filled' : 'close'} size={t.dirty ? 9 : 13} />
                      </button>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                title="Merge Back into Main Window"
                onClick={() => onMergeAndCloseWindow(win.id)}
                className="px-2 h-[22px] rounded-[4px] text-[11px] flex items-center gap-1 shrink-0 hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
              >
                <Codicon name=" empty-window" size={12} className="hidden" />
                <Codicon name="sign-in" size={13} />
                <span>Dock</span>
              </button>
            </div>

            {/* Auxiliary Window Breadcrumbs (hidden in compact mode) */}
            {!win.compact && layout.breadcrumbsVisible && activeTab && (
              <div
                style={{
                  height: '22px',
                  backgroundColor: 'var(--gui3-wb-breadcrumb-background)',
                  color: 'var(--gui3-wb-breadcrumb-foreground)',
                }}
                className="px-3 flex items-center gap-1 text-[11.5px] shrink-0"
              >
                {activeTab.breadcrumbs.map((c, i) => (
                  <React.Fragment key={`${c}-${i}`}>
                    <span className="truncate">{c}</span>
                    {i < activeTab.breadcrumbs.length - 1 && (
                      <Codicon name="chevron-right" size={13} className="opacity-60" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}

            {/* Out-of-scope inner editor mount strictly empty (`div.editor-container > div`) */}
            <div className="editor-container flex-1 flex flex-col min-h-0 overflow-hidden">
              {renderEditorSlot && activeTab ? (
                <div className="w-full h-full flex-1 overflow-auto select-text" data-editor-mount="atlas-domain-auxiliary" tabIndex={0}>
                  {renderEditorSlot(activeTab)}
                </div>
              ) : (
                <div className="w-full h-full flex-1" data-editor-mount="ignored-auxiliary" />
              )}
            </div>

            {/* UXB-WIN-003: Auxiliary Window Status Bar (dropped when compact === true) */}
            {!win.compact && layout.statusBarVisible && (
              <div
                style={{
                  height: '22px',
                  backgroundColor: 'var(--gui3-wb-statusBar-background)',
                  color: 'var(--gui3-wb-statusBar-foreground)',
                  borderTop: '1px solid var(--gui3-wb-statusBar-border, var(--gui3-wb-surface-border))',
                }}
                className="px-2.5 flex items-center justify-between text-[11px] shrink-0"
              >
                <span>Auxiliary Window • Floating Desktop EditorPart</span>
                <span>{activeTab?.title || ''} • UTF-8</span>
              </div>
            )}

            {/* Bottom-Right Resize Grip */}
            <div
              title="Resize Auxiliary Window"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                resizeRef.current = {
                  id: win.id,
                  startX: e.clientX,
                  startY: e.clientY,
                  origW: win.width,
                  origH: win.height,
                };
              }}
              onPointerMove={(e) => {
                if (!resizeRef.current || resizeRef.current.id !== win.id) return;
                const nw = Math.max(320, Math.min(920, resizeRef.current.origW + (e.clientX - resizeRef.current.startX)));
                const nh = Math.max(200, Math.min(680, resizeRef.current.origH + (e.clientY - resizeRef.current.startY)));
                onUpdateWindow(win.id, { width: nw, height: nh });
              }}
              onPointerUp={() => {
                resizeRef.current = null;
              }}
              className="absolute bottom-0 right-0 w-3.5 h-3.5 cursor-nwse-resize z-30"
            />
          </div>
        );
      })}
    </>
  );
};
