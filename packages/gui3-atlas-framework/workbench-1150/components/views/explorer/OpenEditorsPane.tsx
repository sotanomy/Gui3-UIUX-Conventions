import React from 'react';
import { Codicon, FileIcon } from '../../../tokens';
import { EditorTab, FileIconThemeId } from '../../../types';
import { ScrollableArea } from '../../primitives';

export const OpenEditorsPane: React.FC<{
  allOpenTabs: Array<{ groupId: string; tab: EditorTab }>;
  activeTabId?: string | null;
  isLightTheme?: boolean;
  fileIconTheme?: FileIconThemeId;
  onFocusTab: (groupId: string, tabId: string) => void;
  onCloseTab: (groupId: string, tabId: string) => void;
}> = ({
  allOpenTabs,
  activeTabId,
  isLightTheme = false,
  fileIconTheme = 'vs-seti',
  onFocusTab,
  onCloseTab,
}) => {
  const groups = Array.from(new Set(allOpenTabs.map((x) => x.groupId)));

  return (
    <ScrollableArea>
      <div className="py-0.5 text-[13px]">
        {allOpenTabs.length === 0 ? (
          <div className="px-4 py-2 text-[12px]" style={{ color: 'var(--gui3-wb-descriptionForeground)' }}>
            No open editors
          </div>
        ) : (
          groups.map((gid) => {
            const groupTabs = allOpenTabs.filter((x) => x.groupId === gid);
            return (
              <div key={gid}>
                {groups.length > 1 && (
                  <div
                    className="px-3 h-[20px] flex items-center text-[11px] font-semibold"
                    style={{ color: 'var(--gui3-wb-descriptionForeground)' }}
                  >
                    {gid.replace('group-', 'Group ')}
                  </div>
                )}
                {groupTabs.map(({ tab }) => {
                  const isActive = tab.id === activeTabId;
                  return (
                    <div
                      key={tab.id}
                      onClick={() => onFocusTab(gid, tab.id)}
                      style={{
                        backgroundColor: isActive ? 'var(--gui3-wb-list-inactiveSelectionBackground)' : undefined,
                      }}
                      className="group flex items-center justify-between mx-[4px] px-2 h-[22px] rounded-[4px] cursor-pointer hover:bg-[var(--gui3-wb-list-hoverBackground)]"
                    >
                      <div className="flex items-center gap-[4px] min-w-0 truncate">
                        <button
                          type="button"
                          title={tab.pinned ? 'Pinned Editor' : 'Close'}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!tab.pinned) onCloseTab(gid, tab.id);
                          }}
                          className="w-[16px] h-[16px] flex items-center justify-center shrink-0"
                        >
                          {tab.pinned ? (
                            <Codicon name={tab.dirty ? 'pinned-dirty' : 'pinned'} size={13} />
                          ) : tab.dirty ? (
                            <>
                              <span className="group-hover:hidden flex items-center">
                                <Codicon name="circle-filled" size={8} />
                              </span>
                              <span className="hidden group-hover:flex items-center">
                                <Codicon name="close" size={14} />
                              </span>
                            </>
                          ) : (
                            <span className="opacity-0 group-hover:opacity-100 flex items-center">
                              <Codicon name="close" size={14} />
                            </span>
                          )}
                        </button>
                        <FileIcon
                          fileName={tab.title}
                          isLightTheme={isLightTheme}
                          iconTheme={fileIconTheme}
                          fallbackCodicon={tab.icon}
                        />
                        <span className={`truncate ${tab.preview && !tab.pinned ? 'italic' : ''}`}>
                          {tab.title}
                        </span>
                        {tab.description && tab.description !== '.' && (
                          <span
                            className="text-[11px] truncate ml-1"
                            style={{
                              color: isActive ? 'inherit' : 'var(--gui3-wb-descriptionForeground)',
                            }}
                          >
                            {tab.description}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })
        )}
      </div>
    </ScrollableArea>
  );
};
