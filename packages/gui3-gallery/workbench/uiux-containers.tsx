// v0.11.0 (v0.13.0: 727 adopted UIC-* containers, 29/29 shells) · GUI3 UI-UX Containers directory (/uiux-containers/): an editor input of the single workbench (GUI3-LAW-001)
// backed by data/uiux-containers.json (built from catalogs/uiux-containers/containers-index.json). Collection tabs, pattern
// and status filters, a keyboard listbox of every container, `#container=<id>` hash persistence and a live Tier-1
// playground that composes the real @gui3/containers@0.13.0 WorkbenchShell, TitleBar, ActivityBar, EditorGroupContainer,
// DockPanel, StatusBar, ContextMenu/MenuBar and QuickPick.
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ActivityBar, ContextMenu, DockPanel, EditorGroupContainer, MenuBar, QuickPick, StatusBar, TitleBar, WorkbenchShell,
  type EditorTab, type WorkbenchId } from "@gui3/containers";
import { Badge, Button, Input, Select } from "@gui3/primitives";
import { loadJson } from "./editor-inputs";

interface Shell { id: string; name: string; status: string; tier: string; patterns: string[]; route: string; catalogEntries: number; summary?: string; aliasOf?: string; members?: string[]; since: string; package: string }
interface Entry { id: string; title: string; collection: string; author: string; pattern: string; kind: string; states: number; shell: string; shellName: string; status: string; delegate?: string; description: string; route: string }
interface Adopted { id: string; name: string; tier: string; domain: string; kind: string; inside: string; parentId: string | null; num: number }
interface Collection { id: string; title: string; count: number; states: number; liveLabs: number }
export interface UiuxData {
  summary: Record<string, number | string | Record<string, number>>;
  collections: Collection[];
  shells: Shell[];
  entries: Entry[];
  containers: Adopted[];
  chipGw: { id: string; title: string; group: string; target: string }[];
}
interface Row { id: string; title: string; group: string; pattern: string; status: string; shell: string; states: number | null; detail: string }

const TIER1 = new Set(["WorkbenchShell", "TitleBar", "StatusBar", "ActivityBar", "DockPanel", "EditorGroupContainer", "ContextMenu", "QuickPick"]);
const STATUSES = ["implemented", "delegated-feature-pkg", "adopted"];

