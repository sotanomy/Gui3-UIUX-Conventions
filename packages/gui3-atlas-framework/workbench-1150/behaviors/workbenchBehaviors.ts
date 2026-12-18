import { CODEOSS_MECHANICS } from '../tokens/workbenchMechanics';
import {
  ActivityBarLocation,
  DropSplitDirection,
  EditorTab,
  NotificationEntry,
  PanelAlignment,
  PanelPosition,
  ShellLayoutState,
  TabOpenPositioning,
  VisibleActivityBarLocation,
  WorkbenchPartId,
} from '../types';

/**
 * Layer 1 (`craft-behavior` pure rules from CodeOSS-UIUX-Cores & VS Code 1.150.0):
 * Pure deterministic input + state -> new state functions with zero DOM dependencies.
 */

/** UXB-SPL-004: SplitView snap-to-hide threshold is floor(minimumSize / 2) */
export const computeSashSnap = (
  rawPx: number,
  minimumSizePx: number,
  maximumSizePx: number
): { visible: boolean; sizePx: number } => {
  const snapThreshold = Math.floor(minimumSizePx / 2);
  if (rawPx < snapThreshold) {
    return { visible: false, sizePx: minimumSizePx };
  }
  return {
    visible: true,
    sizePx: Math.min(maximumSizePx, Math.max(minimumSizePx, Math.round(rawPx))),
  };
};

/** UXB-ACT-013: Activity Bar number badge abbreviation (> 999 -> {floor}K+ / {n}K) */
export const formatActivityBadgeCount = (count: number): string => {
  if (count <= CODEOSS_MECHANICS.activityBadgeAbbreviationThreshold) {
    return String(count);
  }
  const thousands = Math.floor(count / 1000);
  return count % 1000 === 0 ? `${thousands}K` : `${thousands}K+`;
};

/** UXB-ACT-007: Activity Bar requires at least 1 pinned container */
export const canUnpinActivityContainer = (currentlyPinnedCount: number, isTargetPinned: boolean): boolean => {
  if (!isTargetPinned) return true;
  return currentlyPinnedCount > CODEOSS_MECHANICS.activityBarMinimumPinnedItems;
};

/**
 * GUI3 labeled Activity Bar (docs: packages/gui3-standards/docs/workbench-standard.md#label-the-activity-bar).
 * A 64 px rail of square 56 x 56 px tiles: a 32 px rounded-square chip holding the 20 px icon, over one line of
 * 12 px label text. Hover and selection fill the chip, not the whole tile, the way Slack, Teams and ClickUp draw
 * their labeled rails, so a selected item reads as icon-plus-word rather than as a wide bar.
 */
export const LABELED_ACTIVITY_BAR = Object.freeze({
  barWidth: 64,
  itemWidth: 56,
  itemHeight: 56,
  iconSize: 20,
  chipSize: 32,
  labelLineHeight: 16,
});

/**
 * The short name shown under an icon and the accessible name of the item. The accessible name always holds
 * the visible label (WCAG 2.5.3 Label in Name): when the full title does not contain it, both are given.
 */
/** Inactive label text: the rail foreground mixed 78% into the rail background, at least 6:1 in every 1150 theme. */
export const LABELED_ACTIVITY_BAR_INACTIVE_LABEL =
  'var(--gui3-activity-label-inactive-foreground, color-mix(in srgb, var(--vscode-activityBar-foreground, var(--gui3-wb-activityBar-foreground)) 78%, var(--vscode-activityBar-background, var(--gui3-wb-activityBar-background))))';
export const resolveActivityRailLabel = (
  title: string,
  railLabel?: string
): { label: string; accessibleName: string; shortened: boolean } => {
  const label = (railLabel ?? '').trim() || title;
  const holdsLabel = title.toLowerCase().includes(label.toLowerCase());
  return {
    label,
    accessibleName: holdsLabel ? title : `${label}, ${title}`,
    shortened: label !== title,
  };
};

