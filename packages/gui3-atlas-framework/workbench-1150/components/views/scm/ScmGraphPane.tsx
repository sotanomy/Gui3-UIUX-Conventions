import React from 'react';
import { ScrollableArea } from '../../primitives';

export const ScmGraphPane: React.FC = () => {
  const commits = [
    { hash: '9093b81', subject: 'feat(workbench): pin SerializableGrid part order', ref: 'main', color: '#0078d4' },
    { hash: 'a39a7a6', subject: 'refactor(tabs): sticky pinned tab strip & DnD', ref: 'origin/main', color: '#10b981' },
    { hash: '6db2fa4', subject: 'feat(tree): CompressibleObjectTree sticky scroll', color: '#0078d4' },
    { hash: '80b8b2e', subject: 'chore(tokens): registerColor Dark Modern defaults', color: '#0078d4' },
  ];

  return (
    <ScrollableArea>
      <div className="py-1 text-[12px]">
        {commits.map((c, idx) => (
          <div
            key={c.hash}
            className="px-3 h-[26px] flex items-center gap-2 cursor-pointer hover:bg-[var(--gui3-wb-list-hoverBackground)]"
          >
            {/* SVG Graph Lane Node */}
            <svg width="16" height="26" className="shrink-0">
              {idx > 0 && <line x1="8" y1="0" x2="8" y2="13" stroke={c.color} strokeWidth="1.5" />}
              {idx < commits.length - 1 && <line x1="8" y1="13" x2="8" y2="26" stroke="#0078d4" strokeWidth="1.5" />}
              <circle cx="8" cy="13" r="3.5" fill={idx === 0 ? c.color : 'var(--gui3-wb-sideBar-background)'} stroke={c.color} strokeWidth="1.75" />
            </svg>

            {c.ref && (
              <span
                className="px-1.5 py-0 text-[10px] rounded-[2px] font-medium shrink-0"
                style={{
                  backgroundColor: 'var(--gui3-wb-badge-background)',
                  color: 'var(--gui3-wb-badge-foreground)',
                }}
              >
                {c.ref}
              </span>
            )}
            <span className="truncate flex-1">{c.subject}</span>
            <span className="monaco-monospace text-[10px] opacity-55 shrink-0">{c.hash}</span>
          </div>
        ))}
      </div>
    </ScrollableArea>
  );
};
