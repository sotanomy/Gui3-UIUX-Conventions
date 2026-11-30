import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { PanelLayout } from "./panel-layout";
import { TabPanel } from "./tab-panel";
import { Playback } from "./playback";
import { LinkedPlots } from "./linked-plots";
import { BlueprintTree } from "./blueprint-tree";
import { ViewportContainer } from "./viewport-container";
import { SelectionInspector } from "./selection-inspector";
import { TimePanel } from "./time-panel";
import "./telemetry.css";

const pages:Record<string, (props:RenderProps)=>React.JSX.Element> = {
  "foxglove.panel-layout":PanelLayout, "foxglove.tab-panel":TabPanel, "foxglove.playback":Playback,
  "foxglove.linked-plots":LinkedPlots, "rerun.blueprint-tree":BlueprintTree,
  "rerun.viewport-container":ViewportContainer,"rerun.selection-inspector":SelectionInspector,"rerun.time-panel":TimePanel
};
export function Specimen(props:RenderProps){
  const Page=pages[props.node.id], fox=props.node.app==="foxglove";
  return <div className={'tg-stage '+(fox?'tg-fox':'tg-rerun')}><header className="tg-global"><Icon name={fox?"pulse":"symbol-namespace"}/><strong>{fox?"Foxglove":"Rerun"}</strong><span className="tg-divider"/><span>{fox?"vehicle.mcap":"calibration.rrd"}</span><small>Example recording</small></header><div className="tg-main">{Page&&<Page {...props}/>}</div></div>;
}
