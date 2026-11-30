import type { RenderProps } from "../../ContainerSpecimen";
import { RiveGraph } from "./RiveGraph";
import { RiveLayout, RiveInspector } from "./RiveInspector";
import { RiveTimeline } from "./RiveTimeline";
import { FramerBreakpoints, FramerFlow, FramerGuides } from "./FramerCanvas";
import { FramerPreview } from "./FramerPreview";
import "./canvas-workspaces.css";

export { Practice } from "./FramerPreview";
const pages = {
 "rive.state-machine-graph": RiveGraph, "rive.layout-inspector": RiveLayout, "rive.selection-inspector": RiveInspector, "rive.timeline": RiveTimeline,
 "framer.breakpoint-canvas": FramerBreakpoints, "framer.stack-grid": FramerFlow, "framer.responsive-preview": FramerPreview, "framer.layout-guides": FramerGuides,
};
export function Specimen(props: RenderProps) {
 const Page = pages[props.node.id as keyof typeof pages];
 return Page ? <Page {...props}/> : null;
}
