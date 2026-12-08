import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button } from '@gui3/primitives';
import { activityCapacity, idKey, rovingIndex, sameId, type WorkbenchId } from './workbench-model.js';
import { useHostLayoutEffect } from './useHostLayoutEffect.js';

export interface ActivityBarItem {
  readonly id: WorkbenchId;
  readonly label: string;
  readonly icon?: ReactNode;
  readonly badge?: string | number;
  readonly disabled?: boolean;
}

export interface ActivityBarProps {
  readonly label?: string;
  readonly items: readonly ActivityBarItem[];
  /** Selected container; `null` when the side bar is collapsed. ID 0 is a valid selection. */
  readonly activeId: WorkbenchId | null;
  readonly onActivate: (id: WorkbenchId) => void;
  /** Items rendered at the bottom of the rail (accounts, settings). */
  readonly footerItems?: readonly ActivityBarItem[];
  readonly onOverflow?: (hidden: readonly ActivityBarItem[], trigger: HTMLButtonElement) => void;
  /** Force a capacity for hosts and tests; measured from the rail otherwise. */
  readonly capacity?: number;
}

/**
 * N07 ActivityBar: the 48px primary vertical rail with active indicator, badge, overflow and roving tabindex.
 * It complements NestedActivityBar, which adds the per-group horizontal view strip.
 */
export function ActivityBar({label = 'Activity bar', items, activeId, onActivate, footerItems = [], onOverflow, capacity}: ActivityBarProps) {
  const rail = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState(items.length);
  const fit = capacity ?? measured;
  useHostLayoutEffect(() => {
    if (capacity != null) return;
    const element = rail.current!;
    const view = element.ownerDocument.defaultView;
    const measure = () => {
      const first = element.querySelector<HTMLElement>('[data-activity-id]');
      const size = first?.getBoundingClientRect().height ?? 0;
      const footer = element.querySelector<HTMLElement>('.g3-activity-footer')?.getBoundingClientRect().height ?? 0;
      if (size > 0) setMeasured(activityCapacity(element.clientHeight - footer, size, items.length));
    };
    measure();
    const observer = view?.ResizeObserver && new view.ResizeObserver(measure);
    observer?.observe(element);
    return () => observer?.disconnect();
  }, [capacity, items.length]);

  const visible = items.slice(0, fit);
  const hidden = items.slice(fit);
  const all = [...visible, ...footerItems];
  const selectedVisible = all.find(item => sameId(item.id, activeId) && !item.disabled);
  const tabStop = selectedVisible ?? all.find(item => !item.disabled);

  function key(event: KeyboardEvent<HTMLDivElement>) {
    if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('[data-activity-id],[data-activity-overflow]')];
    const current = buttons.indexOf(event.target as HTMLButtonElement);
    const next = rovingIndex(event.key, current, buttons.map(button => button.disabled));
    if (next < 0 || next === current) return;
    event.preventDefault();
    buttons.forEach((button, index) => { button.tabIndex = index === next ? 0 : -1; });
    buttons[next].focus();
  }

  const render = (item: ActivityBarItem) => {
    const active = sameId(item.id, activeId);
    return <Button key={idKey(item.id)} className="g3-activity-item" data-activity-id={idKey(item.id)}
      aria-label={item.badge != null ? item.label + ', ' + item.badge : item.label} title={item.label}
      aria-pressed={active} disabled={item.disabled} tabIndex={item === tabStop ? 0 : -1}
      onCommand={() => onActivate(item.id)}>
      <span className="g3-activity-glyph" aria-hidden="true">{item.icon ?? item.label.slice(0, 1)}</span>
      {item.badge != null && <span className="g3-activity-badge" aria-hidden="true">{item.badge}</span>}
    </Button>;
  };

  return <div className="g3-activity-bar" role="toolbar" aria-label={label} aria-orientation="vertical" ref={rail} onKeyDown={key}>
    <div className="g3-activity-items">
      {visible.map(render)}
      {hidden.length > 0 && <Button className="g3-activity-item" data-activity-overflow="" aria-haspopup="menu"
        aria-label={'More activities (' + hidden.length + ')'} title="More activities" tabIndex={tabStop ? -1 : 0}
        data-active={hidden.some(item => sameId(item.id, activeId))}
        onCommand={() => onOverflow?.(hidden, (rail.current!.querySelector('[data-activity-overflow]') as HTMLButtonElement))}>
        <span className="g3-activity-glyph" aria-hidden="true">…</span>
      </Button>}
    </div>
    {footerItems.length > 0 && <div className="g3-activity-footer">{footerItems.map(render)}</div>}
  </div>;
}
