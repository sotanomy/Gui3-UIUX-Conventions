import React from 'react';
import { Codicon } from '../../../tokens';
import { ScrollableArea } from '../../primitives';

export const TimelineListPane: React.FC = () => {
  const entries = [
    { id: 'tl-1', title: 'File Saved', meta: '2 mins ago', icon: 'history' as const },
    { id: 'tl-2', title: 'feat(workbench): pin SerializableGrid part order', meta: '9093b81 • Today', icon: 'git-commit' as const },
    { id: 'tl-3', title: 'refactor(tabs): sticky pinned tab strip & DnD', meta: 'a39a7a6 • Yesterday', icon: 'git-commit' as const },
    { id: 'tl-4', title: 'chore(theme): Dark Modern token defaults', meta: '6db2fa4 • 3d ago', icon: 'git-commit' as const },
  ];

  return (
    <ScrollableArea>
      <div className="py-0.5 text-[12px]">
        {entries.map((e) => (
          <div
            key={e.id}
            className="px-3 h-[24px] flex items-center justify-between gap-2 cursor-pointer hover:bg-[var(--gui3-wb-list-hoverBackground)]"
          >
            <div className="flex items-center gap-1.5 min-w-0 truncate">
              <Codicon name={e.icon} size={14} className="opacity-75" />
              <span className="truncate">{e.title}</span>
            </div>
            <span
              className="text-[11px] shrink-0"
              style={{ color: 'var(--gui3-wb-descriptionForeground)' }}
            >
              {e.meta}
            </span>
          </div>
        ))}
      </div>
    </ScrollableArea>
  );
};