/** `#container=<id>` (other hash keys, such as the workbench profile, are kept). */
export function readContainerHash(hash: string): string | null {
  return new URLSearchParams(hash.replace(/^#/, "")).get("container");
}
export function writeContainerHash(hash: string, id: string | null): string {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  if (id === null) params.delete("container"); else params.set("container", id);
  const text = params.toString();
  return text ? `#${text}` : "";
}

function rowsFor(data: UiuxData): Row[] {
  const shellName = new Map(data.shells.map(s => [s.id, s.name]));
  return [
    ...data.shells.map(s => ({ id: s.id, title: s.name, group: "n07", pattern: s.patterns.join(", "), status: s.status,
      shell: s.name, states: null, detail: s.summary ?? `${s.tier} · since ${s.since} · ${s.catalogEntries} atlas entries` })),
    ...data.entries.map(e => ({ id: e.id, title: e.title, group: e.collection, pattern: e.pattern, status: e.status, shell: shellName.get(e.shell) ?? e.shellName,
      states: e.states, detail: e.description })),
    ...data.containers.map(c => ({ id: c.id, title: c.name, group: "uic", pattern: "", status: "adopted", shell: c.inside,
      states: null, detail: `${c.tier} · ${c.kind} · domain ${c.domain} · inside ${c.inside}` })),
  ];
}

/** The Tier-1 live playground: the real 0.2.0 containers composed into one small workbench. */
function Tier1Playground({ focus }: { focus: string }) {
  // The side bar starts closed: activating Explorer (ID 0) opens it, as an overlay in this narrow pane; Escape closes it.
  const [activity, setActivity] = useState<WorkbenchId | null>(null);
  const [tabs, setTabs] = useState<EditorTab[]>([{ id: 0, label: "workbench.tsx", dirty: true }, { id: 1, label: "README.md", pinned: true }, { id: 2, label: "tokens.css" }]);
  const [active, setActive] = useState<WorkbenchId | null>(0);
  const [dockView, setDockView] = useState<WorkbenchId>(0);
  const [collapsed, setCollapsed] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [size, setSize] = useState(120);
  const [pick, setPick] = useState(false);
  const [picked, setPicked] = useState<string>("none");
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const [log, setLog] = useState("Ready");
  const trigger = useRef<HTMLButtonElement>(null);
  const items = [{ id: 0, label: "Explorer" }, { id: 1, label: "Search", badge: 3 }, { id: 2, label: "Source Control" }, { id: 3, label: "Extensions" }];
  return (
    <div className="g3uc-playground" data-focus={focus} aria-label="Tier-1 live playground" role="region">
      <WorkbenchShell label="Tier-1 playground workbench"
        titleBar={<TitleBar title="GUI3 playground" menu={<MenuBar menus={[
          { id: 0, label: "File", items: [{ id: 0, label: "New File", shortcut: "Ctrl+N" }, { id: 1, label: "Open…" }, { separator: true, id: 2 }, { id: 3, label: "Recent", submenu: [{ id: 4, label: "workbench.tsx" }, { id: 5, label: "tokens.css" }] }] },
          { id: 1, label: "View", items: [{ id: 0, label: "Panel", checked: !collapsed }, { id: 1, label: "Maximize panel", checked: maximized }] },
        ]} onSelect={(m, i) => { setLog(`Menu ${m} item ${i}`); if (m === 1 && i === 0) setCollapsed(c => !c); if (m === 1 && i === 1) setMaximized(x => !x); }} />}
          commandLabel="Search containers" onCommandTrigger={() => setPick(true)}
          layoutToggles={[{ id: 0, label: "Toggle panel", pressed: !collapsed }]} onToggleLayout={() => setCollapsed(c => !c)} />}
        activityBar={<ActivityBar items={items} activeId={activity} onActivate={id => setActivity(a => (a === id ? null : id))} capacity={4} />}
        primarySidebar={<div className="g3uc-pg-side">{activity === null ? "Side bar hidden" : `${items[Number(activity)]?.label} view`}</div>}
        primarySidebarVisible={activity !== null} onDismissSidebar={() => setActivity(null)}
        editor={<EditorGroupContainer tabs={tabs} activeId={active} onActivate={setActive}
          onClose={(id, next) => { setTabs(list => list.filter(t => t.id !== id)); setActive(next); setLog(`Closed tab ${id}`); }}
          onTogglePin={id => setTabs(list => list.map(t => (t.id === id ? { ...t, pinned: !t.pinned } : t)))}
          onSplit={id => setLog(`Split ${id}`)}
          renderEditor={tab => <div className="g3uc-pg-editor">
            <p>Editing <code>{tab.label}</code> (tab ID {String(tab.id)}).</p>
            <Button onCommand={() => { setMenu(document.getElementById("g3uc-ctx")); }} id="g3uc-ctx" aria-haspopup="menu">Context menu…</Button>
            <Button ref={trigger} onCommand={() => setPick(true)} aria-haspopup="dialog" data-part="quick-pick-trigger">Quick pick…</Button>
          </div>}
          emptyState={<p className="g3uc-pg-editor">All editors closed. <Button onCommand={() => { setTabs([{ id: 0, label: "workbench.tsx" }]); setActive(0); }}>Reopen</Button></p>} />}
        panel={<DockPanel views={[{ id: 0, label: "Problems", badge: 0, content: "No problems (ID 0 view)." }, { id: 1, label: "Output", content: log }]}
          activeId={dockView} onActiveChange={setDockView} size={size} onSizeChange={setSize} containerSize={360} minSize={64} minEditorSize={120}
          collapsed={collapsed} onCollapsedChange={setCollapsed} maximized={maximized} onMaximizedChange={setMaximized} />}
        statusBar={<StatusBar items={[{ id: 0, label: "main", align: "start", actionable: true }, { id: 1, label: "Indexing", align: "start", tone: "progress" },
          { id: 2, label: `Picked: ${picked}`, align: "end" }, { id: 3, label: "1 warning", align: "end", tone: "warning", actionable: true }]} onItemCommand={id => setLog(`Status item ${id}`)} />} />
      <ContextMenu open={menu !== null} label="Editor context menu" opener={menu}
        items={[{ id: 0, label: "Cut", shortcut: "Ctrl+X" }, { id: 1, label: "Copy", shortcut: "Ctrl+C" }, { id: 2, label: "Paste", disabled: true },
          { separator: true, id: 3 }, { id: 4, label: "Format", submenu: [{ id: 5, label: "Document" }, { id: 6, label: "Selection" }] }]}
        onSelect={id => setLog(`Context item ${id}`)} onClose={() => setMenu(null)} />
      <QuickPick open={pick} title="Search containers" triggerRef={trigger} onClose={() => setPick(false)} placeholder="Type to filter"
        items={[{ id: 0, label: "WorkbenchShell", description: "shell" }, { id: 1, label: "TitleBar" }, { id: 2, label: "StatusBar" }, { id: 3, label: "ActivityBar" },
          { id: 4, label: "DockPanel" }, { id: 5, label: "EditorGroupContainer" }, { id: 6, label: "ContextMenu", keywords: ["MenuBar"] }, { id: 7, label: "QuickPick" }]}
        onAccept={ids => setPicked(ids.map(String).join(", ") || "none")} />
      <p className="g3uc-pg-log" role="status" data-part="playground-log">{log} · picked {picked}</p>
    </div>
  );
}

export function Gui3UiuxContainersEditorPane() {
  const [data, setData] = useState<UiuxData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [pattern, setPattern] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState<string | null>(() => readContainerHash(location.hash));
  const [cursor, setCursor] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => { loadJson<UiuxData>("data/uiux-containers.json").then(setData, (e: Error) => setError(e.message)); }, []);
  useEffect(() => {
    const onHash = () => setSelected(readContainerHash(location.hash));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  useEffect(() => {
    const next = writeContainerHash(location.hash, selected);
    if (next !== location.hash) history.replaceState(history.state, "", location.pathname + location.search + next);
  }, [selected]);
  const rows = useMemo(() => (data ? rowsFor(data) : []), [data]);
  const tabs = useMemo(() => data ? [
    { id: "all", label: `All (${rows.length})` },
    { id: "n07", label: `N07 Implemented (${data.shells.filter(s => s.status === "implemented").length})` },
    { id: "uic", label: `Adopted UIC-* (${data.containers.length})` },
    ...data.collections.map(c => ({ id: c.id, label: `${c.title} (${c.count})` })),
  ] : [], [data, rows.length]);
  const q = query.trim().toLowerCase();
  const visible = rows.filter(r => (tab === "all" || r.group === tab) && (!pattern || r.pattern.split(", ").includes(pattern)) && (!status || r.status === status) &&
    (!q || `${r.id} ${r.title} ${r.shell} ${r.detail}`.toLowerCase().includes(q)));
  const current = rows.find(r => r.id === selected) ?? null;
  // A hash-selected container stays visible: its tab opens when the current filters would hide it.
  useEffect(() => {
    if (!current) return;
    const index = visible.findIndex(r => r.id === current.id);
    if (index >= 0) setCursor(index);
    else { setTab("all"); setPattern(""); setStatus(""); setQuery(""); }
  }, [current?.id, data]);
  const cursorIndex = Math.min(cursor, Math.max(0, visible.length - 1));

  if (error) return <p className="g3wb-pad" role="alert">The UI-UX Containers directory could not be loaded ({error}).</p>;
  if (!data) return <p className="g3wb-pad" aria-busy="true">Opening GUI3 UI-UX Containers…</p>;
  const s = data.summary as Record<string, number>;
  const shell = current ? data.shells.find(x => x.name === current.shell) : undefined;

  function tabKeys(event: KeyboardEvent<HTMLDivElement>) {
    const index = tabs.findIndex(t => t.id === tab);
    const next = event.key === "ArrowRight" ? index + 1 : event.key === "ArrowLeft" ? index - 1 : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : null;
    if (next === null) return;
    event.preventDefault();
    const target = tabs[(next + tabs.length) % tabs.length];
    setTab(target.id);
    setCursor(0);
    event.currentTarget.querySelector<HTMLElement>(`[data-tab="${target.id}"]`)?.focus();
  }
  function listKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (!visible.length) return;
    const step = { ArrowDown: 1, ArrowUp: -1, PageDown: 10, PageUp: -10 }[event.key as "ArrowDown"];
    if (step !== undefined || event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const next = event.key === "Home" ? 0 : event.key === "End" ? visible.length - 1 : Math.max(0, Math.min(visible.length - 1, cursorIndex + step));
      setCursor(next);
      listRef.current?.querySelector(`[data-row="${next}"]`)?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setSelected(visible[cursorIndex].id);
    } else if (event.key === "Escape" && selected !== null) {
      event.preventDefault();
      setSelected(null);
    }
  }
  const optionId = (index: number) => `g3uc-option-${index}`;
  return (
    <section className="g3uc" aria-label="GUI3 UI-UX Containers" data-uiux-containers="">
      <header className="g3uc-head">
        <h1 className="g3uc-title">GUI3 UI-UX Containers</h1>
        <p className="g3wb-lede">{s.n07Implemented} runtime containers in <code>{String(data.summary.package)}</code>, ({s.n07Implemented}/{s.canonicalShells} canonical shells implemented, {s.patternsCovered}/{s.patterns} patterns), {s.catalogTotal} adopted UIC-* containers across {s.domains} domains ({s.orphans} orphans) and {s.atlasEntries} UI Container Atlas entries: {s.referenceContainers} reference containers with {s.authoredStates} authored states, {s.liveLabs} live labs and {s.chipGwMappings} Chip-GW mappings.</p>
      </header>
      <div className="g3uc-tabs" role="tablist" aria-label="Container collections" onKeyDown={tabKeys}>
        {tabs.map(t => <Button key={t.id} role="tab" data-tab={t.id} aria-selected={tab === t.id} aria-controls="g3uc-results" tabIndex={t.id === tab ? 0 : -1}
          onCommand={() => { setTab(t.id); setCursor(0); }}>{t.label}</Button>)}
      </div>
      <div className="g3uc-filters" role="search" aria-label="Filter containers">
        <Input type="search" aria-label="Search containers" placeholder="Search containers" value={query} onCommand={c => { setQuery(c.value); setCursor(0); }} />
        <Select aria-label="Pattern" value={pattern} onCommand={c => { setPattern(c.value); setCursor(0); }}>
          <option value="">All patterns</option>{[...new Set(data.entries.map(e => e.pattern))].sort().map(p => <option key={p} value={p}>{p}</option>)}
        </Select>
        <Select aria-label="Status" value={status} onCommand={c => { setStatus(c.value); setCursor(0); }}>
          <option value="">All statuses</option>{STATUSES.map(x => <option key={x} value={x}>{x}</option>)}
        </Select>
        <span className="g3uc-count" role="status" data-part="result-count">{visible.length} of {rows.length}</span>
      </div>
      <div className="g3uc-body">
        <div className="g3uc-list" id="g3uc-results" role="listbox" aria-label="Containers" tabIndex={0} ref={listRef}
          aria-activedescendant={visible.length ? optionId(cursorIndex) : undefined} onKeyDown={listKeys}>
          {visible.map((r, index) => <div key={r.id} id={optionId(index)} role="option" data-row={index} data-id={r.id}
            aria-selected={r.id === selected} data-cursor={index === cursorIndex}
            onClick={() => { setCursor(index); setSelected(r.id); listRef.current?.focus(); }}>
            <span className="g3uc-row-title">{r.title}</span>
            <span className="g3uc-row-meta"><code>{r.id}</code>{r.pattern ? ` · ${r.pattern}` : ""} · {r.shell}{r.states !== null ? ` · ${r.states} states` : ""}</span>
            <Badge>{r.status}</Badge>
          </div>)}
          {!visible.length && <p className="g3wb-pad" role="status">No containers match these filters.</p>}
        </div>
        <aside className="g3uc-detail" aria-label="Container details" data-part="detail">
          {current ? <>
            <h2 className="g3wb-h2">{current.title}</h2>
            <dl className="g3wb-facts">
              <dt>ID</dt><dd><code>{current.id}</code></dd>
              <dt>Route</dt><dd><code>#container={current.id}</code></dd>
              <dt>Canonical shell</dt><dd><code>{current.shell}</code>{shell ? ` (${shell.status})` : ""}</dd>
              <dt>Pattern</dt><dd>{current.pattern}</dd>
              <dt>Status</dt><dd>{current.status}</dd>
              {current.states !== null && <><dt>Authored states</dt><dd>{current.states}</dd></>}
              <dt>About</dt><dd>{current.detail}</dd>
            </dl>
            {shell && TIER1.has(shell.name) && <><h3 className="g3wb-h2">Live Tier-1 playground</h3><Tier1Playground focus={shell.name} /></>}
          </> : <p className="g3wb-lede">Select a container (Enter or click) to see its canonical shell. Escape clears the selection. Tier-1 containers open a live playground.</p>}
        </aside>
      </div>
    </section>
  );
}
