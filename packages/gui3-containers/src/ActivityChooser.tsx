import { useRef, type KeyboardEvent } from 'react';
import { Button } from '@gui3/primitives';
import { registerOverlay } from '@gui3/ux-core/dom';
import { useHostLayoutEffect } from './useHostLayoutEffect.js';
import type { ActivityGroup } from './nested-activity-state.js';

interface ChooserProps {
  group: ActivityGroup;
  activeId?: string;
  pins: readonly string[];
  opener: HTMLButtonElement;
  id: string;
  select(id: string): void;
  togglePin(id: string): void;
  close(): void;
}

function PinGlyph({pinned}: {pinned: boolean}) {
  return <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill={pinned ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.2"><path d="M5 2.5h6L10 4v3.5l2 2v1H4v-1l2-2V4z"/><path d="M8 10.5v4"/></svg>;
}

export function ActivityChooser({group, activeId, pins, opener, id, select, togglePin, close}: ChooserProps) {
  const panel = useRef<HTMLDivElement>(null);
  const latestClose = useRef(close);
  useHostLayoutEffect(() => { latestClose.current = close; });
  useHostLayoutEffect(() => {
    const element = panel.current!;
    const strip = opener.parentElement!;
    const doc = opener.ownerDocument;
    const win = doc.defaultView!;
    element.showPopover?.();
    function place() {
      const box = strip.getBoundingClientRect();
      const margin = 4;
      const width = Math.max(1, Math.min(Math.max(box.width, 228), 320, win.innerWidth - 2 * margin));
      const below = Math.max(0, win.innerHeight - box.bottom - margin);
      const above = Math.max(0, box.top - margin);
      element.style.width = width + 'px';
      const upward = below < Math.min(200, element.scrollHeight) && above > below;
      element.style.maxHeight = Math.max(1, upward ? above : below) + 'px';
      element.style.left = Math.min(Math.max(margin, box.left), Math.max(margin, win.innerWidth - width - margin)) + 'px';
      element.style.top = (upward ? Math.max(margin, box.top - element.offsetHeight) : box.bottom) + 'px';
    }
    place();
    const observer = win.ResizeObserver && new win.ResizeObserver(place);
    observer?.observe(strip);
    win.addEventListener('resize', place);
    doc.addEventListener('scroll', place, true);
    const layer = registerOverlay({trigger: opener, element, onDismiss: () => latestClose.current()});
    (element.querySelector<HTMLButtonElement>('[data-select][aria-pressed="true"]') ??
      element.querySelector<HTMLButtonElement>('[data-select]'))?.focus();
    return () => {
      observer?.disconnect();
      win.removeEventListener('resize', place);
      doc.removeEventListener('scroll', place, true);
      const destination = doc.activeElement as HTMLElement | null;
      const movedOutside = destination && destination !== doc.body && destination !== opener && !element.contains(destination);
      layer.dispose();
      if (element.hidePopover && element.matches(':popover-open')) element.hidePopover?.();
      if (movedOutside && destination.isConnected) destination.focus({preventScroll: true});
    };
  }, [opener]);

  function move(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = event.target as HTMLElement;
    const buttons = Array.from(panel.current!.querySelectorAll<HTMLButtonElement>(target.hasAttribute('data-pin') ? '[data-pin]' : '[data-select]'));
    const index = buttons.indexOf(target as HTMLButtonElement);
    if (index < 0) return;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
      : event.key === 'ArrowDown' ? (index + 1) % buttons.length
      : event.key === 'ArrowUp' ? (index + buttons.length - 1) % buttons.length : undefined;
    if (next !== undefined) { event.preventDefault(); buttons[next].focus(); }
  }

  return <div className="gui3-nested-chooser" popover="manual" role="dialog" aria-label={group.label + ' view chooser'}
    id={id} ref={panel} onKeyDown={move} onBlur={event => {
      if (event.relatedTarget && event.relatedTarget !== opener && !event.currentTarget.contains(event.relatedTarget as Node)) close();
    }}>
    {group.views.map(view => {
      const pinned = pins.includes(view.id);
      const action = (pinned ? 'Unpin ' : 'Pin ') + view.label;
      return <div key={view.id} className="gui3-nested-choice-row">
        <Button className="gui3-nested-choice" data-select="" aria-label={view.label} aria-description={view.shortcut}
          aria-pressed={view.id === activeId}
          onCommand={() => { select(view.id); close(); opener.focus({preventScroll: true}); }}>
          <span className="gui3-nested-choice-icon" aria-hidden="true">{view.icon ?? view.label[0]}</span>
          <span className="gui3-nested-choice-label">{view.label}</span>
          {view.shortcut && <kbd>{view.shortcut}</kbd>}
        </Button>
        <Button className="gui3-nested-pin" data-pin="" aria-label={action} title={action} aria-pressed={pinned}
          onCommand={() => togglePin(view.id)}><PinGlyph pinned={pinned}/></Button>
      </div>;
    })}
  </div>;
}