/** Labels and Compact are two rail styles; choosing one leaves the other off. */
export const resolveToggleActivityBarLabels = (
  labels: boolean
): Pick<ShellLayoutState, 'activityBarLabels' | 'activityBarCompact'> => ({
  activityBarLabels: !labels,
  activityBarCompact: false,
});

export const resolveToggleActivityBarCompact = (
  compact: boolean
): Pick<ShellLayoutState, 'activityBarLabels' | 'activityBarCompact'> => ({
  activityBarCompact: !compact,
  activityBarLabels: false,
});

/** UXB-ACT-004: Hiding the Activity Bar remembers its last visible location (side / top / bottom) */
export const resolveActivityBarLocationChange = (
  currentLocation: ActivityBarLocation,
  lastVisible: VisibleActivityBarLocation,
  nextLocation: ActivityBarLocation
): Pick<ShellLayoutState, 'activityBarLocation' | 'lastVisibleActivityBarLocation'> => {
  if (nextLocation === 'hidden') {
    const remembered: VisibleActivityBarLocation =
      currentLocation !== 'hidden' ? currentLocation : lastVisible;
    return {
      activityBarLocation: 'hidden',
      lastVisibleActivityBarLocation: remembered,
    };
  }
  return {
    activityBarLocation: nextLocation,
    lastVisibleActivityBarLocation: nextLocation,
  };
};

export const resolveToggleActivityBarVisibility = (
  currentLocation: ActivityBarLocation,
  lastVisible: VisibleActivityBarLocation
): Pick<ShellLayoutState, 'activityBarLocation' | 'lastVisibleActivityBarLocation'> => {
  if (currentLocation === 'hidden') {
    return {
      activityBarLocation: lastVisible || 'side',
      lastVisibleActivityBarLocation: lastVisible || 'side',
    };
  }
  return {
    activityBarLocation: 'hidden',
    lastVisibleActivityBarLocation: currentLocation,
  };
};

/** UXB-SHL-009 & UXB-PNL-004: Non-center alignment forces horizontal bottom panel and clears maximized state */
export const resolvePanelAlignmentPatch = (
  nextAlignment: PanelAlignment,
  currentPosition: PanelPosition,
  currentMaximized: boolean
): Partial<ShellLayoutState> => {
  const isVertical = currentPosition === 'left' || currentPosition === 'right';
  if (nextAlignment !== 'center') {
    return {
      panelAlignment: nextAlignment,
      panelPosition: isVertical ? 'bottom' : currentPosition,
      panelMaximized: false,
      panelVisible: true,
    };
  }
  return {
    panelAlignment: 'center',
    panelMaximized: currentMaximized,
  };
};

/** UXB-SHL-010 & UXB-PNL-005: Maximizing horizontal panel is only supported when center-aligned */
export const canMaximizePanel = (
  panelPosition: PanelPosition,
  panelAlignment: PanelAlignment
): { allowed: boolean; reason?: string } => {
  const isHorizontal = panelPosition === 'bottom' || panelPosition === 'top';
  if (isHorizontal && panelAlignment !== 'center') {
    return {
      allowed: false,
      reason: 'Maximizing the panel is only supported when it is center aligned.',
    };
  }
  return { allowed: true };
};

/** UXB-SHL-007: Editor area and Panel are never both hidden (unless Secondary Side Bar is maximized) */
export const resolveToggleEditorVisibility = (
  currentEditorVisible: boolean,
  currentPanelVisible: boolean
): Pick<ShellLayoutState, 'editorVisible' | 'panelVisible' | 'panelMaximized'> => {
  if (currentEditorVisible) {
    return {
      editorVisible: false,
      panelVisible: true,
      panelMaximized: false,
    };
  }
  return {
    editorVisible: true,
    panelVisible: currentPanelVisible,
    panelMaximized: false,
  };
};

