import { useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Button } from '@gui3/primitives';
import { attachRovingFocus } from '@gui3/ux-core/dom';
import { useHostLayoutEffect } from './useHostLayoutEffect.js';

export interface TabItem {
  readonly id: string;
  readonly label: string;
  readonly content: ReactNode;
  readonly disabled?: boolean;
}

export interface TabsProps {
  readonly label: string;
  readonly items: readonly TabItem[];
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (id: string) => void;
  readonly activation?: 'manual' | 'automatic';
  readonly orientation?: 'horizontal' | 'vertical';
  readonly className?: string;
  readonly style?: CSSProperties;
}

export function Tabs({label, items, value, defaultValue, onValueChange, activation = 'manual',
  orientation = 'horizontal', className, style}: TabsProps) {
  const prefix = useId();
  const list = useRef<HTMLDivElement>(null);
  const [localId, setLocalId] = useState(defaultValue);
  const [listFocused, setListFocused] = useState(false);
  const lastFocus = useRef<{id: string; node: HTMLElement; panel: boolean} | null>(null);
  const preferred = value ?? localId;
  const selected = items.find(item => item.id === preferred && !item.disabled)?.id ??
    items.find(item => !item.disabled)?.id;

  // Seed N05's roving group with the currently selected tab when focus enters from outside.
  useHostLayoutEffect(() => {
    const element = list.current!;
    for (const tab of element.querySelectorAll<HTMLButtonElement>('[role="tab"]')) {
      tab.tabIndex = tab.dataset.tabId === selected ? 0 : -1;
    }
    const group = attachRovingFocus(element, {selector: '[role="tab"]', orientation});
    const view = element.ownerDocument.defaultView;
    const observer = view?.ResizeObserver && new view.ResizeObserver(() => group.refresh());
    observer?.observe(element);
    return () => { observer?.disconnect(); group.dispose(); };
  }, [selected, orientation, listFocused]);

  useHostLayoutEffect(() => {
    if (value === undefined && localId !== selected) setLocalId(selected);
    const last = lastFocus.current;
    if (!last) return;
    const available = items.some(item => item.id === last.id && !item.disabled);
    if (available && (!last.panel || last.id === selected)) return;
    const element = list.current!;
    const doc = element.ownerDocument;
    const active = doc.activeElement;
    lastFocus.current = null;
    if (active !== doc.body && active !== last.node) return;
    const tabs = Array.from(element.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const fallback = tabs.find(tab => tab.dataset.tabId === selected);
    (fallback ?? element).focus({preventScroll: true});
  }, [items, value, localId, selected]);

  function select(id: string) {
    if (id === selected) return;
    if (value === undefined) setLocalId(id);
    onValueChange?.(id);
  }

  function revealTab(tab: HTMLButtonElement) {
    const strip = list.current!;
    const frame = strip.getBoundingClientRect();
    const item = tab.getBoundingClientRect();
    if (orientation === 'horizontal') {
      if (item.left < frame.left) strip.scrollLeft += item.left - frame.left;
      else if (item.right > frame.right) strip.scrollLeft += item.right - frame.right;
    } else {
      if (item.top < frame.top) strip.scrollTop += item.top - frame.top;
      else if (item.bottom > frame.bottom) strip.scrollTop += item.bottom - frame.bottom;
    }
  }

  return <div className={['g3-tabs', className].filter(Boolean).join(' ')} style={style}
    data-orientation={orientation} onBlurCapture={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) lastFocus.current = null;
    }}>
    <div className="g3-tab-list" role="tablist" aria-label={label} aria-orientation={orientation}
      tabIndex={-1} ref={list} onFocus={() => setListFocused(true)} onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setListFocused(false);
      }}>
      {items.map(item => {
        const key = `${prefix}-${encodeURIComponent(item.id)}`;
        return <Button className="g3-tab" key={item.id} role="tab" id={`${key}-tab`}
          data-tab-id={item.id} aria-controls={`${key}-panel`} aria-selected={item.id === selected}
          tabIndex={item.id === selected ? 0 : -1} disabled={item.disabled}
          onCommand={() => select(item.id)} onFocus={event => {
            lastFocus.current = {id: item.id, node: event.currentTarget, panel: false};
            revealTab(event.currentTarget);
            if (activation === 'automatic') select(item.id);
          }}>{item.label}</Button>;
      })}
    </div>
    {items.map(item => {
      const key = `${prefix}-${encodeURIComponent(item.id)}`;
      return <div className="g3-tab-panel" role="tabpanel" key={item.id} id={`${key}-panel`}
        aria-labelledby={`${key}-tab`} hidden={item.id !== selected} tabIndex={0}
        onFocusCapture={event => { lastFocus.current = {id: item.id, node: event.target, panel: true}; }}>
        {item.content}
      </div>;
    })}
  </div>;
}
