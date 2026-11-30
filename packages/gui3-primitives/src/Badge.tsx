import type {HTMLAttributes} from "react";
import {classes} from "./classes.js";

export function Badge({className, ...attributes}: Readonly<HTMLAttributes<HTMLSpanElement>>) {
  return <span {...attributes} className={classes("gui3-badge", className)} />;
}
