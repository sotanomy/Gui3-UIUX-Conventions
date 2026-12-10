import React from 'react';
import { computeZoomPercent } from '../../behaviors';
import { Codicon, VSCODE_THEMES } from '../../tokens';
import { ContextMenuRequest, LayoutDensity, StatusBarEntry, ThemeId } from '../../types';
import { UicTag } from '../primitives';

export interface StatusbarPartProps {
  entries: StatusBarEntry[];
  theme: ThemeId;
  layoutDensity: LayoutDensity;
  notificationCount: number;
  doNotDisturb: boolean;
  hideNotificationsBell?: boolean;
  syncSpinning: boolean;
  debuggingActive?: boolean;
  chordMessage?: string | null;
  zoomLevel?: number;
  partFocused?: boolean;
  showUicIds?: boolean;
  onEntryClick: (entry: StatusBarEntry) => void;
  onResetZoom?: () => void;
  onToggleNotifications: () => void;
  onContextMenu: (req: ContextMenuRequest) => void;
}

/**
 * UIC-STS-001..009 & VS Code 1.150.0 `modernUI/browser/media/statusBar.css`:
 * - Height: 28px in Default Floating density vs 26px in Compact density
 * - Compact combo controls (`.compact-left` / `.compact-right`, e.g., Git Branch + Sync) merge into a single
 *   rounded pill (`rounded-[var(--gui3-wb-cornerRadius-small)]` on outer edges, square `0px` on joined seam).
 * - UXB-NTF-014: When `notificationsPosition === 'top-right'` or `notificationsShowInTitleBar === true`,
 *   the notifications bell relocates from the Status Bar to the Title Bar (`hideNotificationsBell`).
 */
