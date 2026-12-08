import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Button } from '@gui3/primitives';
import { Portal, registerOverlay } from '@gui3/ux-core';
import { idKey, rovingIndex, typeaheadIndex, type WorkbenchId } from './workbench-model.js';
import { useHostLayoutEffect } from './useHostLayoutEffect.js';

export interface MenuItem {
  readonly id: WorkbenchId;
  readonly label: string;
  readonly shortcut?: string;
  readonly disabled?: boolean;
  /** `true` / `false` renders a checkable item; omit for a plain command. */
  readonly checked?: boolean;
  readonly submenu?: readonly MenuEntry[];
}
export interface MenuSeparator { readonly separator: true; readonly id: WorkbenchId }
export type MenuEntry = MenuItem | MenuSeparator;

const isSeparator = (entry: MenuEntry): entry is MenuSeparator => 'separator' in entry && entry.separator === true;

export interface ContextMenuProps {
  readonly open: boolean;
  readonly label: string;
  readonly items: readonly MenuEntry[];
  /** The element focus returns to on Escape, selection or outside dismissal. */
  readonly opener: HTMLElement | null;
  /** Viewport position in CSS px; defaults to the opener's lower start corner. */
  readonly position?: {readonly x: number; readonly y: number};
  readonly onSelect: (id: WorkbenchId) => void;
  readonly onClose: () => void;
  /** MenuBar uses this to move to the adjacent top-level menu with ArrowLeft/ArrowRight. */
  readonly onNavigateSibling?: (direction: -1 | 1) => void;
}

interface ListProps {
  readonly label: string;
  readonly items: readonly MenuEntry[];
  readonly onSelect: (id: WorkbenchId) => void;
  readonly onCloseAll: (restore: boolean) => void;
  readonly onCloseSelf?: () => void;
  readonly onNavigateSibling?: (direction: -1 | 1) => void;
  readonly nested: boolean;
  readonly style?: CSSProperties;
}

function MenuList({label, items, onSelect, onCloseAll, onCloseSelf, onNavigateSibling, nested, style}: ListProps) {
  const list = useRef<HTMLDivElement>(null);
  const [openSub, setOpenSub] = useState<WorkbenchId | null>(null);
  const buffer = useRef({text: '', at: 0});
  const actionable = items.filter((entry): entry is MenuItem => !isSeparator(entry));

  useHostLayoutEffect(() => {
    list.current?.querySelector<HTMLElement>('[role^="menuitem"]:not([aria-disabled="true"])')?.focus({preventScroll: true});
  }, []);

  function buttons() {
    return [...list.current!.querySelectorAll<HTMLElement>(':scope > [role^="menuitem"], :scope > .g3-menu-row > [role^="menuitem"]')];
  }

  function activate(item: MenuItem) {
    if (item.disabled) return;
    if (item.submenu) { setOpenSub(item.id); return; }
    onSelect(item.id);
    onCloseAll(true);
  }

  function keys(event: KeyboardEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest('[role="menu"]') !== event.currentTarget) return;
    const nodes = buttons();
    const index = nodes.indexOf(event.target as HTMLElement);
    const item = actionable[index];
    const disabled = actionable.map(entry => !!entry.disabled);
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      const next = rovingIndex(event.key, index < 0 ? -1 : index, disabled);
      if (next >= 0) nodes[next].focus();
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      if (item?.submenu && !item.disabled) setOpenSub(item.id);
      else onNavigateSibling?.(1);
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      if (nested) onCloseSelf?.();
      else onNavigateSibling?.(-1);
      return;
    }
    if (event.key === 'Escape' && nested) {
      // Close only this submenu; the overlay stack closes the root menu.
      event.preventDefault();
      event.stopPropagation();
      onCloseSelf?.();
      return;
    }
    if (event.key === 'Tab') { event.preventDefault(); onCloseAll(true); return; }
    if ((event.key === 'Enter' || event.key === ' ') && item) { event.preventDefault(); activate(item); return; }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = event.timeStamp;
      buffer.current = {text: (now - buffer.current.at < 500 ? buffer.current.text : '') + event.key, at: now};
      const next = typeaheadIndex(actionable.map(entry => entry.label), disabled, buffer.current.text, buffer.current.text.length > 1 ? index - 1 : index);
      if (next >= 0) { event.preventDefault(); nodes[next].focus(); }
    }
  }

  return <div className="g3-menu" role="menu" aria-label={label} aria-orientation="vertical" ref={list} tabIndex={-1}
    onKeyDown={keys} style={style} data-nested={nested}>
    {items.map(entry => {
      if (isSeparator(entry)) return <div key={idKey(entry.id)} role="separator" className="g3-menu-separator"/>;
      const role = entry.checked === undefined ? 'menuitem' : 'menuitemcheckbox';
      const expanded = entry.submenu ? openSub === entry.id : undefined;
      return <div className="g3-menu-row" key={idKey(entry.id)}>
        <Button className="g3-menu-item" role={role} tabIndex={-1} aria-disabled={entry.disabled || undefined}
          aria-checked={entry.checked} aria-haspopup={entry.submenu ? 'menu' : undefined} aria-expanded={expanded}
          data-menu-id={idKey(entry.id)} onCommand={() => activate(entry)}>
          <span className="g3-menu-check" aria-hidden="true">{entry.checked ? '✓' : ''}</span>
          <span className="g3-menu-label">{entry.label}</span>
          {entry.shortcut && <kbd className="g3-menu-shortcut">{entry.shortcut}</kbd>}
          {entry.submenu && <span className="g3-menu-chevron" aria-hidden="true">›</span>}
        </Button>
        {entry.submenu && expanded && <MenuList label={entry.label} items={entry.submenu} nested onSelect={onSelect}
          onCloseAll={onCloseAll} onCloseSelf={() => {
            setOpenSub(null);
            list.current?.querySelector<HTMLElement>('[data-menu-id="' + CSS.escape(idKey(entry.id)) + '"]')?.focus({preventScroll: true});
          }}/>}
      </div>;
    })}
  </div>;
}

