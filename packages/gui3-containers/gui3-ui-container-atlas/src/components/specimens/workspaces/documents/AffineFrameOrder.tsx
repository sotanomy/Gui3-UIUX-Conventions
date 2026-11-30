import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { DocumentFrame, ShoreMap } from "./DocumentParts";

export function AffineFrameOrder({state,bind}:RenderProps) {
  const sequence=state==="frames"?["Approach","Survey"]:["Survey","Approach"];
  return <DocumentFrame app="AFFiNE" title="Coast walkthrough" tools={<span>{state==="presenting"?"Presenting":"Edgeless"}</span>}>
    {state==="presenting"?<div className="dw-presentation" {...bind(3)}><div className="dw-slide"><span>FIELD NOTES</span><h3>Survey</h3><p>Read the pools at the low-water line.</p><ShoreMap/></div>
      <div className="dw-frame-navigator" {...bind(4)}><Icon name="chevron-left"/><b>Survey</b> 1 / 2 <Icon name="chevron-right"/></div></div>:
      <div className="dw-board-wrap"><div className="dw-board dw-frame-board">{["Approach","Survey"].map((name,i)=><div key={name} className={`dw-canvas-frame dw-cf-${i}`} {...bind(0)}>
        <label>{name}</label>{i===0?<><h3>Approach</h3><p>Meet at the east steps.</p></>:<><h3>Survey</h3><ShoreMap/></>}</div>)}</div>
        <div className="dw-side dw-frame-side" {...bind(1)}><b>Frames</b>{sequence.map((name,i)=><div className="dw-frame-index" key={name} {...bind(2)}><span className={name==="Survey"?"dw-frame-thumb sea":"dw-frame-thumb"}/><span>{i+1}. {name}</span><Icon name="gripper"/></div>)}</div></div>}
  </DocumentFrame>;
}
