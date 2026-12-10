import React, { useState } from 'react';
import { Codicon } from '../../../tokens';
import { VscIconButton, ScrollableArea } from '../../primitives';

export const TestingExplorerPane: React.FC<{ onTriggerToast: (msg: string) => void }> = ({
  onTriggerToast,
}) => {
  const suites = [
    { name: 'SerializableGrid > restores tree layout', ok: true, ms: '18ms' },
    { name: 'SplitView > snaps closed below threshold', ok: true, ms: '12ms' },
    { name: 'MultiEditorTabsControl > pins sticky tabs', ok: true, ms: '21ms' },
    { name: 'CompressibleObjectTree > sticky scroll ancestors', ok: false, ms: '34ms' },
  ];

  return (
    <ScrollableArea>
      <div className="p-2 border-b flex items-center justify-between text-[11px]" style={{ borderColor: 'var(--gui3-wb-sideBarSectionHeader-border)' }}>
        <span>3/4 passed • 1 failed</span>
        <VscIconButton
          icon="play"
          title="Run All Tests"
          size={14}
          onClick={() => onTriggerToast('Running test suite...')}
        />
      </div>
      <div className="py-1 text-[12px]">
        {suites.map((s) => (
          <div
            key={s.name}
            className="group px-2.5 h-[22px] flex items-center justify-between gap-2 hover:bg-[var(--gui3-wb-list-hoverBackground)] cursor-pointer"
          >
            <div className="flex items-center gap-1.5 min-w-0 truncate">
              <Codicon
                name={s.ok ? 'pass' : 'error'}
                size={14}
                style={{
                  color: s.ok ? '#73c991' : 'var(--gui3-wb-problemsErrorIcon-foreground)',
                }}
              />
              <span className="truncate">{s.name}</span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                title="Run Test"
                onClick={() => onTriggerToast(`Ran "${s.name}"`)}
                className="hidden group-hover:inline-flex p-0.5 rounded hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
              >
                <Codicon name="play" size={12} />
              </button>
              <span className="monaco-monospace text-[10px] opacity-55">{s.ms}</span>
            </div>
          </div>
        ))}
      </div>
    </ScrollableArea>
  );
};
