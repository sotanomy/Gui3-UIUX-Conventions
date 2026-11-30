import { useRef, useState } from "react";
import { Button } from "@gui3/primitives";
import { Icon } from "@gui3/ux-core/icons";
import { HostSettings } from "./HostSettings.js";
import { SignalCatalog } from "./SignalCatalog.js";
import { SignalInspector } from "./SignalInspector.js";
import { signals } from "./signals.js";
import type { DataState, LogEntry, Signal } from "./signals.js";

export function App() {
  const atlas = useRef<HTMLElement>(null);
  const [instruction, setInstruction] = useState("Choose an example to focus its live control.");
  function showExample(selector: string, text: string) {
    setInstruction(text);
    atlas.current?.querySelector<HTMLElement>(selector)?.focus();
  }
  const [theme,setTheme] = useState("light");
  const [density,setDensity] = useState("compact");
  const [width,setWidth] = useState("auto");
  const [dataState,setDataState] = useState<DataState>("ready");
  const [selected,setSelected] = useState(signals[0]);
  const [query,setQuery] = useState("");
  const [locateRequest,setLocateRequest] = useState<{id: string} | null>(null);
  const [pinned,setPinned] = useState<Signal | undefined>();
  const [entries,setEntries] = useState<LogEntry[]>([{sequence:1,text:"Opened fixture",subject:signals[0].identifier}]);
  const viewed = pinned ?? selected;
  function record(text: string, id = viewed.id) {
    const subject = signals.find(s => s.id === id)?.identifier ?? id;
    setEntries(previous=>[{sequence:previous[0].sequence+1,text,subject},...previous].slice(0,30));
  }
  function select(signal: Signal) {
    setSelected(signal);
    record("Selected signal",signal.id);
  }
  return <main ref={atlas} className="gui3-root signal-lab" data-gui3-theme={theme} data-gui3-density={density}>
    <header className="product-line"><span className="product-mark"><Icon name="inspect" size={20}/></span>
      <b>GUI3</b><span aria-hidden="true">/</span><span>Primitives Atlas</span>
      <code className="version">0.1.0-alpha.2</code>
    </header>
    <div className="page-frame">
      <div className="lab-head"><div className="page-intro"><h1>Primitives Atlas</h1><p>Explore selection, commands and overlays in a signal inspector built with <code>@gui3/primitives</code>.</p></div>
      <HostSettings theme={theme} setTheme={setTheme} density={density} setDensity={setDensity} width={width} setWidth={setWidth} dataState={dataState} setDataState={setDataState}/></div>
      <section className="atlas-examples" aria-label="Guided control examples">
        <div className="atlas-example-actions">
          <Button onCommand={() => showExample('[aria-label="Inspect signal"]', 'Type Sample, choose Sample valid, then pin the inspector and select another signal in the catalog.')}>Inspect a signal</Button>
          <Button disabled={dataState==="loading"} onCommand={() => showExample('button[aria-label="More refresh actions"]', 'Open More refresh actions, then choose Open session activity to see the command result.')}>Try a split command</Button>
          <Button onCommand={() => showExample('button[aria-label="Inspector options"]', 'Open Inspector options, choose Restore defaults, then press Escape twice to follow focus back.')}>Try nested overlays</Button>
        </div>
        <p aria-live="polite">{instruction}</p>
      </section>
      <div className="workbench-frame" data-testid="workspace" style={{maxInlineSize:width==="auto"?undefined:width+"px"}}>
        <div className="workspace-head"><span><i aria-hidden="true" className="status-dot"/>Local fixture</span><code>signals.ts</code></div>
        <div className="panes">
          <SignalCatalog selected={selected.id} onSelect={select} query={query} onFilter={setQuery} locate={locateRequest}/>
          <SignalInspector signal={viewed} pinned={Boolean(pinned)} onPin={()=>{
            setPinned(pinned?undefined:selected);record(pinned?"Unpinned inspector":"Pinned inspector",pinned?selected.id:viewed.id);
          }} onLocate={()=>{setQuery("");setSelected(viewed);setLocateRequest({id:viewed.id});record("Located in catalog");}} onChoose={s=>{select(s);if(pinned)setPinned(s);}} entries={entries} record={record} dataState={dataState}/>
        </div>
        <footer className="workbench-status"><span role="status">{entries[0].text} · {entries[0].subject}</span><span>{dataState==="ready"?"Ready":dataState==="loading"?"Pending":"Read only"}</span></footer>
      </div>
      <details className="build-identity"><summary>Package build identity</summary><p><code>@gui3/primitives@0.1.0-alpha.2</code></p><p>npm archive SHA-256 <code>2fe4ae5fa609c3d8458a6b1e31e2f8b1ecec86267cad1315ba171d4c45dfc428</code></p></details>
    </div>
  </main>;
}
