import React from 'react';
import { Codicon } from '../../../tokens';
import { ScrollableArea } from '../../primitives';

export const RemoteExplorerPane: React.FC<{ isHelp?: boolean }> = ({ isHelp = false }) => (
  <ScrollableArea>
    {isHelp ? (
      <div className="py-1 text-[12px]">
        {['Get Started with VS Code for the Web', 'Review Issues', 'Report Issue'].map((item) => (
          <div
            key={item}
            className="px-3 h-[22px] flex items-center gap-2 hover:bg-[var(--gui3-wb-list-hoverBackground)] cursor-pointer"
          >
            <Codicon name="globe" size={14} />
            <span className="truncate">{item}</span>
          </div>
        ))}
      </div>
    ) : (
      <div className="py-1 text-[12px]">
        <div className="px-3 h-[24px] flex items-center justify-between hover:bg-[var(--gui3-wb-list-hoverBackground)] cursor-pointer">
          <div className="flex items-center gap-1.5 truncate">
            <Codicon name="remote" size={14} />
            <span className="font-medium truncate">microsoft/vscode</span>
          </div>
          <span className="text-[10px] opacity-65">Connected</span>
        </div>
      </div>
    )}
  </ScrollableArea>
);
