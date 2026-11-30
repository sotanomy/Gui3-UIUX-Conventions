import type { RenderProps } from "../../ContainerSpecimen";
import { ContextualTaskBar } from "./ContextualTaskBar";
import { GroupedToolFlyout } from "./GroupedToolFlyout";
import { AppearancePanel } from "./AppearancePanel";
import { PropertiesPanel } from "./PropertiesPanel";
import "./illustrator.css";

export function IllustratorPages(props: RenderProps) {
  switch (props.node.id) {
    case "illustrator.contextual-task-bar": return <ContextualTaskBar {...props}/>;
    case "illustrator.tool-flyout": return <GroupedToolFlyout {...props}/>;
    case "illustrator.appearance": return <AppearancePanel {...props}/>;
    case "illustrator.properties": return <PropertiesPanel {...props}/>;
    default: return null;
  }
}
