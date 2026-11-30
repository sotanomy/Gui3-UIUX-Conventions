import { useId, useRef, useState, type CSSProperties, type FocusEvent, type ReactNode, type RefObject } from 'react';
import { Button } from '@gui3/primitives';
import { attachRovingFocus } from '@gui3/ux-core/dom';
import { ActivityChooser } from './ActivityChooser.js';
import { normalizeActivities, visibleActivities, type ActivityGroup, type ActivityView, type NestedActivityState } from './nested-activity-state.js';
import { useHostLayoutEffect } from './useHostLayoutEffect.js';

export type { ActivityGroup, ActivityView, NestedActivityState } from './nested-activity-state.js';

export interface NestedActivityBarProps {
  readonly groups: readonly ActivityGroup[];
  readonly state?: NestedActivityState;
  readonly defaultState?: Partial<NestedActivityState>;
  readonly onStateChange?: (state: NestedActivityState) => void;
  readonly renderPanel: (group: ActivityGroup, view: ActivityView | undefined) => ReactNode;
  readonly editor?: ReactNode;
  readonly primaryRail?: 'render' | 'host';
  readonly className?: string;
  readonly style?: CSSProperties;
}

function useRoving(ref: RefObject<HTMLDivElement | null>, orientation: 'vertical' | 'horizontal', signature: string) {
  useHostLayoutEffect(() => {
    if (!ref.current) return;
    const group = attachRovingFocus(ref.current, {orientation, selector: '[data-activity-item]'});
    return () => group.dispose();
  }, [ref, orientation, signature]);
}

function activityGlyph(icon: ReactNode, label: string) {
  return <span className="gui3-nested-glyph" aria-hidden="true">{icon ?? label[0]}</span>;
}

function revealRailItem(event: FocusEvent<HTMLDivElement>) {
  const rail = event.currentTarget;
  const item = event.target.getBoundingClientRect();
  const top = rail.getBoundingClientRect().top + rail.clientTop;
  const bottom = top + rail.clientHeight;
  if (item.top < top) rail.scrollTop += item.top - top;
  else if (item.bottom > bottom) rail.scrollTop += item.bottom - bottom;
}

function PrimaryRail({groups, active, select, panelId}: {
  groups: readonly ActivityGroup[]; active: string; select(id: string): void; panelId: string;
}) {
  const rail = useRef<HTMLDivElement>(null);
  useRoving(rail, 'vertical', JSON.stringify([active, groups.map(group => group.id)]));
  return <div className="gui3-nested-primary" role="toolbar" aria-label="Primary activities" aria-orientation="vertical" ref={rail} onFocusCapture={revealRailItem}>
    {groups.map(group => <Button className="gui3-nested-action" key={group.id} data-activity-item="" data-primary-id={group.id}
      aria-label={group.label} aria-pressed={group.id === active} aria-controls={panelId} title={group.label}
      tabIndex={group.id === active ? 0 : -1} onCommand={() => select(group.id)}>{activityGlyph(group.icon, group.label)}</Button>)}
  </div>;
}

function ChildActivityStrip({group, active, pins, select, togglePin, panelId}: {
  group: ActivityGroup; active?: string; pins: readonly string[];
  select(id: string): void; togglePin(id: string): void; panelId: string;
}) {
  const strip = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const chooserId = useId();
  const focused = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [capacity, setCapacity] = useState(Infinity);
  useHostLayoutEffect(() => {
    const element = strip.current;
    const more = trigger.current;
    if (!element || !more) return;
    const view = element.ownerDocument.defaultView!;
    function measure() {
      const style = view.getComputedStyle(element!);
      const gap = parseFloat(style.columnGap) || 0;
      const padding = (parseFloat(style.paddingInlineStart) || 0) + (parseFloat(style.paddingInlineEnd) || 0);
      const size = more!.getBoundingClientRect().width;
      if (size > 0) setCapacity(Math.max(0, Math.floor((element!.clientWidth - padding - size + 0.01) / (size + gap))));
    }
    measure();
    const observer = view.ResizeObserver && new view.ResizeObserver(measure);
    observer?.observe(element); observer?.observe(more);
    return () => observer?.disconnect();
  }, [group.views.length]);
  const visible = visibleActivities(group, pins, active, capacity);
  useRoving(strip, 'horizontal', JSON.stringify([active, visible.map(view => view.id)]));
  useHostLayoutEffect(() => {
    const item = focused.current;
    const row = strip.current!;
    if (item && !row.contains(item) && row.ownerDocument.activeElement === row.ownerDocument.body) {
      focused.current = null;
      (row.querySelector<HTMLButtonElement>('[data-child-id][aria-pressed="true"]') ?? trigger.current)?.focus({preventScroll: true});
    }
  });
  return <>
    <div onFocusCapture={event => { focused.current = event.target; }}
      onBlurCapture={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) focused.current = null; }}
      className="gui3-nested-strip" role="toolbar" aria-label={group.label + ' views'} aria-orientation="horizontal" ref={strip}>
      {visible.map(view => <Button className="gui3-nested-action" key={view.id} data-activity-item="" data-child-id={view.id}
        aria-label={view.label} aria-description={view.shortcut} aria-pressed={view.id === active} aria-controls={panelId}
        tabIndex={view.id === active ? 0 : -1} title={view.shortcut ? view.label + ' (' + view.shortcut + ')' : view.label}
        onCommand={() => select(view.id)}>{activityGlyph(view.icon, view.label)}</Button>)}
      {group.views.length > 0 && <Button className="gui3-nested-action gui3-nested-more" data-activity-item="" ref={trigger}
        aria-label={'Choose ' + group.label + ' view'} title={'Choose ' + group.label + ' view'} aria-haspopup="dialog"
        aria-expanded={open} aria-controls={open ? chooserId : undefined} tabIndex={visible.length ? -1 : 0}
        onCommand={() => setOpen(wasOpen => !wasOpen)}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" data-expanded={open}><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg>
      </Button>}
    </div>
    {open && trigger.current && group.views.length > 0 && <ActivityChooser group={group} activeId={active} pins={pins}
      opener={trigger.current} id={chooserId} select={select} togglePin={togglePin} close={() => setOpen(false)}/>}
  </>;
}

