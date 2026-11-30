import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
export function Playback({state,bind}:RenderProps){
  const cursor=state==="playing"?6.5:state==="seek"?12:state==="range"?8:4;
  const readings=cursor===12?["11.90","5.8","10.00","Cruise"]:cursor===6.5?["6.42","4.3","5.00","Drive"]:cursor===8?["7.92","4.8","5.00","Drive"]:["3.91","3.2","2.00","Drive"];
  return <div className="tg-stack"><div className="tg-readouts" {...bind(2)}>{[["/wheel/speed",readings[1]+" m/s",readings[0]],["/drive/mode",readings[3],readings[2]]].map(([key,value,time])=><div key={key}><small>{key}</small><strong>{value}</strong><span>Sample at {time} s</span></div>)}</div>{state==="range"&&<div className="tg-range" {...bind(3)}><b>Adjust playback range</b><div>Start <code>4.0 s</code> End <code>16.0 s</code><em>Update</em></div></div>}<div className="tg-transport" {...bind(0)}><div className="tg-line"><Icon name={state==="playing"?"debug-pause":"play"}/><b>{state==="playing"?"Pause":"Play"}</b><span>{cursor.toFixed(1)} s / 20 s</span></div><div className="tg-track" {...bind(1)}><i className="tg-buffer"/>{state==="range"&&<i className="tg-bounds"/>}<i className="tg-marker" style={{left:cursor*5+"%"}}/></div><div className="tg-axis"><span>0 s</span><span>20 s</span></div></div></div>;
}
