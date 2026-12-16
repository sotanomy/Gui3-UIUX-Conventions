import React, { useLayoutEffect, useRef, useState } from 'react';
import { IconButton, Menu, Page, Readout, Search, Section, Sep, Toolbar, Fact, Icon, type MenuEntry } from '../../../../packages/gui3-atlas-framework/core/inside-page';

const TOOLS = [
  { id: 'run', icon: 'play', label: 'Run' },
  { id: 'step', icon: 'debug-step-over', label: 'Step' },
  { id: 'stop', icon: 'debug-stop', label: 'Stop' },
  { id: 'cut', icon: 'split-horizontal', label: 'Split' },
  { id: 'zoom', icon: 'zoom-in', label: 'Zoom in' },
  { id: 'fit', icon: 'screen-normal', label: 'Fit' },
  { id: 'grid', icon: 'symbol-numeric', label: 'Grid' },
  { id: 'export', icon: 'export', label: 'Export' },
  { id: 'copy', icon: 'copy', label: 'Copy' },
  { id: 'settings', icon: 'settings-gear', label: 'Settings' },
];

export function ToolbarOverflowPage() {
  const [width, setWidth] = useState(100);
  const [fit, setFit] = useState(TOOLS.length);
  const [menu, setMenu] = useState(false);
  const [last, setLast] = useState('');
  const host = useRef<HTMLDivElement | null>(null);
  const more = useRef<HTMLButtonElement | null>(null);
  useLayoutEffect(() => {
    const el = host.current;
    if (!el) return;
    const measure = () => {
      const target = parseFloat(getComputedStyle(el).getPropertyValue('--ip-density-action-target-size')) || 24;
      const gap = 2;
      const avail = el.clientWidth - 16 - (target + gap) - 120;
      setFit(Math.max(0, Math.min(TOOLS.length, Math.floor(avail / (target + gap)))));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  const shown = TOOLS.slice(0, fit);
  const hidden = TOOLS.slice(fit);
  return (
    <Page label="Toolbar and overflow">
      <div className="ip-pad ip-stack" style={{ paddingBottom: 0 }}>
        <label className="ip-row">
          <span className="ip-muted" style={{ width: 120 }}>Pane width</span>
          <input type="range" className="ip-range" min={30} max={100} value={width} onChange={(e) => setWidth(Number(e.target.value))} aria-label="Pane width percent" />
          <span className="ip-mono">{width}%</span>
        </label>
      </div>
      <div className="ip-pad">
        <div ref={host} style={{ width: `${width}%`, border: '1px solid var(--ip-border)', position: 'relative' }}>
          <Toolbar label="Simulation" title="Simulation">
            {shown.map((t, i) => (
              <React.Fragment key={t.id}>
                {i === 3 && <Sep />}
                <IconButton icon={t.icon} label={t.label} onClick={() => setLast(t.label)} />
              </React.Fragment>
            ))}
            {hidden.length > 0 && (
              <button ref={more} type="button" className="ip-ibtn" aria-label={`More actions, ${hidden.length} hidden`} title="More actions" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
                <Icon name="ellipsis" />
              </button>
            )}
          </Toolbar>
          {menu && hidden.length > 0 && (
            <Menu label="More actions" opener={more} style={{ right: 8, top: 36 }} entries={hidden.map((t) => ({ id: t.id, label: t.label, icon: t.icon }))} onRun={(id) => setLast(TOOLS.find((t) => t.id === id)!.label)} onClose={() => setMenu(false)} />
          )}
          <div className="ip-empty" style={{ height: 120 }}><p>Narrow the pane: actions move into More in order, last first. The bar never wraps or grows taller.</p></div>
        </div>
      </div>
      <span className="ip-grow" />
      <Readout label="Toolbar readout" items={[['Shown', String(shown.length)], ['In More', String(hidden.length)], ['Last action', last || 'None']]} />
    </Page>
  );
}

export function MenusPage() {
  const [open, setOpen] = useState<string | null>(null);
  const [ctx, setCtx] = useState<{ x: number; y: number } | null>(null);
  const ctxTarget = useRef<HTMLDivElement | null>(null);
  const [wrap, setWrap] = useState(true);
  const [minimap, setMinimap] = useState(false);
  const [last, setLast] = useState('');
  const refs = { File: useRef<HTMLButtonElement | null>(null), Edit: useRef<HTMLButtonElement | null>(null), View: useRef<HTMLButtonElement | null>(null) };
  const menus: Record<string, MenuEntry[]> = {
    File: [
      { id: 'new', label: 'New register map', shortcut: 'Ctrl+N', icon: 'new-file' },
      { id: 'open', label: 'Open…', shortcut: 'Ctrl+O', icon: 'folder-opened' },
      { id: 'save', label: 'Save', shortcut: 'Ctrl+S', icon: 'save', separatorBefore: true },
      { id: 'saveas', label: 'Save as…', shortcut: 'Ctrl+Shift+S' },
    ],
    Edit: [
      { id: 'undo', label: 'Undo', shortcut: 'Ctrl+Z', icon: 'discard' },
      { id: 'redo', label: 'Redo', shortcut: 'Ctrl+Y', icon: 'redo', disabled: true },
      { id: 'cut', label: 'Cut', shortcut: 'Ctrl+X', separatorBefore: true },
      { id: 'copy', label: 'Copy', shortcut: 'Ctrl+C', icon: 'copy' },
      { id: 'paste', label: 'Paste', shortcut: 'Ctrl+V' },
    ],
    View: [
      { id: 'wrap', label: 'Word wrap', shortcut: 'Alt+Z', checked: wrap },
      { id: 'minimap', label: 'Minimap', checked: minimap },
      { id: 'zoomin', label: 'Zoom in', shortcut: 'Ctrl+=', separatorBefore: true },
    ],
  };
  const names = Object.keys(menus) as (keyof typeof refs)[];
  const run = (id: string) => {
    if (id === 'wrap') setWrap(!wrap);
    if (id === 'minimap') setMinimap(!minimap);
    setLast(id);
  };
  return (
    <Page label="Menus and context menus">
      <div role="menubar" aria-label="Page menu" className="ip-row" style={{ gap: 0, height: 'var(--ip-density-row-height)', padding: '0 var(--ip-layout-space-2)', borderBottom: '1px solid var(--ip-border)', position: 'relative' }}>
        {names.map((n, i) => (
          <button
            key={n}
            ref={refs[n]}
            type="button"
            role="menuitem"
            aria-haspopup="menu"
            aria-expanded={open === n}
            tabIndex={i === 0 ? 0 : -1}
            className="ip-btn"
            style={{ height: 'var(--ip-density-row-height)', padding: '0 var(--ip-layout-space-4)', background: open === n ? 'var(--gui3-wb-toolbar-hoverBackground)' : 'transparent', border: 0, color: 'var(--gui3-wb-foreground)' }}
            onClick={() => setOpen(open === n ? null : n)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                const j = (i + (e.key === 'ArrowRight' ? 1 : names.length - 1)) % names.length;
                refs[names[j]].current?.focus();
                if (open) setOpen(names[j]);
                e.preventDefault();
              } else if (e.key === 'ArrowDown') {
                setOpen(n);
                e.preventDefault();
              }
            }}
          >
            {n}
          </button>
        ))}
        {open && (
          <Menu label={open} opener={refs[open as keyof typeof refs]} style={{ left: 4 + names.indexOf(open as keyof typeof refs) * 52, top: 'var(--ip-density-row-height)' }} entries={menus[open]} onRun={run} onClose={() => setOpen(null)} />
        )}
      </div>
      <div
        ref={ctxTarget}
        className="ip-grow ip-pad"
        tabIndex={0}
        aria-label="Context menu target. Right-click, or press Shift+F10."
        style={{ position: 'relative' }}
        onContextMenu={(e) => {
          e.preventDefault();
          const b = e.currentTarget.getBoundingClientRect();
          setCtx({ x: e.clientX - b.left, y: e.clientY - b.top });
        }}
        onKeyDown={(e) => {
          if ((e.key === 'F10' && e.shiftKey) || e.key === 'ContextMenu') {
            e.preventDefault();
            setCtx({ x: 24, y: 24 });
          }
        }}
      >
        <p className="ip-muted" style={{ margin: 0 }}>Right-click here, or focus this area and press Shift+F10. Every command in a context menu also lives in the menu bar or a toolbar.</p>
        {ctx && (
          <Menu label="Context" opener={ctxTarget} style={{ left: ctx.x, top: ctx.y }} entries={[...menus.Edit, { id: 'select', label: 'Select all', shortcut: 'Ctrl+A', separatorBefore: true }]} onRun={run} onClose={() => setCtx(null)} />
        )}
      </div>
      <Readout label="Menu readout" items={[['Last command', last || 'None'], ['Word wrap', wrap ? 'On' : 'Off'], ['Minimap', minimap ? 'On' : 'Off']]} />
    </Page>
  );
}

const KEYMAP = [
  ['Page', 'Ctrl+F', 'Find in page'],
  ['Page', 'F2', 'Rename'],
  ['Page', 'Delete', 'Delete selection'],
  ['Page', 'Ctrl+] / Ctrl+[', 'Move up or down'],
  ['Page', 'Shift+F10', 'Context menu'],
  ['Lists', 'Arrows, Home, End', 'Move focus'],
  ['Lists', 'Space', 'Toggle selection'],
  ['Lists', 'Ctrl+A', 'Select all'],
  ['Fields', 'Enter / Escape', 'Commit or drop typed text'],
  ['Fields', 'Shift+Arrow', 'Ten steps'],
  ['Workbench', 'Ctrl+P', 'Quick open'],
  ['Workbench', 'Ctrl+Shift+P', 'Command palette'],
];

export function KeyboardPage() {
  const [q, setQ] = useState('');
  const [pressed, setPressed] = useState('');
  const rows = KEYMAP.filter((k) => (k[1] + k[2]).toLowerCase().includes(q.toLowerCase()));
  return (
    <Page label="Keyboard map">
      <Toolbar label="Keys" title="Keyboard map">
        <Search label="Filter keys" value={q} onChange={setQ} />
      </Toolbar>
      <div className="ip-row ip-grow" style={{ alignItems: 'stretch', gap: 0 }}>
        <div className="ip-scroll ip-grow" tabIndex={0} aria-label="Key bindings">
          <table className="ip-table">
            <colgroup><col style={{ width: 110 }} /><col style={{ width: 200 }} /><col /></colgroup>
            <thead><tr><th scope="col">Scope</th><th scope="col">Keys</th><th scope="col">Command</th></tr></thead>
            <tbody>
              {rows.map((k) => (
                <tr key={k[1] + k[2]}>
                  <td className="ip-muted">{k[0]}</td>
                  <td><span className="ip-kbd">{k[1]}</span></td>
                  <td>{k[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <aside className="ip-col ip-inspector" aria-label="Key tester">
          <div className="ip-pane-head">Key tester</div>
          <Section title="Press a key">
            <input
              className="ip-input ip-mono"
              aria-label="Key tester input"
              readOnly
              value={pressed}
              placeholder="Focus and press keys"
              onKeyDown={(e) => {
                if (e.key === 'Tab') return;
                e.preventDefault();
                const parts = [e.ctrlKey && 'Ctrl', e.altKey && 'Alt', e.shiftKey && 'Shift', e.metaKey && 'Meta'].filter(Boolean);
                if (!['Control', 'Alt', 'Shift', 'Meta'].includes(e.key)) parts.push(e.key.length === 1 ? e.key.toUpperCase() : e.key);
                setPressed(parts.join('+'));
              }}
            />
            <Fact label="Bound to" value={KEYMAP.find((k) => k[1].split(' / ').includes(pressed))?.[2] ?? 'Nothing'} />
          </Section>
        </aside>
      </div>
      <Readout label="Keyboard readout" items={[['Bindings', String(rows.length)], ['Last keys', pressed || 'None']]} />
    </Page>
  );
}

