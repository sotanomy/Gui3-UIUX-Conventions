import type { CSSProperties, ReactNode, RefObject } from "react";
import type {
  ActivityGroup,
  ActivityView,
  NestedActivityState,
} from "@gui3/containers";

export type AtlasPrimaryRailMode = "render" | "host";
export type AtlasChromeSize = "regular" | "compact";
export type AtlasTabSize = "regular" | "compact";
export type AtlasDensityMode = "compact" | "comfortable" | "touch";
export type AtlasThemeProfile =
  | "light"
  | "dark"
  | "hc-light"
  | "hc-dark"
  | "auto";

/**
 * Parent-owned outer arrangement for Region D (Editor) and Region E (Inspector).
 * - "beside-then-after": Phase 0 A-F default (beside editor on wide viewports, vertically after editor at <=62.5em and <=40.625em).
 * - "stacked": Places the inspector vertically after the editor at all viewport widths without modifying child specimens.
 * - "inspector-hidden": Collapses the inspector track while keeping editor specimens mounted.
 */
export type AtlasShellLayout =
  | "beside-then-after"
  | "stacked"
  | "inspector-hidden";

export interface AtlasFindTarget {
  readonly groupId: string;
  readonly viewId?: string;
}

export interface AtlasThemeOption {
  readonly value: string;
  readonly label: string;
}

export interface AtlasExplorerSlotContext {
  readonly group: ActivityGroup;
  readonly view: ActivityView | undefined;
  readonly narrowExplorerOpen: boolean;
  readonly closeNarrowExplorer: () => void;
}

export type AtlasExplorerSlot =
  | ReactNode
  | ((context: AtlasExplorerSlotContext) => ReactNode);

export type AtlasShellCommand =
  | { readonly type: "openFind" }
  | {
      readonly type: "closeNarrowExplorer";
      readonly reason: "escape" | "button" | "selection";
    }
  | { readonly type: "changeTheme"; readonly theme: string }
  | { readonly type: "changeChrome"; readonly chrome: AtlasChromeSize }
  | { readonly type: "changeTabs"; readonly tabs: AtlasTabSize }
  | { readonly type: "changeLayout"; readonly layout: AtlasShellLayout }
  | {
      readonly type: "changeActivityState";
      readonly state: NestedActivityState;
    };

export interface AtlasRegionTraceRecord {
  readonly region: "A" | "B" | "C" | "D" | "E" | "F";
  readonly title: string;
  readonly codeOssContainerIds: readonly string[];
  readonly shellSelector: string;
  readonly standardsMetrics: readonly string[];
  readonly tokenVariables: readonly string[];
  readonly vscodeHostVariables: readonly string[];
}

export interface AtlasShellProps {
  readonly title?: string;
  readonly workspaceLabel?: string;
  readonly titlebar?: ReactNode;
  readonly titleActions?: ReactNode;
  readonly findLabel?: string;
  readonly findIcon?: ReactNode;
  readonly closeExplorerLabel?: string;
  readonly closeExplorerIcon?: ReactNode;
  readonly themeLabel?: string;
  readonly themeOptions?: readonly AtlasThemeOption[];
  readonly groups: readonly ActivityGroup[];
  readonly activityState?: NestedActivityState;
  readonly defaultActivityState?: Partial<NestedActivityState>;
  readonly onActivityStateChange?: (state: NestedActivityState) => void;
  readonly primaryRail?: AtlasPrimaryRailMode;
  readonly findTarget?: AtlasFindTarget;
  readonly onFindOpen?: () => void;
  readonly findTriggerRef?: RefObject<HTMLButtonElement | null>;
  readonly explorer: AtlasExplorerSlot;
  readonly editor: ReactNode;
  readonly inspector?: ReactNode;
  readonly statusbar?: ReactNode;
  readonly statusSummary?: ReactNode;
  readonly statusIcon?: ReactNode;
  readonly statusMessage?: string;
  readonly theme?: string;
  readonly defaultTheme?: string;
  readonly onThemeChange?: (theme: string) => void;
  readonly density?: string;
  readonly chrome?: AtlasChromeSize;
  readonly tabs?: AtlasTabSize;
  readonly layout?: AtlasShellLayout;
  readonly inspectorOpen?: boolean;
  readonly narrowExplorerOpen?: boolean;
  readonly defaultNarrowExplorerOpen?: boolean;
  readonly onNarrowExplorerOpenChange?: (open: boolean) => void;
  readonly onCommand?: (command: AtlasShellCommand) => void;
  readonly className?: string;
  readonly style?: CSSProperties;
}
