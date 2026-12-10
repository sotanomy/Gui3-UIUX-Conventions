import React, { useEffect, useState } from 'react';
import { CODEOSS_MECHANICS, Codicon } from '../../tokens';
import { NotificationEntry, NotificationsPosition } from '../../types';
import { UicTag, VscButton, VscIconButton, VscProgressBar } from '../primitives';

export interface NotificationsHostProps {
  items: NotificationEntry[];
  centerOpen: boolean;
  doNotDisturb: boolean;
  position?: NotificationsPosition;
  statusBarVisible?: boolean;
  showUicIds?: boolean;
  onDismiss: (id: string) => void;
  onClearAll: () => void;
  onToggleDnd: () => void;
  onCyclePosition?: () => void;
  onCloseCenter: () => void;
  onAction: (action: string, id: string) => void;
}

/**
 * UIC-NTF-001..003, UXB-NTF-001..014 (`CodeOSS-UIUX-Cores.xml`) & VS Code `1.150.0` `notificationsDialogs.css`:
 * - Supports all 3 notification positions (`bottom-right` default, `bottom-left`, `top-right`).
 * - Exact Modern UI outer gutter insets (`notificationsDialogs.css` lines 57..80):
 *   - Inline horizontal inset: `8px` (`--gui3-wb-spacing-size80`)
 *   - Bottom inset: `36px` (`--gui3-wb-spacing-size360` = `28px` status bar + `8px` gutter), or `32px` when `nostatusbar`
 *   - Top inset (`top-right`): `36px` (`--gui3-wb-spacing-size360`, tucked directly below `35px` Title Bar)
 *   - Outer corner radius: `8px` (`--gui3-wb-cornerRadius-large`)
 */
