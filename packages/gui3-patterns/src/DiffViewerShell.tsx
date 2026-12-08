// N12 DiffViewerShell: side-by-side or inline line diff of two text revisions with a change navigator (F7 / Shift+F7).
import { useMemo, useState, type KeyboardEvent } from 'react';
import { Button, SegmentedButton, type SegmentCommand } from '@gui3/primitives';

export type DiffLine = { readonly kind: 'same' | 'added' | 'removed'; readonly left: number | null; readonly right: number | null; readonly text: string };

/** Longest-common-subsequence line diff. Line numbers are 1-based; a removed line has right === null. */
export function diffLines(before: string, after: string): DiffLine[] {
  const a = before.split('\n'), b = after.split('\n');
  const lcs = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
  const out: DiffLine[] = [];
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { out.push({ kind: 'same', left: i + 1, right: j + 1, text: a[i] }); i++; j++; }
    else if (j < b.length && (i >= a.length || lcs[i][j + 1] >= lcs[i + 1][j])) { out.push({ kind: 'added', left: null, right: j + 1, text: b[j] }); j++; }
    else { out.push({ kind: 'removed', left: i + 1, right: null, text: a[i] }); i++; }
  }
  return out;
}

// Segment IDs are numeric and 0 (side by side) is a real choice.
const MODES = ['split', 'inline'] as const;
const MODE_CHOICES = [{ id: 0, label: 'Side by side' }, { id: 1, label: 'Inline' }] as const;

export interface DiffViewerShellProps { readonly title: string; readonly before: string; readonly after: string; readonly defaultMode?: 'inline' | 'split' }

export function DiffViewerShell({ title, before, after, defaultMode = 'split' }: DiffViewerShellProps) {
  const lines = useMemo(() => diffLines(before, after), [before, after]);
  const changes = useMemo(() => lines.map((l, at) => (l.kind === 'same' ? -1 : at)).filter(at => at >= 0), [lines]);
  const [mode, setMode] = useState<'split' | 'inline'>(defaultMode);
  const [change, setChange] = useState<number | null>(null);
  const go = (step: 1 | -1) => setChange(c => (changes.length === 0 ? null : c === null ? (step === 1 ? 0 : changes.length - 1) : (c + step + changes.length) % changes.length));
  const onKey = (event: KeyboardEvent) => { if (event.key === 'F7') { event.preventDefault(); go(event.shiftKey ? -1 : 1); } };
  const active = change === null ? null : changes[change];
  return (
    <section className="gui3-pattern-diff" data-gui3-pattern="DiffViewerShell" data-mode={mode} aria-label={`${title} diff`} onKeyDown={onKey}>
      <div role="toolbar" aria-label="Diff" className="gui3-pattern-diff__toolbar">
        <span>{title} · {changes.length} change{changes.length === 1 ? '' : 's'}</span>
        <SegmentedButton aria-label="Diff layout" value={MODES.indexOf(mode)} options={MODE_CHOICES} onCommand={(command: SegmentCommand) => setMode(MODES[command.itemId])} />
        <Button onCommand={() => go(-1)} aria-label="Previous change">Previous</Button>
        <Button onCommand={() => go(1)} aria-label="Next change">Next</Button>
      </div>
      <table className="gui3-pattern-diff__table" tabIndex={0}>
        <tbody>
          {lines.map((line, at) => (
            <tr key={at} data-kind={line.kind} aria-current={at === active ? 'true' : undefined}>
              <td className="gui3-pattern-diff__num">{line.left ?? ''}</td>
              {mode === 'split' ? <td className="gui3-pattern-diff__code">{line.kind === 'added' ? '' : line.text}</td> : null}
              <td className="gui3-pattern-diff__num">{line.right ?? ''}</td>
              <td className="gui3-pattern-diff__code">{mode === 'split' ? (line.kind === 'removed' ? '' : line.text) : `${line.kind === 'added' ? '+' : line.kind === 'removed' ? '-' : ' '} ${line.text}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
