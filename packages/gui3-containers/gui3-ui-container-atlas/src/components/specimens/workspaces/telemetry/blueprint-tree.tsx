import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { Scene, Tile } from "./primitives";
export function BlueprintTree({state,bind}:RenderProps){
  const hidden=state==="hidden", actions=state==="hover"||hidden;
  return <div className="tg-flow"><aside className="tg-side tg-tree"><div className="tg-line"><b>Blueprint</b><Icon name="discard"/></div><div className="tg-branch" {...bind(0)}>⌄ Viewport</div><div className="tg-branch tg-d1">⌄ Horizontal</div>{["A","B"].map((name,i)=><div key={name}><div className="tg-branch tg-d2" {...bind(1)}>⌄ Scene {name}</div><div className={'tg-branch tg-d3'+(!i&&actions?' tg-rowselect':'')} {...bind(2)}><span className={!i&&hidden?"tg-muted":""}>/cloud</span>{!i&&actions&&<span className="tg-action" {...bind(3)}><Icon name={hidden?"eye-closed":"eye"}/><Icon name="close"/></span>}</div></div>)}{state==="reset"&&<div className="tg-menu" {...bind(4)}><b>Reset blueprint</b><div>Restore default blueprint</div><div>Generate heuristic blueprint</div></div>}</aside><div className="tg-vertical">{["A","B"].map((name,i)=><Tile title={"Scene "+name} icon="symbol-namespace" key={name}><div className="tg-fill"><Scene hidden={!i&&hidden}/>{!i&&hidden&&<small>Cloud hidden in Scene A</small>}</div></Tile>)}</div></div>;
}
