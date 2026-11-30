import type { HTMLAttributes } from "react";
import { Icon } from "../../../Icon";
import type { RenderProps } from "../../ContainerSpecimen";

export function LayerStack({ state, bind, selectedName, additional, rowProps }: {
  state?: string;
  bind?: RenderProps["bind"];
  selectedName?: string;
  additional?: boolean;
  rowProps?: HTMLAttributes<HTMLElement>;
}) {
  const target = selectedName || "Foreground";
  const visible = state === "collapsed" ? [] : ["Foreground", "Sunlight", "Sky"];
  return <>
    <h4>Layers</h4>
    <div className="ps-layer-controls"><span>Normal</span><small>Opacity 100%</small></div>
    {additional && <div className="ps-layer ps-active"><Icon name="eye"/><span className="ps-mask-tile"/><span>Adjustment 2</span></div>}
    {state === "adjustment" && <div className={'ps-layer '+(additional?'':'ps-active')}><Icon name="eye"/><span className="ps-mask-tile"/><span>Adjustment 1</span></div>}
    <div className="ps-layer ps-folder"><Icon name="eye"/><span {...bind?.(0)}><Icon name={state === "collapsed" ? "chevron-right" : "chevron-down"}/></span><Icon name="folder"/><b>Landscape</b></div>
    {visible.map((item, i) => {
      const targetRow = item === target && state !== "adjustment" && !additional;
      return <div key={item} className={`ps-layer ps-layer-child ${targetRow ? "ps-active" : ""}`} {...(targetRow ? rowProps : undefined)}>
        <span className="ps-eye-slot" {...bind?.(1)}>{state !== "solo" || i === 0 ? <Icon name="eye"/> : <span className="ps-eye-empty"/>}</span>
        <span className={`ps-image-tile ps-image-${i} ${targetRow && state !== "mask" ? "ps-thumb-selected" : ""}`} {...bind?.(2)}/>
        {i === 0 && <span className={`ps-mask-tile ${state === "mask" ? "ps-thumb-selected" : ""}`} {...bind?.(3)}/>}
        <span className="ps-layer-name" {...bind?.(4)}>{item}</span>
      </div>;
    })}
  </>;
}
