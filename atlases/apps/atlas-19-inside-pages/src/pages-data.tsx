import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { BLOCKS, REGISTERS, hex, type Register } from './data';
import { Icon, IconButton, Menu, Page, Readout, Search, Section, Segmented, Sep, Severity, Toolbar, Fact, Field } from '../../../../packages/gui3-atlas-framework/core/inside-page';

type SortKey = 'label' | 'offset' | 'width' | 'value';

export function DataTablePage() {
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'offset', dir: 1 });
  const [sel, setSel] = useState<string[]>([REGISTERS[0].id]);
  const [active, setActive] = useState(REGISTERS[0].id);
  const [radix, setRadix] = useState<'hex' | 'dec'>('hex');
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [last, setLast] = useState('');
  const prefix = useId();
  const tableRef = useRef<HTMLTableElement | null>(null);
  const rows = useMemo(() => {
    const c = [...REGISTERS];
    c.sort((a, b) => (a[sort.key] < b[sort.key] ? -1 : a[sort.key] > b[sort.key] ? 1 : 0) * sort.dir);
    return c;
  }, [sort]);
  const fmt = (v: number, w: number) => (radix === 'hex' ? hex(v, w) : v.toLocaleString('en-US'));
  const head = (key: SortKey, label: string, num?: boolean) => (
    <th scope="col" className={num ? 'ip-num' : undefined} aria-sort={sort.key === key ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
      <button type="button" onClick={() => setSort({ key, dir: sort.key === key ? ((-sort.dir) as 1 | -1) : 1 })}>
        {label}
        {sort.key === key && <Icon name={sort.dir === 1 ? 'arrow-up' : 'arrow-down'} />}
      </button>
    </th>
  );
  const openMenuAt = (x: number, y: number) => setMenu({ x, y });
  return (
    <Page label="Data table">
      <Toolbar label="Table" title="Registers">
        <Segmented label="Number format" value={radix} onChange={setRadix} options={[{ value: 'hex', label: 'Hex' }, { value: 'dec', label: 'Dec' }]} />
        <Sep />
        <IconButton icon="copy" label="Copy selected rows" shortcut="Ctrl+C" disabled={!sel.length} onClick={() => setLast(`Copied ${sel.length} rows`)} />
        <IconButton icon="export" label="Export as CSV" />
      </Toolbar>
      <div className="ip-scroll ip-grow" style={{ position: 'relative' }}>
        <table
          ref={tableRef}
          className="ip-table"
          role="grid"
          aria-label="Registers"
          aria-multiselectable="true"
          tabIndex={0}
          aria-activedescendant={`${prefix}-${active}`}
          onKeyDown={(e) => {
            const i = rows.findIndex((r) => r.id === active);
            if ((e.key === 'F10' && e.shiftKey) || e.key === 'ContextMenu') {
              e.preventDefault();
              const tr = document.getElementById(`${prefix}-${active}`)?.getBoundingClientRect();
              const box = tableRef.current?.parentElement?.getBoundingClientRect();
              if (tr && box) openMenuAt(24, tr.bottom - box.top);
              return;
            }
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
              e.preventDefault();
              setSel(rows.map((r) => r.id));
              return;
            }
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c' && sel.length) {
              e.preventDefault();
              const text = rows.filter((r) => sel.includes(r.id)).map((r) => `${r.label}\t${hex(r.offset, 16)}\t${hex(r.value, r.width)}`).join('\n');
              void navigator.clipboard?.writeText(text).catch(() => undefined);
              setLast(`Copied ${sel.length} rows`);
              return;
            }
            let n = i;
            if (e.key === 'ArrowDown') n = Math.min(rows.length - 1, i + 1);
            else if (e.key === 'ArrowUp') n = Math.max(0, i - 1);
            else if (e.key === 'Home') n = 0;
            else if (e.key === 'End') n = rows.length - 1;
            else if (e.key === ' ') {
              e.preventDefault();
              setSel(sel.includes(active) ? sel.filter((s) => s !== active) : [...sel, active]);
              return;
            } else return;
            e.preventDefault();
            setActive(rows[n].id);
            if (e.shiftKey) setSel(Array.from(new Set([...sel, rows[n].id])));
            else if (!e.ctrlKey) setSel([rows[n].id]);
          }}
        >
          <colgroup>
            <col style={{ width: '30%' }} />
            <col style={{ width: '16%' }} />
            <col style={{ width: '14%' }} />
            <col style={{ width: '20%' }} />
            <col style={{ width: '20%' }} />
          </colgroup>
          <thead>
            <tr>
              {head('label', 'Register')}
              {head('offset', 'Offset', true)}
              {head('width', 'Width', true)}
              {head('value', 'Value', true)}
              <th scope="col">Block</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.id}
                id={`${prefix}-${r.id}`}
                aria-selected={sel.includes(r.id)}
                className={r.id === active ? 'ip-active' : undefined}
                onClick={(e) => {
                  setActive(r.id);
                  if (e.ctrlKey || e.metaKey) setSel(sel.includes(r.id) ? sel.filter((s) => s !== r.id) : [...sel, r.id]);
                  else setSel([r.id]);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setActive(r.id);
                  if (!sel.includes(r.id)) setSel([r.id]);
                  const box = e.currentTarget.closest('.ip-scroll')!.getBoundingClientRect();
                  openMenuAt(e.clientX - box.left, e.clientY - box.top);
                }}
              >
                <td className="ip-mono">{r.label}</td>
                <td className="ip-num">{hex(r.offset, 16)}</td>
                <td className="ip-num">
                  {r.width}
                  <span className="ip-unit">bit</span>
                </td>
                <td className="ip-num">{fmt(r.value, r.width)}</td>
                <td>{r.block}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {menu && (
          <Menu
            label="Row actions"
            style={{ left: menu.x, top: menu.y }}
            entries={[
              { id: 'copy', label: 'Copy value', icon: 'copy', shortcut: 'Ctrl+C' },
              { id: 'reset', label: 'Restore reset value', icon: 'discard' },
              { id: 'watch', label: 'Add to watch', icon: 'eye', separatorBefore: true },
              { id: 'delete', label: 'Delete register', icon: 'trash', shortcut: 'Delete', disabled: true },
            ]}
            onRun={(id) => setLast(`${id} on ${sel.length} row${sel.length === 1 ? '' : 's'}`)}
            onClose={() => {
              setMenu(null);
              tableRef.current?.focus();
            }}
          />
        )}
      </div>
      <Readout label="Table readout" items={[['Rows', String(rows.length)], ['Selected', String(sel.length)], ['Sort', `${sort.key} ${sort.dir === 1 ? 'ascending' : 'descending'}`], ['Last action', last || 'None']]} />
    </Page>
  );
}

