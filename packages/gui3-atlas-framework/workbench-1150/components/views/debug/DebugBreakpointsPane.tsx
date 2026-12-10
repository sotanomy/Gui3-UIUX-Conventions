import React, { useState } from 'react';
import { ScrollableArea } from '../../primitives';

export const DebugBreakpointsPane: React.FC = () => {
  const [bps, setBps] = useState([
    { id: 'bp-1', label: 'Uncaught Exceptions', checked: false },
    { id: 'bp-2', label: 'workbench.ts', line: '302', checked: true },
    { id: 'bp-3', label: 'multiEditorTabsControl.ts', line: '1024', checked: true },
  ]);

  return (
    <ScrollableArea>
      <div className="py-1 text-[12px]">
        {bps.map((b) => (
          <label
            key={b.id}
            className="px-3 h-[22px] flex items-center justify-between gap-2 cursor-pointer hover:bg-[var(--gui3-wb-list-hoverBackground)]"
          >
            <div className="flex items-center gap-2 min-w-0 truncate">
              <input aria-label="Workbench input control"
                type="checkbox"
                checked={b.checked}
                onChange={() =>
                  setBps((prev) => prev.map((x) => (x.id === b.id ? { ...x, checked: !x.checked } : x)))
                }
              />
              <span className="truncate">{b.label}</span>
            </div>
            {b.line && (
              <span
                className="px-1.5 text-[10px] rounded-full monaco-monospace shrink-0"
                style={{
                  backgroundColor: 'var(--gui3-wb-badge-background)',
                  color: 'var(--gui3-wb-badge-foreground)',
                }}
              >
                {b.line}
              </span>
            )}
          </label>
        ))}
      </div>
    </ScrollableArea>
  );
};