export const StatusbarPart: React.FC<StatusbarPartProps> = ({
  entries,
  theme,
  layoutDensity,
  notificationCount,
  doNotDisturb,
  hideNotificationsBell = false,
  syncSpinning,
  debuggingActive = false,
  chordMessage,
  zoomLevel = 0,
  partFocused = false,
  showUicIds,
  onEntryClick,
  onResetZoom,
  onToggleNotifications,
  onContextMenu,
}) => {
  const themeMeta = VSCODE_THEMES[theme];
  const isCompact = layoutDensity === 'compact';
  const barHeight = isCompact ? 26 : 28;
  const showTopBorder = isCompact || themeMeta.isHighContrast;

  const leftItems = entries
    .filter((e) => e.alignment === 'left' && e.visible)
    .sort((a, b) => b.priority - a.priority);

  const rightItems = entries
    .filter((e) => e.alignment === 'right' && e.visible)
    .sort((a, b) => b.priority - a.priority);

  const getItemColors = (kind?: StatusBarEntry['kind']): React.CSSProperties => {
    switch (kind) {
      case 'remote':
        return {
          backgroundColor: 'var(--gui3-wb-statusBarItem-remoteBackground)',
          color: 'var(--gui3-wb-statusBarItem-remoteForeground, #ffffff)',
        };
      case 'warning':
        return {
          backgroundColor: 'var(--gui3-wb-statusBarItem-warningBackground)',
          color: 'var(--gui3-wb-statusBarItem-warningForeground)',
        };
      case 'error':
        return {
          backgroundColor: 'var(--gui3-wb-statusBarItem-errorBackground)',
          color: 'var(--gui3-wb-statusBarItem-errorForeground)',
        };
      default:
        return {};
    }
  };

  return (
    <footer
      id="workbench.parts.statusbar"
      role="status"
      aria-label="Status Bar"
      onContextMenu={(e) => {
        e.preventDefault();
        onContextMenu({
          x: e.clientX,
          y: e.clientY,
          ariaLabel: 'Status Bar Item Visibility',
          entries: entries.map((item) => ({
            id: `toggle-st-${item.id}`,
            label: item.name,
            checked: item.visible,
            action: `toggle-status-item:${item.id}`,
          })),
        });
      }}
      style={{
        height: `${barHeight}px`,
        backgroundColor: debuggingActive
          ? 'var(--gui3-wb-statusBar-debuggingBackground)'
          : 'var(--gui3-wb-statusBar-background)',
        color: debuggingActive
          ? 'var(--gui3-wb-statusBar-debuggingForeground)'
          : 'var(--gui3-wb-statusBar-foreground)',
        borderTop: showTopBorder ? '1px solid var(--gui3-wb-statusBar-border)' : undefined,
      }}
      className={`part statusbar flex items-center justify-between text-[12px] shrink-0 select-none ${
        isCompact ? 'px-0' : 'px-[4px]'
      } ${partFocused ? 'monaco-part-focused' : ''}`}
    >
      {/* Left Items + Two-Key Chord Prompt */}
      <div className="items-container left-items flex items-center h-full min-w-0 overflow-hidden">
        {leftItems.map((item, idx) => {
          const hasBg = Boolean(item.kind && item.kind !== 'default');
          const isEdge = idx === 0;
          const radiusStyle: React.CSSProperties = {
            borderTopLeftRadius: item.compactLeft ? 0 : 'var(--gui3-wb-cornerRadius-small, 4px)',
            borderBottomLeftRadius: item.compactLeft ? 0 : 'var(--gui3-wb-cornerRadius-small, 4px)',
            borderTopRightRadius: item.compactRight ? 0 : 'var(--gui3-wb-cornerRadius-small, 4px)',
            borderBottomRightRadius: item.compactRight ? 0 : 'var(--gui3-wb-cornerRadius-small, 4px)',
          };
          return (
            <button
              key={item.id}
              type="button"
              title={item.tooltip}
              onClick={() => onEntryClick(item)}
              style={{ ...getItemColors(item.kind), ...radiusStyle }}
              className={`statusbar-item h-[22px] inline-flex items-center gap-[4px] shrink-0 transition-colors ${
                item.compactLeft ? 'compact-left ml-0' : ''
              } ${item.compactRight ? 'compact-right mr-0' : ''} ${
                hasBg
                  ? 'px-[8px] mr-[4px] hover:opacity-90'
                  : `${
                      isEdge
                        ? 'px-[6px]'
                        : isCompact
                        ? 'px-[4px]'
                        : 'px-[5px]'
                    } ${!item.compactLeft && !isEdge ? (isCompact ? 'ml-[2px]' : 'ml-[3px]') : ''} ${
                      !item.compactRight ? (isCompact ? 'mr-[2px]' : 'mr-[3px]') : ''
                    } hover:bg-[var(--gui3-wb-statusBarItem-hoverBackground)]`
              }`}
            >
              {item.id === 'st-problems' ? (
                <span className="inline-flex items-center gap-[5px] text-[12px] leading-none">
                  <span className="inline-flex items-center gap-[3px]">
                    <Codicon name="error" size={14} />
                    <span>0</span>
                  </span>
                  <span className="inline-flex items-center gap-[3px]">
                    <Codicon name="warning" size={14} />
                    <span>2</span>
                  </span>
                </span>
              ) : (
                <>
                  {item.icon && (
                    <Codicon
                      name={item.icon}
                      size={14}
                      spin={item.id === 'st-sync' ? syncSpinning : item.spinIcon}
                    />
                  )}
                  {item.text && <span className="text-[12px] leading-none">{item.text}</span>}
                </>
              )}
            </button>
          );
        })}

        {chordMessage && (
          <span className="px-2 text-[12px] truncate opacity-95">{chordMessage}</span>
        )}

        <UicTag id="UIC-STS-001" show={showUicIds} className="ml-1" />
      </div>

      {/* Right Items + Zoom Indicator + Notifications Bell */}
      <div className="items-container right-items flex items-center h-full shrink-0">
        {zoomLevel !== 0 && (
          <button
            type="button"
            title="Reset Zoom Level (Priority 102)"
            onClick={onResetZoom}
            className="h-[22px] mx-[3px] px-[5px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] inline-flex items-center gap-1 hover:bg-[var(--gui3-wb-statusBarItem-hoverBackground)]"
          >
            <Codicon name="search" size={13} />
            <span className="text-[12px] leading-none">{computeZoomPercent(zoomLevel)}%</span>
          </button>
        )}

        {rightItems.map((item) => (
          <button
            key={item.id}
            type="button"
            title={item.tooltip}
            onClick={() => onEntryClick(item)}
            className={`statusbar-item h-[22px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] inline-flex items-center gap-[4px] hover:bg-[var(--gui3-wb-statusBarItem-hoverBackground)] ${
              isCompact ? 'mx-[2px] px-[4px]' : 'mx-[3px] px-[5px]'
            }`}
          >
            {item.id === 'st-lang' ? (
              <span className="inline-flex items-center gap-[4px] text-[12px] leading-none">
                <span className="monaco-monospace text-[11px] opacity-85">{'{ }'}</span>
                <span>{item.text}</span>
              </span>
            ) : (
              <>
                {item.icon && <Codicon name={item.icon} size={14} />}
                {item.text && <span className="text-[12px] leading-none">{item.text}</span>}
              </>
            )}
          </button>
        ))}

        {!hideNotificationsBell && (
          <button
            type="button"
            title={
              doNotDisturb
                ? 'Do Not Disturb Enabled — Click to view Notifications'
                : notificationCount === 0
                ? 'No Notifications'
                : `${notificationCount} Notifications`
            }
            onClick={onToggleNotifications}
            className="h-[22px] ml-[3px] px-[6px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] inline-flex items-center justify-center hover:bg-[var(--gui3-wb-statusBarItem-hoverBackground)]"
          >
            <Codicon
              name={doNotDisturb ? 'bell-slash' : notificationCount > 0 ? 'bell-dot' : 'bell'}
              size={14}
            />
          </button>
        )}
      </div>
    </footer>
  );
};
