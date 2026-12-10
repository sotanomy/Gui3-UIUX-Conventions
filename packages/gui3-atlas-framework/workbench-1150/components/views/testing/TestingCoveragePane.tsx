import React from 'react';
import { ScrollableArea } from '../../primitives';

export const TestingCoveragePane: React.FC = () => (
  <ScrollableArea>
    <div className="p-2.5 space-y-2 text-[11px]">
      {[
        { file: 'workbench.ts', pct: 94 },
        { file: 'splitview.ts', pct: 91 },
        { file: 'multiEditorTabsControl.ts', pct: 87 },
      ].map((c) => (
        <div key={c.file} className="space-y-1">
          <div className="flex justify-between">
            <span className="truncate">{c.file}</span>
            <span className="monaco-monospace">{c.pct}%</span>
          </div>
          <div className="h-1.5 rounded bg-white/10 overflow-hidden">
            <div
              className="h-full"
              style={{
                width: `${c.pct}%`,
                backgroundColor: 'var(--gui3-wb-progressBar-background)',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  </ScrollableArea>
);
