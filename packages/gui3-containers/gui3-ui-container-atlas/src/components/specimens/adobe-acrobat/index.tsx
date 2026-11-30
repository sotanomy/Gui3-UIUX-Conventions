import type { RenderProps } from "../ContainerSpecimen";
import { CommentsFilter } from "./CommentsFilter";
import { CustomizeToolbar } from "./CustomizeToolbar";
import { SelectionToolbar } from "./SelectionToolbar";
import "./acrobat.css";

export function AcrobatSpecimen(props: RenderProps) {
  if (props.node.id === "acrobat.comments-filter") return <CommentsFilter {...props}/>;
  if (props.node.id === "acrobat.customize-toolbar") return <CustomizeToolbar {...props}/>;
  return <SelectionToolbar {...props}/>;
}
