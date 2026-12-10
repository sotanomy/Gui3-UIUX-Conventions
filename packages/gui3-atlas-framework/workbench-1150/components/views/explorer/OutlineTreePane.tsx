import React, { useState } from 'react';
import { Codicon } from '../../../tokens';
import { ScrollableArea } from '../../primitives';

export const OutlineTreePane: React.FC<{ filterText?: string }> = ({ filterText = '' }) => {
  const [expandedClass, setExpandedClass] = useState(true);
  const items = [
    { id: 'o-1', label: 'renderWorkbench(container)', icon: 'symbol-method' as const, line: 302 },
    { id: 'o-2', label: 'createWorkbenchLayout()', icon: 'symbol-method' as const, line: 1778 },
    { id: 'o-3', label: 'createGridDescriptor()', icon: 'symbol-method' as const, line: 3734 },
    { id: 'o-4', label: 'arrangeMiddleSectionNodes()', icon: 'symbol-method' as const, line: 3642 },
    { id: 'o-5', label: 'LayoutClasses', icon: 'symbol-property' as const, line: 104 },
  ].filter((x) => !filterText || x.label.toLowerCase().includes(filterText.toLowerCase()));

  return (
    <ScrollableArea>
      <div className="py-0.5 text-[13px]">
        <div
          onClick={() => setExpandedClass((e) => !e)}
          className="px-2 h-[22px] flex items-center gap-1 cursor-pointer hover:bg-[var(--gui3-wb-list-hoverBackground)]"
        >
          <Codicon name={expandedClass ? 'chevron-down' : 'chevron-right'} size={14} />
          <Codicon name="symbol-class" size={15} style={{ color: '#ee9d28' }} />
          <span className="truncate">Workbench</span>
        </div>
        {expandedClass &&
          items.map((it) => (
            <div
              key={it.id}
              className="pl-6 pr-2.5 h-[22px] flex items-center justify-between cursor-pointer hover:bg-[var(--gui3-wb-list-hoverBackground)]"
            >
              <div className="flex items-center gap-1.5 min-w-0 truncate">
                <Codicon
                  name={it.icon}
                  size={14}
                  style={{ color: it.icon === 'symbol-method' ? '#b180d7' : '#75beff' }}
                />
                <span className="truncate">{it.label}</span>
              </div>
              <span className="monaco-monospace text-[10px] opacity-55 ml-2">:{it.line}</span>
            </div>
          ))}
      </div>
    </ScrollableArea>
  );
};
