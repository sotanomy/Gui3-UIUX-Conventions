import { TreeNodeItem } from '../types';

export const findTreeNodeWithPath = (
  nodeId: string,
  list: TreeNodeItem[],
  trail: string[] = []
): { node: TreeNodeItem; crumbs: string[] } | null => {
  for (const n of list) {
    const nextTrail = [...trail, n.name];
    if (n.id === nodeId) return { node: n, crumbs: nextTrail };
    if (n.children) {
      const hit = findTreeNodeWithPath(nodeId, n.children, nextTrail);
      if (hit) return hit;
    }
  }
  return null;
};

export const toggleTreeFolderById = (list: TreeNodeItem[], folderId: string): TreeNodeItem[] =>
  list.map((n) =>
    n.id === folderId
      ? { ...n, expanded: !n.expanded }
      : n.children
      ? { ...n, children: toggleTreeFolderById(n.children, folderId) }
      : n
  );

export const collapseAllTreeFolders = (list: TreeNodeItem[]): TreeNodeItem[] =>
  list.map((n) =>
    n.type === 'folder'
      ? { ...n, expanded: false, children: n.children ? collapseAllTreeFolders(n.children) : undefined }
      : n
  );

export const renameTreeNodeById = (list: TreeNodeItem[], nodeId: string, newName: string): TreeNodeItem[] =>
  list.map((n) =>
    n.id === nodeId
      ? { ...n, name: newName }
      : n.children
      ? { ...n, children: renameTreeNodeById(n.children, nodeId, newName) }
      : n
  );

export const deleteTreeNodeById = (list: TreeNodeItem[], nodeId: string): TreeNodeItem[] =>
  list
    .filter((n) => n.id !== nodeId)
    .map((n) => (n.children ? { ...n, children: deleteTreeNodeById(n.children, nodeId) } : n));
