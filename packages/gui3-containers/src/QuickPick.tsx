import { useId, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import { Input } from '@gui3/primitives';
import { DialogSurface, type DialogProps } from './DialogSurface.js';
import { filterQuickPick, idKey, toggleSelection, type QuickPickItem, type WorkbenchId } from './workbench-model.js';
import { useHostLayoutEffect } from './useHostLayoutEffect.js';

export type { QuickPickItem } from './workbench-model.js';

export interface QuickPickProps extends Omit<DialogProps, 'title' | 'children' | 'initialFocusRef'> {
  readonly title?: string;
  readonly placeholder?: string;
  readonly items: readonly QuickPickItem[];
  /** Multi-select keeps the picker open; Space toggles and Enter accepts the selection. */
  readonly canSelectMany?: boolean;
  /** Initial selection for multi-select. ID 0 is a valid selection. */
  readonly defaultSelected?: readonly WorkbenchId[];
  readonly onAccept: (selection: readonly WorkbenchId[]) => void;
  readonly emptyLabel?: string;
}

interface PickerProps extends Pick<QuickPickProps, 'items' | 'canSelectMany' | 'onAccept' | 'onClose' | 'placeholder' | 'emptyLabel'> {
  readonly inputRef: RefObject<HTMLInputElement | null>;
  readonly initial: readonly WorkbenchId[];
  readonly title: string;
}

function Picker({items, canSelectMany = false, onAccept, onClose, placeholder, emptyLabel, inputRef, initial, title}: PickerProps) {
  const listId = useId();
  const [query, setQuery] = useState('');
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [selection, setSelection] = useState<readonly WorkbenchId[]>(initial);
  const results = filterQuickPick(items, query);
  const enabled = results.filter(item => !item.disabled);
  const active = enabled.find(item => idKey(item.id) === activeKey) ?? enabled[0];
  const optionId = (item: QuickPickItem) => listId + '-' + encodeURIComponent(idKey(item.id));
  useHostLayoutEffect(() => {
    if (active) inputRef.current?.ownerDocument.getElementById(optionId(active))?.scrollIntoView({block: 'nearest'});
  }, [active && idKey(active.id)]);

  function accept(item?: QuickPickItem) {
    if (canSelectMany) { onClose(); onAccept(selection); return; }
    if (!item || item.disabled) return;
    onClose();
    onAccept([item.id]);
  }
  function toggle(item?: QuickPickItem) {
    if (!item || item.disabled) return;
    setSelection(current => toggleSelection(current, item.id, true));
  }
  function keys(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Enter') { event.preventDefault(); if (!event.repeat) accept(active); return; }
    if (canSelectMany && event.key === ' ' && active && query.trim() === '') { event.preventDefault(); toggle(active); return; }
    if (!active || !['ArrowDown', 'ArrowUp', 'Home', 'End', 'PageDown', 'PageUp'].includes(event.key)) return;
    event.preventDefault();
    const index = enabled.indexOf(active);
    const last = enabled.length - 1;
    const page = 8;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? last
      : event.key === 'PageDown' ? Math.min(last, index + page) : event.key === 'PageUp' ? Math.max(0, index - page)
      : (index + (event.key === 'ArrowDown' ? 1 : -1) + enabled.length) % enabled.length;
    setActiveKey(idKey(enabled[next].id));
  }
  return <div className="g3-quick-pick" data-multi={canSelectMany}>
    <Input ref={inputRef} type="search" aria-label={title} placeholder={placeholder} role="combobox"
      aria-autocomplete="list" aria-expanded="true" aria-controls={listId}
      aria-activedescendant={active ? optionId(active) : undefined}
      value={query} onCommand={({value}) => { setQuery(value); setActiveKey(null); }} onKeyDown={keys}/>
    <ul id={listId} role="listbox" aria-label={title} aria-multiselectable={canSelectMany || undefined} className="g3-quick-pick-list">
      {results.map(item => {
        const selected = canSelectMany ? selection.some(id => id === item.id) : item === active;
        return <li key={idKey(item.id)} id={optionId(item)} role="option" aria-selected={selected}
          aria-disabled={item.disabled || undefined} data-active={item === active} data-quick-pick-id={idKey(item.id)}
          onMouseDown={event => event.preventDefault()}
          onClick={() => { setActiveKey(idKey(item.id)); if (canSelectMany) toggle(item); else accept(item); }}>
          {canSelectMany && <span className="g3-quick-pick-check" aria-hidden="true">{selected ? '☑' : '☐'}</span>}
          <span className="g3-quick-pick-label">{item.label}</span>
          {item.description && <span className="g3-quick-pick-description">{item.description}</span>}
          {item.detail && <span className="g3-quick-pick-detail">{item.detail}</span>}
        </li>;
      })}
    </ul>
    {!results.length && <p className="g3-quick-pick-empty" role="status">{emptyLabel ?? 'No matching items'}</p>}
    {canSelectMany && <p className="g3-quick-pick-count" role="status">{selection.length} selected · Space toggles · Enter accepts</p>}
  </div>;
}

/**
 * N07 QuickPick: a filterable single- or multi-select picker with an empty state and keyboard navigation.
 * It reuses the palette DialogSurface, so Escape dismisses and focus returns to `returnFocusRef` (default: the trigger).
 */
export function QuickPick({title = 'Quick pick', placeholder, items, canSelectMany, defaultSelected = [], onAccept, emptyLabel,
  returnFocusRef, ...props}: QuickPickProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  return <DialogSurface {...props} kind="palette" title={title} initialFocusRef={inputRef}
    returnFocusRef={returnFocusRef ?? props.triggerRef}>
    <Picker items={items} canSelectMany={canSelectMany} onAccept={onAccept} onClose={props.onClose} placeholder={placeholder}
      emptyLabel={emptyLabel} inputRef={inputRef} initial={defaultSelected} title={title}/>
  </DialogSurface>;
}
