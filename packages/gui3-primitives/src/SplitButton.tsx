import {forwardRef} from "react";
import type {PressCommand} from "@gui3/ux-core";
import {Button} from "./Button.js";
import type {ButtonProps} from "./Button.js";
import {CommandMenuTrigger} from "./CommandMenuTrigger.js";
import type {CommandChoice, MenuCommand} from "./CommandChoice.js";
import {requireLabel} from "./requireLabel.js";

export type SplitCommand = PressCommand | MenuCommand;

export interface SplitButtonProps extends Omit<ButtonProps, "children" | "onCommand"> {
  readonly label: string;
  readonly menuLabel: string;
  readonly items: readonly CommandChoice[];
  readonly onCommand: (command: SplitCommand) => void;
}

export const SplitButton = forwardRef<HTMLButtonElement, SplitButtonProps>(function SplitButton(
  {label, menuLabel, items, entityId, disabled, pending, onCommand, ...attributes}, ref
) {
  requireLabel(menuLabel);
  return <span className="gui3-split-command" role="group" aria-label={label}>
    <Button {...attributes} ref={ref} entityId={entityId} disabled={disabled} pending={pending} onCommand={onCommand}>
      {label}
    </Button>
    <CommandMenuTrigger iconOnly label={menuLabel} items={items} entityId={entityId} disabled={disabled}
      pending={pending} aria-disabled={attributes["aria-disabled"]} onCommand={onCommand} />
  </span>;
});
