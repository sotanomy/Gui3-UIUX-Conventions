import {forwardRef} from "react";
import {CommandMenuTrigger} from "./CommandMenuTrigger.js";
import type {CommandMenuTriggerProps} from "./CommandMenuTrigger.js";

export type {CommandChoice, MenuCommand} from "./CommandChoice.js";
export type DropdownButtonProps = CommandMenuTriggerProps;

export const DropdownButton = forwardRef<HTMLButtonElement, DropdownButtonProps>(function DropdownButton(props, ref) {
  return <CommandMenuTrigger {...props} ref={ref} />;
});
