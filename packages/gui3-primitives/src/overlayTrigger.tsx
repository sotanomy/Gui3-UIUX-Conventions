import type {ReactElement, RefCallback} from "react";
import {Button} from "./Button.js";
import type {ButtonProps} from "./Button.js";

export interface OverlayTriggerProps extends ButtonProps {
  readonly ref: RefCallback<HTMLButtonElement>;
  readonly "aria-label": string;
  readonly children: string;
}
export type OverlayTriggerRenderer = (props: OverlayTriggerProps) => ReactElement;

export function renderOverlayTrigger(render: OverlayTriggerRenderer | undefined, props: OverlayTriggerProps) {
  if (props["aria-label"].trim().length === 0) throw new TypeError("An overlay trigger requires a nonblank label.");
  return render ? render(props) : <Button {...props} />;
}
