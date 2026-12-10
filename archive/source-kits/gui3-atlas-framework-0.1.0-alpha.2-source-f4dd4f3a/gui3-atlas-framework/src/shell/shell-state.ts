import type {
  ActivityGroup,
  NestedActivityState,
} from "@gui3/containers";
import type {
  AtlasFindTarget,
  AtlasRegionTraceRecord,
  AtlasThemeOption,
} from "./types.js";

export const DEFAULT_ATLAS_THEME_OPTIONS: readonly AtlasThemeOption[] = [
  { value: "light", label: "GitHub Light" },
  { value: "dark", label: "One Dark Pro" },
];

export const CODE_OSS_REGION_TRACE: readonly AtlasRegionTraceRecord[] = [
  {
    region: "A",
    title: "Title and commands",
    codeOssContainerIds: ["codeoss.quick-pick"],
    shellSelector: ".g3af-titlebar",
    standardsMetrics: ["title-bar-height (35px)", "control-height (28px)"],
    tokenVariables: [
      "--gui3-title-bar-height",
      "--gui3-title-bg",
      "--gui3-title-fg",
      "--gui3-control-height",
    ],
    vscodeHostVariables: [
      "--vscode-titleBar-activeBackground",
      "--vscode-titleBar-activeForeground",
      "--vscode-input-background",
      "--vscode-input-foreground",
    ],
  },
  {
    region: "B",
    title: "Primary activities",
    codeOssContainerIds: ["codeoss.activity-bar"],
    shellSelector: ".gui3-nested-primary",
    standardsMetrics: [
      "activity-bar-width (48px regular / 36px compact)",
      "activity-item-size (48px regular / 28px compact)",
      "activity-icon-size (24px regular / 16px compact)",
    ],
    tokenVariables: [
      "--gui3-activity-bar-width",
      "--gui3-activity-item-size",
      "--gui3-activity-icon-size",
      "--gui3-activity-indicator-width",
      "--gui3-activity-bg",
      "--gui3-activity-fg",
      "--gui3-activity-inactive-fg",
      "--gui3-activity-active-border",
    ],
    vscodeHostVariables: [
      "--vscode-activityBar-background",
      "--vscode-activityBar-foreground",
      "--vscode-activityBar-inactiveForeground",
      "--vscode-activityBar-activeBorder",
      "--vscode-focusBorder",
    ],
  },
  {
    region: "C",
    title: "Primary sidebar and horizontal child strip",
    codeOssContainerIds: ["codeoss.primary-sidebar", "codeoss.view-container"],
    shellSelector: ".gui3-nested-sidebar",
    standardsMetrics: [
      "sidebar-min-width (170px)",
      "sidebar-width (320px)",
      "view-title-height (35px)",
      "control-height (28px)",
      "row-height (22px)",
    ],
    tokenVariables: [
      "--gui3-sidebar-min-width",
      "--gui3-sidebar-width",
      "--gui3-view-title-height",
      "--gui3-control-height",
      "--gui3-sidebar-bg",
      "--gui3-sidebar-fg",
      "--gui3-selection-bg",
      "--gui3-selection-fg",
    ],
    vscodeHostVariables: [
      "--vscode-sideBar-background",
      "--vscode-sideBar-foreground",
      "--vscode-list-activeSelectionBackground",
      "--vscode-list-activeSelectionForeground",
    ],
  },
  {
    region: "D",
    title: "Editor (Live specimen and TSX source)",
    codeOssContainerIds: ["codeoss.editor-tabs"],
    shellSelector: "[data-slot=\"editor\"]",
    standardsMetrics: [
      "tab-height (35px regular / 22px compact)",
      "toolbar-height (40px)",
      "control-height (28px)",
    ],
    tokenVariables: [
      "--gui3-tab-height",
      "--gui3-editor-bg",
      "--gui3-editor-fg",
      "--gui3-tab-active-bg",
      "--gui3-tab-active-fg",
      "--gui3-tab-inactive-bg",
      "--gui3-tab-inactive-fg",
    ],
    vscodeHostVariables: [
      "--vscode-editor-background",
      "--vscode-editor-foreground",
      "--vscode-tab-activeBackground",
      "--vscode-tab-activeForeground",
      "--vscode-tab-inactiveBackground",
      "--vscode-tab-inactiveForeground",
    ],
  },
  {
    region: "E",
    title: "Inspector (Active or pinned state)",
    codeOssContainerIds: ["codeoss.secondary-sidebar"],
    shellSelector: "[data-slot=\"inspector\"]",
    standardsMetrics: [
      "inspector-width (280px)",
      "view-title-height (35px)",
      "space-5 (12px)",
    ],
    tokenVariables: [
      "--gui3-inspector-width",
      "--gui3-sidebar-bg",
      "--gui3-sidebar-fg",
      "--gui3-border",
      "--gui3-muted-fg",
    ],
    vscodeHostVariables: [
      "--vscode-sideBar-background",
      "--vscode-sideBar-foreground",
      "--vscode-panel-border",
      "--vscode-descriptionForeground",
    ],
  },
  {
    region: "F",
    title: "Status bar and compact narrow feedback",
    codeOssContainerIds: ["codeoss.status-bar"],
    shellSelector: ".g3af-statusbar",
    standardsMetrics: [
      "status-bar-height (22px)",
      "icon-status-size (14px)",
    ],
    tokenVariables: [
      "--gui3-status-bar-height",
      "--gui3-icon-status-size",
      "--gui3-font-size-status",
      "--gui3-status-bg",
      "--gui3-status-fg",
    ],
    vscodeHostVariables: [
      "--vscode-statusBar-background",
      "--vscode-statusBar-foreground",
      "--vscode-statusBar-focusBorder",
    ],
  },
];