/**
 * N07 ContextMenu: keyboard arrows, submenus, typeahead and Escape return to the opener.
 * Overlay stacking and outside dismissal come from N05 registerOverlay.
 */
export function ContextMenu({open, label, items, opener, position, onSelect, onClose, onNavigateSibling}: ContextMenuProps) {
  const [panel, setPanel] = useState<HTMLDivElement | null>(null);
  const latest = useRef({onClose, opener});
  latest.current = {onClose, opener};
  useHostLayoutEffect(() => {
    if (!open || !panel || !opener || !opener.isConnected || !panel.isConnected) return;
    const overlay = registerOverlay({trigger: opener, element: panel, onDismiss: reason => {
      latest.current.onClose();
      if (reason !== 'outside') latest.current.opener?.focus({preventScroll: true});
    }});
    return () => overlay.dispose();
  }, [open, panel, opener]);
  if (!open || !opener) return null;
  const box = position ?? (() => {
    const rect = opener.getBoundingClientRect();
    return {x: rect.left, y: rect.bottom};
  })();
  const view = opener.ownerDocument.defaultView;
  const style = {
    insetInlineStart: 'calc(' + Math.max(0, Math.min(box.x, (view?.innerWidth ?? box.x) - 16)) + ' * 1rem / 16)',
    insetBlockStart: 'calc(' + Math.max(0, box.y) + ' * 1rem / 16)',
  } as CSSProperties;
  return <Portal trigger={opener}>
    <div className="g3-context-menu" ref={setPanel} style={style}>
      <MenuList label={label} items={items} nested={false} onSelect={onSelect} onNavigateSibling={onNavigateSibling}
        onCloseAll={restore => { onClose(); if (restore) opener.focus({preventScroll: true}); }}/>
    </div>
  </Portal>;
}

export interface MenuBarMenu {
  readonly id: WorkbenchId;
  readonly label: string;
  readonly items: readonly MenuEntry[];
}
export interface MenuBarProps {
  readonly label?: string;
  readonly menus: readonly MenuBarMenu[];
  readonly onSelect: (menuId: WorkbenchId, itemId: WorkbenchId) => void;
}

/** N07 MenuBar: the horizontal menubar wrapper over ContextMenu (part of the ContextMenu registry entry). */
export function MenuBar({label = 'Application menu', menus, onSelect}: MenuBarProps) {
  const bar = useRef<HTMLDivElement>(null);
  const [openIndex, setOpenIndex] = useState(-1);
  const [focusIndex, setFocusIndex] = useState(0);
  const triggers = () => [...bar.current!.querySelectorAll<HTMLButtonElement>('[role="menuitem"][data-menubar-item]')];
  function move(to: number, reopen: boolean) {
    const next = (to + menus.length) % menus.length;
    setFocusIndex(next);
    triggers()[next]?.focus();
    setOpenIndex(reopen ? next : -1);
  }
  function keys(event: KeyboardEvent<HTMLDivElement>) {
    const index = triggers().indexOf(event.target as HTMLButtonElement);
    if (index < 0) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); move(index + (event.key === 'ArrowRight' ? 1 : -1), false); }
    else if (event.key === 'Home') { event.preventDefault(); move(0, false); }
    else if (event.key === 'End') { event.preventDefault(); move(menus.length - 1, false); }
    else if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setOpenIndex(index); }
  }
  const openMenu = menus[openIndex];
  return <div className="g3-menubar" role="menubar" aria-label={label} ref={bar} onKeyDown={keys}>
    {menus.map((menu, index) => <Button key={idKey(menu.id)} className="g3-menubar-item" role="menuitem" data-menubar-item=""
      aria-haspopup="menu" aria-expanded={openIndex === index} tabIndex={index === focusIndex ? 0 : -1}
      onCommand={() => { setFocusIndex(index); setOpenIndex(openIndex === index ? -1 : index); }}>{menu.label}</Button>)}
    {openMenu && <ContextMenu key={idKey(openMenu.id)} open label={openMenu.label} items={openMenu.items}
      opener={bar.current ? triggers()[openIndex] ?? null : null}
      onSelect={itemId => onSelect(openMenu.id, itemId)} onClose={() => setOpenIndex(-1)}
      onNavigateSibling={direction => move(openIndex + direction, true)}/>}
  </div>;
}
