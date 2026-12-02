import { createTreeIndex, flattenTree } from '@gui3/tree';
import { queryRows, type TableColumn, type TableQuery } from '@gui3/table';
import type {
  MasterDetailDockMode,
  MasterDetailEffectiveLayout,
  RegisterFieldDrafts,
  RegisterRecord,
} from './types.js';
import { buildRegisterTreeNodes, SYNTHETIC_ROOT_NODE_ID } from './fixtures.js';

/**
 * Strictly checks numeric register identity without falsy coercion so ID 0 survives intact.
 */
export function isValidRegisterId(
  id: number | null | undefined,
  registersById: ReadonlyMap<number, RegisterRecord>
): id is number {
  return typeof id === 'number' && Number.isInteger(id) && registersById.has(id);
}

/**
 * Resolves split vs drawer mode from user dock preference and measured container width.
 */
export function resolveEffectiveLayout(
  dockMode: MasterDetailDockMode,
  containerWidthPx: number,
  narrowBreakpointPx = 720
): MasterDetailEffectiveLayout {
  if (dockMode === 'split') return 'split';
  if (dockMode === 'drawer') return 'drawer';
  return containerWidthPx > 0 && containerWidthPx < narrowBreakpointPx ? 'drawer' : 'split';
}

/**
 * Returns true if any inspector field for the active subject holds an uncommitted draft.
 */
export function hasActiveFieldDraft(drafts: RegisterFieldDrafts | undefined): boolean {
  if (!drafts) return false;
  return (
    drafts.divider !== undefined ||
    drafts.thresholdMv !== undefined ||
    drafts.address !== undefined
  );
}

/**
 * Ensures ancestor nodes (root + owning bank) are included in expandedIds when revealing a subject.
 */
export function ensureSubjectAncestorsExpanded(
  expandedIds: readonly number[],
  register: RegisterRecord
): number[] {
  const next = new Set<number>(expandedIds);
  next.add(SYNTHETIC_ROOT_NODE_ID);
  next.add(register.bankNodeId);
  return Array.from(next);
}

/**
 * Checks whether a retained selected register ID is hidden by either the Tree filter or Table query.
 */
export function checkSelectedVisibility(
  selectedId: number | null,
  registers: readonly RegisterRecord[],
  columns: readonly TableColumn<RegisterRecord>[],
  expandedIds: readonly number[],
  treeFilter: string,
  gridQuery: TableQuery
): {
  readonly hiddenInTree: boolean;
  readonly hiddenInGrid: boolean;
  readonly hiddenByFilter: boolean;
} {
  if (selectedId === null) {
    return { hiddenInTree: false, hiddenInGrid: false, hiddenByFilter: false };
  }

  const nodes = buildRegisterTreeNodes(registers);
  const treeIndex = createTreeIndex(nodes);
  const treeProj = flattenTree(treeIndex, new Set(expandedIds), treeFilter.trim());
  const inTree = treeProj.indexById.has(selectedId);

  const fullMatchingGrid = queryRows(registers, columns, {
    ...gridQuery,
    pageIndex: 0,
    pageSize: Math.max(1, registers.length),
  });
  const inGrid = fullMatchingGrid.rows.some((r) => r.id === selectedId);

  const hasFilter =
    treeFilter.trim().length > 0 ||
    gridQuery.search.trim().length > 0 ||
    Object.keys(gridQuery.filters).some((k) => Boolean(gridQuery.filters[k]));

  return {
    hiddenInTree: treeFilter.trim().length > 0 && !inTree,
    hiddenInGrid:
      (gridQuery.search.trim().length > 0 ||
        Object.keys(gridQuery.filters).some((k) => Boolean(gridQuery.filters[k]))) &&
      !inGrid,
    hiddenByFilter: hasFilter && (!inTree || !inGrid),
  };
}
