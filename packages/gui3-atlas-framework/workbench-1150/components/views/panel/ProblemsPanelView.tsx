import React, { useState } from 'react';
import { Codicon, FileIcon } from '../../../tokens';
import { FileIconThemeId } from '../../../types';
import { ScrollableArea, VscCountBadge } from '../../primitives';

interface ProblemItem {
  sev: 'error' | 'warning';
  msg: string;
  code: string;
  ln: number;
  col: number;
}

export const ProblemsPanelView: React.FC<{
  filterText: string;
  isLightTheme?: boolean;
  fileIconTheme?: FileIconThemeId;
  onOpenFile: (fileId: string, name: string) => void;
}> = ({
  filterText,
  isLightTheme = false,
  fileIconTheme = 'vs-seti',
  onOpenFile,
}) => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    'multiEditorTabsControl.ts': true,
    'abstractTree.ts': true,
  });

  const groups: Array<{ fileId: string; file: string; dir: string; items: ProblemItem[] }> = [
    {
      fileId: 'file-tabs',
      file: 'multiEditorTabsControl.ts',
      dir: 'src/vs/workbench/browser',
      items: [
        { sev: 'warning', msg: 'Connected tab shoulder clip recomputes on scroll offset.', code: 'ts(6133)', ln: 284, col: 9 },
      ],
    },
    {
      fileId: 'file-tree',
      file: 'abstractTree.ts',
      dir: 'src/vs/base/browser/ui',
      items: [
        { sev: 'warning', msg: 'StickyScroll maxLines capped to container height.', code: 'eslint', ln: 1790, col: 5 },
      ],
    },
  ];

  return (
    <ScrollableArea>
      <div className="py-1 text-[13px]">
        {groups.map((g) => {
          const matches = g.items.filter(
            (i) =>
              !filterText ||
              i.msg.toLowerCase().includes(filterText.toLowerCase()) ||
              g.file.toLowerCase().includes(filterText.toLowerCase())
          );
          if (matches.length === 0) return null;
          const isOpen = expanded[g.file] !== false;
          return (
            <div key={g.file}>
              <div
                onClick={() => setExpanded((p) => ({ ...p, [g.file]: !isOpen }))}
                className="mx-[4px] px-2 h-[22px] rounded-[4px] flex items-center gap-1.5 cursor-pointer hover:bg-[var(--gui3-wb-list-hoverBackground)]"
              >
                <Codicon name={isOpen ? 'chevron-down' : 'chevron-right'} size={15} />
                <FileIcon
                  fileName={g.file}
                  isLightTheme={isLightTheme}
                  iconTheme={fileIconTheme}
                />
                <span>{g.file}</span>
                <span className="text-[11px] opacity-60">{g.dir}</span>
                <VscCountBadge count={matches.length} />
              </div>
              {isOpen &&
                matches.map((m, idx) => (
                  <div
                    key={idx}
                    onClick={() => onOpenFile(g.fileId, g.file)}
                    className="mx-[4px] pl-7 pr-3 h-[22px] rounded-[4px] flex items-center gap-2 cursor-pointer hover:bg-[var(--gui3-wb-list-hoverBackground)]"
                  >
                    <Codicon
                      name={m.sev === 'error' ? 'error' : 'warning'}
                      size={14}
                      style={{
                        color:
                          m.sev === 'error'
                            ? 'var(--gui3-wb-problemsErrorIcon-foreground)'
                            : 'var(--gui3-wb-problemsWarningIcon-foreground)',
                      }}
                    />
                    <span className="truncate">{m.msg}</span>
                    <span className="opacity-55 text-[11px] monaco-monospace shrink-0">{m.code}</span>
                    <span className="opacity-55 text-[11px] shrink-0">[Ln {m.ln}, Col {m.col}]</span>
                  </div>
                ))}
            </div>
          );
        })}
      </div>
    </ScrollableArea>
  );
};
