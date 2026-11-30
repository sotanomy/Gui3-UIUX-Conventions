import { photoSurface } from "./photocraft";
import { CodeQuickInput } from "./CodeQuickInput";
import { CodeOwnerSurface } from "./CodeOwnerSurface";
import { EngineeringTransientSwitch } from "../trace-workspace/EngineeringTransientSwitch";
import type { RenderProps } from "../ContainerSpecimen";
import { HoverSurfaceSpecimen } from "./HoverSurfaceSpecimen";
import { MenuItemDetailSpecimen } from "./MenuItemDetailSpecimen";
import { ContextMenuSpecimen } from "./ContextMenuSpecimen";
import { ModalDialogSpecimen } from "./ModalDialogSpecimen";
import { PopoverQuickpickSpecimen } from "./PopoverQuickpickSpecimen";
import "../../../styles/transient-specimens.css";

export function TransientSpecimen(props: RenderProps) {
  const { node } = props;
  const kind = node.details?.kind;
  const PhotoSurface = photoSurface(node.id);
  if (PhotoSurface) return <PhotoSurface {...props}/>;
  if (node.app === "codeoss" && kind === "quickpick") return <CodeQuickInput {...props}/>;
  if (node.app === "codeoss" && (node.id === "codeoss.context-view" || node.id === "codeoss.dropdown-menu" || node.id === "codeoss.tree-item-context-menu")) return <CodeOwnerSurface {...props}/>;
  if (node.app === "surfer" || node.app === "vaporview")
    return <EngineeringTransientSwitch {...props} />;
  if (node.id === "codeoss.dialog-checkbox")
    return <ModalDialogSpecimen {...props} />;
  if (kind === "menu-item") return <MenuItemDetailSpecimen {...props} />;
  if (kind === "hover") return <HoverSurfaceSpecimen {...props} />;
  if (["context-menu", "submenu", "menu-item"].includes(kind || ""))
    return <ContextMenuSpecimen {...props} />;
  if (
    kind === "quickpick" ||
    kind === "popover"
  )
    return <PopoverQuickpickSpecimen {...props} />;
  return <ModalDialogSpecimen {...props} />;
}
