import React, { useState } from 'react';
import { Codicon, FileIcon } from '../../../tokens';
import { FileIconThemeId } from '../../../types';
import { ScrollableArea, VscCountBadge, VscSplitButton } from '../../primitives';

export interface ScmChangeRow {
  id: string;
  name: string;
  dir: string;
  badge: 'M' | 'A' | 'U';
}

export const ScmChangesPane: React.FC<{
  isLightTheme?: boolean;
  fileIconTheme?: FileIconThemeId;
  onOpenFile: (fileId: string, name: string) => void;
  onTriggerToast: (msg: string) => void;
}> = ({
  isLightTheme = false,
  fileIconTheme = 'vs-seti',
  onOpenFile,
  onTriggerToast,
}) => {
  const [message, setMessage] = useState('');
  const [staged, setStaged] = useState<ScmChangeRow[]>([]);
  const [working, setWorking] = useState<ScmChangeRow[]>([
    { id: 'file-layout', name: 'layout.ts', dir: 'src/vs/workbench/browser', badge: 'M' },
    { id: 'file-tabs', name: 'multiEditorTabsControl.ts', dir: 'src/vs/workbench/browser', badge: 'M' },
  ]);

  const badgeColor = (b: 'M' | 'A' | 'U') =>
    b === 'M'
      ? 'var(--gui3-wb-gitDecoration-modifiedResourceForeground)'
      : b === 'A'
      ? 'var(--gui3-wb-gitDecoration-addedResourceForeground)'
      : 'var(--gui3-wb-gitDecoration-untrackedResourceForeground)';

  return (
    <ScrollableArea>
      <div className="px-2.5 pt-1 pb-2 space-y-2">
        <div
          className="relative rounded-[4px]"
          style={{
            backgroundColor: 'var(--gui3-wb-input-background)',
            border: '1px solid var(--gui3-wb-input-border)',
          }}
        >
          <textarea aria-label="Workbench textarea control"
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder='Message (Ctrl+Enter to commit on "main")'
            className="w-full bg-transparent px-2 py-1.5 text-[13px] outline-none resize-none"
            style={{ color: 'var(--gui3-wb-input-foreground)' }}
          />
        </div>

        <div className="flex [&>div]:w-full [&_button:first-child]:flex-1 [&_button:first-child]:justify-center">
          <VscSplitButton
            label="Commit"
            icon="check"
            options={['Commit', 'Commit & Push', 'Commit & Sync', 'Commit (Amend)']}
            onPrimary={() => {
              onTriggerToast(`Committed on main: "${message || 'Update workbench'}"`);
              setMessage('');
            }}
            onSelectOption={(opt) => onTriggerToast(`${opt} executed on main`)}
          />
        </div>
      </div>

      <div className="py-0.5 text-[13px]">
        {staged.length > 0 && (
          <div className="mb-1">
            <div className="mx-[4px] px-2 h-[22px] flex items-center justify-between text-[12px] font-semibold">
              <span>Staged Changes</span>
              <VscCountBadge count={staged.length} />
            </div>
            {staged.map((item) => (
              <div
                key={item.id}
                onClick={() => onOpenFile(item.id, item.name)}
                className="group mx-[4px] px-2.5 h-[22px] rounded-[4px] flex items-center justify-between cursor-pointer hover:bg-[var(--gui3-wb-list-hoverBackground)]"
              >
                <div className="flex items-center gap-1.5 min-w-0 truncate">
                  <FileIcon
                    fileName={item.name}
                    isLightTheme={isLightTheme}
                    iconTheme={fileIconTheme}
                  />
                  <span className="truncate">{item.name}</span>
                  <span className="text-[11px] truncate opacity-60">{item.dir}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    title="Unstage Changes"
                    onClick={(e) => {
                      e.stopPropagation();
                      setStaged((p) => p.filter((x) => x.id !== item.id));
                      setWorking((p) => [...p, item]);
                    }}
                    className="hidden group-hover:inline-flex p-0.5 rounded hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
                  >
                    <Codicon name="dash" size={14} />
                  </button>
                  <span className="text-[11px] font-medium w-3 text-right" style={{ color: badgeColor(item.badge) }}>
                    {item.badge}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        <div>
          <div className="mx-[4px] px-2 h-[22px] flex items-center justify-between text-[12px] font-semibold">
            <span>Changes</span>
            <VscCountBadge count={working.length} />
          </div>
          {working.map((item) => (
            <div
              key={item.id}
              onClick={() => onOpenFile(item.id, item.name)}
              className="group mx-[4px] px-2.5 h-[22px] rounded-[4px] flex items-center justify-between cursor-pointer hover:bg-[var(--gui3-wb-list-hoverBackground)]"
            >
              <div className="flex items-center gap-1.5 min-w-0 truncate">
                <FileIcon
                  fileName={item.name}
                  isLightTheme={isLightTheme}
                  iconTheme={fileIconTheme}
                />
                <span className="truncate">{item.name}</span>
                <span className="text-[11px] truncate opacity-60">{item.dir}</span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  title="Discard Changes"
                  onClick={(e) => {
                    e.stopPropagation();
                    onTriggerToast(`Discarded changes in ${item.name}`);
                  }}
                  className="hidden group-hover:inline-flex p-0.5 rounded hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
                >
                  <Codicon name="discard" size={14} />
                </button>
                <button
                  type="button"
                  title="Stage Changes"
                  onClick={(e) => {
                    e.stopPropagation();
                    setWorking((p) => p.filter((x) => x.id !== item.id));
                    setStaged((p) => [...p, item]);
                  }}
                  className="hidden group-hover:inline-flex p-0.5 rounded hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
                >
                  <Codicon name="add" size={14} />
                </button>
                <span className="text-[11px] font-medium w-3 text-right" style={{ color: badgeColor(item.badge) }}>
                  {item.badge}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </ScrollableArea>
  );
};
