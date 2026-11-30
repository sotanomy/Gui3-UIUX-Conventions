import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { Plot, velocityAt } from "./primitives";
export function LinkedPlots({state,bind}:RenderProps){
  const zoom=state==="synced"||state==="local", hover=state==="hover";
  return <div className="tg-stack"><div className="tg-tool" {...bind(0)}><Icon name={state==="local"?"circle-slash":"check"}/>{state==="local"?"Sync off for velocity":"Sync with other plots"}<span className="tg-spacer"/>Cursor 8 s</div>{(["velocity","steering"] as const).map((s,i)=><div className="tg-trace" key={s} {...bind(i+1)}><div className="tg-line"><b>{i?"Steering · °":"Velocity · m/s"}</b>{!i&&<span {...bind(3)}>{hover?"Hover 12 s":"Playback 8 s"} · {velocityAt(hover?12:8).toFixed(1)} m/s</span>}</div><Plot series={s} domain={zoom&&(!i||state==="synced")?[6,14]:[0,20]} hover={hover&&!i?12:undefined}/></div>)}</div>;
}
