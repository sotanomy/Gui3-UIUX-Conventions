import { useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { Button } from '@gui3/primitives';
import { attachRovingFocus, registerOverlay } from '@gui3/ux-core/dom';
import type { TreeContextAction } from './tree-types.js';
import { useHostLayoutEffect } from './use-tree-window.js';

export interface ContextTarget {
  readonly id: number;
  readonly x: number;
  readonly y: number;
}
interface MenuProps {
  readonly target: ContextTarget;
  readonly origin: HTMLDivElement;
  readonly label: string;
  readonly actions: readonly TreeContextAction[];
  readonly onChoose: (id: number) => void;
  readonly onDismiss: () => void;
}

export function TreeContextMenu({ target, origin, label, actions, onChoose, onDismiss }: MenuProps) {
  const menu = useRef<HTMLDivElement>(null);
  const dismiss = useRef<null | (() => void)>(null);
  const prefix = useRef({ query: '', at: 0 });

  useHostLayoutEffect(() => {
    const panel = menu.current;
    const owner = origin.ownerDocument.defaultView;
    if (panel === null || owner === null) return;
    const position = () => {
      const x = Math.max(0, Math.min(target.x, owner.innerWidth - panel.offsetWidth));
      const y = Math.max(0, Math.min(target.y, owner.innerHeight - panel.offsetHeight));
      panel.style.setProperty('--tree-menu-x', x + 'px');
      panel.style.setProperty('--tree-menu-y', y + 'px');
    };
    position();
    const observer = new owner.ResizeObserver(position);
    observer.observe(panel);
    owner.addEventListener('resize', position);
    const layer = registerOverlay({ trigger: origin, element: panel, onDismiss });
    const roving = attachRovingFocus(panel, { selector: '[role="menuitem"]', orientation: 'vertical' });
    dismiss.current = () => layer.dismiss();
    panel.querySelector<HTMLElement>('[role="menuitem"]')?.focus({ preventScroll: true });
    return () => {
      owner.removeEventListener('resize', position);
      observer.disconnect();
      roving.dispose();
      layer.dispose();
      dismiss.current = null;
    };
  }, [origin, target, onDismiss]);

  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Tab') {
      dismiss.current?.();
      return;
    }
    if (event.key.length !== 1 || event.altKey || event.metaKey || event.ctrlKey || event.key === ' ') return;
    const letter = event.key.toLocaleLowerCase();
    const recent = event.timeStamp - prefix.current.at < 600 ? prefix.current.query : '';
    const query = recent === letter ? letter : recent + letter;
    prefix.current = { query, at: event.timeStamp };
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]'));
    const current = items.findIndex(item => item === origin.ownerDocument.activeElement);
    const next = [...items.slice(current + 1), ...items.slice(0, current + 1)]
      .find(item => item.textContent?.trim().toLocaleLowerCase().startsWith(query));
    if (next !== undefined) {
      event.preventDefault();
      next.focus({ preventScroll: true });
    }
  }

  const geometry = { '--tree-menu-x': target.x + 'px', '--tree-menu-y': target.y + 'px' } as CSSProperties;
  return <div className="g3-tree-context" ref={menu} role="menu" aria-label={label} style={geometry} onKeyDown={onKey}>
    {actions.map(action => <Button key={action.id} role="menuitem" tabIndex={-1} onCommand={() => {
      dismiss.current?.();
      onChoose(action.id);
    }}>{action.label}</Button>)}
  </div>;
}
