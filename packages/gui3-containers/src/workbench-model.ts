// Pure, DOM-free mechanics for the Tier-1 Core Workbench containers. Every identifier may be a
// number including 0 (ID 0 safety): presence is tested with `!= null` and equality with `===`.

export type WorkbenchId = string | number;

/** Stable React key and DOM suffix that keeps `0` and `'0'` distinct. */
export function idKey(id: WorkbenchId) {
  return typeof id + ':' + id;
}

export function sameId(a: WorkbenchId | null | undefined, b: WorkbenchId | null | undefined) {
  return a != null && b != null && a === b;
}

/** Responsive workbench layouts at the 320 / 960 / 1440 CSS px review widths. */
export type ShellLayout = 'compact' | 'medium' | 'wide';
export const SHELL_BREAKPOINTS = Object.freeze({medium: 600, wide: 1200});

export function shellLayout(width: number): ShellLayout {
  if (width >= SHELL_BREAKPOINTS.wide) return 'wide';
  if (width >= SHELL_BREAKPOINTS.medium) return 'medium';
  return 'compact';
}

/** Which optional parts the shell keeps docked at a layout. Compact hosts open sidebars as overlays. */
export function shellParts(layout: ShellLayout, requested: {primary: boolean; secondary: boolean; panel: boolean}) {
  return {
    primary: requested.primary && layout !== 'compact',
    secondary: requested.secondary && layout === 'wide',
    panel: requested.panel,
    activityLabels: layout === 'compact' ? 'hidden' as const : 'tooltip' as const,
  };
}

/** Next enabled index for roving focus. Returns -1 when nothing is enabled. */
export function rovingIndex(key: string, current: number, disabled: readonly boolean[], loop = true): number {
  const count = disabled.length;
  const enabled = disabled.map((off, index) => off ? -1 : index).filter(index => index >= 0);
  if (!enabled.length) return -1;
  if (key === 'Home') return enabled[0];
  if (key === 'End') return enabled[enabled.length - 1];
  const step = key === 'ArrowDown' || key === 'ArrowRight' ? 1 : key === 'ArrowUp' || key === 'ArrowLeft' ? -1 : 0;
  if (!step) return current;
  for (let offset = 1; offset <= count; offset++) {
    let next = current + step * offset;
    if (!loop && (next < 0 || next >= count)) return current;
    next = (next % count + count) % count;
    if (!disabled[next]) return next;
  }
  return current;
}

/** Typeahead: the first enabled label after `from` that starts with the buffered text. */
export function typeaheadIndex(labels: readonly string[], disabled: readonly boolean[], buffer: string, from: number) {
  const text = buffer.toLocaleLowerCase();
  if (!text) return -1;
  for (let offset = 1; offset <= labels.length; offset++) {
    const index = (from + offset) % labels.length;
    if (!disabled[index] && labels[index].toLocaleLowerCase().startsWith(text)) return index;
  }
  return -1;
}

/** Editor group tab model: open, close (with neighbour activation), pin and dirty markers. */
export interface EditorTab {
  readonly id: WorkbenchId;
  readonly label: string;
  readonly dirty?: boolean;
  readonly pinned?: boolean;
  readonly description?: string;
}

/** Pinned tabs first, each partition in its original order. */
export function orderTabs<T extends EditorTab>(tabs: readonly T[]): T[] {
  return [...tabs.filter(tab => tab.pinned), ...tabs.filter(tab => !tab.pinned)];
}

/** The tab to activate after closing `closed`: the right neighbour, else the left, else none. */
export function nextActiveAfterClose(tabs: readonly EditorTab[], active: WorkbenchId | null | undefined, closed: WorkbenchId) {
  const ordered = orderTabs(tabs);
  if (!sameId(active, closed)) return active ?? null;
  const index = ordered.findIndex(tab => tab.id === closed);
  const remaining = ordered.filter(tab => tab.id !== closed);
  if (!remaining.length) return null;
  return remaining[Math.min(index, remaining.length - 1)].id;
}

/** QuickPick filtering with labels, descriptions and keywords; every whitespace term must match. */
export interface QuickPickItem {
  readonly id: WorkbenchId;
  readonly label: string;
  readonly description?: string;
  readonly detail?: string;
  readonly keywords?: readonly string[];
  readonly disabled?: boolean;
}

export function filterQuickPick<T extends QuickPickItem>(items: readonly T[], query: string): T[] {
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [...items];
  return items.filter(item => {
    const text = [item.label, item.description ?? '', item.detail ?? '', ...(item.keywords ?? [])].join(' ').toLocaleLowerCase();
    return terms.every(term => text.includes(term));
  });
}

export function toggleSelection(selection: readonly WorkbenchId[], id: WorkbenchId, multi: boolean): WorkbenchId[] {
  if (!multi) return [id];
  return selection.some(item => item === id) ? selection.filter(item => item !== id) : [...selection, id];
}

/** Status bar severity resolution: the most severe item state wins the bar's tone. */
export type StatusTone = 'default' | 'progress' | 'warning' | 'error';
const severity: Record<StatusTone, number> = {default: 0, progress: 1, warning: 2, error: 3};
export function statusTone(tones: readonly (StatusTone | undefined)[]): StatusTone {
  return tones.reduce<StatusTone>((worst, tone) => tone && severity[tone] > severity[worst] ? tone : worst, 'default');
}

/** Activity bar overflow: how many items fit before an overflow button takes the last slot. */
export function activityCapacity(available: number, itemSize: number, count: number) {
  if (itemSize <= 0) return count;
  const slots = Math.max(0, Math.floor(available / itemSize));
  return count <= slots ? count : Math.max(0, slots - 1);
}
