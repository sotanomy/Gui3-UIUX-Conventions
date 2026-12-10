import React, { useState } from 'react';
import { VscIconButton, ScrollableArea } from '../../primitives';

export const DebugWatchPane: React.FC = () => {
  const [watches, setWatches] = useState([
    { expr: 'editorGrid.type', val: "'leaf'" },
    { expr: 'containers.length', val: '15' },
  ]);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');

  return (
    <ScrollableArea>
      <div className="py-1 text-[11px] monaco-monospace">
        {watches.map((w, i) => (
          <div
            key={`${w.expr}-${i}`}
            className="px-3 h-[22px] flex items-center justify-between hover:bg-[var(--gui3-wb-list-hoverBackground)]"
          >
            <span className="truncate" style={{ color: '#c586c0' }}>{w.expr}:</span>
            <span className="ml-2 shrink-0">{w.val}</span>
          </div>
        ))}
        {adding ? (
          <div className="px-3 py-0.5">
            <input aria-label="Workbench input control"
              type="text"
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Expression to watch..."
              onBlur={() => {
                if (draft.trim()) setWatches((p) => [...p, { expr: draft.trim(), val: 'true' }]);
                setDraft('');
                setAdding(false);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur();
                if (e.key === 'Escape') setAdding(false);
              }}
              className="w-full h-[20px] px-1.5 rounded-[2px] outline-none"
              style={{
                backgroundColor: 'var(--gui3-wb-input-background)',
                border: '1px solid var(--gui3-wb-focusBorder)',
              }}
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="px-3 h-[22px] text-left w-full font-sans text-[11px] opacity-70 hover:opacity-100 hover:bg-[var(--gui3-wb-list-hoverBackground)]"
          >
            + Add Expression...
          </button>
        )}
      </div>
    </ScrollableArea>
  );
};
