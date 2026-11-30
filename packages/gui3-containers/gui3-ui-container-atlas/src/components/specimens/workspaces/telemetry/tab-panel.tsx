import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { Plot, Scene, Tile } from "./primitives";
export function TabPanel({state,bind}:RenderProps){
  const select=state==="selected-panels", group=state==="grouped", second=state==="switched";
  return <div className="tg-stack">{!select&&<div className="tg-tabs" {...bind(2)}>{(group?["Drive overview"]:["Plot","3D"]).map((name,i)=><span className={i===(second?1:0)?"tg-active":""} key={name}>{name}</span>)}<span aria-label="Add tab" {...bind(4)}><Icon name="add"/></span></div>}<div className="tg-cols" {...bind(select?0:3)}>{!second&&<Tile title="Plot" icon="graph-line" accent={select}><small>Velocity · m/s</small><Plot/></Tile>}{(group||second||select)&&<Tile title="3D" icon="symbol-namespace" accent={select}><small>World · /cloud</small><Scene/></Tile>}{select&&<div className="tg-menu tg-centered" {...bind(1)}><b>2 panels selected</b><div>Group in tab</div><div>Create 2 tabs</div></div>}</div></div>;
}
