import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";
import { AssetWorkspace } from "./AssetWorkspace";

export function SelectionBarSpecimen({ state, bind }: RenderProps) {
  const count = state === "all" ? 3 : state === "multiple" ? 2 : state === "single" ? 1 : 0;
  return <AssetWorkspace selected={count} collectionProps={bind(0)}>
    {state !== "empty" && <div className={`spc-bulk ${state === "exiting" ? "spc-exiting" : ""}`} {...bind(1)}>
      <span className="spc-clear" {...bind(3)}><Icon name="close"/></span>
      <b {...bind(2)}>{state === "all" ? "All selected" : `${state === "exiting" ? 2 : count} selected`}</b>
      <span className="spc-bulk-actions" {...bind(4)}><span><Icon name="export"/> Export</span><span><Icon name="archive"/> Archive</span></span>
    </div>}
  </AssetWorkspace>;
}