interface TNode {
  id: string;
  label: string;
  icon: string;
  children?: TNode[];
}

const TREE: TNode[] = BLOCKS.map((b) => ({
  id: b,
  label: b.toUpperCase(),
  icon: 'symbol-namespace',
  children: REGISTERS.filter((r) => r.block === b).map((r) => ({ id: r.id, label: r.label, icon: 'symbol-field' })),
}));

export function TreePage() {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ pcie: true, ddr: true });
  const [active, setActive] = useState('pcie');
  const prefix = useId();
  const visible: { node: TNode; level: number; parent?: string }[] = [];
  const walk = (list: TNode[], level: number, parent?: string) =>
    list.forEach((n) => {
      visible.push({ node: n, level, parent });
      if (n.children && expanded[n.id]) walk(n.children, level + 1, n.id);
    });
  walk(TREE, 1);
  const i = visible.findIndex((v) => v.node.id === active);
  const render = (list: TNode[], level: number): React.ReactNode =>
    list.map((n) => (
      <li
        key={n.id}
        id={`${prefix}-${n.id}`}
        role="treeitem"
        aria-level={level}
        aria-expanded={n.children ? !!expanded[n.id] : undefined}
        aria-selected={n.id === active}
        className={`ip-treeitem${n.id === active ? ' ip-active' : ''}`}
      >
        <div
          className="ip-treerow"
          style={{ paddingLeft: `calc(var(--ip-layout-space-4) + (${level - 1} * var(--ip-layout-indent-size)))` }}
          onClick={() => {
            setActive(n.id);
            if (n.children) setExpanded({ ...expanded, [n.id]: !expanded[n.id] });
          }}
        >
          <span className="ip-twisty">{n.children && <Icon name={expanded[n.id] ? 'chevron-down' : 'chevron-right'} />}</span>
          <Icon name={n.icon} />
          <span className="ip-mono">{n.label}</span>
          {n.children && <span className="ip-muted ip-small">{n.children.length}</span>}
        </div>
        {n.children && expanded[n.id] && <ul role="group">{render(n.children, level + 1)}</ul>}
      </li>
    ));
  return (
    <Page label="Tree outline">
      <Toolbar label="Outline" title="Outline">
        <IconButton icon="expand-all" label="Expand all" onClick={() => setExpanded(Object.fromEntries(BLOCKS.map((b) => [b, true])))} />
        <IconButton
          icon="collapse-all"
          label="Collapse all"
          onClick={() => {
            setExpanded({});
            const holds = (n: TNode): boolean => n.id === active || !!n.children?.some(holds);
            const root = TREE.find(holds);
            if (root) setActive(root.id);
          }}
        />
      </Toolbar>
      <ul
        className="ip-tree ip-scroll ip-grow"
        role="tree"
        aria-label="Register outline"
        tabIndex={0}
        aria-activedescendant={`${prefix}-${active}`}
        onKeyDown={(e) => {
          const cur = visible[i];
          if (!cur) {
            if (visible.length) setActive(visible[0].node.id);
            return;
          }
          const hasKids = !!cur.node.children;
          if (e.key === 'ArrowDown') setActive(visible[Math.min(visible.length - 1, i + 1)].node.id);
          else if (e.key === 'ArrowUp') setActive(visible[Math.max(0, i - 1)].node.id);
          else if (e.key === 'Home') setActive(visible[0].node.id);
          else if (e.key === 'End') setActive(visible[visible.length - 1].node.id);
          else if (e.key === 'ArrowRight') {
            if (hasKids && !expanded[cur.node.id]) setExpanded({ ...expanded, [cur.node.id]: true });
            else if (hasKids) setActive(cur.node.children![0].id);
          } else if (e.key === 'ArrowLeft') {
            if (hasKids && expanded[cur.node.id]) setExpanded({ ...expanded, [cur.node.id]: false });
            else if (cur.parent) setActive(cur.parent);
          } else if (e.key === '*') {
            setExpanded(Object.fromEntries(BLOCKS.map((b) => [b, true])));
          } else return;
          e.preventDefault();
        }}
      >
        {render(TREE, 1)}
      </ul>
      <Readout label="Tree readout" items={[['Visible rows', String(visible.length)], ['Focused', visible[i]?.node.label ?? ''], ['Keys', 'Arrows, Home, End, *']]} />
    </Page>
  );
}

