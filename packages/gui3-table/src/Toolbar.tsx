import { memo, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { Button, Input, Popover, Select } from '@gui3/primitives';
import { Icon } from '@gui3/ux-core/icons';
import type { ToolbarProps } from './types.js';

type QueryControls<R> = Pick<ToolbarProps<R>, 'columns' | 'query' | 'setQuery'>;

function Filters<R>({ columns, query, setQuery, facets }: QueryControls<R> & Pick<ToolbarProps<R>, 'facets'>) {
  const candidates = columns.filter(column => column.kind !== 'chart');
  const [chosen, choose] = useState(() => candidates.find(column => column.facets || facets[column.id])?.id);
  const column = candidates.find(item => item.id === chosen) ?? candidates[0];
  if (!column) return <p>No filterable columns.</p>;

  const values = facets[column.id] ?? [];
  const current = query.filters[column.id] ?? '';
  const options = [...new Set([...(column.facets ?? []), ...values.map(item => item.value), ...(current ? [current] : [])])];
  const counts = new Map(values.map(item => [item.value, item.count]));
  function change(id: string, value: string) {
    const filters = { ...query.filters };
    if (value) filters[id] = value;
    else delete filters[id];
    setQuery({ filters, pageIndex: 0 });
  }

  return <div className="gt-panel-fields">
    <label>Column<Select aria-label="Filter column" value={column.id} onCommand={event => choose(event.value)}>
      {candidates.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
    </Select></label>
    <label>Value{column.facets || facets[column.id] ?
      <Select aria-label="Filter value" value={current} onCommand={event => change(column.id, event.value)}>
        <option value="">All values</option>
        {options.filter(Boolean).map(value => <option key={value} value={value}>
          {value}{counts.has(value) ? ` (${counts.get(value)})` : ''}
        </option>)}
      </Select> :
      <Input aria-label="Filter value" value={current} placeholder="Exact value" onCommand={event => change(column.id, event.value)} />}
    </label>
    {Object.entries(query.filters).length > 0 && <div className="gt-filter-rules" aria-label="Active filters">
      {Object.entries(query.filters).map(([id, value]) => {
        const label = columns.find(item => item.id === id)?.label ?? id;
        return <Button key={id} aria-label={`Remove filter ${label}: ${value}`} onCommand={() => change(id, '')}>
          {label} = {value} <span aria-hidden="true">×</span>
        </Button>;
      })}
    </div>}
  </div>;
}

function Sorts<R>({ columns, query, setQuery }: QueryControls<R>) {
  const { sorting } = query;
  const available = columns.filter(column => column.kind !== 'chart' && !sorting.some(rule => rule.id === column.id));
  const apply = (next: typeof sorting) => setQuery({ sorting: next, pageIndex: 0 });
  return <div className="gt-panel-fields">
    <label>Add sort column<Select aria-label="Add sort column" value="" disabled={!available.length}
      onCommand={event => { if (event.value) apply([...sorting, { id: event.value, desc: false }]); }}>
      <option value="">Choose a column</option>
      {available.map(column => <option key={column.id} value={column.id}>{column.label}</option>)}
    </Select></label>
    {sorting.length > 0 && <ol className="gt-sort-rules">
      {sorting.map((rule, index) => {
        const label = columns.find(column => column.id === rule.id)?.label ?? rule.id;
        return <li key={rule.id}>
          <div className="gt-sort-line"><strong>{label}</strong>
            <Select aria-label={`Sort direction for ${label}`} value={rule.desc ? 'desc' : 'asc'}
              onCommand={event => apply(sorting.map(item => item.id === rule.id ? { ...item, desc: event.value === 'desc' } : item))}>
              <option value="asc">Ascending</option><option value="desc">Descending</option>
            </Select>
          </div>
          <div className="gt-sort-line">
            {index > 0 && <Button aria-label={`Move ${label} earlier`} onCommand={() => {
              const next = [...sorting];
              next.splice(index, 1);
              next.splice(index - 1, 0, rule);
              apply(next);
            }}>Move earlier</Button>}
            <Button aria-label={`Remove sort ${label}`} onCommand={() => apply(sorting.filter(item => item.id !== rule.id))}>Remove</Button>
          </div>
        </li>;
      })}
    </ol>}
  </div>;
}

function Pins<R>({ columns, pins, onPin }: Pick<ToolbarProps<R>, 'columns' | 'pins' | 'onPin'>) {
  return <div className="gt-panel-fields"><span className="gt-panel-caption">Pin columns</span>
    {columns.map(column => <label key={column.id} className="gt-pin-row">{column.label}
      <Select aria-label={`Pin ${column.label}`} value={pins[column.id] ?? ''}
        onCommand={({ value }) => onPin(column.id, value === 'start' || value === 'end' ? value : undefined)}>
        <option value="">Unpinned</option><option value="start">Start</option><option value="end">End</option>
      </Select>
    </label>)}
  </div>;
}

interface PanelCommandProps {
  command: string;
  label: string;
  title: string;
  icon: ReactNode;
  count?: number;
  children: ReactNode;
}
function PanelCommand({ command, label, title, icon, count = 0, children }: PanelCommandProps) {
  return <Popover triggerLabel={label} label={title} className="gt-command-panel"
    renderTrigger={trigger => <Button {...trigger} data-grid-command={command} className="gt-command"
      title={count ? `${label} (${count} active)` : label}>
      {icon}<span className="gt-command-label">{label}</span>
      {count > 0 && <span aria-hidden="true" className="gt-command-count">{count}</span>}
    </Button>}>
    <div className="gt-panel-title">{title}</div>{children}
  </Popover>;
}

function toolbarKeys(event: KeyboardEvent<HTMLDivElement>) {
  const target = event.target as HTMLElement;
  if (!event.currentTarget.contains(target) || !target.closest('button[data-grid-command]')) return;
  const commands = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[data-grid-command]'));
  const index = commands.indexOf(target.closest('button')!);
  const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
  if (!step || index < 0) return;
  event.preventDefault();
  commands[(index + step + commands.length) % commands.length]?.focus();
}

function TableToolbar<R>({ label, columns, query, setQuery, facets, pins, onPin, slots, onRender }: ToolbarProps<R>) {
  const root = useRef<HTMLDivElement>(null);
  const [widthMode, setWidthMode] = useState('icons');
  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    const win = element.ownerDocument.defaultView;
    if (!win) return;
    const measure = () => {
      const width = element.clientWidth;
      setWidthMode(width <= 530 ? 'icons' : width <= 735 ? 'short' : 'full');
    };
    measure();
    const observer = new win.ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  onRender?.('toolbar');
  const filterCount = Object.keys(query.filters).length;
  return <div ref={root} className="gt-toolbar" role="toolbar" aria-label={`${label} controls`}
    data-width-mode={widthMode} onKeyDown={toolbarKeys}>
    <span className="gt-toolbar-identity" title={label}>{label}</span>
    <label className="gt-search"><Icon name="search" />
      <Input type="search" aria-label="Search rows" aria-keyshortcuts="/" data-grid-command="search" placeholder="Search"
        value={query.search} onCommand={({ value }) => setQuery({ search: value, pageIndex: 0 })} />
    </label>
    <PanelCommand command="filter" label="Filter" title="Filter rows" icon={<Icon name="filter" />} count={filterCount}>
      <Filters columns={columns} facets={facets} query={query} setQuery={setQuery} />
    </PanelCommand>
    <PanelCommand command="sort" label="Sort" title="Sort rows" icon={<Icon name="sort-precedence" />} count={query.sorting.length}>
      <Sorts columns={columns} query={query} setQuery={setQuery} />
    </PanelCommand>
    <PanelCommand command="display" label="Display" title="Column display" icon={<Icon name="settings" />}
      count={Object.values(pins).filter(Boolean).length}>
      <Pins columns={columns} pins={pins} onPin={onPin} />
    </PanelCommand>
    <PanelCommand command="more" label="More actions" title="Table actions" icon={<Icon name="ellipsis" />}>
      <div className="gt-panel-fields">
        {slots?.savedViews && <section aria-label="Saved views"><div className="gt-panel-caption">Saved views</div>{slots.savedViews}</section>}
        {slots?.toolbarActions && <section aria-label="Host actions">{slots.toolbarActions}</section>}
        <Button disabled={!filterCount && !query.sorting.length && !query.search}
          onCommand={() => setQuery({ filters: {}, search: '', sorting: [], pageIndex: 0 })}>Reset search, filters and sorting</Button>
      </div>
    </PanelCommand>
  </div>;
}

export const Toolbar = memo(TableToolbar) as typeof TableToolbar;
