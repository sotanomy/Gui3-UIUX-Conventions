import { useId } from "react";
import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";
import { Action } from "./AssetWorkspace";

export function TooltipSpecimen({ state, bind }: RenderProps) {
  const descriptionId = useId();
  const target = state === "warm" ? 1 : 0;
  const visible = ["open", "warm", "focus"].includes(state);
  return <div className="spc-workspace spc-studio">
    <div className="spc-breadcrumb"><Icon name="file-media"/> Signal paths.svg</div>
    <div className="spc-canvas">
      <div className="spc-artwork"><i/><b/><span/></div>
      <div className="spc-tools">
        {["Select", "Hand"].map((label, i) => <span className="spc-tool-anchor" key={label}>
          <Action {...bind(i)} aria-label={label} aria-describedby={visible && i === target ? descriptionId : undefined} className={i === target && state !== "idle" ? (state === "focus" ? "spc-focused" : "spc-hot") : ""}>
            <Icon name={i === 0 ? "selection" : "move"} />
          </Action>
          {visible && i === target && <span id={descriptionId} role="tooltip" className="spc-tooltip" {...bind(2)} aria-label={undefined}>{label} tool</span>}
        </span>)}
      </div>
    </div>
  </div>;
}
