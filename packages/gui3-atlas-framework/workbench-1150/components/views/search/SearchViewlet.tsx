import React, { useState } from 'react';
import { Codicon, FileIcon } from '../../../tokens';
import { FileIconThemeId } from '../../../types';
import { ScrollableArea, VscCountBadge, VscFindInput, VscIconButton } from '../../primitives';

interface SearchResultGroup {
  id: string;
  fileId: string;
  fileName: string;
  dir: string;
  matches: Array<{ id: string; before: string; hit: string; after: string }>;
}

const INITIAL_MATCHES: SearchResultGroup[] = [
  {
    id: 'sg-1',
    fileId: 'file-workbench',
    fileName: 'workbench.ts',
    dir: 'src/vs/workbench/browser',
    matches: [
      { id: 'm-1', before: 'export class ', hit: 'Workbench', after: ' extends Layout {' },
      { id: 'm-2', before: 'protected render', hit: 'Workbench', after: '(container: HTMLElement)' },
    ],
  },
  {
    id: 'sg-2',
    fileId: 'file-layout',
    fileName: 'layout.ts',
    dir: 'src/vs/workbench/browser',
    matches: [
      { id: 'm-3', before: 'create', hit: 'Workbench', after: 'Layout(): SerializableGrid' },
      { id: 'm-4', before: 'create', hit: 'Workbench', after: 'Grid(descriptor)' },
    ],
  },
  {
    id: 'sg-3',
    fileId: 'file-tabs',
    fileName: 'multiEditorTabsControl.ts',
    dir: 'src/vs/workbench/browser',
    matches: [
      { id: 'm-5', before: 'class MultiEditorTabsControl extends ', hit: 'Workbench', after: 'Tabs' },
    ],
  },
];

