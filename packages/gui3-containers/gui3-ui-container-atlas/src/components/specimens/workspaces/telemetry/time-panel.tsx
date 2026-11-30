import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { Scene } from "./primitives";
type Stream={label:string; frames:number[]};
export function TimePanel({state,bind}:RenderProps){
  const expanded=state==="expanded",loop=state==="loop",frame=state==="scrub"?12:8;
  const rows:Stream[]=[{label:(expanded?"⌄":"›")+" /robot",frames:[0,2,3,6,8,10,12,14,16,19]},...(expanded?[{label:"Position3D",frames:[0,2,6,8,12,16,19]},{label:"Color",frames:[3,10,14]}]:[]),{label:"› /cloud",frames:[0,4,7,8,9,13,17,19]}];
  return <div className="tg-stack"><div className="tg-mini-scene"><Scene/><span>World · Frame {frame}</span></div><div className="tg-tool"><b>Time panel</b><span className="tg-spacer"/><span {...bind(0)}>Timeline <em>frame ▾</em></span></div><div className="tg-time"><div className="tg-labels" {...bind(1)}><small>Streams</small>{rows.map(r=><div className={r.label[0]==="›"||r.label[0]==="⌄"?"":"tg-d2"} key={r.label}>{r.label}</div>)}</div><div className="tg-ruler"><div className="tg-ticks"><span>0</span><span>10</span><span>20</span></div><div className="tg-eventrows" {...bind(2)}>{rows.map(r=><div key={r.label}>{r.frames.map(f=><i key={f} style={{left:f*5+"%"}}/>)}</div>)}</div>{loop&&<div className="tg-loop" {...bind(4)}><span>8–16</span></div>}<div className="tg-playhead" style={{left:frame*5+"%"}} {...bind(3)}><b>{frame}</b></div></div></div><div className="tg-tool"><Icon name="play"/><span>Frame {frame}</span><span className="tg-spacer"/>{loop?"Loop selection · 8–16":"Recording · 0–20 frames"}</div></div>;
}
