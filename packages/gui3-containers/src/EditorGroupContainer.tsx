import { useId, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { Button } from '@gui3/primitives';
import { idKey, nextActiveAfterClose, orderTabs, rovingIndex, sameId, type EditorTab, type WorkbenchId } from './workbench-model.js';

export type { EditorTab } from './workbench-model.js';

export interface EditorGroupContainerProps {
  readonly label?: string;
  readonly tabs: readonly EditorTab[];
  readonly activeId: WorkbenchId | null;
  readonly onActivate: (id: WorkbenchId) => void;
  /** Receives the closed tab and the tab the group should activate next (or null when empty). */
  readonly onClose?: (id: WorkbenchId, nextActive: WorkbenchId | null) => void;
  readonly onTogglePin?: (id: WorkbenchId) => void;
  /** Requests a split of the active editor to the side. */
  readonly onSplit?: (id: WorkbenchId) => void;
  readonly renderEditor: (tab: EditorTab) => ReactNode;
  readonly emptyState?: ReactNode;
  readonly className?: string;
  readonly style?: CSSProperties;
}

/**
 * N07 EditorGroupContainer: one editor group (tab strip + editor pane) supporting split, pin,
 * dirty indicators and an empty state. Ctrl/Cmd+W or Delete closes the focused tab, Shift+Enter toggles its pin, Arrow/Home/End rove.
 * The per-tab pin/close buttons are pointer shortcuts (aria-hidden, out of the tab order) so the tablist owns only tabs.
 */
export function EditorGroupContainer({label = 'Editor group', tabs, activeId, onActivate, onClose, onTogglePin, onSplit,
  renderEditor, emptyState, className, style}: EditorGroupContainerProps) {
  const prefix = useId();
  const ordered = orderTabs(tabs);
  const active = ordered.find(tab => sameId(tab.id, activeId)) ?? ordered[0];
  const tabId = (tab: EditorTab) => prefix + '-' + encodeURIComponent(idKey(tab.id));
  const paneId = prefix + '-pane';

  function close(tab: EditorTab, strip?: HTMLElement | null) {
    const next = nextActiveAfterClose(ordered, active?.id, tab.id);
    onClose?.(tab.id, next);
    if (strip && next != null) {
      const doc = strip.ownerDocument;
      // Focus moves to the neighbour once the host re-renders; fall back to the strip itself.
      doc.defaultView?.requestAnimationFrame(() => {
        const target = strip.querySelector<HTMLElement>('[data-editor-tab="' + CSS.escape(idKey(next)) + '"]');
        (target ?? strip).focus({preventScroll: true});
      });
    }
  }

  function keys(event: KeyboardEvent<HTMLDivElement>) {
    const strip = event.currentTarget;
    const buttons = [...strip.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    const index = buttons.indexOf(event.target as HTMLButtonElement);
    if (index < 0) return;
    const tab = ordered[index];
    if (event.key === 'Enter' && event.shiftKey && onTogglePin) {
      event.preventDefault();
      onTogglePin(tab.id);
      return;
    }
    if (event.key === 'Delete' || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'w')) {
      event.preventDefault();
      close(tab, strip);
      return;
    }
    const next = rovingIndex(event.key, index, buttons.map(() => false));
    if (next === index || next < 0) return;
    event.preventDefault();
    buttons[next].focus();
    onActivate(ordered[next].id);
  }

  return <section className={['g3-editor-group', className].filter(Boolean).join(' ')} aria-label={label}
    data-empty={!active} style={style}>
    {active && <header className="g3-editor-tabs-bar">
      <div className="g3-editor-tabs" role="tablist" aria-label={label + ' tabs'} onKeyDown={keys}>
        {ordered.map(tab => {
          const selected = tab === active;
          const state = [tab.dirty ? 'modified' : '', tab.pinned ? 'pinned' : ''].filter(Boolean).join(', ');
          return <div className="g3-editor-tab" role="presentation" key={idKey(tab.id)} data-selected={selected} data-dirty={!!tab.dirty} data-pinned={!!tab.pinned}>
            <Button role="tab" className="g3-editor-tab-label" id={tabId(tab)} data-editor-tab={idKey(tab.id)}
              aria-selected={selected} aria-controls={paneId} tabIndex={selected ? 0 : -1}
              aria-description={state || undefined} title={tab.description ?? tab.label}
              onCommand={() => onActivate(tab.id)}>{tab.label}</Button>
            {tab.dirty && <span className="g3-editor-tab-dirty" aria-hidden="true"/>}
            {onTogglePin && <Button className="g3-editor-tab-action" tabIndex={-1} aria-hidden="true" aria-pressed={!!tab.pinned}
              aria-label={(tab.pinned ? 'Unpin ' : 'Pin ') + tab.label} title={tab.pinned ? 'Unpin' : 'Pin'}
              onCommand={() => onTogglePin(tab.id)}><span aria-hidden="true">{tab.pinned ? '⚲' : '⚬'}</span></Button>}
            {onClose && !tab.pinned && <Button className="g3-editor-tab-action" tabIndex={-1} aria-hidden="true"
              aria-label={'Close ' + tab.label} title="Close (Ctrl+W)"
              onCommand={() => close(tab)}><span aria-hidden="true">×</span></Button>}
          </div>;
        })}
      </div>
      {onSplit && <div className="g3-editor-group-actions" role="group" aria-label={label + ' actions'}>
        <Button className="g3-editor-tab-action" aria-label="Split editor right" title="Split editor right"
          onCommand={() => onSplit(active.id)}><span aria-hidden="true">⫴</span></Button>
      </div>}
    </header>}
    <div className="g3-editor-pane" role={active ? 'tabpanel' : 'region'} id={paneId} tabIndex={0}
      aria-labelledby={active ? tabId(active) : undefined} aria-label={active ? undefined : label + ' (empty)'}>
      {active ? renderEditor(active) : (emptyState ?? <p className="g3-editor-empty">No editor is open.</p>)}
    </div>
  </section>;
}
