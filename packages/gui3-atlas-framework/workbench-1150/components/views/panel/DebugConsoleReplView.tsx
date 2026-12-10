import React, { useState } from 'react';
import { Codicon } from '../../../tokens';
import { ScrollableArea } from '../../primitives';

export const DebugConsoleReplView: React.FC = () => {
  const [entries, setEntries] = useState([
    { expr: 'workbench.layout.panelAlignment', res: "'center'" },
  ]);
  const [input, setInput] = useState('');

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
      <ScrollableArea>
        <div className="p-2 monaco-monospace text-[11px] space-y-1">
          {entries.map((e, i) => (
            <div key={i}>
              <div className="opacity-75">&gt; {e.expr}</div>
              <div style={{ color: '#75beff' }}>{e.res}</div>
            </div>
          ))}
        </div>
      </ScrollableArea>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!input.trim()) return;
          setEntries((p) => [...p, { expr: input.trim(), res: 'true' }]);
          setInput('');
        }}
        className="h-[26px] px-2 border-t flex items-center gap-1.5 monaco-monospace text-[12px]"
        style={{ borderColor: 'var(--gui3-wb-panel-border)' }}
      >
        <Codicon name="chevron-right" size={14} style={{ color: 'var(--gui3-wb-focusBorder)' }} />
        <input aria-label="Workbench input control"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Evaluate expression in Debug Console..."
          className="flex-1 bg-transparent outline-none"
        />
      </form>
    </div>
  );
};
