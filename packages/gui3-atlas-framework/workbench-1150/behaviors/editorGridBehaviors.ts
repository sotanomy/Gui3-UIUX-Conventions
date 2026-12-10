import { EditorGridNode, EditorGroupLeaf } from '../types';

export const collectLeaves = (node: EditorGridNode): EditorGroupLeaf[] =>
  node.type === 'leaf' ? [node] : [...collectLeaves(node.first), ...collectLeaves(node.second)];

export const updateLeafInGrid = (
  node: EditorGridNode,
  groupId: string,
  updater: (leaf: EditorGroupLeaf) => EditorGroupLeaf
): EditorGridNode => {
  if (node.type === 'leaf') {
    return node.id === groupId ? updater(node) : node;
  }
  return {
    ...node,
    first: updateLeafInGrid(node.first, groupId, updater),
    second: updateLeafInGrid(node.second, groupId, updater),
  };
};

export const updateBranchRatio = (node: EditorGridNode, branchId: string, ratio: number): EditorGridNode => {
  if (node.type === 'leaf') return node;
  if (node.id === branchId) return { ...node, ratio };
  return {
    ...node,
    first: updateBranchRatio(node.first, branchId, ratio),
    second: updateBranchRatio(node.second, branchId, ratio),
  };
};

export const removeLeafFromGrid = (node: EditorGridNode, targetGroupId: string): EditorGridNode | null => {
  if (node.type === 'leaf') {
    return node.id === targetGroupId ? null : node;
  }
  const nextFirst = removeLeafFromGrid(node.first, targetGroupId);
  const nextSecond = removeLeafFromGrid(node.second, targetGroupId);
  if (!nextFirst) return nextSecond;
  if (!nextSecond) return nextFirst;
  return { ...node, first: nextFirst, second: nextSecond };
};

export const splitLeafInGrid = (
  node: EditorGridNode,
  targetGroupId: string,
  direction: 'left' | 'right' | 'up' | 'down',
  newLeaf: EditorGroupLeaf
): EditorGridNode => {
  if (node.type === 'leaf') {
    if (node.id !== targetGroupId) return node;
    const isHoriz = direction === 'left' || direction === 'right';
    const placeFirst = direction === 'left' || direction === 'up';
    return {
      type: 'branch',
      id: `branch-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      direction: isHoriz ? 'horizontal' : 'vertical',
      ratio: 0.5,
      first: placeFirst ? newLeaf : node,
      second: placeFirst ? node : newLeaf,
    };
  }
  return {
    ...node,
    first: splitLeafInGrid(node.first, targetGroupId, direction, newLeaf),
    second: splitLeafInGrid(node.second, targetGroupId, direction, newLeaf),
  };
};
