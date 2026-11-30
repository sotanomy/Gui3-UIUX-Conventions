import {forwardRef} from "react";
import type {InputHTMLAttributes} from "react";
import {classes} from "./classes.js";
import {changeCommand} from "./fieldCommand.js";
import type {FieldCommandProps} from "./fieldCommand.js";

export interface InputProps extends FieldCommandProps, Omit<InputHTMLAttributes<HTMLInputElement>,
  "type" | "children" | "onChange" | "onCommand" | "checked" | "defaultChecked"> {
  readonly type?: "text" | "search" | "url" | "password" | "tel" | "email" | "number";
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {type = "text", entityId, onCommand, className, ...attributes}, ref
) {
  return <input {...attributes} ref={ref} type={type} className={classes("gui3-field", className)}
    onChange={onCommand && (event => onCommand(changeCommand(event.currentTarget.value, entityId)))} />;
});
