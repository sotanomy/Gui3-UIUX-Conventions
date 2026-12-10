import React, { useRef } from 'react';
import { EditorGridBranch, EditorGridNode } from '../../types';
import { Sash } from '../primitives';

export const EditorBranchSplitItems: React.FC<{
  branch: EditorGridBranch;
  onResizeBranch: (branchId: string, ratio: number) => void;
  renderNode: (node: EditorGridNode) => React.ReactNode;
}> = ({ branch, onResizeBranch, renderNode }) => {
  const firstRef = useRef<HTMLDivElement | null>(null);
  const startRatioRef = useRef<number>(branch.ratio);
  const isHoriz = branch.direction === 'horizontal';

  return (
    <>
      <div
        ref={firstRef}
        style={
          isHoriz
            ? { width: `${branch.ratio * 100}%`, borderRight: '1px solid var(--gui3-wb-editorGroup-border)' }
            : { height: `${branch.ratio * 100}%`, borderBottom: '1px solid var(--gui3-wb-editorGroup-border)' }
        }
        className="split-view-view flex min-w-[120px] min-h-[90px] overflow-hidden"
      >
        {renderNode(branch.first)}
      </div>

      <Sash
        orientation={isHoriz ? 'vertical' : 'horizontal'}
        onDragStart={() => {
          startRatioRef.current = branch.ratio;
        }}
        onDragDelta={(delta) => {
          const parentRect = firstRef.current?.parentElement?.getBoundingClientRect();
          const span = isHoriz ? parentRect?.width || 800 : parentRect?.height || 500;
          const next = Math.min(0.85, Math.max(0.15, startRatioRef.current + delta / Math.max(1, span)));
          onResizeBranch(branch.id, next);
        }}
        onReset={() => onResizeBranch(branch.id, 0.5)}
      />

      <div className="split-view-view flex-1 flex min-w-[120px] min-h-[90px] overflow-hidden">
        {renderNode(branch.second)}
      </div>
    </>
  );
};