/** UXB-TAB-019: `workbench.editor.openPositioning` ('right' | 'left' | 'first' | 'last') */
export const insertTabWithPositioning = (
  tabs: EditorTab[],
  newTab: EditorTab,
  activeTabId: string | null,
  positioning: TabOpenPositioning
): EditorTab[] => {
  const pinnedCount = tabs.filter((t) => t.pinned).length;
  if (tabs.length === 0) return [newTab];
  if (positioning === 'first') {
    const next = [...tabs];
    next.splice(pinnedCount, 0, newTab);
    return next;
  }
  if (positioning === 'last') {
    return [...tabs, newTab];
  }
  const activeIdx = activeTabId ? tabs.findIndex((t) => t.id === activeTabId) : -1;
  if (activeIdx === -1) {
    return [...tabs, newTab];
  }
  const insertIdx =
    positioning === 'left'
      ? Math.max(pinnedCount, activeIdx)
      : Math.max(pinnedCount, activeIdx + 1);
  const next = [...tabs];
  next.splice(insertIdx, 0, newTab);
  return next;
};

/** UXB-QIK-005: Quick Input drag snap within 20px of horizontal center or top anchor */
export const computeQuickInputSnap = (
  rawDx: number,
  rawDy: number
): { dx: number; dy: number } => {
  const snap = CODEOSS_MECHANICS.quickInputSnapThresholdPx;
  return {
    dx: Math.abs(rawDx) <= snap ? 0 : rawDx,
    dy: Math.abs(rawDy) <= snap ? 0 : rawDy,
  };
};

/** UXB-NTF-002: Severity-dependent toast purge timeout (paused on hover or progress) */
export const computeToastAutoHideMs = (
  severity: NotificationEntry['severity'],
  hasProgress: boolean
): number | undefined => {
  if (hasProgress) return undefined;
  if (severity === 'error') return CODEOSS_MECHANICS.toastErrorAutoHideMs;
  if (severity === 'warning') return CODEOSS_MECHANICS.toastWarningAutoHideMs;
  return CODEOSS_MECHANICS.toastInfoAutoHideMs;
};

/** UXB-DND-003 & UXB-DND-004: Editor group split hit zones with Alt/Shift split toggle */
export const computeEditorDropZone = (
  rx: number,
  ry: number,
  toggleSplitPressed: boolean
): DropSplitDirection => {
  if (toggleSplitPressed) return 'center';
  if (rx < 0.2) return 'left';
  if (rx > 0.8) return 'right';
  if (ry < 0.2) return 'up';
  if (ry > 0.8) return 'down';
  return 'center';
};

/** UXB-EXP-008: Explorer inline rename selects up to lastDot for files */
export const computeRenameSelectionEnd = (name: string, isFolder: boolean): number => {
  if (isFolder) return name.length;
  const lastDot = name.lastIndexOf('.');
  return lastDot > 0 ? lastDot : name.length;
};

/** UXB-FOC-001: F6 / Shift+F6 cycles focus across visible Workbench Parts */
export const cycleWorkbenchPartFocus = (
  current: WorkbenchPartId,
  direction: 1 | -1,
  visibleParts: WorkbenchPartId[]
): WorkbenchPartId => {
  if (visibleParts.length === 0) return 'workbench.parts.editor';
  const idx = visibleParts.indexOf(current);
  if (idx === -1) return visibleParts[0];
  const nextIdx = (idx + direction + visibleParts.length) % visibleParts.length;
  return visibleParts[nextIdx];
};

/** UXB-WIN-012 / UXB-THM-017: Clamp zoom level to -8..8 and compute CSS zoom percentage */
export const clampZoomLevel = (level: number): number =>
  Math.max(CODEOSS_MECHANICS.zoomMinLevel, Math.min(CODEOSS_MECHANICS.zoomMaxLevel, level));

export const computeZoomPercent = (level: number): number =>
  Math.round(Math.pow(CODEOSS_MECHANICS.zoomFactorPerLevel, clampZoomLevel(level)) * 100);
