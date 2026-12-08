// The Component Atlas workbench: AtlasFrame chrome (title bar, activity bar, explorer, editor, inspector, status
// bar) around the real-package Live preview. Routes are `#component=<id>&state=<id>&theme=<id>` (router.mjs).
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, createElement, type KeyboardEvent, type ReactNode } from "react";
import { AtlasFrame } from "../../src/AtlasFrame";
import { CommandPalette } from "@gui3/containers";
import { Popover } from "@gui3/primitives";
import { records } from "../shell/registry.mjs";
import { THEMES, THEME_CLASS, formatRoute, idKey, parseRoute, resolve } from "../shell/router.mjs";
import { BAR_COMMANDS, STATUS_BAR, TITLE_BAR, createBarCommandRouter, matchKeybinding, statusText, themeName } from "../../src/bars/commands.mjs";
import { rovingToolbar } from "../../src/bars/render.mjs";
import { BagCtx, SPECIMENS, draftProblems } from "./specimens";
import { ENTITIES } from "./data";

const DENSITIES = ["compact", "comfortable", "touch"] as const;
const TABS = [["live", "Live preview"], ["tsx", "React TSX"], ["states", "GOV-COV-001 States"]] as const;
const Ico = ({ n }: { n: string }) => <span aria-hidden="true" data-g3i={n} />;
const subscribe = (fn: () => void) => { window.addEventListener("hashchange", fn); return () => window.removeEventListener("hashchange", fn); };
const wide = () => window.matchMedia("(min-width: 901px)").matches;
const workbenchIds = new Set(records.slice(0, 8).map((r: any) => idKey(r.id)));

function useToolbar() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (ref.current) rovingToolbar(ref.current); }, []);
  return ref;
}

/** Single-select listbox over entities 0, 1, 2 with roving focus. Entity ids are numbers; 0 is a real id. */
function EntityList({ component, selected, onSelect }: { component: any; selected: number | null; onSelect: (id: number) => void }) {
  const names = ENTITIES[idKey(component.id)];
  const [active, setActive] = useState<number>(selected ?? 0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  const move = (event: KeyboardEvent, at: number) => {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onSelect(at); return; }
    const next = ({ ArrowDown: Math.min(at + 1, 2), ArrowUp: Math.max(at - 1, 0), Home: 0, End: 2 } as Record<string, number>)[event.key];
    if (next === undefined) return;
    event.preventDefault(); setActive(next); refs.current[next]?.focus();
  };
  return (
    <ul role="listbox" aria-label={`${component.title} entities`} className="g3af-entities" data-part="entities">
      {names.map((name, id) => (
        <li key={id} ref={el => { refs.current[id] = el; }} role="option" data-entity-id={id} aria-selected={selected === id} tabIndex={active === id ? 0 : -1}
          onClick={() => { setActive(id); onSelect(id); }} onKeyDown={event => move(event, id)}><span className="g3af-entity-id">{id}</span> {name}</li>
      ))}
    </ul>
  );
}

function Message({ status, heading, text }: { status: string; heading: string; text: string }) {
  return <section className="atlas-message" data-status={status} aria-labelledby="atlas-title"><h1 id="atlas-title">{heading}</h1><p role={status === "not-found" ? "alert" : "status"}>{text}</p></section>;
}

