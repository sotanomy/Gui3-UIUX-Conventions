import {forwardRef} from "react";
import type {SelectHTMLAttributes} from "react";
import {classes} from "./classes.js";
import {changeCommand} from "./fieldCommand.js";
import type {FieldCommandProps} from "./fieldCommand.js";

export interface SelectProps extends FieldCommandProps, Omit<SelectHTMLAttributes<HTMLSelectElement>,
  "multiple" | "value" | "defaultValue" | "onChange" | "onCommand"> {
  readonly value?: string | number;
  readonly defaultValue?: string | number;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {entityId, onCommand, className, ...attributes}, ref
) {
  return <select {...attributes} ref={ref} className={classes("gui3-field", className)}
    onChange={onCommand && (event => onCommand(changeCommand(event.currentTarget.value, entityId)))} />;
});
