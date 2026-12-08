// N12 LogStreamViewer: a bounded, virtual-free log tail with severity filter, follow mode and a level+text row contract.
// Severity always pairs a glyph with a visible word (never colour alone); entry 0 is a real entry.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Input, ToggleButton, type ChangeCommand } from '@gui3/primitives';

export type LogLevel = 'trace' | 'info' | 'warning' | 'error';
export interface LogEntry { readonly id: number; readonly time: number; readonly level: LogLevel; readonly source: string; readonly text: string }
const GLYPH: Record<LogLevel, string> = { trace: 'debug-stackframe-dot', info: 'info', warning: 'warning', error: 'error' };
const RANK: Record<LogLevel, number> = { trace: 0, info: 1, warning: 2, error: 3 };

/** Entries at or above `minLevel` whose text or source contains `query` (case-insensitive); keeps the last `limit`. */
export function filterLog(entries: readonly LogEntry[], minLevel: LogLevel, query: string, limit = 5000): LogEntry[] {
  const q = query.trim().toLowerCase();
  const out = entries.filter(e => RANK[e.level] >= RANK[minLevel] && (!q || e.text.toLowerCase().includes(q) || e.source.toLowerCase().includes(q)));
  return out.length > limit ? out.slice(out.length - limit) : out;
}

export function formatLogTime(ms: number): string {
  const d = new Date(ms);
  return [d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()].map(n => String(n).padStart(2, '0')).join(':') + '.' + String(d.getUTCMilliseconds()).padStart(3, '0');
}

export interface LogStreamViewerProps { readonly title: string; readonly entries: readonly LogEntry[]; readonly limit?: number; readonly onClear?: () => void }

export function LogStreamViewer({ title, entries, limit = 5000, onClear }: LogStreamViewerProps) {
  const [level, setLevel] = useState<LogLevel>('trace');
  const [query, setQuery] = useState('');
  const [follow, setFollow] = useState(true);
  const list = useRef<HTMLOListElement>(null);
  const shown = useMemo(() => filterLog(entries, level, query, limit), [entries, level, query, limit]);
  useEffect(() => { if (follow && list.current) list.current.scrollTop = list.current.scrollHeight; }, [shown, follow]);
  return (
    <section className="gui3-pattern-log" data-gui3-pattern="LogStreamViewer" aria-label={title}>
      <div role="toolbar" aria-label={`${title} filters`} className="gui3-pattern-log__toolbar">
        <Input type="search" aria-label="Filter log" value={query} onCommand={(command: ChangeCommand) => setQuery(command.value)} />
        {(['trace', 'info', 'warning', 'error'] as const).map(l => (
          <ToggleButton key={l} aria-label={`Minimum level ${l}`} pressed={level === l} onCommand={() => setLevel(l)}>{l}</ToggleButton>
        ))}
        <ToggleButton aria-label="Follow tail" pressed={follow} onCommand={() => setFollow(f => !f)}>Follow</ToggleButton>
        {onClear ? <Button onCommand={onClear}>Clear</Button> : null}
        <span role="status" className="gui3-pattern-log__count">{shown.length} of {entries.length}</span>
      </div>
      <ol ref={list} className="gui3-pattern-log__list" tabIndex={0} aria-label={`${title} entries`}>
        {shown.map(entry => (
          <li key={entry.id} data-level={entry.level} data-entry-id={entry.id}>
            <time>{formatLogTime(entry.time)}</time>
            <span className="gui3-pattern-log__level"><span aria-hidden="true" data-g3i={GLYPH[entry.level]} /> {entry.level}</span>
            <span className="gui3-pattern-log__source">{entry.source}</span>
            <span className="gui3-pattern-log__text">{entry.text}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
