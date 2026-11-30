import {useState} from "react";
import {NestedActivityBar, type NestedActivityState} from "@gui3/containers";
import {Editor} from "./Editor.js";
import {Icon} from "./Icons.js";
import {AtlasDetails} from "./AtlasDetails.js";
import {Pane} from "./Panes.js";
import {groups, initialDraft, type FileName} from "./fixture.js";

const key="gui3.n07.nested-activity.v1";
const themes=[
  ["light","GitHub Light Default"],["dark","One Dark Pro"],["hc-light","High Contrast Light"],["hc-dark","High Contrast Dark"],
] as const;
function savedValue<T>(field:string,fallback:T,accept:(v:unknown)=>v is T):T {
  try {const v:unknown=JSON.parse(localStorage.getItem(key+"."+field)??"null");return accept(v)?v:fallback;} catch {return fallback;}
}
function save(field:string,value:unknown) {try{localStorage.setItem(key+"."+field,JSON.stringify(value))}catch{/* Preview stays usable in private or file-origin storage. */}}
const defaultNav:NestedActivityState = {
  activeGroupId:"workspace",activeViewByGroup:{workspace:"explorer",analysis:"signals"},
  pinnedViewIdsByGroup:{workspace:["explorer","search","source-control","extensions"],analysis:["signals","events","bookmarks"]},
};
function usableNavigation(v:unknown):v is NestedActivityState {
  if(!v||typeof v!=="object")return false;
  const s=v as Partial<NestedActivityState>;
  return typeof s.activeGroupId==="string"&&groups.some(g=>g.id===s.activeGroupId)&&
    !!s.activeViewByGroup&&typeof s.activeViewByGroup==="object"&&!!s.pinnedViewIdsByGroup&&typeof s.pinnedViewIdsByGroup==="object"&&
    groups.every(g=>typeof s.activeViewByGroup![g.id]==="string"&&Array.isArray(s.pinnedViewIdsByGroup![g.id])&&s.pinnedViewIdsByGroup![g.id].every(id=>typeof id==="string"));
}
export function NestedActivityRecipe() {
  const [nav,setNav]=useState(()=>savedValue("navigation",defaultNav,usableNavigation));
  const [theme,setTheme]=useState(()=>savedValue<string>("theme","light",(v):v is string=>themes.some(([id])=>id===v)));
  const [width,setWidth]=useState(320);
  const [file,setFile]=useState<FileName>("signals.ts");
  const [activeSignal,setActiveSignal]=useState("rx_valid");
  const [draft,setDraft]=useState(()=>savedValue<string>("draft",initialDraft,(v):v is string=>typeof v==="string"));
  const [query,setQuery]=useState("");
  const [log,setLog]=useState<string[]>(["Opened trace-workbench."]);
  const activeGroup=groups.find(g=>g.id===nav.activeGroupId)??groups[0];
  const activeView=activeGroup.views.find(v=>v.id===nav.activeViewByGroup[activeGroup.id]);
  function addEvent(message:string) {setLog(old=>[message,...old].slice(0,40))}
  function changeNavigation(next:NestedActivityState) {
    const g=groups.find(group=>group.id===next.activeGroupId)??groups[0];
    const v=g.views.find(view=>view.id===next.activeViewByGroup[g.id]);
    const before=nav.pinnedViewIdsByGroup[g.id]??[], after=next.pinnedViewIdsByGroup[g.id]??[];
    const pinned=after.find(id=>!before.includes(id)), unpinned=before.find(id=>!after.includes(id));
    if(pinned||unpinned) {
      const name=g.views.find(item=>item.id===(pinned??unpinned))?.label;
      addEvent((pinned?"Pinned ":"Unpinned ")+(name??"view")+" in "+g.label+".");
    } else if(g.id!==nav.activeGroupId||v?.id!==nav.activeViewByGroup[g.id])addEvent("Opened "+g.label+" / "+(v?.label??"empty view")+".");
    setNav(next);save("navigation",next);
  }
  function selectSignal(name:string) {setActiveSignal(name);setFile("signals.ts")}
  const editor=<Editor file={file} openFile={setFile} draft={draft} changeDraft={v=>{setDraft(v);save("draft",v)}} activeSignal={activeSignal} selectSignal={selectSignal} log={log}/>;
  return <main className="gui3-root activity-atlas" data-gui3-theme={theme} data-gui3-density="compact" style={{"--gui3-sidebar-width":width+"px"} as React.CSSProperties}>
    <header className="atlas-host-header"><div className="atlas-app-name"><span className="atlas-app-icon"><Icon name="circuit-board" size={19}/></span><strong>GUI3</strong><span>Workbench</span></div><div className="atlas-workspace-label"><Icon name="repo" size={14}/><span>trace-workbench</span></div>
      <div className="atlas-controls"><label><Icon name="layout-sidebar-left" size={14}/><select aria-label="Sidebar width" value={width} onChange={e=>setWidth(Number(e.target.value))}><option value={520}>520 px</option><option value={320}>320 px</option><option value={240}>240 px</option><option value={160}>160 px</option><option value={120}>120 px</option></select></label><label><Icon name="color-mode" size={14}/><select aria-label="Color theme" value={theme} onChange={e=>{setTheme(e.target.value);save("theme",e.target.value)}}>{themes.map(([id,label])=><option value={id} key={id}>{label}</option>)}</select></label><AtlasDetails/></div>
    </header>
    <div className="atlas-host-body"><NestedActivityBar groups={groups} state={nav} onStateChange={changeNavigation}
      renderPanel={(_group,view)=><Pane viewId={view?.id??""} title={view?.label??"Empty view"} selected={file} openFile={setFile} activeSignal={activeSignal} selectSignal={selectSignal} log={log} query={query} setQuery={setQuery} dirty={draft!==initialDraft}/>} editor={editor}/></div>
    <footer className="atlas-status"><span><Icon name="git-branch" size={13}/>main</span><span>{activeGroup.label} / {activeView?.label??"No view"}</span><span className="atlas-status-push"/><span>Local fixture</span><span className="atlas-format">{file==="signals.ts"?"TypeScript":file==="notes.md"?"Markdown":"JSON"}</span></footer>
  </main>;
}
