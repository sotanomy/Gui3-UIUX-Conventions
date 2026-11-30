import {forwardRef} from "react";
import {Button} from "./Button.js";
import type {ButtonProps} from "./Button.js";

export interface ToggleButtonProps extends Omit<ButtonProps, "aria-pressed"> {
  readonly pressed: boolean;
}
export const ToggleButton = forwardRef<HTMLButtonElement, ToggleButtonProps>(function ToggleButton(
  {pressed, ...attributes}, ref
) {
  return <Button {...attributes} ref={ref} aria-pressed={pressed} />;
});
