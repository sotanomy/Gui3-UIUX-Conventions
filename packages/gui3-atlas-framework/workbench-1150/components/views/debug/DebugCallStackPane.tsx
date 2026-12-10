import React from 'react';
import { Codicon } from '../../../tokens';
import { ScrollableArea } from '../../primitives';

export const DebugCallStackPane: React.FC = () => (
  <ScrollableArea>
    <div className="py-1 text-[12px]">
      {[
        { fn: 'Workbench.renderWorkbench', loc: 'workbench.ts:302', paused: true },
        { fn: 'Layout.createWorkbenchLayout', loc: 'layout.ts:1782', paused: false },
        { fn: 'BrowserMain.startup', loc: 'web.main.ts:114', paused: false },
      ].map((f) => (
        <div
          key={f.fn}
          className="px-3 h-[22px] flex items-center justify-between gap-2 hover:bg-[var(--gui3-wb-list-hoverBackground)] cursor-pointer"
        >
          <span className="truncate">{f.fn}</span>
          {f.paused ? (
            <span
              className="px-1 text-[9px] rounded-[2px] uppercase font-semibold shrink-0"
              style={{
                backgroundColor: 'var(--gui3-wb-statusBarItem-warningBackground)',
                color: 'var(--gui3-wb-statusBarItem-warningForeground)',
              }}
            >
              Paused
            </span>
          ) : (
            <span className="monaco-monospace text-[10px] opacity-55 shrink-0">{f.loc}</span>
          )}
        </div>
      ))}
    </div>
  </ScrollableArea>
);
