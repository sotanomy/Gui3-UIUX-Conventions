import React, { useMemo, useRef, useState } from 'react';
import { Codicon, FileIcon } from '../../tokens';
import { ContextMenuRequest, FileIconThemeId, LayoutDensity, TreeNodeItem } from '../../types';
import { UicTag, VscIconButton, VscInputBox } from '../primitives';

export interface WorkbenchTreeProps {
  nodes: TreeNodeItem[];
  compactFolders: boolean;
  stickyScrollEnabled: boolean;
  isLightTheme?: boolean;
  fileIconTheme?: FileIconThemeId;
  layoutDensity?: LayoutDensity;
  showUicIds?: boolean;
  findOpen: boolean;
  onToggleFind: (open: boolean) => void;
  onToggleFolder: (folderId: string) => void;
  onOpenFile: (node: TreeNodeItem, keepOpen: boolean) => void;
  onCreateItem?: (type: 'file' | 'folder') => void;
  onRenameNode: (nodeId: string, newName: string) => void;
  onDeleteNode: (nodeId: string) => void;
  onContextMenu: (req: ContextMenuRequest) => void;
}

interface FlatTreeRow {
  primaryId: string;
  chainIds: string[];
  chainNames: string[];
  relPath: string;
  node: TreeNodeItem;
  depth: number;
  parentId: string | null;
  ancestorFolders: Array<{ id: string; label: string; depth: number; rowIndex: number }>;
}

const ROW_HEIGHT = 22;

const gitBadgeColor = (badge?: TreeNodeItem['gitBadge']): string | undefined => {
  switch (badge) {
    case 'M':
      return 'var(--gui3-wb-gitDecoration-modifiedResourceForeground)';
    case 'A':
      return 'var(--gui3-wb-gitDecoration-addedResourceForeground)';
    case 'U':
      return 'var(--gui3-wb-gitDecoration-untrackedResourceForeground)';
    case 'D':
      return 'var(--gui3-wb-gitDecoration-deletedResourceForeground)';
    default:
      return undefined;
  }
};

/**
 * UIC-COL-005..013 & VSRustium explorer / tree_guides.rs / file_icons.rs:
 * - Genuine Seti WOFF file icons (`vs-seti`: folders render twistie only without redundant folder glyph;
 *   `vs-minimal`: Codicon folder + file icons)
 * - Modern UI row inset: 4px horizontal margin & 4px border-radius (`2px` in compact density)
 * - 22px row pitch, 13px font, 8px indent per depth, active ancestor indent guide highlight
 * - Single-child folder path compression (`base / browser / ui`), StickyScrollWidget, Find/Filter widget, F2 inline rename
 */
