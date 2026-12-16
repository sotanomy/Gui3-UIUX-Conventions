export type ThemeId =
  | 'dark-2026'
  | 'light-2026'
  | 'dark-modern'
  | 'light-modern'
  | 'dark-plus'
  | 'light-plus'
  | 'hc-dark'
  | 'hc-light';

export type PlatformOS = 'windows' | 'mac' | 'linux';
export type UiStyleMode = '2026-floating' | 'compact-classic';
export type IconSlot = 'standard' | 'compact' | 'status' | 'activity';
export type IconTone = 'inherit' | 'accent' | 'marvell' | 'muted' | 'success' | 'warning';

export interface AtlasActivityItem {
  readonly id: string;
  readonly icon: string;
  readonly title?: string;
  /** Older atlases name the item `label`; either one is shown. */
  readonly label?: string;
  /**
   * Short name the labeled Activity Bar shows under the icon: one word (at most 10 characters) taken from
   * `title`, so the accessible name holds the visible label. Without it the rail shows `title`.
   */
  readonly railLabel?: string;
  /**
   * This item's own Side Bar list, drawn in the standard tree. An item with its own list swaps the Side Bar
   * when it is chosen; without one the item shows the atlas's `treeGroups`.
   */
  readonly treeGroups?: readonly AtlasTreeGroup[];
  readonly badge?: string | number;
}

export interface AtlasTreeLeaf {
  readonly id: string;
  readonly label: string;
  readonly icon: string;
  readonly tone?: IconTone;
  readonly badge?: string | number;
  readonly title?: string;
  readonly depth?: number;
}

export interface AtlasTreeGroup {
  readonly id: string;
  readonly title?: string;
  readonly label?: string;
  readonly badge?: string | number;
  readonly items: readonly AtlasTreeLeaf[];
}

export interface AtlasEditorTab {
  readonly id: string;
  readonly label: string;
  readonly icon: string;
  readonly badge?: string | number;
}

export interface AtlasQuickOpenItem {
  readonly id: string;
  readonly label: string;
  readonly detail?: string | number;
  readonly badge?: string | number;
  readonly meta?: string;
  readonly icon: string;
  readonly tone?: IconTone;
  readonly keywords?: string;
  readonly category?: string;
  readonly onSelect: () => void;
}

export interface AtlasBottomTab {
  readonly id: string;
  readonly label: string;
  readonly render: () => import('react').ReactNode;
}
