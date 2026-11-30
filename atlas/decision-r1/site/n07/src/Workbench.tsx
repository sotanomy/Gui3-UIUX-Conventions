import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { AtlasFrame } from "@gui3/atlas-framework";
import "@gui3/atlas-framework/styles.css";
import { Button, Select } from "@gui3/primitives";
import { CommandPalette, Drawer, Modal, SplitPane, Toolbar, type ToolbarAction } from "@gui3/containers";
import { Icon } from "@gui3/ux-core/icons";
import { captureById, captures } from "./captures.js";
import { CaptureExplorer } from "./CaptureExplorer.js";
import { CaptureInspector, CaptureProperties, type Activity } from "./CaptureInspector.js";
import { ScenarioSource } from "./ScenarioSource.js";
import { ScenarioDetails } from "./ScenarioDetails.js";
import { scenarioFromHash, scenarios } from "./scenarios.js";
import "./workframe.css";

const actions: readonly ToolbarAction[] = [
  { id: "next", label: "Next capture", shortLabel: "Next", icon: "sort-precedence" },
  { id: "information", label: "Capture information", shortLabel: "Info", icon: "inspect" },
  { id: "settings", label: "Capture settings", shortLabel: "Settings", icon: "settings" },
  { id: "palette", label: "Command palette", shortLabel: "Commands", icon: "ellipsis" },
];

const widths = ["Full", "736", "735", "531", "530", "320"];
const host = "https://gui3-ux-core-atlas.duongtu.chatgpt.site";

const groups = [
  { title: "Layout", ids: ["panes", "tabs"] },
  { title: "Overlays", ids: ["preview", "layers"] },
  { title: "Commands & windows", ids: ["commands", "windows"] },
];

const componentNames: Record<string, string> = {
  panes: "SplitPane SidebarViewFrame", tabs: "Tabs Card ScrollArea CollapsibleSection",
  preview: "PreviewModal", layers: "Drawer Modal", commands: "Toolbar ActionBar CommandPalette",
  windows: "Portal ownerDocument focus",
};
const tryLabels: Record<string, string> = {
  preview: "Open preview", panes: "Focus separator", tabs: "Focus tabs",
  commands: "Open commands", layers: "Open settings", windows: "Open companion",
};
const themes = [["light", "GitHub Light Default"], ["dark", "One Dark Pro"], ["hc-light", "High Contrast Light"], ["hc-dark", "High Contrast Dark"]];
const densities = [["compact", "Compact"], ["comfortable", "Comfortable"], ["touch", "Touch"]];
const groupFor = (id: string) => groups.find(group => group.ids.includes(id))!.title;
const editorViews = ["Specimen", "Source"] as const;
type EditorView = typeof editorViews[number];

