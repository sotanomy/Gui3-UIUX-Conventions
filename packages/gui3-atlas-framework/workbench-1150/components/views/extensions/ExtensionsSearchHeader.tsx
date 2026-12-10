import React from 'react';
import { ContextMenuRequest } from '../../../types';
import { VscIconButton } from '../../primitives';

export const ExtensionsSearchHeader: React.FC<{
  query: string;
  onChange: (v: string) => void;
  onContextMenu: (req: ContextMenuRequest) => void;
}> = ({ query, onChange, onContextMenu }) => (
  <div
    className="px-2.5 py-1.5 border-b flex items-center gap-1"
    style={{ borderColor: 'var(--gui3-wb-sideBarSectionHeader-border)' }}
  >
    <div
      className="flex-1 flex items-center h-[24px] px-2 rounded-[2px]"
      style={{
        backgroundColor: 'var(--gui3-wb-input-background)',
        border: '1px solid var(--gui3-wb-input-border)',
      }}
    >
      <input aria-label="Workbench input control"
        type="text"
        value={query}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search Extensions in Marketplace"
        className="flex-1 min-w-0 bg-transparent outline-none text-[12px]"
        style={{ color: 'var(--gui3-wb-input-foreground)' }}
      />
      {query && (
        <VscIconButton icon="clear-all" title="Clear Search" size={13} onClick={() => onChange('')} />
      )}
    </div>
    <VscIconButton
      icon="filter"
      title="Filter Extensions..."
      size={14}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        onContextMenu({
          x: rect.left,
          y: rect.bottom + 2,
          entries: [
            { id: 'ef-1', label: '@installed', action: 'ext-filter:@installed ' },
            { id: 'ef-2', label: '@recommended', action: 'ext-filter:@recommended ' },
            { id: 'ef-3', label: '@web', action: 'ext-filter:@web ' },
            { id: 'ef-4', label: '@builtin', action: 'ext-filter:@builtin ' },
          ],
        });
      }}
    />
  </div>
);
