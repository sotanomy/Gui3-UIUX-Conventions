// N12 FilterBarLayout: one 40 px compact toolbar above a data region. The toolbar keeps Search and every enabled query
// command on one row down to a 320 px pane; at <=735 px the collection name shortens and at <=530 px commands show glyphs.
import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Badge, Button, Input, type ChangeCommand } from '@gui3/primitives';

export interface FilterCommand { readonly id: string; readonly label: string; readonly glyph: string; readonly active?: number }
export interface FilterBarLayoutProps {
  readonly title: string;
  readonly shortTitle?: string;
  readonly query: string;
  readonly commands: readonly FilterCommand[];
  readonly onQuery: (query: string) => void;
  readonly onCommand: (id: string) => void;
  readonly children?: ReactNode;
}

export type FilterBarMode = 'wide' | 'medium' | 'narrow';
/** Pane-width mode (GUI3-LAW-004 735/530 px breakpoints), measured on the layout element. */
export function filterBarMode(width: number): FilterBarMode { return width > 735 ? 'wide' : width > 530 ? 'medium' : 'narrow'; }

/** Measured inline size of the pane (not the window); 0 before the first layout. */
export function usePaneWidth(ref: RefObject<HTMLElement | null>): number {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current, win = el?.ownerDocument.defaultView;
    if (!el || !win) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const observer = new win.ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

export function FilterBarLayout({ title, shortTitle, query, commands, onQuery, onCommand, children }: FilterBarLayoutProps) {
  const root = useRef<HTMLDivElement>(null);
  const width = usePaneWidth(root);
  const mode = filterBarMode(width || 1024);
  return (
    <div ref={root} className="gui3-pattern-filterbar" data-mode={mode} data-gui3-pattern="FilterBarLayout">
      <div role="toolbar" aria-label={`${title} query`} className="gui3-pattern-filterbar__toolbar">
        <span className="gui3-pattern-filterbar__title">{mode === 'wide' ? title : shortTitle ?? title}</span>
        <Input type="search" aria-label={`Search ${title}`} value={query} onCommand={(command: ChangeCommand) => onQuery(command.value)} className="gui3-pattern-filterbar__search" />
        {commands.map(command => (
          <Button key={command.id} aria-label={command.label} data-command={command.id} onCommand={() => onCommand(command.id)}>
            {mode === 'narrow' ? <span aria-hidden="true" data-g3i={command.glyph} /> : command.label}
            {command.active !== undefined && command.active > 0 ? <Badge>{command.active}</Badge> : null}
          </Button>
        ))}
      </div>
      <div className="gui3-pattern-filterbar__body">{children}</div>
    </div>
  );
}
