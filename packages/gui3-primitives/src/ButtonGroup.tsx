import {forwardRef} from "react";
import type {HTMLAttributes} from "react";
import {classes} from "./classes.js";

export type ButtonGroupProps = Readonly<Omit<HTMLAttributes<HTMLDivElement>, "role"> &
  ({"aria-label": string} | {"aria-labelledby": string})>;

export const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  {className, ...attributes}, ref
) {
  return <div {...attributes} ref={ref} role="group" className={classes("gui3-button-group", className)} />;
});
