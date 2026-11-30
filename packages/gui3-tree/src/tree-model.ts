/** A flat snapshot. A null parent denotes a root; numeric zero is a valid ID. */
export interface TreeNode {
  readonly id: number;
  readonly parentId: number | null;
  readonly label: string;
  readonly description?: string;
}

export interface TreeIndex {
  readonly nodesById: ReadonlyMap<number, TreeNode>;
  readonly childrenByParent: ReadonlyMap<number | null, readonly TreeNode[]>;
  readonly preorder: readonly TreeNode[];
}

export interface TreeRow {
  readonly node: TreeNode;
  readonly level: number;
  readonly posInSet: number;
  readonly setSize: number;
  readonly hasChildren: boolean;
  readonly expanded: boolean;
  /** UTF-16 offsets into the original label, for String#slice. Both are -1 for a non-match. */
  readonly matchStart: number;
  readonly matchEnd: number;
}

export interface TreeProjection {
  readonly rows: readonly TreeRow[];
  readonly indexById: ReadonlyMap<number, number>;
}

const emptyChildren: readonly TreeNode[] = [];

/** Build once per immutable snapshot. Input order defines sibling order.
 * Reject disconnected data rather than silently omitting it from the explorer. */
export function createTreeIndex(nodes: readonly TreeNode[]): TreeIndex {
  const nodesById = new Map<number, TreeNode>();
  const childrenByParent = new Map<number | null, TreeNode[]>();
  for (const node of nodes) {
    if (!Number.isSafeInteger(node.id)) throw new TypeError('Tree IDs must be safe integers.');
    if (nodesById.has(node.id)) throw new Error('Duplicate tree ID: ' + node.id);
    if (typeof node.label !== 'string' || !node.label.trim()) {
      throw new TypeError('Tree node ' + node.id + ' requires a non-empty label.');
    }
    nodesById.set(node.id, node);
    const siblings = childrenByParent.get(node.parentId);
    if (siblings) siblings.push(node);
    else childrenByParent.set(node.parentId, [node]);
  }
  for (const parentId of childrenByParent.keys()) {
    if (parentId !== null && !nodesById.has(parentId)) throw new Error('Missing tree parent: ' + parentId);
  }

  const preorder: TreeNode[] = [];
  const pending = (childrenByParent.get(null) ?? []).slice().reverse();
  while (pending.length) {
    const node = pending.pop()!;
    preorder.push(node);
    const children = childrenByParent.get(node.id);
    if (!children) continue;
    // No spread or recursive calls: either depth or sibling count may exceed the JS call stack.
    for (let i = children.length - 1; i >= 0; i--) pending.push(children[i]);
  }
  // Every node has exactly one parent. After checking references, only a cycle can be unreachable.
  if (preorder.length !== nodes.length) throw new Error('Cycle in tree snapshot.');
  return {nodesById, childrenByParent, preorder};
}

function literalSearch(text: string): RegExp {
  return new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'iu');
}

interface FilteredPaths {
  readonly included: ReadonlySet<number>;
  readonly matchOffsets: ReadonlyMap<number, readonly [number, number]>;
}

function matchingPaths(index: TreeIndex, query: string): FilteredPaths {
  const pattern = literalSearch(query);
  const included = new Set<number>();
  const matchOffsets = new Map<number, readonly [number, number]>();
  // Reverse preorder visits every child before its parent. Even a chain with a match on every row is linear.
  for (let i = index.preorder.length - 1; i >= 0; i--) {
    const node = index.preorder[i];
    const match = pattern.exec(node.label);
    if (match) {
      included.add(node.id);
      matchOffsets.set(node.id, [match.index, match.index + match[0].length]);
    }
    if (included.has(node.id) && node.parentId !== null) included.add(node.parentId);
  }
  return {included, matchOffsets};
}

/** Project visible rows, keeping the caller's expansion and selection separate from temporary search paths. */
export function flattenTree(index: TreeIndex, expandedIds: ReadonlySet<number>, query = '',
  collapsedMatches?: ReadonlySet<number>): TreeProjection {
  const trimmedQuery = query.trim();
  const paths = trimmedQuery ? matchingPaths(index, trimmedQuery) : null;
  const visibleChildren = (parentId: number | null): readonly TreeNode[] => {
    const children = index.childrenByParent.get(parentId);
    if (!children) return emptyChildren;
    return paths ? children.filter(node => paths.included.has(node.id)) : children;
  };

  const rows: TreeRow[] = [];
  const indexById = new Map<number, number>();
  const stack = [{siblings: visibleChildren(null), next: 0}];
  while (stack.length) {
    const frame = stack[stack.length - 1];
    if (frame.next === frame.siblings.length) {
      stack.pop();
      continue;
    }
    const node = frame.siblings[frame.next++];
    const children = visibleChildren(node.id);
    const hasChildren = children.length > 0;
    const expanded = hasChildren && (paths ? !collapsedMatches?.has(node.id) : expandedIds.has(node.id));
    const offsets = paths?.matchOffsets.get(node.id);
    indexById.set(node.id, rows.length);
    rows.push({
      node, level: stack.length, posInSet: frame.next, setSize: frame.siblings.length,
      hasChildren, expanded, matchStart: offsets?.[0] ?? -1, matchEnd: offsets?.[1] ?? -1
    });
    if (expanded) stack.push({siblings: children, next: 0});
  }
  return {rows, indexById};
}

export function nearestVisibleId(index: TreeIndex, projection: TreeProjection, id: number | null): number | null {
  let candidate = id;
  while (candidate !== null) {
    if (projection.indexById.has(candidate)) return candidate;
    candidate = index.nodesById.get(candidate)?.parentId ?? null;
  }
  return projection.rows[0]?.node.id ?? null;
}

export interface TreeSelectionModifiers {
  readonly toggle?: boolean;
  readonly range?: boolean;
}

/** Toggle adds/removes one ID. Range replaces with visible rows; toggle+range adds those rows to the set. */
export function selectTreeRange(projection: TreeProjection, current: readonly number[], targetId: number,
  anchorId: number | null, modifiers: TreeSelectionModifiers = {}): number[] {
  const target = projection.indexById.get(targetId);
  if (target === undefined) return [...current];
  if (modifiers.range) {
    const anchor = (anchorId === null ? undefined : projection.indexById.get(anchorId)) ?? target;
    const next = new Set(modifiers.toggle ? current : []);
    for (let i = Math.min(anchor, target); i <= Math.max(anchor, target); i++) {
      next.add(projection.rows[i].node.id);
    }
    return [...next];
  }
  if (!modifiers.toggle) return [targetId];
  const next = new Set(current);
  if (!next.delete(targetId)) next.add(targetId);
  return [...next];
}

/** Wrap once across visible rows. An extended prefix may match the currently active row. */
export function typeaheadTree(projection: TreeProjection, activeId: number | null, query: string,
  includeActive = false): number | null {
  if (!query) return null;
  const {rows, indexById} = projection;
  const active = activeId === null ? undefined : indexById.get(activeId);
  const first = active === undefined ? 0 : active + (includeActive ? 0 : 1);
  const prefix = query.toLowerCase();
  for (let i = 0; i < rows.length; i++) {
    const node = rows[(first + i) % rows.length].node;
    if (node.label.toLowerCase().startsWith(prefix)) return node.id;
  }
  return null;
}
