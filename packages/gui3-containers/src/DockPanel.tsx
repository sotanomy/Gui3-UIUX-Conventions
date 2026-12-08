import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { Button } from '@gui3/primitives';
import { clampDock, dockBounds, dockKeySize } from './pane-model.js';
import { idKey, rovingIndex, sameId, type WorkbenchId } from './workbench-model.js';

export interface DockView {
  readonly id: WorkbenchId;
  readonly label: string;
  readonly badge?: string | number;
  readonly content: ReactNode;
}

export interface DockPanelProps {
  readonly label?: string;
  readonly views: readonly DockView[];
  readonly activeId?: WorkbenchId | null;
  readonly defaultActiveId?: WorkbenchId | null;
  readonly onActiveChange?: (id: WorkbenchId) => void;
  /** `bottom` docks below the editor; `end`/`start` dock beside it. */
  readonly position?: 'bottom' | 'end' | 'start';
  readonly size?: number;
  readonly defaultSize?: number;
  readonly onSizeChange?: (size: number) => void;
  /** Size of the area the dock shares with the editor; the sash keeps both above their minimums. */
  readonly containerSize?: number;
  readonly minSize?: number;
  readonly minEditorSize?: number;
  readonly collapsed?: boolean;
  readonly onCollapsedChange?: (collapsed: boolean) => void;
  readonly maximized?: boolean;
  readonly onMaximizedChange?: (maximized: boolean) => void;
  readonly className?: string;
  readonly style?: CSSProperties;
}

/**
 * N07 DockPanel: a collapsible, maximizable bottom or side dock with tabbed views and a pointer/keyboard
 * sash clamped by pane-model. Escape while maximized restores the dock and keeps focus on the tab.
 */
export function DockPanel({label = 'Panel', views, activeId, defaultActiveId, onActiveChange, position = 'bottom',
  size, defaultSize = 240, onSizeChange, containerSize = 720, minSize = 96, minEditorSize = 96,
  collapsed = false, onCollapsedChange, maximized = false, onMaximizedChange, className, style}: DockPanelProps) {
  const prefix = useId();
  const [localActive, setLocalActive] = useState<WorkbenchId | null | undefined>(defaultActiveId);
  const [localSize, setLocalSize] = useState(defaultSize);
  const tabs = useRef<HTMLDivElement>(null);
  const drag = useRef<{start: number; size: number} | null>(null);
  const preferred = activeId !== undefined ? activeId : localActive;
  const current = views.find(view => sameId(view.id, preferred)) ?? views[0];
  const bounds = dockBounds(containerSize, minSize, minEditorSize);
  const value = clampDock(size ?? localSize, bounds);
  const vertical = position === 'bottom';
  const reversed = position === 'start';

  function select(id: WorkbenchId) {
    if (activeId === undefined) setLocalActive(id);
    onActiveChange?.(id);
    if (collapsed) onCollapsedChange?.(false);
  }
  function resize(next: number) {
    const fitted = clampDock(next, bounds);
    if (size === undefined) setLocalSize(fitted);
    onSizeChange?.(fitted);
  }
  function tabKeys(event: KeyboardEvent<HTMLDivElement>) {
    const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    const index = buttons.indexOf(event.target as HTMLButtonElement);
    const next = rovingIndex(event.key, index, buttons.map(() => false));
    if (next === index || next < 0) return;
    event.preventDefault();
    buttons[next].focus();
    select(views[next].id);
  }
  function rootKeys(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== 'Escape' || !maximized || event.defaultPrevented) return;
    event.preventDefault();
    onMaximizedChange?.(false);
    tabs.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus({preventScroll: true});
  }
  function sashKeys(event: KeyboardEvent<HTMLDivElement>) {
    const next = dockKeySize(event.key, value, bounds, event.shiftKey, reversed);
    if (next === undefined) return;
    event.preventDefault();
    resize(next);
  }
  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    drag.current = {start: vertical ? event.clientY : event.clientX, size: value};
  }
  function pointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const delta = (vertical ? event.clientY : event.clientX) - drag.current.start;
    resize(drag.current.size + (reversed ? delta : -delta));
  }

  const panelId = prefix + '-panel';
  return <section className={['g3-dock', className].filter(Boolean).join(' ')} aria-label={label}
    data-position={position} data-collapsed={collapsed} data-maximized={maximized} onKeyDown={rootKeys}
    style={{...style, ['--g3-dock-size' as string]: maximized ? '100%' : collapsed ? 'auto' : 'calc(' + value + ' * 1rem / 16)'}}>
    {!collapsed && !maximized && <div className="g3-dock-sash" role="separator" tabIndex={0}
      aria-orientation={vertical ? 'horizontal' : 'vertical'} aria-label={'Resize ' + label}
      aria-valuemin={bounds.min} aria-valuemax={bounds.max} aria-valuenow={value} aria-controls={panelId}
      onKeyDown={sashKeys} onPointerDown={pointerDown} onPointerMove={pointerMove}
      onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}/>}
    <header className="g3-dock-header">
      <div className="g3-dock-tabs" role="tablist" aria-label={label} ref={tabs} onKeyDown={tabKeys}>
        {views.map(view => {
          const selected = view === current;
          return <Button key={idKey(view.id)} role="tab" className="g3-dock-tab" id={prefix + '-' + encodeURIComponent(idKey(view.id))}
            aria-selected={selected} aria-controls={panelId} tabIndex={selected ? 0 : -1}
            onCommand={() => select(view.id)}>
            {view.label}{view.badge != null && <span className="g3-dock-badge">{view.badge}</span>}
          </Button>;
        })}
      </div>
      <div className="g3-dock-actions" role="group" aria-label={label + ' actions'}>
        <Button className="g3-dock-action" aria-label={maximized ? 'Restore panel size' : 'Maximize panel'}
          aria-pressed={maximized} title={maximized ? 'Restore panel size' : 'Maximize panel'}
          onCommand={() => onMaximizedChange?.(!maximized)}><span aria-hidden="true">{maximized ? '▾' : '▴'}</span></Button>
        <Button className="g3-dock-action" aria-label={collapsed ? 'Expand panel' : 'Collapse panel'}
          aria-expanded={!collapsed} aria-controls={panelId} title={collapsed ? 'Expand panel' : 'Collapse panel'}
          onCommand={() => onCollapsedChange?.(!collapsed)}><span aria-hidden="true">{collapsed ? '+' : '−'}</span></Button>
      </div>
    </header>
    <div className="g3-dock-body" role="tabpanel" id={panelId} tabIndex={0} hidden={collapsed}
      aria-labelledby={current ? prefix + '-' + encodeURIComponent(idKey(current.id)) : undefined}>
      {current?.content}
    </div>
  </section>;
}