function readOwnProperty<T>(
  record: Readonly<Record<string, T>> | undefined,
  key: string,
): T | undefined {
  return record !== undefined && Object.hasOwn(record, key)
    ? record[key]
    : undefined;
}

export function normalizeShellActivities(
  groups: readonly ActivityGroup[],
  stored?: Partial<NestedActivityState>,
): NestedActivityState {
  const activeViewByGroup: Record<string, string> = Object.create(null);
  const pinnedViewIdsByGroup: Record<string, readonly string[]> =
    Object.create(null);
  for (const group of groups) {
    if (!group.id || Object.hasOwn(pinnedViewIdsByGroup, group.id)) {
      throw new Error("Activity groups require unique, nonempty IDs.");
    }
    const ids = group.views.map((view) => view.id);
    if (ids.includes("") || new Set(ids).size !== ids.length) {
      throw new Error(
        `Activity views require unique, nonempty IDs within ${group.id}.`,
      );
    }
    const previousView = readOwnProperty(stored?.activeViewByGroup, group.id);
    if (ids.length > 0) {
      const firstId = ids[0] as string;
      activeViewByGroup[group.id] =
        previousView !== undefined && ids.includes(previousView)
          ? previousView
          : firstId;
    }
    const storedPins = readOwnProperty(stored?.pinnedViewIdsByGroup, group.id);
    pinnedViewIdsByGroup[group.id] = group.views
      .filter((view) =>
        Array.isArray(storedPins)
          ? storedPins.includes(view.id)
          : view.defaultPinned !== false,
      )
      .map((view) => view.id);
  }
  const activeGroupId =
    stored?.activeGroupId !== undefined &&
    groups.some((group) => group.id === stored.activeGroupId)
      ? stored.activeGroupId
      : (groups[0]?.id ?? "");
  return {
    activeGroupId,
    activeViewByGroup,
    pinnedViewIdsByGroup,
  };
}

export function resolveInitialShellActivities(
  groups: readonly ActivityGroup[],
  controlledState?: NestedActivityState,
  defaultState?: Partial<NestedActivityState>,
): NestedActivityState {
  return normalizeShellActivities(groups, controlledState ?? defaultState);
}

/**
 * Activates the group and child view targeted by "Find state" while preserving
 * every other group's remembered active child view and pinned child strip IDs.
 */
export function applyFindTargetToActivities(
  groups: readonly ActivityGroup[],
  current: NestedActivityState,
  target?: AtlasFindTarget,
): NestedActivityState {
  const normalized = normalizeShellActivities(groups, current);
  if (groups.length === 0) {
    return normalized;
  }
  const resolvedGroup =
    (target
      ? groups.find((group) => group.id === target.groupId)
      : undefined) ?? groups[0];
  if (!resolvedGroup) {
    return normalized;
  }
  const requestedViewId = target?.viewId;
  const validView =
    requestedViewId !== undefined &&
    resolvedGroup.views.some((view) => view.id === requestedViewId)
      ? requestedViewId
      : normalized.activeViewByGroup[resolvedGroup.id];
  const nextActiveViews =
    validView !== undefined
      ? {
          ...normalized.activeViewByGroup,
          [resolvedGroup.id]: validView,
        }
      : normalized.activeViewByGroup;
  return normalizeShellActivities(groups, {
    activeGroupId: resolvedGroup.id,
    activeViewByGroup: nextActiveViews,
    pinnedViewIdsByGroup: normalized.pinnedViewIdsByGroup,
  });
}

export interface NarrowDismissKeyInput {
  readonly key: string;
  readonly narrowExplorerOpen: boolean;
  readonly targetInsideSidebar: boolean;
  readonly targetInsideDialogOrPopover: boolean;
  readonly defaultPrevented?: boolean;
}

/**
 * Dismisses the narrow explorer sheet on Escape only when focus resides inside
 * the explorer/rail surface and no nested modal or chooser popover owns Escape.
 */
export function shouldDismissNarrowExplorerOnKey(
  input: NarrowDismissKeyInput,
): boolean {
  if (input.defaultPrevented === true) {
    return false;
  }
  if (input.key !== "Escape" || !input.narrowExplorerOpen) {
    return false;
  }
  if (!input.targetInsideSidebar || input.targetInsideDialogOrPopover) {
    return false;
  }
  return true;
}
