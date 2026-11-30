import type {HTMLAttributes} from "react";
import {classes} from "./classes.js";

export function Kbd({className, ...attributes}: Readonly<HTMLAttributes<HTMLElement>>) {
  return <kbd {...attributes} className={classes("gui3-kbd", className)} />;
}
