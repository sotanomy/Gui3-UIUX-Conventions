import React from 'react';
import {
  clampZoomLevel,
  computeZoomPercent,
  resolveActivityBarLocationChange,
  resolvePanelAlignmentPatch,
  resolveToggleActivityBarLabels,
  resolveToggleActivityBarVisibility,
  resolveToggleEditorVisibility,
} from '../../behaviors';
import {
  CODEOSS_MECHANICS,
  Codicon,
  clampCornerRadiusToken,
  clampPanelSpacingToken,
} from '../../tokens';
import {
  ActivityBarLocation,
  DebugToolBarLocation,
  DesktopPlatform,
  EditorActionsLocation,
  EditorTabHeight,
  EditorTabStyle,
  FileIconThemeId,
  LayoutControlType,
  LayoutDensity,
  MenuBarVisibility,
  NotificationsPosition,
  PanelAlignment,
  PanelPosition,
  PinnedTabSizing,
  QuickInputAlignment,
  ShellLayoutState,
  SidebarSide,
  TabActionLocation,
  TabOpenPositioning,
  TabsMode,
  TerminalTabsLocation,
  WorkbenchShellMode,
} from '../../types';
import { UicTag, VscIconButton } from '../primitives';

export const CustomizeLayoutWidget: React.FC<{
  open: boolean;
  layout: ShellLayoutState;
  onUpdate: (patch: Partial<ShellLayoutState>) => void;
  onSelectPlatform?: (platform: DesktopPlatform) => void;
  onSpawnAuxWindow?: () => void;
  onResetDefault: () => void;
  onClose: () => void;
}> = ({
  open,
  layout,
  onUpdate,
  onSelectPlatform,
  onSpawnAuxWindow,
  onResetDefault,
  onClose,
}) => {
  if (!open) return null;

  const segBtn = <T extends string>(current: T, target: T, label: string, onPick: (v: T) => void) => (
    <button
      key={target}
      type="button"
      onClick={() => onPick(target)}
      className="px-2 py-0.5 text-[11px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] transition-colors"
      style={{
        backgroundColor: current === target ? 'var(--gui3-wb-button-background)' : 'transparent',
        color: current === target ? 'var(--gui3-wb-button-foreground)' : 'var(--gui3-wb-foreground)',
      }}
    >
      {label}
    </button>
  );

  const toggleRows: Array<{
    id: string;
    label: string;
    icon: string;
    shortcut?: string;
    active: boolean;
    onToggle: () => void;
  }> = [
    {
      id: 'vis-mb',
      label: 'Menu Bar',
      icon: 'menu',
      active: layout.menuBarVisibility !== 'hidden',
      onToggle: () =>
        onUpdate({
          menuBarVisibility:
            layout.menuBarVisibility === 'hidden'
              ? layout.desktopPlatform === 'web'
                ? 'compact'
                : 'classic'
              : 'hidden',
        }),
    },
    {
      id: 'vis-ab',
      label: 'Activity Bar',
      icon: layout.sidebarSide === 'left' ? 'layout-activitybar-left' : 'layout-activitybar-right',
      active: layout.activityBarLocation !== 'hidden',
      onToggle: () =>
        onUpdate(
          resolveToggleActivityBarVisibility(
            layout.activityBarLocation,
            layout.lastVisibleActivityBarLocation
          )
        ),
    },
    {
      id: 'vis-ab-labels',
      label: 'Activity Bar Labels',
      icon: 'symbol-text',
      active: layout.activityBarLabels,
      onToggle: () => onUpdate(resolveToggleActivityBarLabels(layout.activityBarLabels)),
    },
    {
      id: 'vis-sb',
      label: 'Primary Side Bar',
      icon: layout.sidebarSide === 'left' ? 'layout-sidebar-left' : 'layout-sidebar-right',
      shortcut: 'Ctrl+B',
      active: layout.sidebarVisible,
      onToggle: () => onUpdate({ sidebarVisible: !layout.sidebarVisible }),
    },
    {
      id: 'vis-aux',
      label: 'Secondary Side Bar',
      icon: layout.sidebarSide === 'left' ? 'layout-sidebar-right' : 'layout-sidebar-left',
      shortcut: 'Ctrl+Alt+B',
      active: layout.auxBarVisible,
      onToggle: () => onUpdate({ auxBarVisible: !layout.auxBarVisible }),
    },
    {
      id: 'vis-pnl',
      label: 'Panel',
      icon: 'layout-panel',
      shortcut: 'Ctrl+J',
      active: layout.panelVisible,
      onToggle: () =>
        onUpdate({
          panelVisible: !layout.panelVisible,
          ...(layout.panelVisible && !layout.editorVisible ? { editorVisible: true } : {}),
        }),
    },
    {
      id: 'vis-ed',
      label: 'Editor Area',
      icon: 'empty-window',
      active: layout.editorVisible,
      onToggle: () =>
        onUpdate(resolveToggleEditorVisibility(layout.editorVisible, layout.panelVisible)),
    },
    {
      id: 'vis-sts',
      label: 'Status Bar',
      icon: 'layout-statusbar',
      active: layout.statusBarVisible,
      onToggle: () => onUpdate({ statusBarVisible: !layout.statusBarVisible }),
    },
    {
      id: 'vis-cc',
      label: 'Command Center',
      icon: 'search',
      active: layout.commandCenterVisible,
      onToggle: () => onUpdate({ commandCenterVisible: !layout.commandCenterVisible }),
    },
  ];

  const baseTop = layout.quickInputAlignment === 'center' ? '10vh' : '6px';

  return (
    <div
      style={{ zIndex: CODEOSS_MECHANICS.quickInputZIndex, paddingTop: baseTop }}
      className="fixed inset-0 flex justify-center items-start px-3 select-none"
    >
      <div className="fixed inset-0" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Customize Layout"
        className="vsc-frosted-overlay vsc-frosted-quickinput relative z-10 w-full max-w-[610px] rounded-[var(--gui3-wb-cornerRadius-large,8px)] border overflow-hidden text-[12px]"
        style={{
          backgroundColor: 'var(--gui3-wb-quickInput-background)',
          color: 'var(--gui3-wb-quickInput-foreground)',
          borderColor: 'var(--gui3-wb-widget-border, var(--gui3-wb-surface-border))',
          boxShadow: 'var(--gui3-wb-shadow-xl)',
        }}
      >
        <div
          className="px-3 h-[34px] border-b flex items-center justify-between font-semibold"
          style={{
            backgroundColor: 'var(--gui3-wb-quickInputTitle-background)',
            borderColor: 'var(--gui3-wb-widget-border, var(--gui3-wb-surface-border))',
          }}
        >
          <div className="flex items-center gap-2">
            <Codicon name="layout" size={15} />
            <span>Customize Layout — Desktop VS Code 1.150.0</span>
            <UicTag id="UIC-SHL-004" show={layout.showUicIds} />
          </div>
          <div className="flex items-center gap-1">
            <VscIconButton icon="discard" title="Restore Desktop 1.150.0 Defaults" onClick={onResetDefault} />
            <VscIconButton icon="close" title="Close (Escape)" onClick={onClose} />
          </div>
        </div>

        <div className="p-3 space-y-2.5 max-h-[84vh] overflow-y-auto">
          {/* 0. Desktop VS Code 1.150.0 Platform Frame, Agents Window & Auxiliary Window Controls */}
          <div
            className="space-y-1.5 pb-2 border-b"
            style={{ borderColor: 'var(--gui3-wb-pickerGroup-border, var(--gui3-wb-widget-border))' }}
          >
            <div className="text-[11px] font-semibold px-1" style={{ color: 'var(--gui3-wb-pickerGroup-foreground)' }}>
              Desktop VS Code 1.150.0 Runtime Target (Craft Anything + REA Verified)
            </div>

            <div className="flex items-center justify-between px-1">
              <span>OS Window Frame &amp; Defaults</span>
              <div className="inline-flex p-0.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border" style={{ borderColor: 'var(--gui3-wb-input-border)' }}>
                {(
                  [
                    ['windows', 'Win Desktop'],
                    ['mac', 'macOS Desktop'],
                    ['linux', 'Linux Desktop'],
                    ['web', 'Web vscode.dev'],
                  ] as Array<[DesktopPlatform, string]>
                ).map(([plat, label]) =>
                  segBtn(layout.desktopPlatform, plat, label, (v) =>
                    onSelectPlatform ? onSelectPlatform(v) : onUpdate({ desktopPlatform: v })
                  )
                )}
              </div>
            </div>

            <div className="flex items-center justify-between px-1">
              <span>1.150.0 Workbench Topology (`src/vs/sessions/DESKTOP.md`)</span>
              <div className="flex items-center gap-1.5">
                <div className="inline-flex p-0.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border" style={{ borderColor: 'var(--gui3-wb-input-border)' }}>
                  {(
                    [
                      ['ide', 'IDE Workbench'],
                      ['agents', 'Agents Window (1.150.0)'],
                    ] as Array<[WorkbenchShellMode, string]>
                  ).map(([sm, label]) =>
                    segBtn(layout.shellMode, sm, label, (v) => onUpdate({ shellMode: v }))
                  )}
                </div>
                {onSpawnAuxWindow && (
                  <button
                    type="button"
                    onClick={() => {
                      onSpawnAuxWindow();
                      onClose();
                    }}
                    className="px-2 py-0.5 text-[11px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] border hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
                    style={{ borderColor: 'var(--gui3-wb-input-border)' }}
                  >
                    + Aux Window
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 1. Official Visibility QuickPick Section */}
          <div>
            <div className="flex items-center justify-between text-[11px] font-semibold mb-1 px-1" style={{ color: 'var(--gui3-wb-pickerGroup-foreground)' }}>
              <span>Visibility</span>
              <span className="opacity-70 font-normal">Click row or eye icon</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-0.5">
              {toggleRows.map((row) => (
                <button
                  key={row.id}
                  type="button"
                  onClick={row.onToggle}
                  className="h-[24px] px-2 rounded-[var(--gui3-wb-cornerRadius-small,4px)] flex items-center justify-between hover:bg-[var(--gui3-wb-list-hoverBackground)] text-left"
                >
                  <span className="flex items-center gap-2 min-w-0 truncate">
                    <Codicon name={row.icon} size={14} className="opacity-80" />
                    <span className="truncate">{row.label}</span>
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    {row.shortcut && (
                      <span className="text-[10px] opacity-65 monaco-monospace">{row.shortcut}</span>
                    )}
                    <Codicon
                      name={row.active ? 'eye' : 'eye-closed'}
                      size={14}
                      className={row.active ? 'opacity-95' : 'opacity-45'}
                    />
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Core Layout Positions */}
          <div
            className="space-y-1.5 border-t pt-2.5"
            style={{ borderColor: 'var(--gui3-wb-pickerGroup-border, var(--gui3-wb-widget-border))' }}
          >
            <div className="text-[11px] font-semibold px-1" style={{ color: 'var(--gui3-wb-pickerGroup-foreground)' }}>
              Workbench Positions &amp; Alignment
            </div>

            <div className="flex items-center justify-between px-1">
              <span>Menu Bar Visibility (`window.menuBarVisibility`)</span>
              <div className="inline-flex p-0.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border" style={{ borderColor: 'var(--gui3-wb-input-border)' }}>
                {(
                  [
                    ['classic', 'Classic (Desktop)'],
                    ['compact', 'Compact (Rail)'],
                    ['hidden', 'Hidden'],
                  ] as Array<[MenuBarVisibility, string]>
                ).map(([m, label]) =>
                  segBtn(layout.menuBarVisibility, m, label, (v) => onUpdate({ menuBarVisibility: v }))
                )}
              </div>
            </div>

            <div className="flex items-center justify-between px-1">
              <span>Activity Bar Position (`workbench.activityBar.location`)</span>
              <div className="inline-flex p-0.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border" style={{ borderColor: 'var(--gui3-wb-input-border)' }}>
                {(
                  [
                    ['side', 'Default (Side)'],
                    ['top', 'Top'],
                    ['bottom', 'Bottom'],
                    ['hidden', 'Hidden'],
                  ] as Array<[ActivityBarLocation, string]>
                ).map(([loc, label]) =>
                  segBtn(layout.activityBarLocation, loc, label, (v) =>
                    onUpdate(
                      resolveActivityBarLocationChange(
                        layout.activityBarLocation,
                        layout.lastVisibleActivityBarLocation,
                        v
                      )
                    )
                  )
                )}
              </div>
            </div>

            <div className="flex items-center justify-between px-1">
              <span>Primary Side Bar Position (`workbench.sideBar.location`)</span>
              <div className="inline-flex p-0.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border" style={{ borderColor: 'var(--gui3-wb-input-border)' }}>
                {(['left', 'right'] as SidebarSide[]).map((side) =>
                  segBtn(layout.sidebarSide, side, side === 'left' ? 'Left' : 'Right', (v) =>
                    onUpdate({ sidebarSide: v })
                  )
                )}
              </div>
            </div>

            <div className="flex items-center justify-between px-1">
              <span>Panel Position (`workbench.panel.defaultLocation`)</span>
              <div className="inline-flex p-0.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border" style={{ borderColor: 'var(--gui3-wb-input-border)' }}>
                {(['bottom', 'top', 'left', 'right'] as PanelPosition[]).map((pos) =>
                  segBtn(
                    layout.panelPosition,
                    pos,
                    pos[0].toUpperCase() + pos.slice(1),
                    (v) =>
                      onUpdate({
                        panelPosition: v,
                        panelVisible: true,
                        ...((v === 'left' || v === 'right') && layout.panelAlignment !== 'center'
                          ? { panelAlignment: 'center', panelMaximized: false }
                          : {}),
                      })
                  )
                )}
              </div>
            </div>

            <div className="flex items-center justify-between px-1">
              <span>Panel Alignment (`panel.alignment`)</span>
              <div className="inline-flex p-0.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border" style={{ borderColor: 'var(--gui3-wb-input-border)' }}>
                {(['left', 'right', 'center', 'justify'] as PanelAlignment[]).map((al) =>
                  segBtn(layout.panelAlignment, al, al[0].toUpperCase() + al.slice(1), (v) =>
                    onUpdate(resolvePanelAlignmentPatch(v, layout.panelPosition, layout.panelMaximized))
                  )
                )}
              </div>
            </div>

            <div className="flex items-center justify-between px-1">
              <span>Quick Input Position &amp; Notifications Corner</span>
              <div className="flex items-center gap-1.5">
                <div className="inline-flex p-0.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border" style={{ borderColor: 'var(--gui3-wb-input-border)' }}>
                  {(['top', 'center'] as QuickInputAlignment[]).map((qa) =>
                    segBtn(layout.quickInputAlignment, qa, qa === 'top' ? 'Top' : 'Center', (v) =>
                      onUpdate({ quickInputAlignment: v })
                    )
                  )}
                </div>
                <div className="inline-flex p-0.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border" style={{ borderColor: 'var(--gui3-wb-input-border)' }}>
                  {(
                    [
                      ['bottom-right', 'BR'],
                      ['bottom-left', 'BL'],
                      ['top-right', 'TR'],
                    ] as Array<[NotificationsPosition, string]>
                  ).map(([np, label]) =>
                    segBtn(layout.notificationsPosition, np, label, (v) =>
                      onUpdate({ notificationsPosition: v })
                    )
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 3. Size Customizations & Modern UI Density */}
          <div
            className="space-y-1.5 border-t pt-2.5"
            style={{ borderColor: 'var(--gui3-wb-pickerGroup-border, var(--gui3-wb-widget-border))' }}
          >
            <div className="text-[11px] font-semibold px-1" style={{ color: 'var(--gui3-wb-pickerGroup-foreground)' }}>
              Size, Spacing &amp; Corner-Radius Tokens (`workbench.sizeCustomizations`)
            </div>

            <div className="flex items-center justify-between px-1">
              <span>Layout Density (`modernUI.density`)</span>
              <div className="inline-flex p-0.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border" style={{ borderColor: 'var(--gui3-wb-input-border)' }}>
                {(['default', 'compact'] as LayoutDensity[]).map((d) =>
                  segBtn(
                    layout.layoutDensity,
                    d,
                    d === 'default' ? 'Default (Floating)' : 'Compact (0px Seams)',
                    (v) => onUpdate({ layoutDensity: v })
                  )
                )}
              </div>
            </div>

            <div className="flex items-center justify-between px-1 gap-3">
              <span className="truncate">
                Panel Corner Radius (`--gui3-wb-panels-cornerRadius`: <strong>{layout.panelsCornerRadius}px</strong>)
              </span>
              <input aria-label="Workbench input control"
                type="range"
                min={0}
                max={8}
                step={1}
                disabled={layout.layoutDensity === 'compact'}
                value={layout.panelsCornerRadius}
                onChange={(e) =>
                  onUpdate({ panelsCornerRadius: clampCornerRadiusToken(Number(e.target.value)) })
                }
                className="w-32 accent-[var(--gui3-wb-button-background)]"
              />
            </div>

            <div className="flex items-center justify-between px-1 gap-3">
              <span className="truncate">
                Inter-Panel Spacing (`--gui3-wb-panels-spacing`: <strong>{layout.panelsSpacing}px</strong>)
              </span>
              <input aria-label="Workbench input control"
                type="range"
                min={0}
                max={16}
                step={1}
                disabled={layout.layoutDensity === 'compact'}
                value={layout.panelsSpacing}
                onChange={(e) =>
                  onUpdate({ panelsSpacing: clampPanelSpacingToken(Number(e.target.value)) })
                }
                className="w-32 accent-[var(--gui3-wb-button-background)]"
              />
            </div>
          </div>

          {/* 4. Editor, Tab, Debug & Terminal Location Tokens */}
          <div
            className="space-y-1.5 border-t pt-2.5"
            style={{ borderColor: 'var(--gui3-wb-pickerGroup-border, var(--gui3-wb-widget-border))' }}
          >
            <div className="text-[11px] font-semibold px-1" style={{ color: 'var(--gui3-wb-pickerGroup-foreground)' }}>
              Editor, Tab, Debug &amp; Terminal Locations
            </div>

            <div className="flex items-center justify-between px-1">
              <span>Show Tabs &amp; Tab Style</span>
              <div className="flex items-center gap-1.5">
                <div className="inline-flex p-0.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border" style={{ borderColor: 'var(--gui3-wb-input-border)' }}>
                  {(['connected', 'pill'] as EditorTabStyle[]).map((s) =>
                    segBtn(layout.editorTabStyle, s, s === 'connected' ? 'Connected' : 'Pill', (v) =>
                      onUpdate({ editorTabStyle: v })
                    )
                  )}
                </div>
                <div className="inline-flex p-0.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border" style={{ borderColor: 'var(--gui3-wb-input-border)' }}>
                  {(['multiple', 'wrap', 'single', 'none'] as TabsMode[]).map((tm) =>
                    segBtn(layout.tabsMode, tm, tm[0].toUpperCase() + tm.slice(1), (v) =>
                      onUpdate({ tabsMode: v })
                    )
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between px-1">
              <span>Editor Actions &amp; Tab Close Button</span>
              <div className="flex items-center gap-1.5">
                <div className="inline-flex p-0.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border" style={{ borderColor: 'var(--gui3-wb-input-border)' }}>
                  {(
                    [
                      ['default', 'Tab Bar'],
                      ['titleBar', 'Title Bar'],
                      ['hidden', 'Hidden'],
                    ] as Array<[EditorActionsLocation, string]>
                  ).map(([loc, label]) =>
                    segBtn(layout.editorActionsLocation, loc, label, (v) =>
                      onUpdate({ editorActionsLocation: v })
                    )
                  )}
                </div>
                <div className="inline-flex p-0.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border" style={{ borderColor: 'var(--gui3-wb-input-border)' }}>
                  {(['right', 'left'] as TabActionLocation[]).map((side) =>
                    segBtn(layout.tabActionLocation, side, `Close ${side}`, (v) =>
                      onUpdate({ tabActionLocation: v })
                    )
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between px-1">
              <span>Pinned Tab Sizing, Tab Height &amp; Open Positioning</span>
              <div className="flex items-center gap-1.5">
                <div className="inline-flex p-0.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border" style={{ borderColor: 'var(--gui3-wb-input-border)' }}>
                  {(['normal', 'compact', 'shrink'] as PinnedTabSizing[]).map((ps) =>
                    segBtn(layout.pinnedTabSizing, ps, ps, (v) => onUpdate({ pinnedTabSizing: v }))
                  )}
                </div>
                <div className="inline-flex p-0.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border" style={{ borderColor: 'var(--gui3-wb-input-border)' }}>
                  {(['default', 'compact'] as EditorTabHeight[]).map((th) =>
                    segBtn(layout.editorTabHeight, th, th === 'default' ? '35px' : '28px', (v) =>
                      onUpdate({ editorTabHeight: v })
                    )
                  )}
                </div>
                <div className="inline-flex p-0.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border" style={{ borderColor: 'var(--gui3-wb-input-border)' }}>
                  {(['right', 'left', 'first', 'last'] as TabOpenPositioning[]).map((op) =>
                    segBtn(layout.openPositioning, op, op, (v) => onUpdate({ openPositioning: v }))
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between px-1">
              <span>Debug Toolbar &amp; Terminal Tabs</span>
              <div className="flex items-center gap-1.5">
                <div className="inline-flex p-0.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border" style={{ borderColor: 'var(--gui3-wb-input-border)' }}>
                  {(
                    [
                      ['floating', 'Float'],
                      ['docked', 'Docked'],
                      ['commandCenter', 'Cmd'],
                      ['hidden', 'Hide'],
                    ] as Array<[DebugToolBarLocation, string]>
                  ).map(([dl, label]) =>
                    segBtn(layout.debugToolBarLocation, dl, label, (v) =>
                      onUpdate({ debugToolBarLocation: v })
                    )
                  )}
                </div>
                <div className="inline-flex p-0.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border" style={{ borderColor: 'var(--gui3-wb-input-border)' }}>
                  {(['right', 'left'] as TerminalTabsLocation[]).map((tl) =>
                    segBtn(layout.terminalTabsLocation, tl, `Term ${tl}`, (v) =>
                      onUpdate({ terminalTabsLocation: v, panelVisible: true })
                    )
                  )}
                </div>
                <div className="inline-flex p-0.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border" style={{ borderColor: 'var(--gui3-wb-input-border)' }}>
                  {(['both', 'toggles', 'menu'] as LayoutControlType[]).map((lt) =>
                    segBtn(layout.layoutControlType, lt, lt, (v) =>
                      onUpdate({ layoutControlType: v, layoutControlEnabled: true })
                    )
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between px-1">
              <span>File Icon Theme &amp; Window Zoom</span>
              <div className="flex items-center gap-2">
                <div className="inline-flex p-0.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border" style={{ borderColor: 'var(--gui3-wb-input-border)' }}>
                  {(
                    [
                      ['vs-seti', 'Seti'],
                      ['vs-minimal', 'Minimal'],
                      ['none', 'None'],
                    ] as Array<[FileIconThemeId, string]>
                  ).map(([id, label]) =>
                    segBtn(layout.fileIconTheme, id, label, (v) => onUpdate({ fileIconTheme: v }))
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <VscIconButton
                    icon="dash"
                    title="Zoom Out (Ctrl+-)"
                    size={13}
                    onClick={() => onUpdate({ zoomLevel: clampZoomLevel(layout.zoomLevel - 1) })}
                  />
                  <span className="monaco-monospace text-[11px] w-14 text-center">
                    {computeZoomPercent(layout.zoomLevel)}%
                  </span>
                  <VscIconButton
                    icon="add"
                    title="Zoom In (Ctrl+=)"
                    size={13}
                    onClick={() => onUpdate({ zoomLevel: clampZoomLevel(layout.zoomLevel + 1) })}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 5. Desktop Modes & Inspector Toggles */}
          <div
            className="grid grid-cols-2 sm:grid-cols-3 gap-1 border-t pt-2"
            style={{ borderColor: 'var(--gui3-wb-pickerGroup-border, var(--gui3-wb-widget-border))' }}
          >
            <label className="flex items-center gap-1.5 px-2 py-1 rounded-[var(--gui3-wb-cornerRadius-small,4px)] hover:bg-[var(--gui3-wb-list-hoverBackground)] cursor-pointer">
              <input aria-label="Workbench input control"
                type="checkbox"
                checked={layout.frostedGlassEnabled}
                onChange={() => onUpdate({ frostedGlassEnabled: !layout.frostedGlassEnabled })}
              />
              <span className="truncate">Frosted Glass</span>
            </label>
            <label className="flex items-center gap-1.5 px-2 py-1 rounded-[var(--gui3-wb-cornerRadius-small,4px)] hover:bg-[var(--gui3-wb-list-hoverBackground)] cursor-pointer">
              <input aria-label="Workbench input control"
                type="checkbox"
                checked={layout.windowAlwaysOnTop}
                onChange={() => onUpdate({ windowAlwaysOnTop: !layout.windowAlwaysOnTop })}
              />
              <span className="truncate">Always on Top</span>
            </label>
            <label className="flex items-center gap-1.5 px-2 py-1 rounded-[var(--gui3-wb-cornerRadius-small,4px)] hover:bg-[var(--gui3-wb-list-hoverBackground)] cursor-pointer">
              <input aria-label="Workbench input control"
                type="checkbox"
                checked={layout.pinnedTabsSeparateRow}
                onChange={() => onUpdate({ pinnedTabsSeparateRow: !layout.pinnedTabsSeparateRow })}
              />
              <span className="truncate">2-Row Pinned</span>
            </label>
            <label className="flex items-center gap-1.5 px-2 py-1 rounded-[var(--gui3-wb-cornerRadius-small,4px)] hover:bg-[var(--gui3-wb-list-hoverBackground)] cursor-pointer">
              <input aria-label="Workbench input control"
                type="checkbox"
                checked={layout.centeredEditorLayout}
                onChange={() => onUpdate({ centeredEditorLayout: !layout.centeredEditorLayout })}
              />
              <span className="truncate">Centered</span>
            </label>
            <label className="flex items-center gap-1.5 px-2 py-1 rounded-[var(--gui3-wb-cornerRadius-small,4px)] hover:bg-[var(--gui3-wb-list-hoverBackground)] cursor-pointer">
              <input aria-label="Workbench input control"
                type="checkbox"
                checked={layout.zenMode}
                onChange={() => {
                  onUpdate({
                    zenMode: !layout.zenMode,
                    centeredEditorLayout: !layout.zenMode ? true : layout.centeredEditorLayout,
                  });
                  onClose();
                }}
              />
              <span className="truncate">Zen Mode</span>
            </label>
            <label className="flex items-center gap-1.5 px-2 py-1 rounded-[var(--gui3-wb-cornerRadius-small,4px)] hover:bg-[var(--gui3-wb-list-hoverBackground)] cursor-pointer">
              <input aria-label="Workbench input control"
                type="checkbox"
                checked={layout.showUicIds}
                onChange={() => onUpdate({ showUicIds: !layout.showUicIds })}
              />
              <span className="truncate">UIC Badges</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};
