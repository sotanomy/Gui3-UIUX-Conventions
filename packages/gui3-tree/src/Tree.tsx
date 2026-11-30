import { forwardRef, useCallback, useId, useImperativeHandle, useMemo, useRef, useState,
  type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react';
import { Portal } from '@gui3/ux-core';
import { createTreeIndex, flattenTree, nearestVisibleId, selectTreeRange, typeaheadTree } from './tree-model.js';
import { TreeContextMenu, type ContextTarget } from './TreeContextMenu.js';
import { TreeRowView } from './TreeRowView.js';
import { useHostLayoutEffect, useTreeWindow } from './use-tree-window.js';
import type { TreeProps } from './tree-types.js';

const noActions: NonNullable<TreeProps['contextActions']> = [];
const noCollapsedMatches: ReadonlySet<number> = new Set();

export const Tree = forwardRef<HTMLDivElement, TreeProps>(function Tree({
  label, nodes, expandedIds, selectedIds, activeId, query = '', contextActions = noActions, onCommand
}, ref) {
  const index = useMemo(() => createTreeIndex(nodes), [nodes]);
  const expanded = useMemo(() => new Set(expandedIds), [expandedIds]);
  const selected = useMemo(() => new Set(selectedIds), [selectedIds]);
  const filter = query.trim();
  const [searchState, setSearchState] = useState({ filter, collapsed: noCollapsedMatches });
  // A new search starts with every matching path open. Domain expansion lives in the caller.
  if (searchState.filter !== filter) setSearchState({ filter, collapsed: noCollapsedMatches });
  const collapsed = searchState.filter === filter ? searchState.collapsed : noCollapsedMatches;
  const projection = useMemo(() => flattenTree(index, expanded, filter, collapsed), [index, expanded, filter, collapsed]);
  const { rows, indexById } = projection;

  const [localId, setLocalId] = useState<number | null>(null);
  const preferred = activeId === undefined ? localId ?? selectedIds[0] ?? null : activeId;
  const current = useMemo(() => nearestVisibleId(index, projection, preferred), [index, projection, preferred]);
  const currentIndex = current === null ? -1 : indexById.get(current)!;
  const view = useTreeWindow(currentIndex, rows.length);
  useImperativeHandle(ref, () => view.viewport.current!, [view.viewport]);
  const prefix = useId();
  const domId = (id: number) => prefix + '-node-' + id;
  const anchor = useRef<number | null>(null);
  const typeahead = useRef({ text: '', at: 0 });
  const pointerFocus = useRef(false);
  const [menu, setMenu] = useState<ContextTarget | null>(null);
  const closeMenu = useCallback(() => setMenu(null), []);

  const fallback = useRef<{ previous: number; visible: number } | null>(null);
  useHostLayoutEffect(() => {
    if (preferred === null || current === null || preferred === current) {
      fallback.current = null;
      return;
    }
    // Notify the owner of a hidden or removed focus target without disturbing domain selection.
    if (fallback.current?.previous === preferred && fallback.current.visible === current) return;
    fallback.current = { previous: preferred, visible: current };
    if (activeId === undefined) setLocalId(current);
    onCommand({ type: 'focus', id: current });
  }, [preferred, current, activeId, onCommand]);

  function focusViewportFromPointer(host: HTMLDivElement) {
    pointerFocus.current = true;
    host.focus({ preventScroll: true });
    pointerFocus.current = false;
  }

  function focusRow(id: number) {
    if (activeId === undefined) setLocalId(id);
    if (id !== current || preferred !== id) onCommand({ type: 'focus', id });
  }

  function selectRow(id: number, range: boolean, toggle: boolean) {
    const base = anchor.current !== null && indexById.has(anchor.current) ? anchor.current : (current ?? id);
    anchor.current = range ? base : id;
    onCommand({ type: 'select', id, selectedIds: selectTreeRange(projection, selectedIds, id, base, { range, toggle }) });
  }

  function setBranch(id: number, next: boolean) {
    if (filter !== '') {
      const nextCollapsed = new Set(collapsed);
      if (next) nextCollapsed.delete(id);
      else nextCollapsed.add(id);
      setSearchState({ filter, collapsed: nextCollapsed });
      return;
    }
    onCommand({ type: 'expand', id, expanded: next });
  }

  function keyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.nativeEvent.isComposing || event.altKey || current === null) return;
    const row = rows[currentIndex];
    const modified = event.ctrlKey || event.metaKey;
    const key = event.key;
    const move = (position: number) => {
      const id = rows[Math.max(0, Math.min(rows.length - 1, position))].node.id;
      if (event.shiftKey) selectRow(id, true, modified);
      focusRow(id);
    };
    if (key === 'ContextMenu' || (key === 'F10' && event.shiftKey)) {
      if (contextActions.length === 0) return;
      const box = event.currentTarget.ownerDocument.getElementById(domId(current))?.getBoundingClientRect();
      const viewportBox = event.currentTarget.getBoundingClientRect();
      setMenu({ id: current, x: viewportBox.left, y: Math.max(viewportBox.top, Math.min(viewportBox.bottom, box?.bottom ?? viewportBox.top)) });
    } else if (key === 'ArrowDown') move(currentIndex + 1);
    else if (key === 'ArrowUp') move(currentIndex - 1);
    else if (key === 'Home') move(0);
    else if (key === 'End') move(rows.length - 1);
    else if (key === 'PageDown') move(currentIndex + view.pageSize);
    else if (key === 'PageUp') move(currentIndex - view.pageSize);
    else if (key === 'ArrowRight') {
      if (row.hasChildren && !row.expanded) setBranch(current, true);
      else if (row.expanded) move(currentIndex + 1);
    } else if (key === 'ArrowLeft') {
      if (row.expanded) setBranch(current, false);
      else if (row.node.parentId !== null) move(indexById.get(row.node.parentId) ?? currentIndex);
    } else if (key === 'Enter' || key === ' ') {
      selectRow(current, event.shiftKey, key === ' ' || modified);
      if (key === 'Enter') onCommand({ type: 'activate', id: current });
    } else if (modified && key.toLowerCase() === 'a') {
      anchor.current = current;
      onCommand({ type: 'select', id: current, selectedIds: rows.map(item => item.node.id) });
    } else if (!modified && key.length === 1) {
      const letter = key.toLocaleLowerCase();
      const previous = event.timeStamp - typeahead.current.at < 650 ? typeahead.current.text : '';
      const continuing = previous !== '' && previous !== letter;
      const text = continuing ? previous + letter : letter;
      typeahead.current = { text, at: event.timeStamp };
      const match = typeaheadTree(projection, current, text, continuing);
      if (match !== null) focusRow(match);
    } else return;
    event.preventDefault();
    event.stopPropagation();
  }

  function pointer(event: MouseEvent<HTMLDivElement>) {
    const target = event.target as Element;
    const element = target.closest<HTMLElement>('[role="treeitem"]');
    if (element === null || !event.currentTarget.contains(element)) return;
    const id = Number(element.dataset.nodeId);
    const position = indexById.get(id);
    if (position === undefined) return;
    const row = rows[position];
    if (event.type === 'contextmenu' && contextActions.length === 0) return;
    focusViewportFromPointer(event.currentTarget);
    focusRow(id);
    if (event.type === 'contextmenu') {
      event.preventDefault();
      setMenu({ id, x: event.clientX, y: event.clientY });
      return;
    }
    closeMenu();
    if (target.closest('[data-tree-disclosure]') !== null) {
      if (event.type === 'click') setBranch(id, !row.expanded);
    } else if (event.type === 'dblclick') {
      if (row.hasChildren) setBranch(id, !row.expanded);
      onCommand({ type: 'activate', id });
    } else selectRow(id, event.shiftKey, event.ctrlKey || event.metaKey);
  }

  const indices = Array.from({ length: Math.max(0, view.last - view.first) }, (_, offset) => view.first + offset);
  // The active descendant must remain owned and mounted when pointer scrolling leaves it outside the slice.
  if (currentIndex >= 0 && currentIndex < view.first) indices.unshift(currentIndex);
  else if (currentIndex >= view.last && currentIndex >= 0) indices.push(currentIndex);
  const menuNode = menu === null ? undefined : index.nodesById.get(menu.id);
  const menuVisible = menu !== null && menuNode !== undefined && indexById.has(menu.id) && contextActions.length > 0;
  if (menu !== null && !menuVisible) setMenu(null);

  return <>
    <div className="g3-tree-slot">
    <div className="g3-tree" ref={view.viewport} role="tree" aria-label={label} aria-multiselectable="true"
      aria-describedby={rows.length === 0 ? prefix + '-empty' : undefined}
      aria-activedescendant={current === null ? undefined : domId(current)} tabIndex={0}
      onFocus={() => { if (!pointerFocus.current) view.revealCurrent(); }}
      onPointerDown={event => {
        if (event.button === 0 && (event.target as Element).closest('[role="treeitem"]') !== null) {
          focusViewportFromPointer(event.currentTarget);
        }
      }}
      onScroll={view.update} onKeyDown={keyboard} onClick={pointer} onDoubleClick={pointer} onContextMenu={pointer}>
      <div className="g3-tree-ruler" ref={view.probe} aria-hidden="true" />
      <div className="g3-tree-space" style={{ '--tree-count': rows.length } as CSSProperties}>
        {indices.map(position => {
          const row = rows[position];
          return <TreeRowView key={row.node.id} row={row} index={position} domId={domId(row.node.id)}
            active={row.node.id === current} selected={selected.has(row.node.id)} contextEnabled={contextActions.length > 0} />;
        })}
      </div>
    </div>
    {rows.length === 0 && <div className="g3-tree-empty" id={prefix + '-empty'} role="status">
      {filter !== '' ? 'No matching nodes' : 'No nodes'}
    </div>}
    </div>
    {menuVisible && view.viewport.current !== null && <Portal trigger={view.viewport.current}>
      <TreeContextMenu origin={view.viewport.current} target={menu} actions={contextActions} label={menuNode.label + ' actions'}
        onDismiss={closeMenu} onChoose={actionId => onCommand({ type: 'context', id: menu.id, actionId })} />
    </Portal>}
  </>;
});
