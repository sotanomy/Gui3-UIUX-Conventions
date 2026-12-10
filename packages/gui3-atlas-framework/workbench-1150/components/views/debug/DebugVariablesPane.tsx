import React, { useState } from 'react';
import { Codicon } from '../../../tokens';
import { ScrollableArea } from '../../primitives';

export const DebugVariablesPane: React.FC = () => {
  const [localOpen, setLocalOpen] = useState(true);
  const [editingVar, setEditingVar] = useState<string | null>(null);
  const [vars, setVars] = useState([
    { name: 'sidebarWidth', val: '264' },
    { name: 'panelAlignment', val: "'center'" },
    { name: 'tabsMode', val: "'multiple'" },
  ]);

  return (
    <ScrollableArea>
      <div className="py-1 text-[12px]">
        <div
          onClick={() => setLocalOpen((o) => !o)}
          className="px-2 h-[22px] flex items-center gap-1 cursor-pointer hover:bg-[var(--gui3-wb-list-hoverBackground)]"
        >
          <Codicon name={localOpen ? 'chevron-down' : 'chevron-right'} size={14} />
          <span className="font-medium">Local</span>
        </div>
        {localOpen &&
          vars.map((v) => (
            <div
              key={v.name}
              onDoubleClick={() => setEditingVar(v.name)}
              className="pl-6 pr-2.5 h-[22px] flex items-center justify-between monaco-monospace text-[11px] cursor-pointer hover:bg-[var(--gui3-wb-list-hoverBackground)]"
            >
              <span style={{ color: '#9cdcfe' }}>{v.name}:</span>
              {editingVar === v.name ? (
                <input aria-label="Workbench input control"
                  type="text"
                  autoFocus
                  defaultValue={v.val}
                  onBlur={(e) => {
                    const next = e.target.value;
                    setVars((prev) => prev.map((x) => (x.name === v.name ? { ...x, val: next } : x)));
                    setEditingVar(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') e.currentTarget.blur();
                    if (e.key === 'Escape') setEditingVar(null);
                  }}
                  className="w-24 px-1 rounded-[2px] outline-none"
                  style={{
                    backgroundColor: 'var(--gui3-wb-input-background)',
                    border: '1px solid var(--gui3-wb-focusBorder)',
                  }}
                />
              ) : (
                <span style={{ color: '#ce9178' }} title="Double-click to edit value">
                  {v.val}
                </span>
              )}
            </div>
          ))}
      </div>
    </ScrollableArea>
  );
};
