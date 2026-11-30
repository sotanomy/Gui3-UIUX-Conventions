import { Coverage } from "./Coverage";
import { useRef } from "react";
import { workspaceApplications } from "../../catalog/workspaces/applications";
import { workspaceNodes } from "../../catalog/workspaces/index";
import { CanvasLab } from "../../components/workspace-canvas";
import { Icon } from "../../components/Icon";
import { ComparisonWorkbench } from "../adobe-collection/ComparisonWorkbench";
import { comparisonHash, readComparison } from "../adobe-collection/comparison-route";
import type { OpenSpecimen, Pair, Study } from "../adobe-collection/collection-model";
import { workspaceStudies } from "./studies";
import { WorkspaceDirectory } from "./Directory";
import { ReferenceBrowser } from "./spec-references/ReferenceBrowser";
import type { OpenReferenceSpec } from "./spec-references/ChooseTargetState";
import "./workspace.css";

const home = "#collection=workspaces";
const counts = workspaceNodes.reduce((sum,node)=>sum+node.states.length,0);
interface Props {
  onOpen: OpenSpecimen;
  route: string;
  onRouteChange: (route: string) => void;
  onDesignSpec?: OpenReferenceSpec;
}
export function WorkspaceCollection({onOpen,route,onRouteChange,onDesignSpec}: Props) {
  const pair = readComparison(route);
  const compareMode = useRef<HTMLButtonElement>(null);
  const previousPair = useRef<Pair>([workspaceStudies[0].left,workspaceStudies[0].right]);
  const tab = new URLSearchParams(route.slice(1)).get("tab");
  const mode = pair ? "compare" : tab === "coverage" || tab === "references" || tab === "index" ? tab : "explore";
  const selectPair = (items:Pair) => { previousPair.current = items; onRouteChange(comparisonHash(items,"workspaces")); };
  function showStudy(study: Study) {
    selectPair([study.left, study.right]);
    if (mode !== "compare") {
      requestAnimationFrame(() => {
        compareMode.current?.focus({ preventScroll: true });
        compareMode.current?.scrollIntoView({ block: "nearest" });
      });
    }
  }
  function openMode(next:typeof mode) {
    if(next===mode) return;
    if(pair) previousPair.current=pair;
    if(next==="compare") selectPair(previousPair.current);
    else onRouteChange(next==="explore" ? home : home+"&tab="+next);
  }
  return <article className="ws-page ac-page"><div className="ws-inner">
    <div className="ac-breadcrumb"><Icon name="library"/>Collections<Icon name="chevron-right"/><strong>Workspaces</strong></div>
    <header className="ws-header"><div><h1>Canvas &amp; workspace atlas</h1>
      <p>{mode==="references"
        ? "Choose an app pattern and a target state to carry its design decision into a spec."
        : "Study how a selection changes its inspector, a frame reflows, or a playhead moves across panels."}</p></div>
      {mode !== "references" && <div className="ws-stats"><span><b>{workspaceApplications.length}</b> apps</span><span><b>{workspaceNodes.length}</b> containers</span><span><b>{counts}</b> states</span></div>}
    </header>
    <nav className="ac-mode ws-mode" aria-label="Workspace collection views">
      {([["explore","Inspect a canvas","inspect"],["index","Container index","list-tree"],["compare","Compare states","diff"],["references","Spec references","book"],["coverage","Coverage","checklist"]] as const).map(([key,label,icon])=>
        <button key={key} ref={key === "compare" ? compareMode : undefined} aria-current={mode===key?"page":undefined} onClick={()=>openMode(key)}><Icon name={icon}/>{label}</button>)}
    </nav>
    {mode==="explore" && <>
      <CanvasLab onInspect={onOpen}/>
      <div className="ws-study-head"><h2>Workspace studies</h2><button onClick={()=>openMode("index")}>Browse all {workspaceNodes.length} containers <Icon name="list-tree"/></button></div>
      <div className="ws-study-list">{workspaceStudies.map((study,i)=><button key={study.id} onClick={()=>showStudy(study)}>
        <span className="ws-study-icon"><Icon name={["layout","inspect","split-horizontal","notebook","search","layout-panel"][i]}/></span>
        <span><b>{study.title}</b><small>{study.description}</small></span><Icon name="diff"/>
      </button>)}</div>
    </>}
    {mode==="coverage" && <Coverage/>}
    {mode==="index" && <WorkspaceDirectory onOpen={onOpen}/>}
    {mode==="references" && <ReferenceBrowser route={route} onRouteChange={onRouteChange} onOpen={onOpen} onDesignSpec={onDesignSpec}/>}
    {mode==="compare" && pair && <ComparisonWorkbench pair={pair} onPair={selectPair} onStudy={showStudy} onOpen={onOpen} collection="workspaces" presets={workspaceStudies}/>}
  </div></article>;
}
