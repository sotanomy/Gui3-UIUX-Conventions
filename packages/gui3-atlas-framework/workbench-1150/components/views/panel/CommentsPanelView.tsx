import React from 'react';
import { Codicon } from '../../../tokens';
import { ScrollableArea } from '../../primitives';

export const CommentsPanelView: React.FC = () => (
  <ScrollableArea>
    <div className="py-1 text-[12px]">
      <div className="px-3 h-[24px] flex items-center gap-2 hover:bg-[var(--gui3-wb-list-hoverBackground)] cursor-pointer">
        <Codicon name="comment-discussion" size={14} />
        <span className="font-medium">workbench.ts</span>
        <span className="opacity-70 truncate">— Ensure AUXILIARYBAR_PART mounts before STATUSBAR_PART</span>
      </div>
    </div>
  </ScrollableArea>
);