interface Layer {
  id: string;
  label: string;
  visible: boolean;
}

export function ReorderListPage() {
  const [items, setItems] = useState<Layer[]>([
    { id: 'l1', label: 'Annotations', visible: true },
    { id: 'l2', label: 'Probe points', visible: true },
    { id: 'l3', label: 'Power grid', visible: false },
    { id: 'l4', label: 'Clock tree', visible: true },
    { id: 'l5', label: 'Floorplan', visible: true },
  ]);
  const [active, setActive] = useState('l1');
  const [renaming, setRenaming] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [said, setSaid] = useState('');
  const [undo, setUndo] = useState<{ items: Layer[]; active: string; label: string } | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const ending = useRef(false);
  const prefix = useId();
  const i = items.findIndex((x) => x.id === active);
  useEffect(() => {
    if (renaming) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [renaming]);
  const move = (d: number) => {
    const j = i + d;
    if (i < 0 || j < 0 || j >= items.length) return;
    const c = [...items];
    [c[i], c[j]] = [c[j], c[i]];
    setItems(c);
    setSaid(`${c[j].label} moved to position ${j + 1} of ${c.length}.`);
  };
  const remove = () => {
    if (i < 0) return;
    const gone = items[i];
    const c = items.filter((x) => x.id !== active);
    setUndo({ items, active, label: gone.label });
    setItems(c);
    setActive(c[Math.min(i, c.length - 1)]?.id ?? '');
    setSaid(`${gone.label} deleted. Ctrl+Z restores it.`);
  };
  const restore = () => {
    if (!undo) return;
    setItems(undo.items);
    setActive(undo.active);
    setSaid(`${undo.label} restored.`);
    setUndo(null);
  };
  const toggleShown = (id = active) => setItems((all) => all.map((x) => (x.id === id ? { ...x, visible: !x.visible } : x)));
  const add = () => {
    const id = `l${Date.now()}`;
    setItems([{ id, label: 'New layer', visible: true }, ...items]);
    setActive(id);
    ending.current = false;
    setDraft('New layer');
    setRenaming(id);
  };
  const startRename = () => {
    const it = items[i];
    if (!it) return;
    ending.current = false;
    setDraft(it.label);
    setRenaming(it.id);
  };
  const endRename = (keep: boolean) => {
    if (ending.current) return;
    ending.current = true;
    if (keep && draft.trim()) setItems((all) => all.map((x) => (x.id === renaming ? { ...x, label: draft.trim() } : x)));
    setRenaming(null);
    window.setTimeout(() => listRef.current?.focus(), 0);
  };
  return (
    <Page label="Reorderable list">
      <Toolbar label="Layers" title="Layers">
        <IconButton icon="add" label="Add layer" shortcut="Insert" onClick={add} />
        <IconButton icon={items[i]?.visible === false ? 'eye-closed' : 'eye'} label={items[i]?.visible === false ? 'Show layer' : 'Hide layer'} shortcut="Space" disabled={i < 0} onClick={() => toggleShown()} />
        <IconButton icon="arrow-up" label="Move up" shortcut="Ctrl+]" disabled={i <= 0} onClick={() => move(-1)} />
        <IconButton icon="arrow-down" label="Move down" shortcut="Ctrl+[" disabled={i < 0 || i >= items.length - 1} onClick={() => move(1)} />
        <IconButton icon="edit" label="Rename" shortcut="F2" disabled={i < 0} onClick={startRename} />
        <IconButton icon="trash" label="Delete layer" shortcut="Delete" disabled={i < 0} onClick={remove} />
        <IconButton icon="discard" label="Undo delete" shortcut="Ctrl+Z" disabled={!undo} onClick={restore} />
      </Toolbar>
      <div style={{ position: 'relative' }} className="ip-grow ip-col">
        <ul
          ref={listRef}
          className="ip-list ip-scroll ip-grow"
          role="listbox"
          aria-label="Layers, top first"
          tabIndex={0}
          aria-activedescendant={active && !renaming ? `${prefix}-${active}` : undefined}
          onKeyDown={(e) => {
            if (renaming || e.nativeEvent.isComposing) return;
            const ctrl = e.ctrlKey || e.metaKey;
            if (ctrl && e.key === ']') move(-1);
            else if (ctrl && e.key === '[') move(1);
            else if (e.key === 'Insert') add();
            else if (ctrl && e.key.toLowerCase() === 'z') restore();
            else if (e.key === 'F2') startRename();
            else if (e.key === 'Delete') remove();
            else if (e.key === ' ') toggleShown();
            else if ((e.key === 'F10' && e.shiftKey) || e.key === 'ContextMenu') setMenu({ x: 24, y: (i + 1) * 22 });
            else if (e.key === 'ArrowDown') setActive(items[Math.min(items.length - 1, i + 1)].id);
            else if (e.key === 'ArrowUp') setActive(items[Math.max(0, i - 1)].id);
            else if (e.key === 'Home' && items.length) setActive(items[0].id);
            else if (e.key === 'End' && items.length) setActive(items[items.length - 1].id);
            else return;
            e.preventDefault();
          }}
        >
          {items.map((x) => (
            <li
              key={x.id}
              id={`${prefix}-${x.id}`}
              role="option"
              aria-selected={x.id === active}
              className={x.id === active ? 'ip-active' : undefined}
              onClick={() => setActive(x.id)}
              onDoubleClick={startRename}
              onContextMenu={(e) => {
                e.preventDefault();
                setActive(x.id);
                const box = e.currentTarget.parentElement!.getBoundingClientRect();
                setMenu({ x: e.clientX - box.left, y: e.clientY - box.top });
              }}
            >
              <Icon name="grabber" />
              <span
                aria-hidden="true"
                className="ip-eye"
                onClick={(e) => {
                  e.stopPropagation();
                  setActive(x.id);
                  toggleShown(x.id);
                }}
              >
                <Icon name={x.visible ? 'eye' : 'eye-closed'} />
              </span>
              {renaming === x.id ? (
                <input
                  ref={inputRef}
                  className="ip-input ip-grow"
                  aria-label={`Rename ${x.label}`}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => {
                    e.stopPropagation();
                    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                    if (e.key === 'Enter') endRename(true);
                    else if (e.key === 'Escape') endRename(false);
                  }}
                  onBlur={() => endRename(true)}
                />
              ) : (
                <span className="ip-grow ip-ellipsis" style={{ opacity: x.visible ? 1 : 0.6 }}>{x.label}</span>
              )}
              <span className="ip-sr">{x.visible ? 'shown' : 'hidden'}</span>
            </li>
          ))}
        </ul>
        {menu && (
          <Menu
            label="Layer actions"
            style={{ left: menu.x, top: menu.y }}
            entries={[
              { id: 'rename', label: 'Rename', shortcut: 'F2', icon: 'edit' },
              { id: 'shown', label: items[i]?.visible === false ? 'Show layer' : 'Hide layer', shortcut: 'Space' },
              { id: 'up', label: 'Move up', shortcut: 'Ctrl+]', disabled: i <= 0 },
              { id: 'down', label: 'Move down', shortcut: 'Ctrl+[', disabled: i >= items.length - 1 },
              { id: 'delete', label: 'Delete', shortcut: 'Delete', icon: 'trash', separatorBefore: true },
            ]}
            onRun={(id) => (id === 'rename' ? startRename() : id === 'shown' ? toggleShown() : id === 'up' ? move(-1) : id === 'down' ? move(1) : remove())}
            onClose={() => {
              setMenu(null);
              if (!renaming) listRef.current?.focus();
            }}
          />
        )}
      </div>
      <div className="ip-sr-only" role="status">{said}</div>
      <Readout label="Layer readout" items={[['Layers', String(items.length)], ['Order', items.map((x) => x.label).join(' > ')]]} />
    </Page>
  );
}

