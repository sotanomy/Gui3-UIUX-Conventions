import type { TreeNode } from './tree-model.js';

export interface TreeContextAction {
  readonly id: number;
  readonly label: string;
}

export type TreeCommand =
  | { readonly type: 'focus' | 'activate'; readonly id: number }
  | { readonly type: 'expand'; readonly id: number; readonly expanded: boolean }
  | { readonly type: 'select'; readonly id: number; readonly selectedIds: readonly number[] }
  | { readonly type: 'context'; readonly id: number; readonly actionId: number };

export interface TreeProps {
  readonly label: string;
  readonly nodes: readonly TreeNode[];
  readonly expandedIds: readonly number[];
  readonly selectedIds: readonly number[];
  readonly query?: string;
  readonly activeId?: number | null;
  readonly contextActions?: readonly TreeContextAction[];
  readonly onCommand: (command: TreeCommand) => void;
}
