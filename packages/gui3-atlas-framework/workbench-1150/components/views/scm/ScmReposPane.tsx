import React from 'react';
import { Codicon } from '../../../tokens';

export const ScmReposPane: React.FC = () => (
  <div className="px-3 py-1.5 flex items-center justify-between text-[12px]">
    <div className="flex items-center gap-1.5 min-w-0 truncate">
      <Codicon name="source-control" size={14} />
      <span className="font-medium truncate">microsoft/vscode</span>
      <span className="text-[11px] opacity-65">GitHub</span>
    </div>
    <span className="inline-flex items-center gap-1 text-[11px]" style={{ color: 'var(--gui3-wb-descriptionForeground)' }}>
      <Codicon name="git-branch" size={13} /> main
    </span>
  </div>
);