export function PropertyGridPage() {
  const reg = REGISTERS[4];
  const [vals, setVals] = useState({ tRCD: 12, tRP: 10, tRAS: 24, burst: 'BL8', ecc: true, mode: 'Auto' });
  const [q, setQ] = useState('');
  const show = (name: string) => name.toLowerCase().includes(q.toLowerCase());
  return (
    <Page label="Property grid">
      <Toolbar label="Properties" title={reg.label}>
        <Search label="Filter properties" value={q} onChange={setQ} />
        <IconButton icon="discard" label="Restore defaults" onClick={() => setVals({ tRCD: 12, tRP: 10, tRAS: 22, burst: 'BL8', ecc: true, mode: 'Auto' })} />
      </Toolbar>
      <div className="ip-scroll ip-grow" style={{ maxWidth: 520 }}>
        <Section title="Timing">
          {(['tRCD', 'tRP', 'tRAS'] as const).filter(show).map((k) => (
            <Field key={k} label={k}>
              {(id) => (
                <span className="ip-row" style={{ gap: 'var(--ip-layout-space-2)' }}>
                  <input id={id} className="ip-input ip-num" style={{ width: 72 }} inputMode="numeric" value={vals[k]} onChange={(e) => setVals({ ...vals, [k]: Number(e.target.value) || 0 })} />
                  <span className="ip-unit">cycles</span>
                </span>
              )}
            </Field>
          ))}
        </Section>
        <Section title="Behavior">
          {show('Burst length') && (
            <Field label="Burst length">
              {(id) => (
                <select id={id} className="ip-select" value={vals.burst} onChange={(e) => setVals({ ...vals, burst: e.target.value })}>
                  <option>BL4</option>
                  <option>BL8</option>
                  <option>BL16</option>
                </select>
              )}
            </Field>
          )}
          {show('ECC') && (
            <Field label="ECC">
              {(id) => (
                <span className="ip-row">
                  <input id={id} type="checkbox" checked={vals.ecc} onChange={(e) => setVals({ ...vals, ecc: e.target.checked })} />
                  <span className="ip-muted ip-small">{vals.ecc ? 'Correcting single-bit errors' : 'Off'}</span>
                </span>
              )}
            </Field>
          )}
          {show('Refresh mode') && (
            <div className="ip-field">
              <span className="ip-label" id="ip-refresh-label">Refresh mode</span>
              <span role="group" aria-labelledby="ip-refresh-label">
                <Segmented label="Refresh mode" value={vals.mode} onChange={(v) => setVals({ ...vals, mode: v })} options={[{ value: 'Auto', label: 'Auto' }, { value: 'Self', label: 'Self' }, { value: 'Off', label: 'Off' }]} />
              </span>
            </div>
          )}
        </Section>
        <Section title="Read only">
          <Fact label="Offset" value={hex(reg.offset, 16)} />
          <Fact label="Encoded" value={hex(((vals.tRCD & 0xff) << 24) | ((vals.tRP & 0xff) << 16) | ((vals.tRAS & 0xff) << 8), 32)} />
        </Section>
      </div>
    </Page>
  );
}