export const SearchViewlet: React.FC<{
  isLightTheme?: boolean;
  fileIconTheme?: FileIconThemeId;
  onOpenMatchFile: (fileId: string, fileName: string) => void;
  onTriggerToast: (msg: string) => void;
}> = ({
  isLightTheme = false,
  fileIconTheme = 'vs-seti',
  onOpenMatchFile,
  onTriggerToast,
}) => {
  const [query, setQuery] = useState('Workbench');
  const [replaceVal, setReplaceVal] = useState('WorkbenchHost');
  const [replaceExpanded, setReplaceExpanded] = useState(false);
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const [matchCase, setMatchCase] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [regex, setRegex] = useState(false);
  const [preserveCase, setPreserveCase] = useState(false);
  const [useExcludeSettings, setUseExcludeSettings] = useState(true);
  const [includeGlob, setIncludeGlob] = useState('src/vs/**/*.ts');
  const [excludeGlob, setExcludeGlob] = useState('**/node_modules');
  const [groups, setGroups] = useState<SearchResultGroup[]>(INITIAL_MATCHES);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const visibleGroups = groups.filter(
    (g) =>
      !query.trim() ||
      g.fileName.toLowerCase().includes(query.toLowerCase()) ||
      g.matches.some((m) => `${m.before}${m.hit}${m.after}`.toLowerCase().includes(query.toLowerCase()))
  );

  const totalMatches = visibleGroups.reduce((acc, g) => acc + g.matches.length, 0);

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
      <div className="px-2.5 pt-1 pb-2 space-y-1.5">
        <div className="flex items-start gap-1">
          <button
            type="button"
            title="Toggle Replace"
            onClick={() => setReplaceExpanded((r) => !r)}
            className="w-[18px] h-[24px] flex items-center justify-center rounded-[4px] hover:bg-[var(--gui3-wb-toolbar-hoverBackground)] shrink-0"
          >
            <Codicon name={replaceExpanded ? 'chevron-down' : 'chevron-right'} size={14} />
          </button>

          <div className="flex-1 min-w-0 space-y-1.5">
            <VscFindInput
              value={query}
              onChange={setQuery}
              placeholder="Search"
              matchCase={matchCase}
              wholeWord={wholeWord}
              regex={regex}
              onToggleCase={() => setMatchCase((c) => !c)}
              onToggleWord={() => setWholeWord((w) => !w)}
              onToggleRegex={() => setRegex((r) => !r)}
            />

            {replaceExpanded && (
              <div className="flex items-center gap-1">
                <div
                  className="flex-1 flex items-center h-[24px] px-1.5 rounded-[4px]"
                  style={{
                    backgroundColor: 'var(--gui3-wb-input-background)',
                    border: '1px solid var(--gui3-wb-input-border)',
                  }}
                >
                  <input aria-label="Workbench input control"
                    type="text"
                    value={replaceVal}
                    onChange={(e) => setReplaceVal(e.target.value)}
                    placeholder="Replace"
                    className="flex-1 min-w-0 bg-transparent outline-none text-[13px]"
                    style={{ color: 'var(--gui3-wb-input-foreground)' }}
                  />
                  <button
                    type="button"
                    title="Preserve Case (Alt+P)"
                    onClick={() => setPreserveCase((p) => !p)}
                    className="w-[20px] h-[18px] flex items-center justify-center rounded-[3px]"
                    style={{
                      backgroundColor: preserveCase ? 'var(--gui3-wb-inputOption-activeBackground)' : 'transparent',
                      border: `1px solid ${preserveCase ? 'var(--gui3-wb-inputOption-activeBorder)' : 'transparent'}`,
                    }}
                  >
                    <Codicon name="preserve-case" size={14} />
                  </button>
                </div>
                <VscIconButton
                  icon="replace-all"
                  title="Replace All (Ctrl+Alt+Enter)"
                  onClick={() => onTriggerToast(`Replaced ${totalMatches} occurrences with "${replaceVal}"`)}
                />
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between pl-5 text-[12px]">
          <span style={{ color: 'var(--gui3-wb-descriptionForeground)' }}>
            {totalMatches} results in {visibleGroups.length} files
          </span>
          <VscIconButton
            icon="ellipsis"
            active={detailsExpanded}
            title="Toggle Search Details"
            size={14}
            onClick={() => setDetailsExpanded((d) => !d)}
          />
        </div>

        {detailsExpanded && (
          <div className="pl-5 space-y-1.5 text-[11px]">
            <div>
              <div className="mb-0.5" style={{ color: 'var(--gui3-wb-descriptionForeground)' }}>
                files to include
              </div>
              <input aria-label="Workbench input control"
                type="text"
                value={includeGlob}
                onChange={(e) => setIncludeGlob(e.target.value)}
                className="w-full h-[24px] px-2 rounded-[4px] outline-none"
                style={{
                  backgroundColor: 'var(--gui3-wb-input-background)',
                  color: 'var(--gui3-wb-input-foreground)',
                  border: '1px solid var(--gui3-wb-input-border)',
                }}
              />
            </div>
            <div>
              <div className="mb-0.5" style={{ color: 'var(--gui3-wb-descriptionForeground)' }}>
                files to exclude
              </div>
              <div
                className="flex items-center h-[24px] px-1.5 rounded-[4px]"
                style={{
                  backgroundColor: 'var(--gui3-wb-input-background)',
                  border: '1px solid var(--gui3-wb-input-border)',
                }}
              >
                <input aria-label="Workbench input control"
                  type="text"
                  value={excludeGlob}
                  onChange={(e) => setExcludeGlob(e.target.value)}
                  className="flex-1 min-w-0 bg-transparent outline-none"
                  style={{ color: 'var(--gui3-wb-input-foreground)' }}
                />
                <button
                  type="button"
                  title="Use Exclude Settings and Ignore Files"
                  onClick={() => setUseExcludeSettings((u) => !u)}
                  className="w-[18px] h-[16px] flex items-center justify-center rounded-[3px]"
                  style={{
                    backgroundColor: useExcludeSettings ? 'var(--gui3-wb-inputOption-activeBackground)' : 'transparent',
                    border: `1px solid ${useExcludeSettings ? 'var(--gui3-wb-inputOption-activeBorder)' : 'transparent'}`,
                  }}
                >
                  <Codicon name="exclude" size={12} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <ScrollableArea>
        <div className="py-0.5 text-[13px]">
          {visibleGroups.map((group) => {
            const isCollapsed = Boolean(collapsed[group.id]);
            return (
              <div key={group.id}>
                <div
                  onClick={() => setCollapsed((p) => ({ ...p, [group.id]: !p[group.id] }))}
                  className="group mx-[4px] px-1.5 h-[22px] rounded-[4px] flex items-center justify-between cursor-pointer hover:bg-[var(--gui3-wb-list-hoverBackground)]"
                >
                  <div className="flex items-center gap-1 min-w-0 truncate">
                    <Codicon name={isCollapsed ? 'chevron-right' : 'chevron-down'} size={15} />
                    <FileIcon
                      fileName={group.fileName}
                      isLightTheme={isLightTheme}
                      iconTheme={fileIconTheme}
                    />
                    <span className="truncate">{group.fileName}</span>
                    <span className="text-[11px] truncate ml-1" style={{ color: 'var(--gui3-wb-descriptionForeground)' }}>
                      {group.dir}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      title="Dismiss"
                      onClick={(e) => {
                        e.stopPropagation();
                        setGroups((prev) => prev.filter((x) => x.id !== group.id));
                      }}
                      className="hidden group-hover:inline-flex p-0.5 rounded hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
                    >
                      <Codicon name="close" size={13} />
                    </button>
                    <VscCountBadge count={group.matches.length} />
                  </div>
                </div>

                {!isCollapsed &&
                  group.matches.map((m) => (
                    <div
                      key={m.id}
                      onClick={() => onOpenMatchFile(group.fileId, group.fileName)}
                      className="group mx-[4px] pl-6 pr-2 h-[22px] rounded-[4px] flex items-center justify-between cursor-pointer hover:bg-[var(--gui3-wb-list-hoverBackground)]"
                    >
                      <span className="text-[12px] truncate">
                        <span className="opacity-75">{m.before}</span>
                        <span
                          className="px-0.5 rounded-[2px]"
                          style={{
                            backgroundColor: 'var(--gui3-wb-list-filterMatchBackground)',
                            color: 'var(--gui3-wb-list-highlightForeground)',
                          }}
                        >
                          {m.hit}
                        </span>
                        <span className="opacity-75">{m.after}</span>
                      </span>
                      <button
                        type="button"
                        title="Replace"
                        onClick={(e) => {
                          e.stopPropagation();
                          onTriggerToast(`Replaced "${m.hit}" in ${group.fileName}`);
                        }}
                        className="hidden group-hover:inline-flex p-0.5 rounded hover:bg-[var(--gui3-wb-toolbar-hoverBackground)] shrink-0"
                      >
                        <Codicon name="replace" size={12} />
                      </button>
                    </div>
                  ))}
              </div>
            );
          })}
        </div>
      </ScrollableArea>
    </div>
  );
};
