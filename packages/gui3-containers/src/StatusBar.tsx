import { useRef, type ReactNode } from 'react';
import { Button } from '@gui3/primitives';
import { attachRovingFocus } from '@gui3/ux-core/dom';
import { idKey, statusTone, type StatusTone, type WorkbenchId } from './workbench-model.js';
import { useHostLayoutEffect } from './useHostLayoutEffect.js';

export interface StatusBarItem {
  readonly id: WorkbenchId;
  readonly label: string;
  /** Accessible description when the visible text is terse (for example `Ln 12, Col 4`). */
  readonly ariaLabel?: string;
  readonly icon?: ReactNode;
  readonly align: 'start' | 'end';
  readonly tone?: StatusTone;
  /** Items without `actionable` render as text; actionable items are buttons. */
  readonly actionable?: boolean;
  readonly tooltip?: string;
}

export interface StatusBarProps {
  readonly label?: string;
  readonly items: readonly StatusBarItem[];
  readonly onItemCommand?: (id: WorkbenchId) => void;
}

function Item({item, onItemCommand}: {item: StatusBarItem; onItemCommand?: (id: WorkbenchId) => void}) {
  const content = <>
    {item.icon != null && <span className="g3-status-icon" aria-hidden="true">{item.icon}</span>}
    {item.tone === 'progress' && <span className="g3-status-spinner" aria-hidden="true"/>}
    <span className="g3-status-text">{item.label}</span>
  </>;
  if (!item.actionable) return <span className="g3-status-item" data-tone={item.tone ?? 'default'}
    title={item.tooltip} aria-label={item.ariaLabel} role={item.ariaLabel ? 'note' : undefined}>{content}</span>;
  return <Button className="g3-status-item" data-tone={item.tone ?? 'default'} data-status-action=""
    aria-label={item.ariaLabel ?? item.label} title={item.tooltip ?? item.label}
    onCommand={() => onItemCommand?.(item.id)}>{content}</Button>;
}

/** N07 StatusBar: the 22px compact bar with start/end actionable items and progress/warning/error states. */
export function StatusBar({label = 'Status bar', items, onItemCommand}: StatusBarProps) {
  const bar = useRef<HTMLElement>(null);
  const signature = items.map(item => idKey(item.id) + (item.actionable ? '*' : '')).join('|');
  useHostLayoutEffect(() => {
    const element = bar.current!;
    const actions = [...element.querySelectorAll<HTMLButtonElement>('[data-status-action]')];
    actions.forEach((action, index) => { action.tabIndex = index === 0 ? 0 : -1; });
    const group = attachRovingFocus(element, {selector: '[data-status-action]', orientation: 'horizontal'});
    return () => group.dispose();
  }, [signature]);
  const tone = statusTone(items.map(item => item.tone));
  return <footer className="g3-status-bar" role="toolbar" aria-label={label} aria-orientation="horizontal"
    data-tone={tone} ref={bar}>
    <div className="g3-status-start">
      {items.filter(item => item.align === 'start').map(item => <Item key={idKey(item.id)} item={item} onItemCommand={onItemCommand}/>)}
    </div>
    <div className="g3-status-end">
      {items.filter(item => item.align === 'end').map(item => <Item key={idKey(item.id)} item={item} onItemCommand={onItemCommand}/>)}
    </div>
  </footer>;
}