export function NestedActivityBar({groups, state, defaultState, onStateChange, renderPanel, editor, primaryRail = 'render',
  className, style}: NestedActivityBarProps) {
  const root = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<{node: HTMLElement; primary: boolean} | null>(null);
  const sidebarId = useId(), panelId = useId();
  const [local, setLocal] = useState<Partial<NestedActivityState> | undefined>(defaultState);
  const current = normalizeActivities(groups, state ?? local);
  const group = groups.find(item => item.id === current.activeGroupId);
  const child = group?.views.find(view => view.id === current.activeViewByGroup[group.id]);

  function commit(next: NestedActivityState) {
    if (state === undefined) setLocal(next);
    onStateChange?.(next);
  }

  // The host may remove a registration or the current item may overflow while it owns focus.
  useHostLayoutEffect(() => {
    const region = root.current!;
    const last = lastFocus.current;
    if (!last || region.contains(last.node) || region.ownerDocument.activeElement !== region.ownerDocument.body) return;
    lastFocus.current = null;
    const fallback = region.querySelector<HTMLButtonElement>(last.primary
      ? '[data-primary-id][aria-pressed="true"]' : '[data-child-id][aria-pressed="true"], .gui3-nested-more');
    (fallback ?? region.querySelector<HTMLButtonElement>('[data-primary-id][aria-pressed="true"]') ?? region).focus({preventScroll: true});
  });

  return <div className={['gui3-nested-activity', className].filter(Boolean).join(' ')} style={style} ref={root} tabIndex={-1}
    data-primary-rail={primaryRail} data-with-editor={editor != null} onFocusCapture={event => {
      lastFocus.current = {node: event.target, primary: !!event.target.closest('.gui3-nested-primary')};
    }} onBlurCapture={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) lastFocus.current = null;
    }}>
    {primaryRail === 'render' && <PrimaryRail groups={groups} active={current.activeGroupId} panelId={sidebarId}
      select={id => { if (id !== current.activeGroupId) commit({...current, activeGroupId: id}); }}/>}
    <div className="gui3-nested-sidebar" id={sidebarId}>
      {group && <ChildActivityStrip key={group.id} group={group} active={child?.id} pins={current.pinnedViewIdsByGroup[group.id]}
        panelId={panelId} select={id => {
          if (id !== child?.id) commit({...current, activeViewByGroup: {...current.activeViewByGroup, [group.id]: id}});
        }} togglePin={id => {
          const pins = current.pinnedViewIdsByGroup[group.id];
          const updated = group.views.filter(v => v.id === id ? !pins.includes(id) : pins.includes(v.id)).map(v => v.id);
          commit({...current, pinnedViewIdsByGroup: {...current.pinnedViewIdsByGroup, [group.id]: updated}});
        }}/>}
      <div className="gui3-nested-panel" role="region" aria-label={child?.label ?? group?.label ?? 'Activity view'}
        id={panelId} tabIndex={0}>{group && renderPanel(group, child)}</div>
    </div>
    {editor != null && <div className="gui3-nested-editor">{editor}</div>}
  </div>;
}
