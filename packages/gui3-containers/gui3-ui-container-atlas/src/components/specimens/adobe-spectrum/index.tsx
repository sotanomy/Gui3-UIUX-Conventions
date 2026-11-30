import type { RenderProps } from "../ContainerSpecimen";
import { ActionMenuSpecimen } from "./ActionMenuSpecimen";
import { SubmenuSpecimen } from "./SubmenuSpecimen";
import { PopoverSpecimen } from "./PopoverSpecimen";
import { ModalSpecimen } from "./ModalSpecimen";
import { TooltipSpecimen } from "./TooltipSpecimen";
import { SelectionBarSpecimen } from "./SelectionBarSpecimen";
import "./spectrum-specimens.css";

const renderers = {
  "spectrum.action-menu": ActionMenuSpecimen,
  "spectrum.submenu": SubmenuSpecimen,
  "spectrum.popover": PopoverSpecimen,
  "spectrum.modal": ModalSpecimen,
  "spectrum.tooltip": TooltipSpecimen,
  "spectrum.action-bar": SelectionBarSpecimen,
};

export function SpectrumSpecimen(props: RenderProps) {
  const View = renderers[props.node.id as keyof typeof renderers];
  return <View {...props}/>;
}
