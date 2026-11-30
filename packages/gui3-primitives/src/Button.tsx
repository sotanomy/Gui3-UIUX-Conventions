import {forwardRef} from "react";
import {BasePressable} from "@gui3/ux-core";
import type {BasePressableProps} from "@gui3/ux-core";
import {classes} from "./classes.js";

export interface ButtonProps extends BasePressableProps {
  readonly variant?: "standard" | "primary";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {variant = "standard", className, ...attributes}, ref
) {
  return <BasePressable {...attributes} ref={ref} data-variant={variant}
    className={classes("gui3-button", className)} />;
});
