import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { Fields, Scene, Tile } from "./primitives";
export function SelectionInspector({state,bind}:RenderProps){
  const instance=state==="instance",multi=state==="multiple";
  return <div className="tg-flow"><Tile title="World" icon="symbol-namespace"><Scene point={instance}/><small>Point cloud · frame 8</small></Tile><aside className="tg-side tg-inspector"><div className="tg-line"><b>Selection</b><span className="tg-action" {...bind(3)}><Icon name="arrow-left"/><Icon name="arrow-right"/></span></div><div className="tg-identity" {...bind(0)}><small>{multi?"Selected in order":instance?"Instance":"Entity"}</small><b>{multi?"1  /cloud":instance?"/cloud [#12]":"/cloud"}</b>{multi&&<b>2  /robot</b>}</div>{!multi&&<><div {...bind(1)}><h4>Data · frame 8</h4><Fields rows={instance?[["Position","[1.2, 0.3, 2.4]"]]:[["Points","64"],["Colors","64"]]}/></div><div {...bind(2)}><h4>Blueprint · World</h4><Fields rows={[["Visibility","On"],["Point radius","Auto"]]}/></div></>}{state==="history"&&<div className="tg-menu" {...bind(4)}><b>Previous selections</b><div>/cloud [#12]</div><div>/robot</div></div>}</aside></div>;
}
