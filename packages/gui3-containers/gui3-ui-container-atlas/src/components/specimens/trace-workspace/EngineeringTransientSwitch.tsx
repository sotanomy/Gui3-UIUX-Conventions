import type { RenderProps } from "../ContainerSpecimen";
import { EngineeringSpecimen } from "../EngineeringSpecimen";
import { ModelessDataWindowSpecimen } from "../transient/ModelessDataWindowSpecimen";
import { TraceMenus } from "./TraceMenus";
import { TraceTooltips } from "./TraceTooltips";
import { TracePrompts } from "./TracePrompts";
import "./trace-overlays.css";

export function EngineeringTransientSwitch(props: RenderProps) {
  const { node, state } = props;
  const server = node.id === "surfer.server-file-window";
  const menu =
    node.details?.kind === "context-menu" || node.details?.kind === "submenu";
  const tooltip = node.details?.kind === "hover";
  return (
    <div
      className={
        "trace-deep-host" +
        (node.id === "vaporview.ruler-settings-menu" &&
        state === "ruler-lines-off"
          ? " hide-ruler-guides"
          : "")
      }
    >
      <EngineeringSpecimen {...props} state="default" />
      {server ? (
        <ModelessDataWindowSpecimen {...props} />
      ) : menu ? (
        <TraceMenus {...props} />
      ) : tooltip ? (
        <TraceTooltips {...props} />
      ) : (
        <TracePrompts {...props} />
      )}
    </div>
  );
}
