import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject, type RefObject } from 'react';
import { createSelectionStore, setRowsSelected, type SelectionStore } from '@gui3/table';
import type { TreeCommand } from '@gui3/tree';
import { REGISTER_BANKS, TREE_ROOT_ID, createSyntheticRegisters, type RegisterRecord } from './registers.js';

export type LayoutMode = 'auto' | 'split' | 'stacked';
export type EffectiveLayout = 'split' | 'stacked';
export const DEFAULT_STACK_BREAKPOINT = 720;

/** 320 px and any width under the breakpoint stack master over detail; wider hosts split side by side. */
export function resolveEffectiveLayout(width: number, mode: LayoutMode = 'auto', breakpoint = DEFAULT_STACK_BREAKPOINT): EffectiveLayout {
  if (mode === 'split' || mode === 'stacked') return mode;
  return width < breakpoint ? 'stacked' : 'split';
}

/** Entity IDs are non-negative safe integers. 0 is a real ID, so never test an ID by truthiness. */
export function isEntityId(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

export type Invoker = { readonly kind: 'tree' } | { readonly kind: 'row'; readonly id: number } | { readonly kind: 'element'; readonly element: HTMLElement };
export interface FieldDraft { readonly raw: string; readonly valid: boolean; readonly error?: string }

export interface MasterDetailState {
  readonly registers: readonly RegisterRecord[];
  readonly selectedId: number | null;
  readonly active: RegisterRecord | null;
  readonly expandedIds: readonly number[];
  readonly treeActiveId: number | null;
  readonly filter: string;
  readonly drafts: Readonly<Record<string, FieldDraft>>;
  readonly selectionStore: SelectionStore;
  readonly treeRef: RefObject<HTMLDivElement | null>;
  readonly gridRef: RefObject<HTMLDivElement | null>;
  readonly invoker: MutableRefObject<Invoker | null>;
  setFilter(value: string): void;
  select(id: number | null, invoker?: Invoker): void;
  onTreeCommand(command: TreeCommand): void;
  updateRegister(id: number, patch: Partial<Pick<RegisterRecord, 'address' | 'divider'>>): void;
  setDraft(key: string, draft: FieldDraft | null): void;
}

export interface MasterDetailStateOptions {
  readonly registers?: readonly RegisterRecord[];
  readonly defaultSelectedId?: number | null;
  readonly defaultExpandedIds?: readonly number[];
  readonly onSelectedChange?: (id: number | null) => void;
}

export function useMasterDetailState(options: MasterDetailStateOptions = {}): MasterDetailState {
  const { onSelectedChange } = options;
  const [registers, setRegisters] = useState<readonly RegisterRecord[]>(() => options.registers ?? createSyntheticRegisters());
  const [selectedId, setSelectedId] = useState<number | null>(options.defaultSelectedId === undefined ? 0 : options.defaultSelectedId);
  const [treeActiveId, setTreeActiveId] = useState<number | null>(selectedId);
  const [expandedIds, setExpandedIds] = useState<readonly number[]>(() => options.defaultExpandedIds ?? [TREE_ROOT_ID, REGISTER_BANKS[0].id, REGISTER_BANKS[1].id, REGISTER_BANKS[2].id]);
  const [filter, setFilter] = useState('');
  const [drafts, setDrafts] = useState<Record<string, FieldDraft>>({});
  const treeRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const invoker = useRef<Invoker | null>(null);
  const [selectionStore] = useState(() => {
    const store = createSelectionStore();
    if (selectedId !== null) setRowsSelected(store, [selectedId], true, true);
    return store;
  });
  const byId = useMemo(() => new Map(registers.map(r => [r.id, r])), [registers]);

  const select = useCallback((id: number | null, from?: Invoker) => {
    if (id !== null && !(isEntityId(id) && byId.has(id))) return;
    if (from) invoker.current = from;
    setSelectedId(id);
    setTreeActiveId(id);
    setRowsSelected(selectionStore, id === null ? [] : [id], id !== null, true);
    onSelectedChange?.(id);
  }, [byId, selectionStore, onSelectedChange]);

  const onTreeCommand = useCallback((command: TreeCommand) => {
    if (command.type === 'focus') setTreeActiveId(command.id); // H-1: the active descendant must follow focus commands
    else if (command.type === 'expand') {
      setExpandedIds(prev => (command.expanded ? Array.from(new Set([...prev, command.id])) : prev.filter(id => id !== command.id)));
    } else if ((command.type === 'select' || command.type === 'activate') && byId.has(command.id)) select(command.id, { kind: 'tree' });
  }, [byId, select]);

  const updateRegister = useCallback((id: number, patch: Partial<Pick<RegisterRecord, 'address' | 'divider'>>) => {
    setRegisters(rs => rs.map(r => (r.id === id ? { ...r, ...patch } : r)));
  }, []);
  const setDraft = useCallback((key: string, draft: FieldDraft | null) => {
    setDrafts(d => {
      const next = { ...d };
      if (draft) next[key] = draft;
      else delete next[key];
      return next;
    });
  }, []);

  return {
    registers, selectedId, active: selectedId === null ? null : byId.get(selectedId) ?? null, expandedIds, treeActiveId, filter, drafts,
    selectionStore, treeRef, gridRef, invoker, setFilter, select, onTreeCommand, updateRegister, setDraft,
  };
}

/** Escape from the detail pane returns focus to the master element that opened it (the exact row button, or the tree). */
export function returnFocusToMaster(state: Pick<MasterDetailState, 'invoker' | 'treeRef' | 'gridRef'>): boolean {
  const from = state.invoker.current;
  let target: HTMLElement | null = null;
  if (from?.kind === 'element' && from.element.isConnected) target = from.element;
  else if (from?.kind === 'row') {
    target = state.gridRef.current?.querySelector<HTMLElement>(`[data-row-id="${from.id}"] [data-master-trigger]`) ?? null;
  }
  target ??= state.treeRef.current;
  if (!target) return false;
  target.focus({ preventScroll: true });
  return target.ownerDocument.activeElement === target;
}

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Measures the host width (ResizeObserver) and resolves the layout; the DOM nodes stay mounted across layouts. */
export function useContainerLayout(ref: RefObject<HTMLElement | null>, mode: LayoutMode, breakpoint: number): EffectiveLayout {
  const [width, setWidth] = useState(1280);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    const win = el?.ownerDocument.defaultView;
    if (!el || !win) return;
    const measure = () => setWidth(el.clientWidth || win.innerWidth);
    measure();
    const observer = new win.ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return resolveEffectiveLayout(width, mode, breakpoint);
}

/**
 * H-2: the tree and grid viewports keep their scroll offsets across layout changes and selection. Only scrolls that
 * follow user input (wheel, pointer, touch, keyboard) are remembered. The tree reveals its active row when it is
 * resized, which is programmatic and must not overwrite the user's offset, so every resize of the root re-applies
 * the remembered offsets after the children have settled.
 */
export function useScrollMemory(root: RefObject<HTMLElement | null>, layout: EffectiveLayout): void {
  const memory = useRef(new Map<string, number>());
  const userUntil = useRef(0);
  const selectors = useMemo(() => ({ tree: '[role="tree"]', grid: '.g3-table-scroll' }), []);
  const restore = useCallback(() => {
    const el = root.current;
    if (!el) return;
    for (const [key, selector] of Object.entries(selectors)) {
      const target = el.querySelector<HTMLElement>(selector);
      const top = memory.current.get(key);
      if (target && top !== undefined && target.scrollTop !== top) target.scrollTop = top;
    }
  }, [root, selectors]);
  const restoreSoon = useCallback(() => {
    const win = root.current?.ownerDocument.defaultView;
    if (!win) return () => undefined;
    restore();
    let second = 0;
    const first = win.requestAnimationFrame(() => { restore(); second = win.requestAnimationFrame(restore); });
    return () => { win.cancelAnimationFrame(first); win.cancelAnimationFrame(second); };
  }, [root, restore]);
  useEffect(() => {
    const el = root.current;
    const win = el?.ownerDocument.defaultView;
    if (!el || !win) return;
    const user = (event: Event) => {
      if (event.type === 'pointermove' && (event as PointerEvent).buttons === 0) return;
      userUntil.current = Date.now() + 400;
    };
    const onScroll = (event: Event) => {
      if (Date.now() > userUntil.current || !(event.target instanceof win.HTMLElement)) return;
      for (const [key, selector] of Object.entries(selectors)) if (event.target.matches(selector)) memory.current.set(key, event.target.scrollTop);
    };
    const inputs = ['wheel', 'pointerdown', 'pointermove', 'touchstart', 'touchmove', 'keydown'];
    for (const type of inputs) el.addEventListener(type, user, { capture: true, passive: true });
    el.addEventListener('scroll', onScroll, true);
    let cancel: () => void = () => undefined;
    const observer = new win.ResizeObserver(() => { cancel(); cancel = restoreSoon(); });
    observer.observe(el);
    return () => {
      for (const type of inputs) el.removeEventListener(type, user, true);
      el.removeEventListener('scroll', onScroll, true);
      observer.disconnect();
      cancel();
    };
  }, [root, selectors, restoreSoon]);
  const first = useRef(true);
  useIsoLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    return restoreSoon();
  }, [layout, restoreSoon]);
}