export const WorkbenchTree: React.FC<WorkbenchTreeProps> = ({
  nodes,
  compactFolders,
  stickyScrollEnabled,
  isLightTheme = false,
  fileIconTheme = 'vs-seti',
  layoutDensity = 'default',
  showUicIds,
  findOpen,
  onToggleFind,
  onToggleFolder,
  onOpenFile,
  onCreateItem,
  onRenameNode,
  onDeleteNode,
  onContextMenu,
}) => {
  const [focusedId, setFocusedId] = useState<string>('file-workbench');
  const [selectedIds, setSelectedIds] = useState<string[]>(['file-workbench']);
  const [treeFocused, setTreeFocused] = useState<boolean>(false);
  const [scrollTop, setScrollTop] = useState<number>(0);

  const [findQuery, setFindQuery] = useState<string>('');
  const [filterMode, setFilterMode] = useState<boolean>(false);

  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState<string>('');

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const typeBufferRef = useRef<string>('');
  const typeTimerRef = useRef<number | null>(null);

  const hasFolderIcons = fileIconTheme === 'vs-minimal';
  const rowInsetPx = layoutDensity === 'compact' ? 2 : 4;

  const flatRows = useMemo<FlatTreeRow[]>(() => {
    const rows: FlatTreeRow[] = [];
    const q = findQuery.trim().toLowerCase();

    const subtreeMatches = (n: TreeNodeItem): boolean => {
      if (!q) return true;
      if (n.name.toLowerCase().includes(q)) return true;
      return Boolean(n.children && n.children.some(subtreeMatches));
    };

    const walk = (
      list: TreeNodeItem[],
      depth: number,
      parentId: string | null,
      prefixPath: string,
      ancestors: Array<{ id: string; label: string; depth: number; rowIndex: number }>
    ) => {
      for (const item of list) {
        if (filterMode && q && !subtreeMatches(item)) continue;

        const chainIds = [item.id];
        const chainNames = [item.name];
        let current = item;

        while (
          compactFolders &&
          current.type === 'folder' &&
          current.expanded &&
          current.children &&
          current.children.length === 1 &&
          current.children[0].type === 'folder'
        ) {
          const onlyChild = current.children[0];
          chainIds.push(onlyChild.id);
          chainNames.push(onlyChild.name);
          current = onlyChild;
        }

        const rowIndex = rows.length;
        const label = chainNames.join('/');
        const relPath = prefixPath ? `${prefixPath}/${label}` : label;
        rows.push({
          primaryId: current.id,
          chainIds,
          chainNames,
          relPath,
          node: current,
          depth,
          parentId,
          ancestorFolders: ancestors,
        });

        if (current.type === 'folder' && current.expanded && current.children) {
          walk(current.children, depth + 1, current.id, relPath, [
            ...ancestors,
            { id: current.id, label, depth, rowIndex },
          ]);
        }
      }
    };

    walk(nodes, 0, null, '', []);
    return rows;
  }, [nodes, compactFolders, findQuery, filterMode]);

  const stickyAncestors = useMemo(() => {
    if (!stickyScrollEnabled || findOpen || scrollTop < ROW_HEIGHT) return [];
    const topIndex = Math.min(flatRows.length - 1, Math.floor(scrollTop / ROW_HEIGHT));
    const topRow = flatRows[topIndex];
    if (!topRow) return [];
    return topRow.ancestorFolders.slice(0, 3);
  }, [stickyScrollEnabled, findOpen, scrollTop, flatRows]);

  const matchCount = useMemo(() => {
    const q = findQuery.trim().toLowerCase();
    if (!q) return 0;
    return flatRows.filter((r) => r.chainNames.join('/').toLowerCase().includes(q)).length;
  }, [flatRows, findQuery]);

  const beginRename = (row: FlatTreeRow) => {
    setRenamingId(row.primaryId);
    setRenameDraft(row.node.name);
  };

  const commitRename = (nodeId: string) => {
    const clean = renameDraft.trim();
    if (clean && !clean.includes('/') && !clean.includes('\\')) {
      onRenameNode(nodeId, clean);
    }
    setRenamingId(null);
  };

  const handleRowClick = (e: React.MouseEvent, row: FlatTreeRow) => {
    const id = row.primaryId;
    if (e.ctrlKey || e.metaKey) {
      setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
      setFocusedId(id);
      return;
    }
    if (e.shiftKey) {
      const anchorIdx = flatRows.findIndex((r) => r.primaryId === focusedId);
      const targetIdx = flatRows.findIndex((r) => r.primaryId === id);
      if (anchorIdx !== -1 && targetIdx !== -1) {
        const [lo, hi] = anchorIdx < targetIdx ? [anchorIdx, targetIdx] : [targetIdx, anchorIdx];
        setSelectedIds(flatRows.slice(lo, hi + 1).map((r) => r.primaryId));
        return;
      }
    }

    setFocusedId(id);
    setSelectedIds([id]);

    if (row.node.type === 'folder') {
      onToggleFolder(id);
    } else {
      onOpenFile(row.node, false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (renamingId) return;
    const idx = flatRows.findIndex((r) => r.primaryId === focusedId);
    const current = flatRows[idx];

    if (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f')) {
      e.preventDefault();
      onToggleFind(true);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = flatRows[Math.min(flatRows.length - 1, idx + 1)];
      if (next) {
        setFocusedId(next.primaryId);
        setSelectedIds([next.primaryId]);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = flatRows[Math.max(0, idx - 1)];
      if (prev) {
        setFocusedId(prev.primaryId);
        setSelectedIds([prev.primaryId]);
      }
    } else if (e.key === 'Home' && flatRows[0]) {
      e.preventDefault();
      setFocusedId(flatRows[0].primaryId);
      setSelectedIds([flatRows[0].primaryId]);
    } else if (e.key === 'End' && flatRows.length > 0) {
      e.preventDefault();
      const last = flatRows[flatRows.length - 1];
      setFocusedId(last.primaryId);
      setSelectedIds([last.primaryId]);
    } else if (e.key === 'ArrowRight' && current) {
      e.preventDefault();
      if (current.node.type === 'folder') {
        if (!current.node.expanded) {
          onToggleFolder(current.primaryId);
        } else if (flatRows[idx + 1] && flatRows[idx + 1].parentId === current.primaryId) {
          setFocusedId(flatRows[idx + 1].primaryId);
          setSelectedIds([flatRows[idx + 1].primaryId]);
        }
      }
    } else if (e.key === 'ArrowLeft' && current) {
      e.preventDefault();
      if (current.node.type === 'folder' && current.node.expanded) {
        onToggleFolder(current.primaryId);
      } else if (current.parentId) {
        setFocusedId(current.parentId);
        setSelectedIds([current.parentId]);
      }
    } else if (e.key === 'Enter' && current) {
      e.preventDefault();
      if (current.node.type === 'folder') onToggleFolder(current.primaryId);
      else onOpenFile(current.node, true);
    } else if (e.key === ' ' && current) {
      e.preventDefault();
      if (current.node.type === 'folder') onToggleFolder(current.primaryId);
      else onOpenFile(current.node, false);
    } else if (e.key === 'F2' && current) {
      e.preventDefault();
      beginRename(current);
    } else if (e.key === 'Delete' && current) {
      e.preventDefault();
      onDeleteNode(current.primaryId);
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (typeTimerRef.current !== null) window.clearTimeout(typeTimerRef.current);
      typeBufferRef.current += e.key.toLowerCase();
      typeTimerRef.current = window.setTimeout(() => {
        typeBufferRef.current = '';
      }, 800);
      const hit = flatRows.find((r) => r.node.name.toLowerCase().startsWith(typeBufferRef.current));
      if (hit) {
        setFocusedId(hit.primaryId);
        setSelectedIds([hit.primaryId]);
      }
    }
  };

  const activeParentFolderId = useMemo(() => {
    const row = flatRows.find((r) => r.primaryId === focusedId);
    if (!row) return null;
    return row.node.type === 'folder' ? row.primaryId : row.parentId;
  }, [flatRows, focusedId]);

  const highlightMatch = (text: string) => {
    const q = findQuery.trim();
    if (!q) return text;
    const lower = text.toLowerCase();
    const pos = lower.indexOf(q.toLowerCase());
    if (pos === -1) return text;
    return (
      <>
        {text.slice(0, pos)}
        <span
          className="rounded-[2px] px-0.5"
          style={{
            backgroundColor: 'var(--gui3-wb-list-filterMatchBackground)',
            color: 'var(--gui3-wb-list-highlightForeground)',
          }}
        >
          {text.slice(pos, pos + q.length)}
        </span>
        {text.slice(pos + q.length)}
      </>
    );
  };

  return (
    <div
      tabIndex={0}
      aria-label="Workspace Explorer"
      onFocus={() => setTreeFocused(true)}
      onBlur={() => setTreeFocused(false)}
      onKeyDown={handleKeyDown}
      onContextMenu={(e) => {
        // Empty-area Explorer context menu (VSRustium contextmenu.md)
        if (e.target === e.currentTarget || e.target === scrollRef.current) {
          e.preventDefault();
          onContextMenu({
            x: e.clientX,
            y: e.clientY,
            ariaLabel: 'Explorer Empty Area Menu',
            entries: [
              { id: 'ea-nf', label: 'New File...', action: 'create-tree-file' },
              { id: 'ea-nd', label: 'New Folder...', action: 'create-tree-folder' },
              { id: 'ea-sep', label: '', separator: true },
              { id: 'ea-find', label: 'Find in Folder...', shortcut: ['/'], action: 'tree-find' },
            ],
          });
        }
      }}
      className="relative flex-1 flex flex-col min-h-0 outline-none"
    >
      {/* Floating Tree Find/Filter Widget (abstractTree.ts: max-width 200px, top padding 30px when open) */}
      {findOpen && (
        <div
          className="vsc-frosted-overlay absolute right-2 top-1 z-30 flex items-center gap-1 px-1.5 py-1 rounded-[6px] border"
          style={{
            backgroundColor: 'var(--gui3-wb-editorWidget-background)',
            borderColor: 'var(--gui3-wb-editorWidget-border, var(--gui3-wb-widget-border))',
            boxShadow: '0 4px 12px var(--gui3-wb-widget-shadow)',
          }}
        >
          <input aria-label="Workbench input control"
            type="text"
            autoFocus
            value={findQuery}
            onChange={(e) => setFindQuery(e.target.value)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === 'Escape') {
                setFindQuery('');
                onToggleFind(false);
              }
            }}
            placeholder="Find"
            className="w-[120px] h-[20px] px-1.5 text-[12px] rounded-[3px] outline-none"
            style={{
              backgroundColor: 'var(--gui3-wb-input-background)',
              color: 'var(--gui3-wb-input-foreground)',
              border: '1px solid var(--gui3-wb-focusBorder)',
            }}
          />
          {findQuery && (
            <span className="text-[10px] px-1 opacity-75 monaco-monospace">{matchCount}</span>
          )}
          <VscIconButton
            icon={filterMode ? 'filter-filled' : 'filter'}
            active={filterMode}
            title={filterMode ? 'Filter on Type (Active)' : 'Filter on Type'}
            size={13}
            onClick={() => setFilterMode((m) => !m)}
          />
          <VscIconButton
            icon="close"
            title="Close (Escape)"
            size={13}
            onClick={() => {
              setFindQuery('');
              onToggleFind(false);
            }}
          />
          <UicTag id="UIC-COL-012" show={showUicIds} />
        </div>
      )}

      {/* Scroll-Driven Tree StickyScrollWidget */}
      {stickyAncestors.length > 0 && (
        <div
          className="sticky top-0 z-20 border-b"
          style={{
            backgroundColor: 'var(--gui3-wb-sideBarStickyScroll-background, var(--gui3-wb-sideBar-background))',
            borderColor: 'var(--gui3-wb-tree-stickyScrollBorder, var(--gui3-wb-surface-border))',
            boxShadow: '0 2px 4px var(--gui3-wb-sideBarStickyScroll-shadow, rgba(0,0,0,0.3))',
          }}
        >
          {stickyAncestors.map((anc) => (
            <div
              key={anc.id}
              onClick={() => {
                if (scrollRef.current) {
                  scrollRef.current.scrollTop = anc.rowIndex * ROW_HEIGHT;
                }
                setFocusedId(anc.id);
              }}
              style={{
                marginLeft: `${rowInsetPx}px`,
                marginRight: `${rowInsetPx}px`,
                paddingLeft: `${anc.depth * 8 + 8}px`,
                height: `${ROW_HEIGHT}px`,
              }}
              className="flex items-center gap-1.5 pr-2 rounded-[4px] text-[13px] cursor-pointer hover:bg-[var(--gui3-wb-list-hoverBackground)]"
            >
              <span className="w-[16px] h-[16px] flex items-center justify-center shrink-0">
                <Codicon name="chevron-down" size={16} />
              </span>
              {hasFolderIcons && (
                <FileIcon
                  fileName={anc.label}
                  isFolder
                  isExpanded
                  isLightTheme={isLightTheme}
                  iconTheme={fileIconTheme}
                />
              )}
              <span className="truncate">{anc.label}</span>
              <UicTag id="UIC-COL-011" show={showUicIds} className="ml-auto" />
            </div>
          ))}
        </div>
      )}

      {/* Tree Rows */}
      <div
        ref={scrollRef}
        role="tree"
        aria-label="Workspace Explorer Tree"
        onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
        style={{ paddingTop: findOpen ? '30px' : '0px' }}
        className="flex-1 overflow-auto pb-1"
      >
        {flatRows.map((row) => {
          const isSelected = selectedIds.includes(row.primaryId);
          const isFocused = focusedId === row.primaryId;
          const isRenaming = renamingId === row.primaryId;
          const badgeColor = gitBadgeColor(row.node.gitBadge);

          const rowBg = isSelected
            ? treeFocused
              ? 'var(--gui3-wb-list-activeSelectionBackground)'
              : 'var(--gui3-wb-list-inactiveSelectionBackground)'
            : undefined;
          const rowFg = isSelected
            ? treeFocused
              ? 'var(--gui3-wb-list-activeSelectionForeground)'
              : 'var(--gui3-wb-list-inactiveSelectionForeground)'
            : badgeColor || 'var(--gui3-wb-sideBar-foreground)';

          return (
            <div
              key={row.primaryId}
              role="treeitem"
              aria-selected={isSelected}
              aria-expanded={row.node.type === 'folder' ? row.node.expanded : undefined}
              title={row.relPath}
              onClick={(e) => handleRowClick(e, row)}
              onDoubleClick={() => {
                if (row.node.type === 'file') {
                  onOpenFile(row.node, true);
                }
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setFocusedId(row.primaryId);
                setSelectedIds([row.primaryId]);
                onContextMenu({
                  x: e.clientX,
                  y: e.clientY,
                  ariaLabel: `Explorer ${row.node.name}`,
                  entries: [
                    ...(row.node.type === 'folder'
                      ? [
                          { id: 'nf', label: 'New File...', action: 'create-tree-file' },
                          { id: 'nd', label: 'New Folder...', action: 'create-tree-folder' },
                          { id: 'sep-f', label: '', separator: true },
                        ]
                      : [
                          { id: 'open-preview', label: 'Open Preview', action: `tree-preview:${row.primaryId}` },
                          { id: 'open-keep', label: 'Open', shortcut: ['Enter'], action: `tree-keep:${row.primaryId}` },
                          { id: 'open-side', label: 'Open to the Side', shortcut: ['Ctrl+Enter'], action: `tree-side:${row.primaryId}` },
                          { id: 'sep-a', label: '', separator: true },
                        ]),
                    { id: 'copy-path', label: 'Copy Path', shortcut: ['Alt+Ctrl+C'], action: `copy-path:${row.relPath}` },
                    { id: 'copy-rel', label: 'Copy Relative Path', shortcut: ['Shift+Alt+Ctrl+C'], action: `copy-path:${row.relPath}` },
                    { id: 'sep-b', label: '', separator: true },
                    { id: 'rename', label: 'Rename...', shortcut: ['F2'], action: `tree-rename:${row.primaryId}` },
                    { id: 'delete', label: 'Delete', shortcut: ['Delete'], action: `tree-delete:${row.primaryId}` },
                  ],
                });
              }}
              style={{
                height: `${ROW_HEIGHT}px`,
                marginLeft: `${rowInsetPx}px`,
                marginRight: `${rowInsetPx}px`,
                paddingLeft: `${row.depth * 8 + 8}px`,
                backgroundColor: rowBg,
                color: rowFg,
                outline:
                  treeFocused && isFocused
                    ? '1px solid var(--gui3-wb-list-focusOutline, var(--gui3-wb-focusBorder))'
                    : 'none',
                outlineOffset: '-1px',
              }}
              className={`group relative flex items-center justify-between pr-2 rounded-[4px] text-[13px] leading-[22px] cursor-pointer ${
                !isSelected ? 'hover:bg-[var(--gui3-wb-list-hoverBackground)]' : ''
              }`}
            >
              {/* Indent Guides */}
              {Array.from({ length: row.depth }).map((_, dIdx) => {
                const ancId = row.ancestorFolders[dIdx]?.id;
                const isActiveGuide = ancId && ancId === activeParentFolderId;
                return (
                  <span
                    key={dIdx}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 bottom-0 w-px"
                    style={{
                      left: `${dIdx * 8 + 15}px`,
                      backgroundColor: isActiveGuide
                        ? 'var(--gui3-wb-tree-indentGuidesStroke)'
                        : 'var(--gui3-wb-tree-inactiveIndentGuidesStroke)',
                    }}
                  />
                );
              })}

              <div className="flex items-center gap-[4px] min-w-0 flex-1">
                {row.node.type === 'folder' ? (
                  <>
                    <span className="w-[16px] h-[16px] flex items-center justify-center shrink-0">
                      <Codicon
                        name={row.node.expanded ? 'chevron-down' : 'chevron-right'}
                        size={16}
                      />
                    </span>
                    {hasFolderIcons && (
                      <FileIcon
                        fileName={row.node.name}
                        isFolder
                        isExpanded={Boolean(row.node.expanded)}
                        isLightTheme={isLightTheme}
                        iconTheme={fileIconTheme}
                      />
                    )}
                  </>
                ) : (
                  <>
                    {/* fileIconThemeData.ts: when hasFolderIcons is false (vs-seti), file icons align cleanly with folder twisties! */}
                    {hasFolderIcons && <span className="w-[16px] shrink-0" />}
                    <FileIcon
                      fileName={row.node.name}
                      isLightTheme={isLightTheme}
                      iconTheme={fileIconTheme}
                      fallbackCodicon={row.node.icon || 'file'}
                    />
                  </>
                )}

                {isRenaming ? (
                  <div className="flex-1 min-w-0" onClick={(e) => e.stopPropagation()}>
                    <VscInputBox
                      autoFocus
                      value={renameDraft}
                      onChange={setRenameDraft}
                      onBlur={() => commitRename(row.primaryId)}
                      validate={(val) => {
                        if (!val.trim()) return 'A file or folder name must be provided.';
                        if (val.includes('/') || val.includes('\\'))
                          return 'A file or folder name cannot contain / or \\.';
                        return null;
                      }}
                      onKeyDown={(e) => {
                        e.stopPropagation();
                        if (e.key === 'Enter') commitRename(row.primaryId);
                        if (e.key === 'Escape') setRenamingId(null);
                      }}
                    />
                  </div>
                ) : (
                  <span className="truncate">
                    {row.chainNames.map((seg, sIdx) => (
                      <React.Fragment key={`${seg}-${sIdx}`}>
                        {sIdx > 0 && <span className="opacity-55 px-0.5">/</span>}
                        <span className={row.chainNames.length > 1 ? 'hover:underline' : ''}>
                          {highlightMatch(seg)}
                        </span>
                      </React.Fragment>
                    ))}
                  </span>
                )}
              </div>

              {/* Git Decoration Letter Badge (aligned to right edge per VSRustium alignBadgeLastCharacter) */}
              {!isRenaming && (row.node.gitBadge || row.node.problemLevel) && (
                <div className="flex items-center gap-1.5 ml-1.5 shrink-0">
                  {row.node.gitBadge && (
                    <span
                      className="text-[11px] font-medium w-3 text-right opacity-90"
                      style={{ color: isSelected && treeFocused ? 'inherit' : badgeColor }}
                      title={`Git: ${row.node.gitBadge}`}
                    >
                      {row.node.gitBadge}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
