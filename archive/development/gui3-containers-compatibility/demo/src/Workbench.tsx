import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Button, Kbd, Select } from "@gui3/primitives";
import { CommandPalette, Drawer, Modal, SplitPane, Toolbar, type ToolbarAction } from "@gui3/containers";
import { Icon } from "@gui3/ux-core/icons";
import { captureById, captures } from "./captures.js";
import { CaptureExplorer } from "./CaptureExplorer.js";
import { CaptureInspector, CaptureProperties, type Activity } from "./CaptureInspector.js";
import { ReviewGuide } from "./ReviewGuide.js";

const actions: readonly ToolbarAction[] = [
  { id: "next", label: "Next capture", shortLabel: "Next", icon: "sort-precedence" },
  { id: "information", label: "Capture information", shortLabel: "Info", icon: "inspect" },
  { id: "settings", label: "Capture settings", shortLabel: "Settings", icon: "settings" },
  { id: "palette", label: "Command palette", shortLabel: "Commands", icon: "ellipsis" },
];

const widths = ["Full", "736", "735", "531", "530", "320"];
const host = "https://gui3-ux-core-atlas.duongtu.chatgpt.site";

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
  const style = width === "Full" ? undefined : { "--review-pane-width": width + "px" } as CSSProperties;
  const indexHref = location.protocol === "file:" ? host + "/" : "./";
  const packageHref = (location.protocol === "file:" ? host + "/" : "./") + "gui3-containers-0.1.0-alpha.3.tgz";
  return <main className="gui3-root review-root" data-gui3-theme={theme} data-gui3-density={density}>
    <header className="site-bar"><div className="page-width site-bar-inner">
      <a href={indexHref} className="atlas-link"><Icon name="list-tree"/><span>GUI3</span> <span>UX Core Atlas</span></a>
      <span className="package-tag">containers <span>0.1.0-alpha.3</span></span>
    </div></header>
    <div className="page-width review-page">
      <header className="page-heading"><div><p className="section-id">N07 <span>/</span> Containers</p><h1>Container workbench</h1>
        <p className="page-intro">Review selection, focus and layout in a live capture inspector.</p></div>
        {companion && <strong className="window-tag">Companion window</strong>}
      </header>
      <ReviewGuide onAux={openCompanion}/>
      <div className="workspace-heading"><div><Icon name="inspect"/><strong>Signal inspector</strong></div>
        <label className="width-picker">Workspace width<Select aria-label="Workspace width" value={width} onCommand={e => setWidth(e.value)}>
          {widths.map(size => <option key={size} value={size}>{size === "Full" ? "Full width" : size + " px"}</option>)}</Select></label></div>
      <section className="workspace-fit" style={style} aria-label="Signal inspector workspace">
        <Toolbar label="Capture actions" actions={actions} onCommand={e => run(String(e.id))}/>
        <div className="work-panes"><SplitPane primaryLabel="Capture explorer width" defaultSize={236} minSize={170}
          minSecondarySize={250} storageKey={companion ? "atlas.n07.companion" : "atlas.n07.main"}
          onCommand={e => log("Explorer resized to " + Math.round(e.size) + " px", selected)}
          primary={<CaptureExplorer selected={selected} onSelect={id => choose(id, "Selected")}/>}>
          <CaptureInspector record={record} activity={activity} recordEvent={log}/>
        </SplitPane></div>
        <footer className="status-line"><span role="status"><Icon name="list-tree"/>{status}</span><span className="fixture-label">Synthetic captures</span></footer>
      </section>
      <div className="review-links"><p className="review-foot"><Kbd>Ctrl</Kbd><span>/</span><Kbd>⌘</Kbd><span>+</span><Kbd>K</Kbd> opens commands in the active window.</p>
        <a className="package-download" href={packageHref} download>Download N07 package (.tgz)</a></div>
    </div>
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
  </main>;
}