export function App() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  const result = useMemo(() => resolve(records, parseRoute(hash)), [hash]);
  const theme: string = result.route.theme;
  const ok = result.status === "ok";
  const component = ok ? result.component : null;
  const key = component ? idKey(component.id) : null;
  const stateId = ok ? idKey(result.state.id) : null;
  const [density, setDensity] = useState<(typeof DENSITIES)[number]>("compact");
  const [tab, setTab] = useState<"live" | "tsx" | "states">("live");
  const [bag, setBag] = useState<Record<string, any>>({});
  const [selection, setSelection] = useState<Record<string, number>>({});
  const [query, setQuery] = useState("");
  const [isWide, setIsWide] = useState(wide);
  const [explorer, setExplorer] = useState(wide);
  const [inspector, setInspector] = useState(wide);
  const [palette, setPalette] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const opener = useRef<HTMLElement | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const titleBar = useToolbar();
  const statusBar = useToolbar();
  const setBagValue = useCallback((k: string, next: any, init: any) => setBag(b => ({ ...b, [k]: typeof next === "function" ? next(k in b ? b[k] : init) : next })), []);
  const bagCtx = useMemo(() => ({ bag, set: setBagValue }), [bag, setBagValue]);

  const selected = key !== null && key in selection ? selection[key] : null;
  const barState = () => ({ component: key, state: stateId, selection: selected, problems: draftProblems(bag), theme });
  const latest = useRef({ barState, result, theme, selected, key, density });
  latest.current = { barState, result, theme, selected, key, density };

  const go = (target: any) => { window.location.hash = formatRoute(target); };
  const setTheme = useCallback((next: string) => {
    const { result: r } = latest.current;
    if (r.status === "ok") go({ component: r.component.id, state: r.state.id, theme: next });
    else window.location.hash = next === "light" ? "" : "#theme=" + next;
  }, []);
  const selectEntity = useCallback((id: number) => {
    const k = latest.current.key;
    if (k !== null) setSelection(s => ({ ...s, [k]: id }));
  }, []);
  const commands = useMemo(() => createBarCommandRouter({ handlers: {
    "workbench.action.toggleSidebarVisibility": () => setExplorer(v => !v),
    "workbench.action.navigateBack": () => window.history.back(),
    "workbench.action.navigateForward": () => window.history.forward(),
    "workbench.action.showCommands": ({ trigger }: any) => { opener.current = trigger ?? (document.activeElement as HTMLElement); setPalette(true); },
    "workbench.action.selectTheme": () => setTheme(THEMES[(THEMES.indexOf(latest.current.theme) + 1) % THEMES.length]),
    "atlas.focusComponent": () => document.getElementById("atlas-main")?.focus(),
    "atlas.showDraftProblems": () => { const main = document.getElementById("atlas-main"); (main?.querySelector<HTMLElement>("[aria-invalid='true']") ?? main)?.focus(); },
    "atlas.selectFirstEntity": () => {
      selectEntity(0); setTab("live");
      const focus = () => document.querySelector<HTMLElement>("[data-entity-id='0']")?.focus();
      focus(); requestAnimationFrame(focus);
    },
  } }), [setTheme, selectEntity]);

  useEffect(() => {
    document.body.classList.remove(...Object.values(THEME_CLASS) as string[]);
    document.body.classList.add("gui3-root", THEME_CLASS[theme as keyof typeof THEME_CLASS]);
    document.body.dataset.theme = theme;
  }, [theme]);
  useEffect(() => {
    const media = window.matchMedia("(min-width: 901px)");
    const change = () => { setIsWide(media.matches); setExplorer(media.matches); setInspector(media.matches); };
    media.addEventListener("change", change);
    const keys = (event: globalThis.KeyboardEvent) => {
      const id = matchKeybinding(event) ?? (event.ctrlKey && !event.shiftKey && !event.altKey && event.key.toLowerCase() === "k" ? "workbench.action.showCommands" : null);
      if (id === null) return;
      event.preventDefault();
      commands.execute(id, { source: "keybinding", trigger: document.activeElement });
    };
    document.addEventListener("keydown", keys);
    return () => { media.removeEventListener("change", change); document.removeEventListener("keydown", keys); };
  }, [commands]);
  useEffect(() => { document.documentElement.dataset.atlasReady = "true"; Object.assign(window, { gui3Atlas: { commands, barState: () => latest.current.barState(), current: () => latest.current.result, navigate: go, formatRoute } }); }, [hash, commands]);
  useEffect(() => { document.title = `${component ? component.title + " · " : ""}GUI3 component atlas`; }, [component]);

  const paletteCommands = useMemo(() => {
    const run = (id: string) => () => { commands.execute(id, { source: "palette", trigger: opener.current }); };
    return [
      ...BAR_COMMANDS.filter((c: any) => c.id !== "workbench.action.showCommands").map((c: any) => ({ id: c.id, label: c.title, keywords: [c.keybinding ?? ""], run: run(c.id) })),
      ...THEMES.map(t => ({ id: `theme.${t}`, label: `Color Theme: ${themeName(t)}`, keywords: [t], run: () => setTheme(t) })),
      ...DENSITIES.map(d => ({ id: `density.${d}`, label: `Density: ${d}`, keywords: ["spacing"], run: () => setDensity(d) })),
      ...records.map((r: any) => ({ id: `go.${idKey(r.id)}`, label: `Go to ${r.title}`, keywords: [r.package], run: () => go({ component: r.id, theme: latest.current.theme }) })),
    ];
  }, [commands, setTheme]);

  const status = barState();
  const barButton = (bar: any, item: any, text: ReactNode, extra: object = {}) => (
    <button key={item.id} type="button" className="atlas-bar-item" data-bar-item={item.id} data-command={item.command} aria-label={typeof text === "string" && bar.id === "statusbar" ? `${item.label}: ${text}` : item.label}
      title={item.label} onClick={event => commands.execute(item.command, { source: `${bar.id}:${item.id}`, trigger: event.currentTarget })} {...extra}>{text}</button>
  );
  const titleItem = (id: string) => TITLE_BAR.items.find((i: any) => i.id === id);
  const titlebar = (
    <div ref={titleBar} role="toolbar" aria-label="Title bar" className="atlas-titlebar" data-bar="titlebar">
      <div className="atlas-bar-group">
        {barButton(TITLE_BAR, titleItem("toggle-nav"), <Ico n="layout-sidebar-left" />, { "aria-pressed": explorer })}
        {barButton(TITLE_BAR, titleItem("back"), <Ico n="chevron-left" />)}
        {barButton(TITLE_BAR, titleItem("forward"), <Ico n="chevron-right" />)}
      </div>
      <div className="atlas-bar-group atlas-bar-center">
        <span className="atlas-bar-title" data-part="window-title">GUI3 component atlas</span>
        {barButton(TITLE_BAR, titleItem("palette"), <><Ico n="command-palette" /><span>Commands</span><kbd>Ctrl+K</kbd></>, { "aria-haspopup": "dialog" })}
      </div>
      <div className="atlas-bar-group">
        <button type="button" className="atlas-bar-item" data-bar-item="density" aria-label={`Density: ${density}. Next density`} title="Density" onClick={() => setDensity(DENSITIES[(DENSITIES.indexOf(density) + 1) % 3])}><Ico n="settings-gear" /><span>{density}</span></button>
        {barButton(TITLE_BAR, titleItem("theme"), <><Ico n="color-mode" /><span>{themeName(theme)}</span></>)}
      </div>
    </div>
  );
  const statusbar = (
    <div ref={statusBar} role="toolbar" aria-label="Status bar" className="atlas-statusbar" data-bar="statusbar">
      {STATUS_BAR.items.map((item: any) => barButton(STATUS_BAR, item, statusText(item, status), { "data-group": item.group }))}
      <span className="atlas-visually-hidden" aria-live="polite" data-part="status-announcer">{statusText(STATUS_BAR.items[1], status)}</span>
    </div>
  );

  const showSearch = () => { setExplorer(true); if (!wide()) setInspector(false); requestAnimationFrame(() => search.current?.focus()); };
  const activity = (
    <nav aria-label="Activity bar">
      <button type="button" aria-label="Component explorer" title="Component explorer" aria-expanded={explorer} onClick={() => { setExplorer(v => !v); if (!wide()) setInspector(false); }}><Ico n="list-tree" /></button>
      <button type="button" aria-label="Search components" title="Search components" onClick={showSearch}><Ico n="search" /></button>
      <button type="button" aria-label="Component inspector" title="Component inspector" aria-expanded={inspector} onClick={() => { setInspector(v => !v); if (!wide()) setExplorer(false); }}><Ico n="inspect" /></button>
    </nav>
  );

  const q = query.trim().toLowerCase();
  const groups = [["Workbench", records.filter((r: any) => workbenchIds.has(idKey(r.id)))], ["Engineering", records.filter((r: any) => !workbenchIds.has(idKey(r.id)))]] as const;
  const explorerPane = (
    <aside aria-label="Component explorer" onKeyDown={event => { if (event.key === "Escape" && !isWide) setExplorer(false); }}>
      <h2 className="g3af-view-title" id="atlas-nav-title">Components</h2>
      <div className="g3af-query"><Ico n="search" /><input ref={search} type="search" value={query} placeholder="Filter components…" aria-label="Filter components" onChange={e => setQuery(e.target.value)} /></div>
      <nav aria-labelledby="atlas-nav-title">
        {groups.map(([name, list]) => {
          const shown = list.filter((r: any) => !q || `${r.title} ${r.package}`.toLowerCase().includes(q));
          return (
            <details key={name} open={!collapsed[name]} onToggle={e => { const open = (e.currentTarget as HTMLDetailsElement).open; setCollapsed(c => (c[name] === !open ? c : { ...c, [name]: !open })); }}>
              <summary>{name} <span className="g3af-count">{shown.length}</span></summary>
              {shown.map((r: any) => (
                <a key={idKey(r.id)} href={formatRoute({ component: r.id, theme })} aria-current={key === idKey(r.id) ? "page" : undefined}>{r.title}</a>
              ))}
            </details>
          );
        })}
        {q && !records.some((r: any) => `${r.title} ${r.package}`.toLowerCase().includes(q)) && <p className="g3af-empty">No matching components.</p>}
      </nav>
    </aside>
  );

  const tabKeys = (event: KeyboardEvent, i: number) => {
    const next = ({ ArrowRight: (i + 1) % 3, ArrowLeft: (i + 2) % 3, Home: 0, End: 2 } as Record<string, number>)[event.key];
    if (next === undefined) return;
    event.preventDefault(); tabRefs.current[next]?.focus();
  };
  let panel: ReactNode;
  if (ok) {
    const Specimen = SPECIMENS[key!];
    panel = (
      <>
        <div role="tabpanel" id="atlas-panel-live" aria-labelledby="atlas-tab-live" className="g3af-panel" hidden={tab !== "live"}>
          {tab === "live" && (
            <section className="atlas-component" data-part="live-preview" data-component={key} data-component-id={key} data-state={stateId} aria-label={`${component.title} live preview`}>
              {createElement(Specimen, { key: `${key}/${stateId}`, state: stateId!, entity: selected })}
            </section>
          )}
        </div>
        <div role="tabpanel" id="atlas-panel-tsx" aria-labelledby="atlas-tab-tsx" className="g3af-panel" hidden={tab !== "tsx"} tabIndex={tab === "tsx" ? 0 : undefined}>
          <pre className="g3af-code atlas-tsx"><code>{component.tsx}</code></pre>
        </div>
        <div role="tabpanel" id="atlas-panel-states" aria-labelledby="atlas-tab-states" className="g3af-panel" hidden={tab !== "states"}>
          <ol className="g3af-states-list">
            {component.states.map((s: any) => (
              <li key={idKey(s.id)} aria-current={idKey(s.id) === stateId ? "step" : undefined}>
                <h2><a href={formatRoute({ component: component.id, state: s.id, theme })}>{String(s.id)}</a></h2>
                <dl><dt>Action</dt><dd>{s.action}</dd><dt>Expected</dt><dd>{s.expected}</dd><dt>Focus</dt><dd>{s.focusBefore} → {s.focusAfter}</dd></dl>
              </li>
            ))}
          </ol>
        </div>
      </>
    );
  } else if (result.status === "not-found") {
    panel = <Message status="not-found" heading="Not found" text={(result.missing === "component" ? `No component has id “${result.route.component}”.` : `${result.component.title} has no state “${result.route.state}”.`) + " Choose a component from the list."} />;
  } else if (result.status === "container") panel = <Message status="container" heading="Container route" text={`#container=${result.route.container} is handled by the UI Container Atlas.`} />;
  else if (result.status === "case") panel = <Message status="case" heading="Case route" text={`#case=${result.route.case} is handled by the Atlas Framework casebook.`} />;
  else panel = <Message status="home" heading="GUI3 component atlas" text={`${records.length} components. Choose one from the list.`} />;

  const editor = (
    <section id="atlas-main" tabIndex={-1} aria-label="Component editor" inert={!isWide && (explorer || inspector)}>
      <div role="tablist" aria-label="Editor views" className="g3af-tabs">
        {TABS.map(([id, label], i) => (
          <button key={id} ref={el => { tabRefs.current[i] = el; }} type="button" role="tab" id={`atlas-tab-${id}`} data-tab={id} aria-controls={`atlas-panel-${id}`} aria-selected={tab === id} tabIndex={tab === id ? 0 : -1}
            onClick={() => setTab(id)} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setTab(id); } else tabKeys(event, i); }}>{label}</button>
        ))}
      </div>
      <nav aria-label="Breadcrumb" className="g3af-path"><span>GUI3</span> / {component ? `${workbenchIds.has(key!) ? "Workbench" : "Engineering"} / ${component.title} / ${stateId}` : "Atlas"}</nav>
      {ok && (
        <header className="g3af-heading">
          <h1 id="atlas-title">{component.title}</h1>
          <nav aria-label="States"><ol className="atlas-states">
            {component.states.map((s: any) => <li key={idKey(s.id)}><a href={formatRoute({ component: component.id, state: s.id, theme })} aria-current={idKey(s.id) === stateId ? "step" : undefined}>{String(s.id)}</a></li>)}
          </ol></nav>
        </header>
      )}
      {panel}
    </section>
  );

  const inspectorPane = (
    <aside aria-label="Component inspector" onKeyDown={event => { if (event.key === "Escape" && !isWide) setInspector(false); }}>
      <h2 className="g3af-view-title">Inspector</h2>
      {ok && (
        <>
          <section className="g3af-notes"><h3>Entities</h3><EntityList key={key!} component={component} selected={selected} onSelect={selectEntity} /></section>
          <section className="g3af-notes"><h3>Spec</h3>
            <dl className="atlas-details">
              <dt>Package</dt><dd>{component.package}</dd><dt>Export</dt><dd>{component.exportName}</dd><dt>Region</dt><dd>{component.region}</dd>
              <dt>Selector</dt><dd><code>{result.state.selector}</code></dd><dt>Action</dt><dd>{result.state.action}</dd><dt>Expected</dt><dd>{result.state.expected}</dd>
              <dt>Focus</dt><dd>{result.state.focusBefore} → {result.state.focusAfter}</dd>
            </dl>
          </section>
          <section className="g3af-notes">
            <Popover triggerLabel="Show details" label={`${component.title} details`}><p>{component.package} · {component.exportName}</p><p><code>{component.source}</code></p></Popover>
          </section>
        </>
      )}
    </aside>
  );

  return (
    <BagCtx.Provider value={bagCtx}>
      <a className="atlas-skip" href="#atlas-main" data-skip>Skip to component</a>
      <AtlasFrame className="g3af-catalog atlas-workbench" theme={theme} density={density} titlebar={titlebar} activitybar={activity} explorer={explorerPane} editor={editor}
        inspector={inspectorPane} statusbar={statusbar} explorerOpen={explorer} inspectorOpen={inspector}>
        {palette && <CommandPalette open title="Command Palette" triggerRef={opener as any} returnFocusRef={opener as any} onClose={() => setPalette(false)}
          commands={[...paletteCommands, ...(component ? ENTITIES[key!].map((name, id) => ({ id: `entity.${id}`, label: `Select Entity ${id} · ${name}`, keywords: [], run: () => { selectEntity(id); setTab("live"); } })) : [])]} />}
      </AtlasFrame>
    </BagCtx.Provider>
  );
}