export function Workbench() {
  const [selected, setSelected] = useState(captures[0].id);
  const [width, setWidth] = useState(widths[0]);
  const [theme, setTheme] = useState("light");
  const [density, setDensity] = useState("compact");
  const [drawer, setDrawer] = useState(false);
  const [modal, setModal] = useState(false);
  const [palette, setPalette] = useState(false);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [status, setStatus] = useState("Ready to review");
  const [scenario, setScenario] = useState(scenarioFromHash);
  const [editorView, setEditorView] = useState<EditorView>("Specimen");
  const [query, setQuery] = useState("");
  const [folded, setFolded] = useState<string[]>([]);
  const [explorer, setExplorer] = useState(() => window.matchMedia("(min-width: 881px)").matches);
  const [details, setDetails] = useState(() => window.matchMedia("(min-width: 1121px)").matches);
  const explorerButton = useRef<HTMLButtonElement>(null);
  const detailsButton = useRef<HTMLButtonElement>(null);
  const filterInput = useRef<HTMLInputElement>(null);
  const editorHeading = useRef<HTMLHeadingElement>(null);
  const mobile = () => window.matchMedia("(max-width: 880px)").matches;
  const terms = query.trim().toLowerCase();
  const matches = scenarios.filter(item =>
    [item.title, groupFor(item.id), componentNames[item.id]].join(" ").toLowerCase().includes(terms));

  useEffect(() => {
    const onHash = () => setScenario(scenarioFromHash());
    window.addEventListener("hashchange", onHash);
    const small = window.matchMedia("(max-width: 880px)");
    const medium = window.matchMedia("(max-width: 1120px)");
    const adapt = () => { setExplorer(!small.matches); setDetails(!medium.matches); };
    small.addEventListener("change", adapt);
    medium.addEventListener("change", adapt);
    return () => {
      window.removeEventListener("hashchange", onHash);
      small.removeEventListener("change", adapt);
      medium.removeEventListener("change", adapt);
    };
  }, []);

  function toggleExplorer(search = false) {
    setExplorer(search || !explorer);
    if (mobile()) setDetails(false);
    if (search) requestAnimationFrame(() => filterInput.current?.focus());
  }
  function toggleDetails() {
    setDetails(!details);
    if (mobile()) setExplorer(false);
  }
  function closePanel(which: "explorer" | "details") {
    if (which === "explorer") { setExplorer(false); explorerButton.current?.focus(); }
    else { setDetails(false); detailsButton.current?.focus(); }
  }
  function selectScenario() {
    setEditorView("Specimen");
    if (mobile()) {
      setExplorer(false);
      requestAnimationFrame(() => editorHeading.current?.focus());
    }
  }
  const nextEvent = useRef(0);
  const drawerTrigger = useRef<HTMLElement>(null);
  const modalTrigger = useRef<HTMLElement>(null);
  const paletteTrigger = useRef<HTMLElement>(null);
  const record = captureById(selected);
  const companion = new URLSearchParams(window.location.search).get("window") === "companion";

  const log = useCallback((message: string, subject: string) => {
    const id = ++nextEvent.current;
    setActivity(entries => [{id, message, subject}, ...entries].slice(0, 100));
    setStatus(message);
  }, []);

  function choose(id: string, source: string) {
    setSelected(id);
    log(source + " · " + captureById(id).label, id);
  }
  function openPalette() {
    paletteTrigger.current = document.activeElement as HTMLElement;
    setPalette(true);
  }
  function run(id: string, returnTarget = document.activeElement as HTMLElement) {
    if (id === "next") choose(captures[(captures.findIndex(c => c.id === selected)+1) % captures.length].id, "Next capture");
    else if (id === "information") { modalTrigger.current = returnTarget; setModal(true); }
    else if (id === "settings") { drawerTrigger.current = returnTarget; setDrawer(true); }
    else if (id === "palette") openPalette();
  }
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (!palette) openPalette();
      }
    };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [palette]);
  function openCompanion() {
    const url = new URL(window.location.href);
    url.searchParams.set("window", "companion");
    url.hash = "windows";
    const secondary = window.open(url.toString(), "gui3-container-atlas-companion", "popup,width=900,height=780");
    setStatus(secondary ? "Companion window opened" : "Allow pop-ups to open the companion window");
  }
  function tryScenario() {
    const work = document.querySelector(".workspace-fit");
    switch (scenario.id) {
      case "preview": {
        const button = work?.querySelector<HTMLButtonElement>(".preview-trigger");
        button?.focus();
        button?.click();
        break;
      }
      case "panes": {
        const separator = work?.querySelector<HTMLElement>('[role="separator"]');
        if (separator?.offsetWidth) separator.focus();
        else {
          setStatus("The panes stack at this width. Widen the specimen to use the separator.");
          document.querySelector<HTMLSelectElement>(".wf-width select")?.focus();
        }
        break;
      }
      case "tabs": work?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus(); break;
      case "commands": openPalette(); break;
      case "layers": run("settings"); break;
      case "windows": openCompanion(); break;
    }
  }
  const style = width === "Full" ? undefined : { "--review-pane-width": width + "px" } as CSSProperties;
  const indexHref = location.protocol === "file:" ? host + "/" : "./";
  const packageHref = (location.protocol === "file:" ? host + "/" : "./") + "gui3-containers-0.1.0-alpha.3.tgz";
  const options = (choices: string[][]) => choices.map(([value, label]) => <option key={value} value={value}>{label}</option>);
  return <AtlasFrame className="review-root n07-workframe" theme={theme} density={density}
    bodyClassName="wf-body" explorerOpen={explorer} inspectorOpen={details}
    titlebar={
    <header className="wf-title">
      <a href={indexHref} className="wf-brand" aria-label="GUI3 UX Core Atlas"><Icon name="list-tree" size={20}/><strong>GUI3</strong></a>
      <span className="wf-product">Container Atlas</span>
      <button className="wf-command" onClick={openPalette} aria-label="Open command palette" title="Open command palette (Ctrl or Command + K)"><Icon name="search" size={14}/><span>Search commands</span><kbd>⌘ / Ctrl K</kbd></button>
      <div className="wf-prefs">
        <select aria-label="Workbench theme" value={theme} onChange={event => setTheme(event.target.value)}>{options(themes)}</select>
        <select aria-label="Workbench density" value={density} onChange={event => setDensity(event.target.value)}>{options(densities)}</select>
      </div>
    </header>}
    activitybar={
      <nav className="wf-rail" aria-label="Activity bar">
        <button ref={explorerButton} aria-label="Scenario explorer" aria-controls="n07-explorer" aria-expanded={explorer} title="Scenario explorer" onClick={() => toggleExplorer()}><Icon name="list-tree" size="activity"/></button>
        <button aria-label="Search scenarios" title="Search scenarios" onClick={() => toggleExplorer(true)}><Icon name="search" size="activity"/></button>
        <button ref={detailsButton} aria-label="Scenario details" aria-controls="n07-details" aria-expanded={details} title="Scenario details" onClick={toggleDetails}><Icon name="inspect" size="activity"/></button>
        <button className="wf-rail-bottom" aria-label="Workbench settings" title="Workbench settings" onClick={() => run("settings")}><Icon name="settings" size="activity"/></button>
      </nav>}
    explorer={<aside className="wf-explorer" id="n07-explorer" aria-label="Scenario explorer" hidden={!explorer} onKeyDown={event => { if (event.key === "Escape") {event.preventDefault(); closePanel("explorer");} }}>
        <div className="wf-side-heading"><h2>Explorer</h2><button title="Hide explorer" aria-label="Hide explorer" onClick={() => closePanel("explorer")}>×</button></div>
        <div className="wf-filter"><Icon name="filter" size={14}/><input ref={filterInput} type="search" aria-label="Filter scenarios" placeholder="Filter scenarios…" value={query} onChange={event => setQuery(event.target.value)}/></div>
        <nav aria-label="Scenarios" className="wf-tree">
          <div className="wf-tree-root">N07 Containers <span>{matches.length}</span></div>
          {groups.map(group => {
            const children = group.ids.map(id => matches.find(item => item.id === id)).filter(item => item !== undefined);
            if (!children.length) return null;
            const open = Boolean(terms) || !folded.includes(group.title);
            return <div key={group.title}>
              <button className="wf-group" aria-expanded={open} disabled={Boolean(terms)} onClick={() => setFolded(previous => previous.includes(group.title) ? previous.filter(x => x !== group.title) : [...previous, group.title])}>
                <i className="wf-chevron" aria-hidden="true"/>{group.title}
              </button>
              {open && <div className="wf-leaves">{children.map(item =>
                <a key={item.id} href={"#"+item.id} aria-current={scenario.id === item.id ? "page" : undefined} onClick={selectScenario}><i aria-hidden="true" />{item.title}</a>
              )}</div>}
            </div>;
          })}
          {!matches.length && <p className="wf-empty">No matching scenarios.</p>}
        </nav>
        <div className="wf-explorer-footer"><a href={(location.protocol === "file:" ? host + "/" : "./") + "gui3-atlas-framework.html"}>Atlas Framework</a><a href={indexHref}>UX Core Atlas</a><a href={packageHref} download>Download N07 package (.tgz)</a></div>
      </aside>}
    editor={<section className="wf-editor" aria-label="Scenario editor">
        <div className="wf-editor-tabs" role="tablist" aria-label="Scenario editor views">
          {editorViews.map(view =>
            <button role="tab" id={"tab-"+view} aria-controls={"panel-"+view} aria-selected={editorView === view} tabIndex={editorView === view ? 0 : -1} key={view}
              onClick={() => setEditorView(view)} onKeyDown={event => {
                if (!["ArrowLeft","ArrowRight","Home","End"].includes(event.key)) return;
                event.preventDefault();
                const next = event.key === "Home" ? "Specimen" : event.key === "End" ? "Source" : view === "Specimen" ? "Source" : "Specimen";
                setEditorView(next); document.getElementById("tab-"+next)?.focus();
              }}><Icon name={view === "Specimen" ? "inspect" : "copy"} size={14}/>{view === "Specimen" ? "Live preview" : "React source"}</button>)}
        </div>
        <div className="wf-path" aria-label="Scenario path"><span>Containers</span><i/><span>{groupFor(scenario.id)}</span><i/><strong>{scenario.title}</strong></div>
        <div className="wf-editor-scroll">
          <header className="wf-specimen-title"><div><h1 ref={editorHeading} tabIndex={-1}>{scenario.title}</h1><span>Signal inspector{companion ? " · Companion window" : ""}</span></div>
            {editorView === "Specimen" && <div className="wf-run-controls"><Button onCommand={tryScenario}>{tryLabels[scenario.id]}</Button><label className="wf-width">Width<select aria-label="Workspace width" value={width} onChange={event => setWidth(event.target.value)}>
              {widths.map(size => <option key={size} value={size}>{size === "Full" ? "Full width" : size + " px"}</option>)}</select></label></div>}
          </header>
          <div hidden={editorView !== "Specimen"} role="tabpanel" id="panel-Specimen" aria-labelledby="tab-Specimen">
            <section className="workspace-fit" style={style} aria-label="Signal inspector workspace" data-scenario={scenario.id}>
              <Toolbar label="Capture actions" actions={actions} onCommand={e => run(String(e.id))}/>
              <div className="work-panes"><SplitPane primaryLabel="Capture explorer width" defaultSize={236} minSize={170}
                minSecondarySize={250} storageKey={companion ? "atlas.n07.companion" : "atlas.n07.main"}
                onCommand={e => log("Explorer resized to " + Math.round(e.size) + " px", selected)}
                primary={<CaptureExplorer selected={selected} onSelect={id => choose(id, "Selected")}/>}>
                <CaptureInspector record={record} activity={activity} recordEvent={log}/>
              </SplitPane></div>
            </section>
          </div>
          <div hidden={editorView !== "Source"} role="tabpanel" id="panel-Source" aria-labelledby="tab-Source">
            {editorView === "Source" && <ScenarioSource scenario={scenario}/>}
          </div>
        </div>
      </section>}
    inspector={<aside id="n07-details" className="wf-details" aria-label="Scenario inspector" hidden={!details} onKeyDown={event => { if (event.key === "Escape" && !event.defaultPrevented) closePanel("details"); }}>
        <div className="wf-side-heading"><h2>Scenario inspector</h2><button title="Hide inspector" aria-label="Hide inspector" onClick={() => closePanel("details")}>×</button></div>
        <ScenarioDetails scenario={scenario} onAux={openCompanion}/>
      </aside>}
    statusbar={<footer className="wf-status">
      <span className="wf-active-package">@gui3/containers</span><span className="wf-version">0.1.0-alpha.3</span>
      <span className="wf-status-message" role="status">{status}</span><span className="wf-fixture">{record.id} · Synthetic captures</span>
    </footer>}>
    <Drawer open={drawer} onClose={() => setDrawer(false)} triggerRef={drawerTrigger} title="Capture settings">
      <div className="drawer-fields">
        <label>Theme<Select value={theme} onCommand={e => setTheme(e.value)}>
          <option value="light">GitHub Light Default</option><option value="dark">One Dark Pro</option><option value="hc-light">High Contrast Light</option><option value="hc-dark">High Contrast Dark</option></Select></label>
        <label>Density<Select value={density} onCommand={e => setDensity(e.value)}>
          <option value="compact">Compact</option><option value="comfortable">Comfortable</option><option value="touch">Touch</option></Select></label>
        <Button onCommand={openPalette}><Icon name="ellipsis"/>Open command palette</Button>
      </div>
    </Drawer>
    <Modal open={modal} onClose={() => setModal(false)} triggerRef={modalTrigger} title="Capture information">
      <div className="capture-information"><p className="subject-id">{record.id}</p><h3>{record.label}</h3><CaptureProperties record={record}/></div>
    </Modal>
    <CommandPalette open={palette} onClose={() => setPalette(false)} triggerRef={paletteTrigger}
      commands={actions.filter(action => action.id !== "palette").map(action => ({
        id: String(action.id), label: action.label, run: () => run(String(action.id),paletteTrigger.current ?? document.body)
      }))}/>
  </AtlasFrame>;
}
