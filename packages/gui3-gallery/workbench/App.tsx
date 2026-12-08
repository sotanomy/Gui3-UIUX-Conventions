// The single GUI3 Code-OSS workbench (GUI3-LAW-001): AtlasFrame chrome, a 35px title bar with QuickPick and the
// 48-profile switcher, the N07 two-level activity bar, a 320px @gui3/tree explorer, a multi-tab editor group whose
// editors are each package's atlas/pane.tsx, a resizable bottom panel, a 280px auxiliary bar and a 22px status bar.
// Every Pages deep link mounts this same app with its package preselected.
import { createElement, useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { AtlasFrame } from "@gui3/atlas-framework";
import { CommandPalette, NestedActivityBar, type NestedActivityState } from "@gui3/containers";
import { Badge, Button, CopyButton, Input, Kbd, Select } from "@gui3/primitives";
import { Tree, type TreeCommand, type TreeNode } from "@gui3/tree";
import { Gui3Icon, glyphs, iconIdOf } from "@gui3/icons";
import { DEEP_LINKS, PACKAGES, PROFILE_AXES, THEMES, formatHash, parseHash, profileIndex, type Profile, type WorkbenchPackage } from "./routes.mjs";
import { ErrorBoundary } from "@gui3/patterns";
import { PANES } from "./panes";
import DATA from "gui3:workbench-data";

const pkgIndex = (dir: string) => PACKAGES.findIndex(p => p.dir === dir);
const GROUPS = [...new Set(PACKAGES.map(p => p.group))];
const GROUP_BASE = 1000;
/** Explorer nodes: packages keep IDs 0..22 (ID 0 is @gui3/gallery, a real node); groups use 1000+. */
const TREE_NODES: TreeNode[] = [
  ...GROUPS.map((g, at) => ({ id: GROUP_BASE + at, parentId: null, label: g })),
  ...PACKAGES.map((p, at) => ({ id: at, parentId: GROUP_BASE + GROUPS.indexOf(p.group), label: p.title, description: `${p.node} · ${p.name}` })),
];
const PANEL_TABS = ["Problems", "Coverage", "Graph", "Tarballs"] as const;

function Glyph({ slug, size = 16 }: { slug: string; size?: 12 | 14 | 16 | 20 | 24 }) {
  const id = iconIdOf(slug) ?? iconIdOf("circle-large-outline");
  return id === null ? null : <Gui3Icon iconId={id} sizePx={size} />;
}

function routeTarget(): string {
  const host = document.getElementById("gui3-workbench");
  const route = host?.dataset.route ?? "";
  return DEEP_LINKS[route] ?? "gui3-gallery";
}

function describe(el: Element | null): string {
  if (!(el instanceof HTMLElement) || el === document.body) return "none";
  const role = el.getAttribute("role") ?? el.tagName.toLowerCase();
  const name = el.getAttribute("aria-label") ?? el.textContent?.trim().slice(0, 40) ?? "";
  return `${role}${name ? ` “${name}”` : ""}`;
}

export function App() {
  const initial = useMemo(() => parseHash(window.location.hash), []);
  const first = initial.pkg ?? routeTarget();
  const [profile, setProfile] = useState<Profile>(initial.profile);
  const [open, setOpen] = useState<string[]>(first === "gui3-gallery" ? [first] : ["gui3-gallery", first]);
  const [active, setActive] = useState<string>(first);
  const [expanded, setExpanded] = useState<number[]>(TREE_NODES.filter(n => n.id >= GROUP_BASE).map(n => n.id));
  const [narrow, setNarrow] = useState(() => window.matchMedia("(max-width: 735px)").matches);
  const [sidebar, setSidebar] = useState(() => !window.matchMedia("(max-width: 530px)").matches);
  const [aux, setAux] = useState(() => !window.matchMedia("(max-width: 735px)").matches);
  const [panel, setPanel] = useState(() => !window.matchMedia("(max-width: 530px)").matches);
  const [panelTab, setPanelTab] = useState<(typeof PANEL_TABS)[number]>("Problems");
  const [panelSize, setPanelSize] = useState(180);
  const [palette, setPalette] = useState(false);
  const [focus, setFocus] = useState("none");
  const [query, setQuery] = useState("");
  const [activity, setActivity] = useState<NestedActivityState>({ activeGroupId: "workspace", activeViewByGroup: { workspace: "explorer", search: "packages", analysis: "coverage" }, pinnedViewIdsByGroup: { workspace: ["explorer", "outline"], search: ["packages", "icons", "tokens"], analysis: ["coverage", "graph", "problems"] } });
  const opener = useRef<HTMLElement | null>(null);
  const railRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const editorRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pkg = PACKAGES[pkgIndex(active)] as WorkbenchPackage;
  const activeId = pkgIndex(active);

  const openPackage = useCallback((dir: string) => {
    setOpen(list => (list.includes(dir) ? list : [...list, dir]));
    setActive(dir);
  }, []);
  const closeTab = useCallback((dir: string) => {
    setOpen(list => {
      const next = list.filter(d => d !== dir);
      if (dir === active) setActive(next[Math.max(0, list.indexOf(dir) - 1)] ?? "gui3-gallery");
      return next.length ? next : ["gui3-gallery"];
    });
  }, [active]);
  const showPalette = useCallback(() => { opener.current = document.activeElement as HTMLElement; setPalette(true); }, []);

  // Profile -> the one .gui3-root frame (theme/density via AtlasFrame, chrome and tabs as token data attributes).
  useEffect(() => {
    const frame = document.querySelector<HTMLElement>(".g3af-frame");
    if (!frame) return;
    frame.dataset.gui3Chrome = profile.activity === "compact" ? "compact" : "regular";
    frame.dataset.gui3Tabs = profile.tabs;
    document.body.dataset.gui3Theme = profile.theme;
  }, [profile]);
  useEffect(() => {
    const hash = formatHash(active === "gui3-gallery" && !window.location.hash ? null : active, profile);
    if (hash !== window.location.hash && (hash || window.location.hash)) history.replaceState(null, "", hash || window.location.pathname + window.location.search);
    document.title = `${pkg.title} · GUI3 Workbench`;
  }, [active, profile, pkg.title]);
  useEffect(() => {
    const onFocus = () => setFocus(describe(document.activeElement));
    const media = window.matchMedia("(max-width: 735px)");
    const onMedia = () => { setNarrow(media.matches); setAux(!media.matches); };
    const onHash = () => { const next = parseHash(window.location.hash); if (next.pkg !== null) openPackage(next.pkg); setProfile(next.profile); };
    const onKey = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (event.key === "F1" || ((event.ctrlKey || event.metaKey) && event.shiftKey && key === "p")) { event.preventDefault(); showPalette(); }
      else if ((event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey && key === "b") { event.preventDefault(); setSidebar(v => !v); }
      else if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.altKey && key === "b") { event.preventDefault(); setAux(v => !v); }
      else if ((event.ctrlKey || event.metaKey) && !event.shiftKey && key === "j") { event.preventDefault(); setPanel(v => !v); }
    };
    document.addEventListener("focusin", onFocus);
    document.addEventListener("keydown", onKey);
    media.addEventListener("change", onMedia);
    window.addEventListener("hashchange", onHash);
    return () => { document.removeEventListener("focusin", onFocus); document.removeEventListener("keydown", onKey); media.removeEventListener("change", onMedia); window.removeEventListener("hashchange", onHash); };
  }, [openPackage, showPalette]);
  const latest = useRef({ active, profile, open });
  latest.current = { active, profile, open };
  useEffect(() => {
    Object.assign(window, { gui3Workbench: { state: () => ({ ...latest.current, profileIndex: profileIndex(latest.current.profile) }), open: openPackage, setProfile, packages: PACKAGES } });
    document.body.dataset.ready = "true";
  }, [openPackage]);

  const commands = useMemo(() => [
    ...PACKAGES.map(p => ({ id: `open.${p.dir}`, label: `Open ${p.title} (${p.name})`, keywords: [p.node, p.group], run: () => openPackage(p.dir) })),
    { id: "view.sidebar", label: "View: Toggle Primary Side Bar", keywords: ["Ctrl+B"], run: () => setSidebar(v => !v) },
    { id: "view.panel", label: "View: Toggle Panel", keywords: ["Ctrl+J"], run: () => setPanel(v => !v) },
    { id: "view.aux", label: "View: Toggle Secondary Side Bar", keywords: ["Ctrl+Alt+B"], run: () => setAux(v => !v) },
    ...THEMES.map(([id, label]) => ({ id: `theme.${id}`, label: `Preferences: Color Theme ${label}`, keywords: [id], run: () => setProfile(p => ({ ...p, theme: id })) })),
    ...PROFILE_AXES.density.map(d => ({ id: `density.${d}`, label: `Preferences: Density ${d}`, keywords: [], run: () => setProfile(p => ({ ...p, density: d })) })),
    ...PROFILE_AXES.activity.map(a => ({ id: `activity.${a}`, label: `Preferences: Activity Bar ${a === "regular" ? "Regular 48px" : "Compact 36px"}`, keywords: [], run: () => setProfile(p => ({ ...p, activity: a })) })),
    ...PROFILE_AXES.tabs.map(t => ({ id: `tabs.${t}`, label: `Preferences: Editor Tabs ${t}`, keywords: [], run: () => setProfile(p => ({ ...p, tabs: t })) })),
    ...DATA.tokens.map(t => ({ id: `token.${t.css}`, label: `Token: ${t.css}`, keywords: t.host, run: () => openPackage("gui3-tokens") })),
    ...DATA.cases.map(c => ({ id: `case.${c.id}`, label: `Case: ${c.rule} · ${c.id}`, keywords: [c.kind], run: () => { openPackage("gui3-conventions-coverage"); setPanel(true); setPanelTab("Coverage"); } })),
    ...glyphs.map(g => ({ id: `icon.${g.id}`, label: `Icon: ${g.n} (ID ${g.id})`, keywords: g.a ?? [], run: () => openPackage("gui3-icons") })),
  ], [openPackage]);

  const setAxis = (axis: keyof Profile) => (value: string) => setProfile(p => ({ ...p, [axis]: value }));
  const toggle = (label: string, pressed: boolean, run: () => void, slug: string) => (
    <Button className="g3wb-bar-item" aria-label={label} title={label} aria-pressed={pressed} onCommand={run}><Glyph slug={slug} /></Button>
  );
  const titlebar = (
    <div role="toolbar" aria-label="Title bar" className="g3wb-titlebar" data-bar="titlebar">
      <span className="g3wb-product" aria-hidden="true"><Glyph slug="layers" /></span>
      <strong className="g3wb-window-title" data-part="window-title">GUI3 Workbench · {pkg.title}</strong>
      <Button className="g3wb-bar-item g3wb-palette-trigger" aria-haspopup="dialog" aria-label="Command Palette (Ctrl+Shift+P, F1)" title="Search packages, icons, tokens and cases" onCommand={showPalette}><Glyph slug="search" /><span>Search packages, icons, tokens and cases</span><Kbd>Ctrl+Shift+P</Kbd></Button>
      <div className="g3wb-profile" role="group" aria-label="Profile matrix">
        <Select aria-label="Color theme" value={profile.theme} onCommand={c => setAxis("theme")(c.value)}>{THEMES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</Select>
        <Select aria-label="Density" value={profile.density} onCommand={c => setAxis("density")(c.value)}>{PROFILE_AXES.density.map(d => <option key={d} value={d}>{d}</option>)}</Select>
        <Select aria-label="Activity bar" value={profile.activity} onCommand={c => setAxis("activity")(c.value)}><option value="regular">Activity 48px</option><option value="compact">Activity 36px</option></Select>
        <Select aria-label="Editor tabs" value={profile.tabs} onCommand={c => setAxis("tabs")(c.value)}><option value="regular">Tabs 35px</option><option value="compact">Tabs 22px</option><option value="wrapped">Tabs wrapped</option></Select>
        <Badge data-part="profile-index">Profile {profileIndex(profile) + 1}/48</Badge>
      </div>
      <div className="g3wb-toggles">
        {toggle("Toggle Primary Side Bar (Ctrl+B)", sidebar, () => setSidebar(v => !v), "layout-sidebar-left")}
        {toggle("Toggle Panel (Ctrl+J)", panel, () => setPanel(v => !v), "layout-panel")}
        {toggle("Toggle Secondary Side Bar (Ctrl+Alt+B)", aux, () => setAux(v => !v), "layout-sidebar-right")}
      </div>
    </div>
  );

  const RAIL = [["workspace", "Workspace", "files"], ["search", "Search", "search"], ["analysis", "Analysis", "graph"]] as const;
  const view = (id: string, label: string, slug: string) => ({ id, label, icon: <Glyph slug={slug} /> });
  const groups = [
    { id: "workspace", label: "Workspace", views: [view("explorer", "Explorer", "files"), view("outline", "Outline", "symbol-class")] },
    { id: "search", label: "Search", views: [view("packages", "Packages", "package"), view("icons", "Icons", "symbol-misc"), view("tokens", "Tokens", "symbol-color")] },
    { id: "analysis", label: "Analysis", views: [view("coverage", "Coverage", "pass"), view("graph", "Graph", "type-hierarchy"), view("problems", "Problems", "warning")] },
  ];
  const railKeys = (event: ReactKeyboardEvent, at: number) => {
    const next = ({ ArrowDown: (at + 1) % 3, ArrowUp: (at + 2) % 3, Home: 0, End: 2 } as Record<string, number>)[event.key];
    if (next === undefined) return;
    event.preventDefault();
    railRefs.current[RAIL[next][0]]?.focus();
  };
  const activitybar = (
    <nav aria-label="Activity bar" className="g3wb-rail">
      <div role="toolbar" aria-orientation="vertical" aria-label="Primary activities">
        {RAIL.map(([id, label, slug], at) => (
          <Button key={id} ref={el => { railRefs.current[id] = el; }} className="g3wb-rail-item" aria-label={label} title={label} data-activity={id}
            aria-pressed={sidebar && activity.activeGroupId === id} tabIndex={activity.activeGroupId === id ? 0 : -1} onKeyDown={event => railKeys(event, at)}
            onCommand={() => { if (activity.activeGroupId === id) setSidebar(v => !v); else { setActivity(s => ({ ...s, activeGroupId: id })); setSidebar(true); } }}>
            <Glyph slug={slug} size={profile.activity === "compact" ? 16 : 24} />
          </Button>
        ))}
      </div>
    </nav>
  );

  const q = query.trim().toLowerCase();
  const treeCommand = (command: TreeCommand) => {
    if (command.type === "expand") setExpanded(list => (command.expanded ? [...list, command.id] : list.filter(n => n !== command.id)));
    else if ((command.type === "select" || command.type === "activate") && command.id >= 0 && command.id < PACKAGES.length) openPackage(PACKAGES[command.id].dir);
  };
  const renderView = (group: { id: string }, view: { id: string } | undefined): ReactNode => {
    const v = view?.id;
    if (group.id === "workspace" && v === "explorer") return (
      <div className="g3wb-explorer" data-view="explorer">
        <Tree label="GUI3 packages" nodes={TREE_NODES} expandedIds={expanded} selectedIds={[activeId]} activeId={activeId} onCommand={treeCommand} />
      </div>
    );
    if (group.id === "workspace") return (
      <ol className="g3wb-outline" data-view="outline">{DATA.items.filter(i => i.package === pkg.name).slice(0, 60).map(i => <li key={i.id}><code>{i.name}</code> <span className="g3wb-muted">{i.kind}</span></li>)}</ol>
    );
    if (group.id === "search") {
      const hits = v === "icons" ? glyphs.filter(g => !q || g.n.includes(q)).slice(0, 80).map(g => ({ key: `i${g.id}`, label: `${g.n} · ${g.id}`, slug: g.n, run: () => openPackage("gui3-icons") }))
        : v === "tokens" ? DATA.tokens.filter(t => !q || t.css.includes(q)).slice(0, 80).map(t => ({ key: t.css, label: t.css, slug: "symbol-color", run: () => openPackage("gui3-tokens") }))
        : PACKAGES.filter(p => !q || `${p.title} ${p.name} ${p.node}`.toLowerCase().includes(q)).map(p => ({ key: p.dir, label: `${p.node} · ${p.title}`, slug: p.icon, run: () => openPackage(p.dir) }));
      return (
        <div className="g3wb-search" data-view={v}>
          <Input type="search" aria-label={`Search ${v}`} placeholder={`Search ${v}`} value={query} onCommand={c => setQuery(c.value)} />
          <ul>{hits.map(h => <li key={h.key}><Button className="g3wb-hit" onCommand={h.run}><Glyph slug={h.slug} /> {h.label}</Button></li>)}</ul>
        </div>
      );
    }
    if (v === "graph") return <ol className="g3wb-outline" data-view="graph">{DATA.graph.map(n => <li key={n.id}><code>{n.id}</code> {n.package} <span className="g3wb-muted">← {n.runtime.join(", ") || "root"}</span></li>)}</ol>;
    if (v === "problems") return <p className="g3wb-pad" data-view="problems">{DATA.problems.length} problem(s) from @gui3/design-governance and @gui3/lint.</p>;
    return <ol className="g3wb-outline" data-view="coverage">{DATA.rules.map(r => <li key={r.id}><code>{r.id}</code> {r.title} <Badge>{r.cases}</Badge></li>)}</ol>;
  };
  const explorer = (
    <aside aria-label="Primary side bar" onKeyDownCapture={event => { if (event.key === "Escape" && narrow) { setSidebar(false); railRefs.current[activity.activeGroupId]?.focus(); } }}>
      <NestedActivityBar groups={groups} state={activity} onStateChange={setActivity} primaryRail="host" renderPanel={renderView} />
    </aside>
  );

  const tabKeys = (event: ReactKeyboardEvent, at: number) => {
    const n = open.length;
    const next = ({ ArrowRight: (at + 1) % n, ArrowLeft: (at + n - 1) % n, Home: 0, End: n - 1 } as Record<string, number>)[event.key];
    if (event.key === "Delete") { event.preventDefault(); closeTab(open[at]); return; }
    if (next === undefined) return;
    event.preventDefault();
    tabRefs.current[next]?.focus();
    setActive(open[next]);
  };
  const startResize = (event: ReactPointerEvent<HTMLDivElement>) => {
    const startY = event.clientY, start = panelSize;
    const move = (e: PointerEvent) => setPanelSize(Math.max(80, Math.min(480, start - (e.clientY - startY))));
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  const panelBody = panelTab === "Problems" ? (
    <ul className="g3wb-problems">{DATA.problems.length === 0 ? <li><Glyph slug="pass" /> No problems: governance layers 1–6 and @gui3/lint report 0 findings.</li> : DATA.problems.map((p, i) => <li key={i}><Glyph slug="warning" /> <code>{p.rule}</code> {p.path}:{p.line} {p.message}</li>)}</ul>
  ) : panelTab === "Coverage" ? (
    <table className="g3wb-table"><thead><tr><th scope="col">Rule</th><th scope="col">Positive</th><th scope="col">Fault</th><th scope="col">Owner</th></tr></thead>
      <tbody>{DATA.rules.map(r => <tr key={r.id}><td><code>{r.id}</code> {r.title}</td><td>{r.positive}</td><td>{r.fault}</td><td><code>{r.owner}</code></td></tr>)}</tbody></table>
  ) : panelTab === "Graph" ? (
    <ol className="g3wb-dag">{DATA.graph.map(n => <li key={n.id}><code>{n.id}</code> {n.package}{n.runtime.length ? <span className="g3wb-muted"> needs {n.runtime.join(", ")}</span> : null}</li>)}</ol>
  ) : (
    <table className="g3wb-table"><thead><tr><th scope="col">Package</th><th scope="col">Version</th><th scope="col">Tarball SHA-256</th></tr></thead>
      <tbody>{DATA.tarballs.map(t => <tr key={t.name}><td><code>{t.name}</code></td><td>{t.version}</td><td><code className="g3wb-hash">{t.sha256}</code></td></tr>)}</tbody></table>
  );
  const editor = (
    <section ref={editorRef} id="gui3-editor" aria-label="Editor group" className="g3wb-editor" inert={narrow && (sidebar || aux) ? true : undefined}>
      <div role="tablist" aria-label="Open editors" className="g3wb-tabs" data-tabs={profile.tabs}>
        {open.map((dir, at) => {
          const p = PACKAGES[pkgIndex(dir)];
          return (
            <div key={dir} className="g3wb-tab" data-active={dir === active}>
              <Button ref={el => { tabRefs.current[at] = el; }} role="tab" id={`tab-${dir}`} aria-selected={dir === active} aria-controls="gui3-editor-pane" tabIndex={dir === active ? 0 : -1}
                data-tab={dir} className="g3wb-tab-label" onKeyDown={event => tabKeys(event, at)} onCommand={() => setActive(dir)}><Glyph slug={p.icon} /> {p.title}</Button>
              {/* Pointer affordance only; keyboard users close the focused tab with Delete (Code-OSS keeps tab close out of the tab order too). */}
              <span className="g3wb-tab-close" aria-hidden="true" title={`Close ${p.title}`} data-close={dir} onClick={() => closeTab(dir)}><Glyph slug="close" size={14} /></span>
            </div>
          );
        })}
      </div>
      <nav aria-label="Breadcrumbs" className="g3wb-breadcrumbs"><span>GUI3</span><Glyph slug="chevron-right" size={14} /><span>{pkg.group}</span><Glyph slug="chevron-right" size={14} /><span>{pkg.node} · {pkg.name}</span><Glyph slug="chevron-right" size={14} /><span>atlas/pane.tsx</span></nav>
      <div className="g3wb-editor-split" style={{ gridTemplateRows: panel ? `minmax(0, 1fr) auto ${panelSize}px` : "minmax(0, 1fr)" }}>
        <div role="tabpanel" id="gui3-editor-pane" aria-labelledby={`tab-${active}`} className="g3wb-canvas" data-package={active} tabIndex={-1}>
          <ErrorBoundary key={active} region={`${pkg.title} editor`} onError={error => console.error(`[gui3] ${pkg.name} pane: ${error.message}`)}>{createElement(PANES[active], { theme: profile.theme })}</ErrorBoundary>
        </div>
        {panel && <>
          <div role="separator" aria-orientation="horizontal" aria-label="Resize panel" aria-valuenow={panelSize} aria-valuemin={80} aria-valuemax={480} tabIndex={0} className="g3wb-sash" onPointerDown={startResize}
            onKeyDown={event => { const d = event.key === "ArrowUp" ? 20 : event.key === "ArrowDown" ? -20 : 0; if (d !== 0) { event.preventDefault(); setPanelSize(s => Math.max(80, Math.min(480, s + d))); } }} />
          <section className="g3wb-panel" aria-label="Panel">
            <div role="tablist" aria-label="Panel views" className="g3wb-panel-tabs">
              {PANEL_TABS.map(t => <Button key={t} role="tab" aria-selected={t === panelTab} tabIndex={t === panelTab ? 0 : -1} data-panel-tab={t} className="g3wb-panel-tab" onCommand={() => setPanelTab(t)}>{t}{t === "Problems" ? ` ${DATA.problems.length}` : ""}</Button>)}
            </div>
            <div role="tabpanel" aria-label={panelTab} className="g3wb-panel-body">{panelBody}</div>
          </section>
        </>}
      </div>
    </section>
  );

  const items = DATA.items.filter(i => i.package === pkg.name);
  const firstItem = items.find(i => i.kind === "component") ?? items[0];
  const inspector = (
    <aside aria-label="Secondary side bar" className="g3wb-aux" onKeyDownCapture={event => { if (event.key === "Escape" && narrow) { setAux(false); editorRef.current?.focus(); } }}>
      <h2 className="g3wb-view-title">Convention Atlas</h2>
      <dl className="g3wb-facts"><dt>Package</dt><dd><code>{pkg.name}</code></dd><dt>Node</dt><dd>{pkg.node}</dd><dt>Version</dt><dd>{DATA.tarballs.find(t => t.name === pkg.name)?.version ?? "—"}</dd><dt>Registry items</dt><dd>{items.length}</dd></dl>
      <h3 className="g3wb-h3">States</h3>
      <ul className="g3wb-states">{["default", "hover", "focus-visible", "selected", "disabled"].map(s => <li key={s} data-state={s}>{s}</li>)}</ul>
      <h3 className="g3wb-h3">Focus</h3>
      <p className="g3wb-focus" aria-live="polite" data-part="focus-readout">{focus}</p>
      <h3 className="g3wb-h3">Tokens</h3>
      <ul className="g3wb-token-map">{DATA.tokens.filter(t => t.host.length).slice(0, 8).map(t => <li key={t.css}><code>{t.css}</code><code className="g3wb-muted">↔ {t.host[0]}</code></li>)}</ul>
      {firstItem !== undefined && <>
        <h3 className="g3wb-h3">Use it</h3>
        <pre className="g3wb-code">{`npx gui3 add ${firstItem.name}\n${firstItem.import}`}</pre>
        <CopyButton text={`npx gui3 add ${firstItem.name}`}>Copy add command</CopyButton>
        <CopyButton text={firstItem.import}>Copy TSX import</CopyButton>
      </>}
    </aside>
  );

  const statusbar = (
    <div role="toolbar" aria-label="Status bar" className="g3wb-statusbar" data-bar="statusbar">
      <span><Glyph slug="source-control" size={14} /> v{DATA.version}</span>
      <Button className="g3wb-status-item" aria-label={`Problems: ${DATA.problems.length}`} onCommand={() => { setPanel(true); setPanelTab("Problems"); }}><Glyph slug={DATA.problems.length ? "warning" : "pass"} size={14} /> {DATA.problems.length}</Button>
      <span className="g3wb-status-grow">{pkg.node} · {pkg.name}</span>
      <span data-part="status-profile">{THEMES.find(t => t[0] === profile.theme)?.[1]} · {profile.density} · {profile.activity === "compact" ? "36px" : "48px"} · tabs {profile.tabs}</span>
      <span>Code-OSS {DATA.codeOss}</span>
    </div>
  );

  return (
    <>
      <a className="g3wb-skip" href="#gui3-editor-pane">Skip to editor</a>
      <AtlasFrame className="g3af-catalog g3wb" theme={profile.theme} density={profile.density} titlebar={titlebar} activitybar={activitybar} explorer={explorer}
        editor={editor} inspector={inspector} statusbar={statusbar} explorerOpen={sidebar} inspectorOpen={aux}>
        {palette && <CommandPalette open title="Command Palette" triggerRef={opener as never} returnFocusRef={opener as never} onClose={() => setPalette(false)} commands={commands} />}
      </AtlasFrame>
    </>
  );
}
