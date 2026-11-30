import { memo, type CSSProperties } from 'react';
import type { TreeRow } from './tree-model.js';
import { TreeIcon } from './tree-icons.js';

interface TreeRowProps {
  readonly row: TreeRow;
  readonly index: number;
  readonly domId: string;
  readonly active: boolean;
  readonly selected: boolean;
  readonly contextEnabled: boolean;
}

export const TreeRowView = memo(function TreeRowView({ row, index, domId, active, selected, contextEnabled }: TreeRowProps) {
  const { node, level, hasChildren, expanded, posInSet, setSize, matchStart, matchEnd } = row;
  const geometry = { '--tree-depth': level - 1, '--tree-index': index } as CSSProperties;
  return <div className="g3-tree-row" id={domId} role="treeitem" data-node-id={node.id}
    aria-level={level} aria-posinset={posInSet} aria-setsize={setSize} aria-selected={selected}
    aria-expanded={hasChildren ? expanded : undefined} aria-haspopup={contextEnabled ? 'menu' : undefined}
    aria-label={node.label} aria-description={node.description} data-active={active ? '' : undefined}
    title={node.label} style={geometry}>
    <span className="g3-tree-guides" aria-hidden="true" />
    <span className="g3-tree-twist" data-tree-disclosure={hasChildren ? '' : undefined} aria-hidden="true">
      {hasChildren ? <TreeIcon name="chevron-right" size="compact" /> : null}
    </span>
    <span className="g3-tree-kind" aria-hidden="true">
      {hasChildren ? <TreeIcon name="folder" size="standard" /> : <TreeIcon name="file" size="standard" />}
    </span>
    <span className="g3-tree-label">{matchStart < 0 ? node.label : <>
      {node.label.slice(0, matchStart)}<mark>{node.label.slice(matchStart, matchEnd)}</mark>{node.label.slice(matchEnd)}
    </>}</span>
  </div>;
});
