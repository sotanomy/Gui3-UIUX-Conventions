import React, { useId, useMemo, useState } from 'react';
import { REGISTERS, hex, type Register } from './data';
import { Fact, Field, Icon, IconButton, Page, Readout, Search, Section, Segmented, Sep, Splitter, Toolbar } from '../../../../packages/gui3-atlas-framework/core/inside-page';

function RegisterTable(props: {
  rows: readonly Register[];
  selected: string;
  onSelect: (id: string) => void;
  label: string;
}) {
  const active = props.rows.findIndex((r) => r.id === props.selected);
  const prefix = useId();
  return (
    <div className="ip-scroll ip-grow" tabIndex={-1}>
      <table
        className="ip-table"
        role="grid"
        aria-label={props.label}
        tabIndex={0}
        aria-activedescendant={active >= 0 ? `${prefix}-${props.rows[active].id}` : undefined}
        onKeyDown={(e) => {
          let n = active;
          if (e.key === 'ArrowDown') n = Math.min(props.rows.length - 1, active + 1);
          else if (e.key === 'ArrowUp') n = Math.max(0, active - 1);
          else if (e.key === 'Home') n = 0;
          else if (e.key === 'End') n = props.rows.length - 1;
          else return;
          e.preventDefault();
          if (props.rows[n]) props.onSelect(props.rows[n].id);
        }}
      >
        <colgroup>
          <col style={{ width: '34%' }} />
          <col style={{ width: '18%' }} />
          <col style={{ width: '12%' }} />
          <col style={{ width: '36%' }} />
        </colgroup>
        <thead>
          <tr>
            <th scope="col">Register</th>
            <th scope="col" className="ip-num">Offset</th>
            <th scope="col">Access</th>
            <th scope="col" className="ip-num">Value</th>
          </tr>
        </thead>
        <tbody>
          {props.rows.map((r) => (
            <tr
              key={r.id}
              id={`${prefix}-${r.id}`}
              aria-selected={r.id === props.selected}
              className={r.id === props.selected ? 'ip-active' : undefined}
              onClick={() => props.onSelect(r.id)}
            >
              <td className="ip-mono">{r.label}</td>
              <td className="ip-num">{hex(r.offset, 16)}</td>
              <td>{r.access}</td>
              <td className="ip-num">{hex(r.value, r.width)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RegisterInspector(props: { reg?: Register }) {
  const r = props.reg;
  if (!r) return <div className="ip-empty"><p>Select a register to inspect it.</p></div>;
  return (
    <div className="ip-scroll" style={{ height: '100%' }}>
      <Section title="Register">
        <Fact label="Name" value={r.label} />
        <Fact label="Block" value={r.block} />
        <Fact label="Offset" value={hex(r.offset, 16)} />
        <Fact label="Width" value={r.width} unit="bits" />
        <Fact label="Access" value={r.access} />
      </Section>
      <Section title="Value">
        <Fact label="Reset" value={hex(r.reset, r.width)} />
        <Fact label="Current" value={hex(r.value, r.width)} />
        <Fact label="Changed" value={r.reset === r.value ? 'No' : 'Yes'} />
      </Section>
      <Section title="Description">
        <span>{r.note}</span>
      </Section>
    </div>
  );
}

export function AnatomyPage() {
  const [query, setQuery] = useState('');
  const [filterOn, setFilterOn] = useState(false);
  const [sel, setSel] = useState(REGISTERS[0].id);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [width, setWidth] = useState(280);
  const rows = useMemo(
    () =>
      REGISTERS.filter((r) => r.label.toLowerCase().includes(query.toLowerCase())).filter((r) => !filterOn || r.reset !== r.value),
    [query, filterOn]
  );
  return (
    <Page label="Page anatomy">
      <Toolbar
        label="Register map"
        title="Register map"
        trailing={
          <span className="ip-tgroup">
            <IconButton icon="layout-sidebar-right" label="Toggle inspector" pressed={inspectorOpen} onClick={() => setInspectorOpen(!inspectorOpen)} />
            <IconButton icon="ellipsis" label="More actions" />
          </span>
        }
      >
        <Search label="Filter registers" value={query} onChange={setQuery} />
        <span className="ip-tgroup">
          <IconButton icon="filter" label="Only changed registers" pressed={filterOn} onClick={() => setFilterOn(!filterOn)} />
          <IconButton icon="refresh" label="Read values again" />
        </span>
      </Toolbar>
      <div className="ip-row ip-grow" style={{ alignItems: 'stretch', gap: 0 }}>
        <div className="ip-col ip-grow">
          <RegisterTable rows={rows} selected={sel} onSelect={setSel} label="Registers" />
        </div>
        {inspectorOpen && (
          <>
            <Splitter label="Inspector width" value={width} min={200} max={480} invert onChange={setWidth} />
            <aside className="ip-col" style={{ flex: `0 0 ${width}px`, borderLeft: 0 }} aria-label="Inspector">
              <div className="ip-pane-head">Inspector</div>
              <RegisterInspector reg={REGISTERS.find((r) => r.id === sel)} />
            </aside>
          </>
        )}
      </div>
      <Readout label="Register map readout" items={[['Rows', `${rows.length} of ${REGISTERS.length}`], ['Selected', REGISTERS.find((r) => r.id === sel)?.label ?? 'None'], ['Inspector', `${width} px`]]} />
    </Page>
  );
}

export function MasterDetailPage() {
  const [sel, setSel] = useState<string>('');
  const [width, setWidth] = useState(240);
  const [block, setBlock] = useState<string>('all');
  const rows = REGISTERS.filter((r) => block === 'all' || r.block === block);
  const reg = REGISTERS.find((r) => r.id === sel);
  return (
    <Page label="Master and detail">
      <Toolbar label="Master and detail" title="Registers by block">
        <Segmented
          label="Block"
          value={block}
          onChange={(v) => {
            setBlock(v);
            setSel('');
          }}
          options={[
            { value: 'all', label: 'All' },
            { value: 'pcie', label: 'PCIe' },
            { value: 'ddr', label: 'DDR' },
            { value: 'clk', label: 'Clock' },
            { value: 'pmu', label: 'Power' },
          ]}
        />
      </Toolbar>
      <div className="ip-row ip-grow" style={{ alignItems: 'stretch', gap: 0 }}>
        <div className="ip-col" style={{ flex: `0 0 ${width}px` }}>
          <ul
            className="ip-list ip-scroll ip-grow"
            role="listbox"
            aria-label="Registers"
            tabIndex={0}
            aria-activedescendant={sel ? `md-${sel}` : undefined}
            onKeyDown={(e) => {
              const i = rows.findIndex((r) => r.id === sel);
              const n = e.key === 'ArrowDown' ? Math.min(rows.length - 1, i + 1) : e.key === 'ArrowUp' ? Math.max(0, i - 1) : -2;
              if (n === -2) return;
              e.preventDefault();
              setSel(rows[n].id);
            }}
          >
            {rows.map((r) => (
              <li key={r.id} id={`md-${r.id}`} role="option" aria-selected={r.id === sel} className={r.id === sel ? 'ip-active' : undefined} onClick={() => setSel(r.id)}>
                <Icon name="symbol-field" />
                <span className="ip-mono ip-grow ip-ellipsis">{r.label}</span>
                <span className="ip-muted ip-small">{r.block}</span>
              </li>
            ))}
          </ul>
        </div>
        <Splitter label="List width" value={width} min={160} max={400} onChange={setWidth} />
        <div className="ip-col ip-grow">
          {reg ? (
            <RegisterInspector reg={reg} />
          ) : (
            <div className="ip-empty ip-grow">
              <Icon name="list-selection" />
              <p>No register selected. Pick one from the list, or press Down Arrow in the list to start at the first one.</p>
            </div>
          )}
        </div>
      </div>
      <Readout label="Master and detail readout" items={[['Shown', String(rows.length)], ['List', `${width} px`]]} />
    </Page>
  );
}

export function SplitEditorPage() {
  const [left, setLeft] = useState('');
  const [right, setRight] = useState('');
  const [share, setShare] = useState(50);
  const [selA, setSelA] = useState(REGISTERS[0].id);
  const [selB, setSelB] = useState(REGISTERS[4].id);
  const filtered = (q: string) => REGISTERS.filter((r) => r.label.toLowerCase().includes(q.toLowerCase()));
  const pane = (name: string, q: string, setQ: (v: string) => void, sel: string, setSel: (v: string) => void) => (
    <div className="ip-col" style={{ minWidth: 0, flex: 1 }}>
      <Toolbar label={`${name} pane`}>
        <Search label={`Filter ${name.toLowerCase()} pane`} value={q} onChange={setQ} width="100%" />
        <IconButton icon="ellipsis" label={`More ${name.toLowerCase()} pane actions`} />
      </Toolbar>
      <RegisterTable rows={filtered(q)} selected={sel} onSelect={setSel} label={`${name} registers`} />
    </div>
  );
  return (
    <Page label="Split editor">
      <div className="ip-row ip-grow" style={{ alignItems: 'stretch', gap: 0 }}>
        <div className="ip-col" style={{ flex: `0 0 ${share}%`, minWidth: 0 }}>{pane('Left', left, setLeft, selA, setSelA)}</div>
        <Splitter label="Split position" value={share} min={20} max={80} onChange={setShare} />
        <div className="ip-col ip-grow">{pane('Right', right, setRight, selB, setSelB)}</div>
      </div>
      <Readout label="Split readout" items={[['Left', `${share}%`], ['Left selection', REGISTERS.find((r) => r.id === selA)?.label ?? ''], ['Right selection', REGISTERS.find((r) => r.id === selB)?.label ?? '']]} />
    </Page>
  );
}

type Tool = 'select' | 'pan' | 'measure';

export function CanvasPage() {
  const [tool, setTool] = useState<Tool>('select');
  const [zoom, setZoom] = useState(100);
  const [snap, setSnap] = useState(true);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [sel, setSel] = useState<string>('pll');
  const blocks = [
    { id: 'pcie', x: 40, y: 40, w: 160, h: 90, label: 'PCIe PHY' },
    { id: 'ddr', x: 240, y: 40, w: 200, h: 90, label: 'DDR controller' },
    { id: 'pll', x: 40, y: 170, w: 120, h: 70, label: 'PLL' },
    { id: 'pmu', x: 200, y: 170, w: 140, h: 70, label: 'Power manager' },
  ];
  // Canvas keys live on the page, so typing elsewhere (the Side Bar, the other editor group)
  // never switches tools, and zoom uses = - 0 because Ctrl+= / Ctrl+- / Ctrl+0 belong to the workbench.
  const onKey = (e: React.KeyboardEvent) => {
    const t = e.target as HTMLElement;
    if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (t.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
    const k = e.key.toLowerCase();
    const next = ({ v: 'select', h: 'pan', m: 'measure' } as Record<string, Tool>)[k];
    if (next) setTool(next);
    else if (k === '-') setZoom((z) => Math.max(25, z - 25));
    else if (k === '=' || k === '+') setZoom((z) => Math.min(400, z + 25));
    else if (k === '0') setZoom(100);
    else return;
    e.preventDefault();
  };
  const scale = zoom / 100;
  const ticks = Array.from({ length: 13 }, (_, i) => i * 50);
  return (
    <Page label="Canvas with rulers" onKeyDown={onKey}>
      <Toolbar
        label="Floorplan"
        title="Floorplan"
        trailing={
          <span className="ip-tgroup">
            <IconButton icon="zoom-out" label="Zoom out" shortcut="-" disabled={zoom <= 25} onClick={() => setZoom(Math.max(25, zoom - 25))} />
            <span className="ip-mono ip-small" style={{ width: 44, textAlign: 'center' }} aria-live="polite">
              {zoom}%
            </span>
            <IconButton icon="zoom-in" label="Zoom in" shortcut="=" disabled={zoom >= 400} onClick={() => setZoom(Math.min(400, zoom + 25))} />
            <IconButton icon="screen-normal" label="Fit to window" shortcut="0" onClick={() => setZoom(100)} />
          </span>
        }
      >
        <IconButton icon="magnet" label="Snap to grid" pressed={snap} onClick={() => setSnap(!snap)} />
        <Sep />
        <span className="ip-small ip-muted">Tool</span>
        <span className="ip-mono ip-small">{tool}</span>
      </Toolbar>
      <div className="ip-row ip-grow" style={{ alignItems: 'stretch', gap: 0 }}>
        <div className="ip-palette" role="radiogroup" aria-label="Canvas tool">
          {(
            [
              ['select', 'inspect', 'Select', 'V'],
              ['pan', 'move', 'Pan', 'H'],
              ['measure', 'crosshair', 'Measure', 'M'],
            ] as const
          ).map(([id, icon, label, key]) => (
            <button
              key={id}
              type="button"
              className="ip-ibtn"
              role="radio"
              aria-checked={tool === id}
              aria-label={`${label} (${key})`}
              aria-keyshortcuts={key}
              tabIndex={tool === id ? 0 : -1}
              onClick={() => setTool(id)}
              onKeyDown={(e) => {
                const order: Tool[] = ['select', 'pan', 'measure'];
                const i = order.indexOf(tool);
                let next: number;
                if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % 3;
                else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i + 2) % 3;
                else return;
                e.preventDefault();
                setTool(order[next]);
                const radios = e.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role="radio"]');
                radios?.[next]?.focus();
              }}
            >
              <Icon name={icon} />
            </button>
          ))}
        </div>
        <div className="ip-col ip-grow">
          <div className="ip-ruler" style={{ height: 'var(--ip-layout-ruler-size)', position: 'relative', overflow: 'hidden', borderBottom: '1px solid var(--ip-border)', marginLeft: 'var(--ip-layout-ruler-size)' }} aria-hidden="true">
            {ticks.map((t) => (
              <span key={t} style={{ position: 'absolute', left: t * scale + 2, top: 2 }}>
                {t}
              </span>
            ))}
          </div>
          <div className="ip-row ip-grow" style={{ alignItems: 'stretch', gap: 0 }}>
            <div className="ip-ruler" style={{ width: 'var(--ip-layout-ruler-size)', position: 'relative', overflow: 'hidden', borderRight: '1px solid var(--ip-border)' }} aria-hidden="true">
              {ticks.slice(0, 8).map((t) => (
                <span key={t} style={{ position: 'absolute', top: t * scale + 2, left: 1 }}>
                  {t}
                </span>
              ))}
            </div>
            <div
              className="ip-canvas ip-grow"
              onPointerMove={(e) => {
                const b = e.currentTarget.getBoundingClientRect();
                const x = (e.clientX - b.left) / scale;
                const y = (e.clientY - b.top) / scale;
                setPos({ x: snap ? Math.round(x / 10) * 10 : Math.round(x), y: snap ? Math.round(y / 10) * 10 : Math.round(y) });
              }}
              onPointerLeave={() => setPos(null)}
              style={{ cursor: tool === 'pan' ? 'grab' : tool === 'measure' ? 'crosshair' : 'default' }}
            >
              <svg width="100%" height="100%" role="group" aria-label="Floorplan blocks">
                <defs>
                  <pattern id="ip-grid" width={10 * scale} height={10 * scale} patternUnits="userSpaceOnUse">
                    <path d={`M ${10 * scale} 0 L 0 0 0 ${10 * scale}`} fill="none" stroke="var(--ip-border)" strokeWidth="0.5" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#ip-grid)" />
                {blocks.map((b) => (
                  <g
                    key={b.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${b.label} block`}
                    aria-pressed={sel === b.id}
                    onClick={() => setSel(b.id)}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setSel(b.id))}
                  >
                    <rect
                      x={b.x * scale}
                      y={b.y * scale}
                      width={b.w * scale}
                      height={b.h * scale}
                      fill="var(--gui3-wb-editorWidget-background)"
                      stroke={sel === b.id ? 'var(--gui3-wb-focusBorder)' : 'var(--ip-widget-border)'}
                      strokeWidth={sel === b.id ? 2 : 1}
                      rx={3}
                    />
                    <text x={b.x * scale + 8} y={b.y * scale + 18} fill="var(--gui3-wb-foreground)" style={{ fontSize: 'var(--ip-type-font-size-small)' }}>
                      {b.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>
        </div>
        <aside className="ip-col ip-inspector" aria-label="Block properties">
          <div className="ip-pane-head">Block</div>
          {(() => {
            const b = blocks.find((x) => x.id === sel)!;
            return (
              <Section title={b.label}>
                <Fact label="X" value={b.x} unit="µm" />
                <Fact label="Y" value={b.y} unit="µm" />
                <Fact label="Width" value={b.w} unit="µm" />
                <Fact label="Height" value={b.h} unit="µm" />
                <Field label="Locked">{(id) => <input id={id} type="checkbox" />}</Field>
              </Section>
            );
          })()}
        </aside>
      </div>
      <Readout label="Canvas readout" items={[['X', pos ? `${pos.x} µm` : 'n/a'], ['Y', pos ? `${pos.y} µm` : 'n/a'], ['Zoom', `${zoom}%`], ['Snap', snap ? '10 µm' : 'Off']]} />
    </Page>
  );
}