interface LogLine {
  n: number;
  t: string;
  sev: 'info' | 'warning' | 'error';
  msg: string;
}

const MESSAGES: Omit<LogLine, 'n' | 't'>[] = [
  { sev: 'info', msg: 'pcie: link trained at 16 GT/s x4' },
  { sev: 'info', msg: 'ddr: refresh window 7.8 µs' },
  { sev: 'warning', msg: 'pmu: die temperature 70.9 °C, above 70 °C' },
  { sev: 'info', msg: 'clk: PLL locked after 212 µs' },
  { sev: 'error', msg: 'ddr: ECC corrected single-bit error at 0x3F20_0040' },
  { sev: 'info', msg: 'pcie: replay timer reset' },
];

export function LiveLogPage() {
  const [lines, setLines] = useState<LogLine[]>(() =>
    Array.from({ length: 24 }, (_, n) => ({ n, t: `10:00:${String(n).padStart(2, '0')}.000`, ...MESSAGES[n % MESSAGES.length] }))
  );
  const [follow, setFollow] = useState(true);
  const [paused, setPaused] = useState(false);
  const [level, setLevel] = useState<'all' | 'warning' | 'error'>('all');
  const box = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => {
      setLines((l) => {
        const n = l.length ? l[l.length - 1].n + 1 : 0;
        const d = new Date(Date.UTC(2026, 0, 1, 10, 0, n));
        return [...l.slice(-499), { n, t: `${d.toISOString().slice(11, 19)}.000`, ...MESSAGES[n % MESSAGES.length] }];
      });
    }, 900);
    return () => window.clearInterval(t);
  }, [paused]);
  useEffect(() => {
    if (follow && box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [lines, follow]);
  const shown = lines.filter((l) => level === 'all' || (level === 'warning' ? l.sev !== 'info' : l.sev === 'error'));
  return (
    <Page label="Live log">
      <Toolbar label="Log" title="Output">
        <Segmented label="Minimum severity" value={level} onChange={setLevel} options={[{ value: 'all', label: 'All' }, { value: 'warning', label: 'Warnings' }, { value: 'error', label: 'Errors' }]} />
        <Sep />
        <IconButton icon={paused ? 'debug-continue' : 'debug-pause'} label={paused ? 'Resume capture' : 'Pause capture'} pressed={paused} onClick={() => setPaused(!paused)} />
        <IconButton icon="arrow-down" label="Follow new lines" pressed={follow} onClick={() => setFollow(!follow)} />
        <IconButton icon="clear-all" label="Clear output" onClick={() => setLines([])} />
      </Toolbar>
      <div
        ref={box}
        className="ip-scroll ip-grow"
        tabIndex={0}
        role="log"
        aria-label="Output lines"
        aria-live="off"
        onScroll={(e) => {
          const el = e.currentTarget;
          const atEnd = el.scrollHeight - el.scrollTop - el.clientHeight < 4;
          if (!atEnd && follow) setFollow(false);
        }}
      >
        <table className="ip-table">
          <colgroup>
            <col style={{ width: 110 }} />
            <col style={{ width: 96 }} />
            <col />
          </colgroup>
          <tbody>
            {shown.map((l) => (
              <tr key={l.n}>
                <td className="ip-mono ip-muted">{l.t}</td>
                <td><Severity sev={l.sev} /></td>
                <td className="ip-mono">{l.msg}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout label="Log readout" items={[['Lines', String(lines.length)], ['Shown', String(shown.length)], ['Capture', paused ? 'Paused' : 'Running'], ['Follow', follow ? 'On' : 'Off, scrolled back']]} />
    </Page>
  );
}

