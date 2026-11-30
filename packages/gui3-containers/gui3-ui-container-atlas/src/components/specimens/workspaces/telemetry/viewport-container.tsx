import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { Fields, Plot, Scene, Tile } from "./primitives";
export function ViewportContainer({state,bind}:RenderProps){
  const names=["Scene","Velocity","Log"], icons=["symbol-namespace","graph-line","output"];
  const views=[<Scene/>,<Plot/>,<Fields rows={[["04.0 s","System ready"],["07.2 s","Drive active"]]}/>];
  return <div className="tg-stack"><div className="tg-tool" {...bind(0)}><Icon name="layout"/><b>Container</b><span className="tg-spacer"/>Kind <em>{state[0].toUpperCase()+state.slice(1)}</em></div><div className={'tg-allocation tg-'+state} {...bind(1)}>{state==="tabs"?<><div className="tg-tabs" {...bind(3)}>{names.map((n,i)=><span key={n} className={i===1?"tg-active":""} {...bind(2)}>{n}</span>)}</div><div className="tg-fill"><small>Velocity · m/s</small><Plot/></div></>:names.map((n,i)=><Tile title={n} header={bind(2)} icon={icons[i]} key={n}>{views[i]}</Tile>)}</div></div>;
}
