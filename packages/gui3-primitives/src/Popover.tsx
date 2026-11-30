import {DisclosureSurface} from "./DisclosureSurface.js";
import type {DisclosureSurfaceProps} from "./DisclosureSurface.js";

export interface PopoverProps extends DisclosureSurfaceProps {}
export function Popover(props: PopoverProps) {
  return <DisclosureSurface {...props} />;
}