export const NotificationsHost: React.FC<NotificationsHostProps> = ({
  items,
  centerOpen,
  doNotDisturb,
  position = 'bottom-right',
  statusBarVisible = true,
  showUicIds,
  onDismiss,
  onClearAll,
  onToggleDnd,
  onCyclePosition,
  onCloseCenter,
  onAction,
}) => {
  const [hovered, setHovered] = useState(false);
  const [hiddenToastIds, setHiddenToastIds] = useState<string[]>(['ntf-1']);

  useEffect(() => {
    if (hovered || centerOpen) return;
    const timers = items
      .filter((it) => it.autoHideMs && !hiddenToastIds.includes(it.id))
      .map((it) =>
        window.setTimeout(() => {
          setHiddenToastIds((prev) => (prev.includes(it.id) ? prev : [...prev, it.id]));
        }, it.autoHideMs)
      );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [items, hovered, centerOpen, hiddenToastIds]);

  const visibleRows = centerOpen
    ? items
    : doNotDisturb
    ? []
    : items.filter((it) => !hiddenToastIds.includes(it.id)).slice(0, CODEOSS_MECHANICS.maxVisibleToasts);

  if (!centerOpen && visibleRows.length === 0) return null;

  const inlineInset = CODEOSS_MECHANICS.modernNotificationsInlineInsetPx;
  const bottomInset = statusBarVisible
    ? CODEOSS_MECHANICS.modernNotificationsBottomInsetPx
    : CODEOSS_MECHANICS.modernNotificationsNoStatusBottomInsetPx;
  const topInset = CODEOSS_MECHANICS.modernNotificationsTopInsetPx;

  const positionStyle: React.CSSProperties =
    position === 'top-right'
      ? { top: `${topInset}px`, right: `${inlineInset}px` }
      : position === 'bottom-left'
      ? { bottom: `${bottomInset}px`, left: `${inlineInset}px` }
      : { bottom: `${bottomInset}px`, right: `${inlineInset}px` };

  return (
    <div
      role="region"
      aria-label="Notifications"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...positionStyle,
        zIndex: CODEOSS_MECHANICS.toastsZIndex,
        width: `${CODEOSS_MECHANICS.maxToastWidthPx}px`,
        maxHeight: centerOpen ? `${CODEOSS_MECHANICS.notificationCenterMaxHeightPx}px` : undefined,
        backgroundColor: 'var(--gui3-wb-notifications-background)',
        color: 'var(--gui3-wb-notifications-foreground)',
        borderColor: 'var(--gui3-wb-notificationCenter-border, var(--gui3-wb-notifications-border))',
        boxShadow: 'var(--gui3-wb-shadow-lg)',
      }}
      className={`notifications-center vsc-frosted-overlay vsc-frosted-notifications ${position} fixed max-w-[calc(100vw-16px)] rounded-[var(--gui3-wb-cornerRadius-large,8px)] border overflow-hidden select-none flex flex-col`}
    >
      {/* UIC-NTF-002 / UXB-NTF-007: NotificationsCenter 35px Header */}
      {centerOpen && (
        <div
          className="px-3 flex items-center justify-between border-b text-[11px] font-semibold uppercase tracking-wide shrink-0"
          style={{
            height: `${CODEOSS_MECHANICS.notificationCenterHeaderHeightPx}px`,
            backgroundColor: 'var(--gui3-wb-notificationCenterHeader-background)',
            color: 'var(--gui3-wb-notificationCenterHeader-foreground)',
            borderColor: 'var(--gui3-wb-notifications-border)',
          }}
        >
          <div className="flex items-center gap-1.5">
            <span>{items.length === 0 ? 'No New Notifications' : `Notifications (${items.length})`}</span>
            <UicTag id="UIC-NTF-002" show={showUicIds} />
          </div>
          <div className="flex items-center gap-0.5">
            {onCyclePosition && (
              <VscIconButton
                icon="layout"
                title={`Notifications Position: ${position} (Click to cycle bottom-right / bottom-left / top-right)`}
                size={14}
                onClick={onCyclePosition}
              />
            )}
            <VscIconButton
              icon={doNotDisturb ? 'bell-slash' : 'bell'}
              active={doNotDisturb}
              title="Toggle Do Not Disturb Mode (UXB-NTF-013)"
              size={14}
              onClick={onToggleDnd}
            />
            <VscIconButton
              icon="clear-all"
              title="Clear All Notifications"
              size={14}
              onClick={onClearAll}
            />
            <VscIconButton
              icon={position === 'top-right' ? 'chevron-up' : 'chevron-down'}
              title="Hide Notifications"
              size={14}
              onClick={onCloseCenter}
            />
          </div>
        </div>
      )}

      {/* Notification Rows */}
      <div
        className="notifications-list-container max-h-[365px] overflow-y-auto divide-y"
        style={{ borderColor: 'var(--gui3-wb-notifications-border)' }}
      >
        {visibleRows.map((item) => {
          const icon =
            item.severity === 'error' ? 'error' : item.severity === 'warning' ? 'warning' : 'info';
          const color =
            item.severity === 'error'
              ? 'var(--gui3-wb-notificationsErrorIcon-foreground, var(--gui3-wb-problemsErrorIcon-foreground))'
              : item.severity === 'warning'
              ? 'var(--gui3-wb-notificationsWarningIcon-foreground, var(--gui3-wb-problemsWarningIcon-foreground))'
              : 'var(--gui3-wb-notificationsInfoIcon-foreground, var(--gui3-wb-problemsInfoIcon-foreground))';

          return (
            <div key={item.id} className="notification-list-item flex flex-col">
              <VscProgressBar
                active={item.progress !== undefined}
                percent={typeof item.progress === 'number' ? item.progress : undefined}
              />
              <div className="p-2.5 space-y-1.5 text-[12px]">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    <Codicon name={icon} size={16} style={{ color }} className="mt-0.5" />
                    <span className="leading-[20px]">{item.message.slice(0, 1000)}</span>
                  </div>
                  <VscIconButton
                    icon="close"
                    title="Clear Notification"
                    size={14}
                    onClick={() => onDismiss(item.id)}
                  />
                </div>

                <div className="pl-6 flex items-center justify-between gap-2">
                  <span className="text-[11px] truncate" style={{ color: 'var(--gui3-wb-descriptionForeground)' }}>
                    Source: {item.source} {hovered && !centerOpen ? '• Auto-hide paused' : ''}
                  </span>
                  {item.actions && item.actions.length > 0 && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      {item.actions.map((act) => (
                        <VscButton
                          key={act.label}
                          secondary={!act.primary}
                          onClick={() => onAction(act.action, item.id)}
                        >
                          {act.label}
                        </VscButton>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
