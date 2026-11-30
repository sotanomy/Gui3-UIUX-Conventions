import {forwardRef, useEffect, useImperativeHandle, useRef} from "react";
import type {HTMLAttributes} from "react";
import {attachRovingFocus} from "@gui3/ux-core";
import {ToggleButton} from "./ToggleButton.js";
import {classes} from "./classes.js";
import {itemCommand} from "./CommandChoice.js";
import type {CommandChoice, SegmentCommand} from "./CommandChoice.js";

export type {CommandChoice, SegmentCommand} from "./CommandChoice.js";
export type SegmentedButtonProps = Readonly<Omit<HTMLAttributes<HTMLDivElement>, "role" | "onCommand" | "children"> &
  ({"aria-label": string} | {"aria-labelledby": string}) & {
    options: readonly CommandChoice[];
    value: number | null;
    disabled?: boolean;
    entityId?: number;
    onCommand: (command: SegmentCommand) => void;
  }>;

export const SegmentedButton = forwardRef<HTMLDivElement, SegmentedButtonProps>(function SegmentedButton(
  {options, value, disabled = false, entityId, onCommand, className, ...attributes}, ref
) {
  const group = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => group.current!);
  const entry = options.find(option => option.id === value && !option.disabled) ??
    options.find(option => !option.disabled);

  useEffect(() => {
    const container = group.current;
    if (!container) return;
    const segments = container.querySelectorAll<HTMLButtonElement>("[data-segment-id]");
    for (const segment of Array.from(segments)) {
      segment.tabIndex = !disabled && segment.dataset.segmentId === String(entry?.id) ? 0 : -1;
    }
    const focus = attachRovingFocus(container, {selector: "[data-segment-id]", orientation: "horizontal"});
    return () => focus.dispose();
  }, [entry?.id, disabled, options]);

  return <div {...attributes} ref={group} role="group" aria-disabled={disabled || undefined}
    className={classes("gui3-segmented", className)}>
    {options.map(option => <ToggleButton key={option.id} data-segment-id={option.id} pressed={option.id === value}
      tabIndex={!disabled && option.id === entry?.id ? 0 : -1} disabled={disabled || option.disabled}
      onCommand={() => onCommand(itemCommand("select", option.id, entityId))}>{option.label}</ToggleButton>)}
  </div>;
});
