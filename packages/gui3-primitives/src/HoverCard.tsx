import {DisclosureSurface} from "./DisclosureSurface.js";
import type {DisclosureSurfaceProps} from "./DisclosureSurface.js";

export interface HoverCardProps extends DisclosureSurfaceProps {
  readonly openDelay?: number;
  readonly closeDelay?: number;
}
export function HoverCard(props: HoverCardProps) {
  return <DisclosureSurface {...props} hover />;
}
