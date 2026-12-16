import React, { useState } from 'react';
import {
  LABELED_ACTIVITY_BAR,
  LABELED_ACTIVITY_BAR_INACTIVE_LABEL,
  canUnpinActivityContainer,
  formatActivityBadgeCount,
  resolveActivityRailLabel,
} from '../../behaviors';
import { Codicon, VSCODE_THEMES } from '../../tokens';
import {
  ContextMenuRequest,
  HoverRequest,
  ShellLayoutState,
  ViewContainerDescriptor,
} from '../../types';
import { UicTag } from '../primitives';
import { TOP_MENUS, buildApplicationMenuEntries } from './TitlebarPart';

export interface ActivitybarPartProps {
  containers: ViewContainerDescriptor[];
  activeContainerId: string;
  layout: ShellLayoutState;
  canGoBack?: boolean;
  canGoForward?: boolean;
  debuggingActive?: boolean;
  partFocused?: boolean;
  onSelectContainer: (id: string) => void;
  onReorderContainers: (draggedId: string, targetId: string) => void;
  onContextMenu: (req: ContextMenuRequest) => void;
  onHoverEnter?: (req: HoverRequest) => void;
  onHoverLeave?: () => void;
}

/**
 * UIC-NAV-001..006, UXB-ACT-001..020 (`CodeOSS-UIUX-Cores.xml`) & VS Code `1.150.0` `floatingPanels.css` + `activityBar.css`:
 * - Carries `.part.activitybar.${side}` (`left` | `right`).
 * - Hosts the `vscode.dev` Compact Application Menu hamburger (`codicon-menu`) at the top of the rail when
 *   `window.menuBarVisibility === 'compact'` (`UXB-TTL-010`, `UXB-ACT-008`).
 * - Exact `floatingPanels.css` dynamic corner radius (`--gui3-wb-activityBar-cornerRadius`):
 *   - `0px` in Compact density
 *   - All 4 corners rounded when `nosidebar` (`!sidebarVisible`)
 *   - Joined seam (`0px` inner corners) where attached to Primary Side Bar, rounding exposed inner corners
 *     when a horizontal top/bottom panel spans beneath or above the Primary Side Bar!
 * - Item context menu supports **Move To** (`Secondary Side Bar` / `Panel`) and **Reset Location** (`UXB-ACT-012`).
 * - GUI3 labeled rail (`layout.activityBarLabels`): each item is a square 56 x 56 px tile, a 32 px chip holding
 *   the 20 px icon over a one-line 12 px label (`railLabel`, else `title`), on a 64 px rail. The tile is the hit
 *   area; hover and selection fill only the chip, and the badge sits on the chip's corner. Compact and labels are exclusive. Top/Bottom positions stay icon-only.
 */
export const ActivitybarPart: React.FC<ActivitybarPartProps> = ({
  containers,
  activeContainerId,
  layout,
  canGoBack = false,
  canGoForward = false,
  debuggingActive = false,
  partFocused = false,
  onSelectContainer,
  onReorderContainers,
  onContextMenu,
  onHoverEnter,
  onHoverLeave,
}) => {
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [accountsVisible, setAccountsVisible] = useState<boolean>(true);

  React.useEffect(() => {
    const onToggleAcc = () => setAccountsVisible((v) => !v);
    window.addEventListener('vsc-toggle-accounts-icon', onToggleAcc);
    return () => window.removeEventListener('vsc-toggle-accounts-icon', onToggleAcc);
  }, []);

  const themeMeta = VSCODE_THEMES[layout.theme];
  const isCompactDensity = layout.layoutDensity === 'compact';
  const isCompactItems = isCompactDensity || layout.activityBarCompact;
  const labeled = layout.activityBarLabels && !layout.activityBarCompact;
  const side = layout.sidebarSide;
  const sidebarVisible = layout.sidebarVisible && !layout.auxBarMaximized;

  const visibleContainers = [...containers]
    .filter((c) => c.pinned)
    .sort((a, b) => a.order - b.order);

  const barWidth = labeled
    ? LABELED_ACTIVITY_BAR.barWidth
    : layout.activityBarCompact
    ? 36
    : isCompactDensity
    ? 40
    : 44;
  const itemBoxPx = layout.activityBarCompact ? 28 : 36;
  const indicatorPx = layout.activityBarCompact ? 24 : 32;
  const iconSize = layout.activityBarCompact ? 16 : 24;
  const itemIconSize = labeled ? LABELED_ACTIVITY_BAR.iconSize : iconSize;
  const itemWidth = labeled ? `var(--gui3-activity-labeled-item-width, ${LABELED_ACTIVITY_BAR.itemWidth}px)` : `${itemBoxPx}px`;
  const itemHeight = labeled ? `var(--gui3-activity-labeled-item-height, ${LABELED_ACTIVITY_BAR.itemHeight}px)` : `${itemBoxPx}px`;

  // Exact `floatingPanels.css` lines 238..276 corner-radius geometry using `--gui3-wb-activityBar-cornerRadius`
  const rToken = 'var(--gui3-wb-activityBar-cornerRadius, var(--gui3-wb-cornerRadius-large, 8px))';
  const panelSpansThisSide =
    layout.panelVisible &&
    (layout.panelAlignment === 'justify' ||
      (side === 'left' && layout.panelAlignment === 'left') ||
      (side === 'right' && layout.panelAlignment === 'right'));

  const exposedTopInner = panelSpansThisSide && layout.panelPosition === 'top';
  const exposedBottomInner = panelSpansThisSide && layout.panelPosition === 'bottom';

  const borderRadiusStyle: React.CSSProperties = isCompactDensity
    ? { borderRadius: 0 }
    : !sidebarVisible
    ? { borderRadius: rToken }
    : side === 'left'
    ? {
        borderTopLeftRadius: rToken,
        borderBottomLeftRadius: rToken,
        borderTopRightRadius: exposedTopInner ? rToken : 0,
        borderBottomRightRadius: exposedBottomInner ? rToken : 0,
      }
    : {
        borderTopLeftRadius: exposedTopInner ? rToken : 0,
        borderBottomLeftRadius: exposedBottomInner ? rToken : 0,
        borderTopRightRadius: rToken,
        borderBottomRightRadius: rToken,
      };

  const openManageMenu = (rect: DOMRect) => {
    onHoverLeave?.();
    onContextMenu({
      x: side === 'left' ? rect.right + 4 : rect.left - 248,
      y: Math.max(8, rect.bottom - 240),
      ariaLabel: 'Manage Menu',
      entries: [
        { id: 'm-cmd', label: 'Command Palette...', shortcut: ['F1'], action: 'quick-commands' },
        { id: 'm-sep1', label: '', separator: true },
        { id: 'm-controls', label: 'Settings & UI Primitives...', action: 'open-controls-tab' },
        { id: 'm-ext', label: 'Extensions', shortcut: ['Ctrl+Shift+X'], action: 'focus-extensions' },
        { id: 'm-kb', label: 'Keyboard Shortcuts', shortcut: ['Ctrl+K Ctrl+S'], action: 'quick-commands' },
        { id: 'm-sep2', label: '', separator: true },
        {
          id: 'm-themes',
          label: 'Themes',
          submenu: [
            { id: 'mt-color', label: 'Color Theme', shortcut: ['Ctrl+K Ctrl+T'], action: 'quick-themes' },
            {
              id: 'mt-icon',
              label: 'File Icon Theme',
              submenu: [
                { id: 'mti-seti', label: 'Seti (Visual Studio Code)', checked: layout.fileIconTheme === 'vs-seti', action: 'file-icons:vs-seti' },
                { id: 'mti-min', label: 'Minimal (Visual Studio Code)', checked: layout.fileIconTheme === 'vs-minimal', action: 'file-icons:vs-minimal' },
                { id: 'mti-none', label: 'None', checked: layout.fileIconTheme === 'none', action: 'file-icons:none' },
              ],
            },
          ],
        },
        {
          id: 'm-density',
          label: 'Layout Density',
          submenu: [
            { id: 'mld-def', label: 'Default', checked: layout.layoutDensity === 'default', action: 'density:default' },
            { id: 'mld-cmp', label: 'Compact', checked: layout.layoutDensity === 'compact', action: 'density:compact' },
          ],
        },
        { id: 'm-layout', label: 'Customize Layout...', action: 'open-customize-layout' },
        { id: 'm-uic', label: 'Show UIC Container Badges', checked: layout.showUicIds, action: 'toggle-uic-ids' },
      ],
    });
  };

  const openRailContextMenu = (x: number, y: number, targetVc?: ViewContainerDescriptor) => {
    const pinnedCount = visibleContainers.length;
    onContextMenu({
      x,
      y,
      ariaLabel: 'Activity Bar Context Menu',
      entries: [
        ...(targetVc
          ? [
              {
                id: `hide-direct-${targetVc.id}`,
                label: `Hide '${targetVc.title}'`,
                disabled: !canUnpinActivityContainer(pinnedCount, targetVc.pinned),
                action: `toggle-pin-vc:${targetVc.id}`,
              },
              {
                id: `move-vc-${targetVc.id}`,
                label: 'Move To',
                submenu: [
                  { id: `mv-aux-${targetVc.id}`, label: 'Secondary Side Bar', action: `move-vc:${targetVc.id}:auxbar` },
                  { id: `mv-pnl-${targetVc.id}`, label: 'Panel', action: `move-vc:${targetVc.id}:panel` },
                ],
              },
              ...(targetVc.defaultRegion && targetVc.defaultRegion !== targetVc.region
                ? [
                    {
                      id: `rst-vc-${targetVc.id}`,
                      label: 'Reset Location',
                      action: `reset-vc-loc:${targetVc.id}`,
                    },
                  ]
                : []),
              { id: 'ab-sep-top', label: '', separator: true },
            ]
          : []),
        {
          id: 'ab-menubar',
          label: 'Menu',
          checked: layout.menuBarVisibility === 'compact',
          action: layout.menuBarVisibility === 'compact' ? 'menubar:classic' : 'menubar:compact',
        },
        ...containers
          .slice()
          .sort((a, b) => a.order - b.order)
          .map((c) => ({
            id: `pin-vc-${c.id}`,
            label: c.title,
            checked: c.pinned,
            disabled: !canUnpinActivityContainer(pinnedCount, c.pinned),
            action: `toggle-pin-vc:${c.id}`,
          })),
        { id: 'ab-accounts', label: 'Accounts', checked: accountsVisible, action: 'toggle-accounts-icon' },
        { id: 'ab-sep', label: '', separator: true },
        { id: 'ab-labels', label: 'Show Labels', checked: layout.activityBarLabels, action: 'toggle-activitybar-labels' },
        { id: 'ab-compact', label: 'Compact Activity Bar', checked: layout.activityBarCompact, action: 'toggle-activitybar-compact' },
        {
          id: 'ab-pos',
          label: 'Activity Bar Position',
          submenu: [
            { id: 'ab-side', label: 'Default', checked: layout.activityBarLocation === 'side', action: 'activitybar-loc:side' },
            { id: 'ab-top', label: 'Top', checked: layout.activityBarLocation === 'top', action: 'activitybar-loc:top' },
            { id: 'ab-bot', label: 'Bottom', checked: layout.activityBarLocation === 'bottom', action: 'activitybar-loc:bottom' },
            { id: 'ab-hide', label: 'Hidden', checked: layout.activityBarLocation === 'hidden', action: 'activitybar-loc:hidden' },
          ],
        },
        {
          id: 'ab-move-sb',
          label: `Move Primary Side Bar ${side === 'left' ? 'Right' : 'Left'}`,
          action: 'flip-sidebar-side',
        },
      ],
    });
  };

  return (
    <aside
      id="workbench.parts.activitybar"
      role="navigation"
      aria-label="Activity Bar"
      data-labels={labeled ? 'on' : 'off'}
      onContextMenu={(e) => {
        e.preventDefault();
        openRailContextMenu(e.clientX, e.clientY);
      }}
      style={{
        width: labeled ? `var(--gui3-activity-labeled-width, ${barWidth}px)` : `${barWidth}px`,
        backgroundColor:
          'var(--gui3-wb-modernActivityBar-background, var(--gui3-wb-activityBar-background))',
        borderColor:
          'var(--gui3-wb-modernActivityBar-border, var(--gui3-wb-activityBar-border))',
        ...borderRadiusStyle,
      }}
      className={`part activitybar ${side} ${
        layout.activityBarCompact ? 'compact' : ''
      } ${labeled ? 'labeled' : ''} flex flex-col items-center justify-between shrink-0 select-none ${
        isCompactDensity
          ? side === 'left'
            ? 'border-r py-[1px]'
            : 'border-l py-[1px]'
          : 'border py-[3px]'
      } ${partFocused ? 'monaco-part-focused' : ''}`}
    >
      {/* Top: Compact Application Menu (when menuBarVisibility === 'compact' on vscode.dev!) + Draggable CompositeBar */}
      <div
        className={`content flex flex-col items-center w-full ${
          isCompactItems || labeled ? 'gap-[4px]' : 'gap-[8px]'
        }`}
      >
        {layout.showUicIds && (
          <div className="pt-0.5">
            <UicTag id="UIC-NAV-001" show />
          </div>
        )}

        {/* UXB-TTL-010 & activityBar.css: Compact Application Menu Hamburger inside Activity Bar */}
        {layout.menuBarVisibility === 'compact' && (
          <button
            type="button"
            aria-label="Application Menu"
            onMouseEnter={(e) => {
              setHoveredId('compact-app-menu');
              const rect = e.currentTarget.getBoundingClientRect();
              onHoverEnter?.({
                text: 'Application Menu (Alt+F10)',
                x: side === 'left' ? rect.right + 8 : rect.left - 180,
                y: rect.top + 6,
              });
            }}
            onMouseLeave={() => {
              setHoveredId((prev) => (prev === 'compact-app-menu' ? null : prev));
              onHoverLeave?.();
            }}
            onClick={(e) => {
              onHoverLeave?.();
              const rect = e.currentTarget.getBoundingClientRect();
              onContextMenu({
                x: side === 'left' ? rect.right + 4 : rect.left - 220,
                y: rect.top,
                ariaLabel: 'Application Menu',
                entries: TOP_MENUS.map((m) => ({
                  id: `ab-menu-${m}`,
                  label: m,
                  submenu: buildApplicationMenuEntries(
                    m,
                    layout,
                    canGoBack,
                    canGoForward,
                    debuggingActive
                  ),
                })),
              });
            }}
            style={{
              width: `${itemBoxPx}px`,
              height: `${itemBoxPx}px`,
              color:
                hoveredId === 'compact-app-menu'
                  ? 'var(--gui3-wb-modernActivityBarItem-hoverForeground, var(--gui3-wb-activityBar-foreground))'
                  : 'var(--gui3-wb-activityBar-inactiveForeground)',
            }}
            className="relative flex items-center justify-center shrink-0"
          >
            {hoveredId === 'compact-app-menu' && (
              <span
                aria-hidden="true"
                className="absolute rounded-[var(--gui3-wb-cornerRadius-small,4px)] pointer-events-none"
                style={{
                  width: `${indicatorPx}px`,
                  height: `${indicatorPx}px`,
                  backgroundColor: 'var(--gui3-wb-modernActivityBarItem-hoverBackground)',
                }}
              />
            )}
            <span className="relative z-10 flex items-center justify-center">
              <Codicon name="menu" size={layout.activityBarCompact ? 16 : 18} />
            </span>
          </button>
        )}

        {visibleContainers.map((vc) => {
          const isActive = sidebarVisible && activeContainerId === vc.id;
          const isHovered = hoveredId === vc.id;
          const isDropTarget = dragOverId === vc.id;
          const rail = resolveActivityRailLabel(vc.title, vc.railLabel);
          const hasBadge = vc.badge !== undefined && vc.badge > 0;

          return (
            <button
              key={vc.id}
              type="button"
              draggable
              aria-label={rail.accessibleName}
              aria-pressed={isActive}
              data-activity-id={vc.id}
              onClick={() => onSelectContainer(vc.id)}
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                openRailContextMenu(e.clientX, e.clientY, vc);
              }}
              onMouseEnter={(e) => {
                setHoveredId(vc.id);
                // A labeled tile already names itself; the hover adds only what the label leaves out.
                if (labeled && !rail.shortened && !hasBadge) return;
                const rect = e.currentTarget.getBoundingClientRect();
                onHoverEnter?.({
                  text: vc.badge ? `${vc.title} - ${vc.badge} pending` : vc.title,
                  x: side === 'left' ? rect.right + 8 : rect.left - 148,
                  y: rect.top + 6,
                });
              }}
              onMouseLeave={() => {
                setHoveredId((prev) => (prev === vc.id ? null : prev));
                onHoverLeave?.();
              }}
              onDragStart={(e) => {
                onHoverLeave?.();
                e.dataTransfer.setData('text/vsc-vc', vc.id);
                e.dataTransfer.effectAllowed = 'move';
              }}
              onDragOver={(e) => {
                if (e.dataTransfer.types.includes('text/vsc-vc')) {
                  e.preventDefault();
                  setDragOverId(vc.id);
                }
              }}
              onDragLeave={() => setDragOverId(null)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverId(null);
                const draggedId = e.dataTransfer.getData('text/vsc-vc');
                if (draggedId && draggedId !== vc.id) {
                  onReorderContainers(draggedId, vc.id);
                }
              }}
              className={`relative flex items-center justify-center shrink-0 ${labeled ? 'activity-item labeled' : ''}`}
              style={{
                width: itemWidth,
                height: itemHeight,
                color: isActive
                  ? 'var(--gui3-wb-modernActivityBarItem-activeForeground, var(--gui3-wb-activityBar-foreground))'
                  : isHovered
                  ? 'var(--gui3-wb-modernActivityBarItem-hoverForeground, var(--gui3-wb-activityBar-foreground))'
                  : 'var(--gui3-wb-activityBar-inactiveForeground)',
                borderTop: isDropTarget ? '2px solid var(--gui3-wb-focusBorder)' : undefined,
              }}
            >
              {!labeled && (isActive || isHovered) && (
                <span
                  aria-hidden="true"
                  className="active-item-indicator absolute rounded-[var(--gui3-wb-cornerRadius-small,4px)] pointer-events-none"
                  style={{
                    width: `${indicatorPx}px`,
                    height: `${indicatorPx}px`,
                    backgroundColor: themeMeta.isHighContrast
                      ? 'transparent'
                      : isActive
                      ? 'var(--gui3-wb-modernActivityBarItem-activeBackground)'
                      : 'var(--gui3-wb-modernActivityBarItem-hoverBackground)',
                    border: themeMeta.isHighContrast
                      ? `1px ${isActive ? 'solid' : 'dashed'} var(--gui3-wb-contrastActiveBorder)`
                      : undefined,
                  }}
                />
              )}

              {labeled ? (
                <span
                  className="relative z-10 flex flex-col items-center justify-center w-full"
                  style={{ gap: 'var(--gui3-wb-spacing-size20, 2px)', paddingInline: 'var(--gui3-wb-spacing-size20, 2px)' }}
                >
                  {/* The chip is the selected and hover surface: a rounded square around the icon, not the whole tile. */}
                  <span
                    className={`activity-chip flex items-center justify-center shrink-0${isActive || isHovered ? ' active-item-indicator' : ''}`}
                    style={{
                      width: `var(--gui3-activity-labeled-chip-size, ${LABELED_ACTIVITY_BAR.chipSize}px)`,
                      height: `var(--gui3-activity-labeled-chip-size, ${LABELED_ACTIVITY_BAR.chipSize}px)`,
                      borderRadius: 'var(--gui3-wb-cornerRadius-medium, 6px)',
                      boxSizing: 'border-box',
                      backgroundColor:
                        themeMeta.isHighContrast || !(isActive || isHovered)
                          ? 'transparent'
                          : isActive
                          ? 'var(--gui3-wb-modernActivityBarItem-activeBackground)'
                          : 'var(--gui3-wb-modernActivityBarItem-hoverBackground)',
                      border:
                        themeMeta.isHighContrast && (isActive || isHovered)
                          ? `1px ${isActive ? 'solid' : 'dashed'} var(--gui3-wb-contrastActiveBorder)`
                          : '1px solid transparent',
                    }}
                  >
                    <Codicon name={vc.icon} size={itemIconSize} />
                  </span>
                  <span
                    className="activity-label"
                    style={{
                      maxWidth: '100%',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      fontSize: 'var(--gui3-wb-fontSize-label1, 12px)',
                      lineHeight: `var(--gui3-activity-label-line-height, ${LABELED_ACTIVITY_BAR.labelLineHeight}px)`,
                      // Inactive icons may sit below 4.5:1 (Dark+ and Light+); label text must not.
                      color: isActive || isHovered ? undefined : LABELED_ACTIVITY_BAR_INACTIVE_LABEL,
                    }}
                  >
                    {rail.label}
                  </span>
                </span>
              ) : (
                <span className="relative z-10 flex items-center justify-center">
                  <Codicon name={vc.icon} size={itemIconSize} />
                </span>
              )}

              {hasBadge && (
                <span
                  className={`absolute z-20 min-w-[16px] h-[16px] px-[4px] rounded-[var(--gui3-wb-cornerRadius-circle,9999px)] text-[10px] font-medium flex items-center justify-center leading-none ${
                    labeled ? '' : '-bottom-0.5 -right-0.5'
                  }`}
                  style={{
                    backgroundColor: 'var(--gui3-wb-activityBarBadge-background)',
                    color: 'var(--gui3-wb-activityBarBadge-foreground)',
                    // Labeled: on the chip's top-right corner, clear of the label line.
                    ...(labeled ? { top: 0, left: 'calc(50% + 6px)' } : {}),
                  }}
                >
                  {formatActivityBadgeCount(vc.badge ?? 0)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom Global Activity: Accounts & Manage Gear */}
      <div className="flex flex-col items-center w-full pb-0.5 gap-[4px]">
        {accountsVisible && (
          <button
            type="button"
            aria-label="Accounts"
            onMouseEnter={(e) => {
              setHoveredId('global-accounts');
              const rect = e.currentTarget.getBoundingClientRect();
              onHoverEnter?.({
                text: 'Accounts',
                x: side === 'left' ? rect.right + 8 : rect.left - 96,
                y: rect.top + 6,
              });
            }}
            onMouseLeave={() => {
              setHoveredId((prev) => (prev === 'global-accounts' ? null : prev));
              onHoverLeave?.();
            }}
            onClick={(e) => {
              onHoverLeave?.();
              const rect = e.currentTarget.getBoundingClientRect();
              onContextMenu({
                x: side === 'left' ? rect.right + 4 : rect.left - 240,
                y: Math.max(8, rect.top - 60),
                ariaLabel: 'Accounts Menu',
                entries: [
                  { id: 'acc-user', label: 'developer (GitHub) — Signed In', disabled: true },
                  { id: 'acc-sep', label: '', separator: true },
                  { id: 'acc-sync', label: 'Settings Sync is On', checked: true, action: 'push-sync-toast' },
                ],
              });
            }}
            style={{
              width: `${itemBoxPx}px`,
              height: `${itemBoxPx}px`,
              color:
                hoveredId === 'global-accounts'
                  ? 'var(--gui3-wb-modernActivityBarItem-hoverForeground, var(--gui3-wb-activityBar-foreground))'
                  : 'var(--gui3-wb-activityBar-inactiveForeground)',
            }}
            className="relative flex items-center justify-center shrink-0"
          >
            {hoveredId === 'global-accounts' && (
              <span
                aria-hidden="true"
                className="absolute rounded-[var(--gui3-wb-cornerRadius-small,4px)] pointer-events-none"
                style={{
                  width: `${indicatorPx}px`,
                  height: `${indicatorPx}px`,
                  backgroundColor: 'var(--gui3-wb-modernActivityBarItem-hoverBackground)',
                }}
              />
            )}
            <span className="relative z-10 flex items-center justify-center">
              <Codicon name="account" size={iconSize} />
            </span>
          </button>
        )}

        <button
          type="button"
          aria-label="Manage"
          onMouseEnter={(e) => {
            setHoveredId('global-manage');
            const rect = e.currentTarget.getBoundingClientRect();
            onHoverEnter?.({
              text: 'Manage',
              x: side === 'left' ? rect.right + 8 : rect.left - 96,
              y: rect.top + 6,
            });
          }}
          onMouseLeave={() => {
            setHoveredId((prev) => (prev === 'global-manage' ? null : prev));
            onHoverLeave?.();
          }}
          onClick={(e) => openManageMenu(e.currentTarget.getBoundingClientRect())}
          style={{
            width: `${itemBoxPx}px`,
            height: `${itemBoxPx}px`,
            color:
              hoveredId === 'global-manage'
                ? 'var(--gui3-wb-modernActivityBarItem-hoverForeground, var(--gui3-wb-activityBar-foreground))'
                : 'var(--gui3-wb-activityBar-inactiveForeground)',
          }}
          className="relative flex items-center justify-center shrink-0"
        >
          {hoveredId === 'global-manage' && (
            <span
              aria-hidden="true"
              className="absolute rounded-[var(--gui3-wb-cornerRadius-small,4px)] pointer-events-none"
              style={{
                width: `${indicatorPx}px`,
                height: `${indicatorPx}px`,
                backgroundColor: 'var(--gui3-wb-modernActivityBarItem-hoverBackground)',
              }}
            />
          )}
          <span className="relative z-10 flex items-center justify-center">
            <Codicon name="settings-gear" size={iconSize} />
          </span>
        </button>
      </div>
    </aside>
  );
};
