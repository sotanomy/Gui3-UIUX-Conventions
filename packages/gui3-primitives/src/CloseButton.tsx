import {forwardRef} from "react";
import {createIconAdapter} from "@gui3/ux-core/icons";
import {Button} from "./Button.js";
import type {ButtonProps} from "./Button.js";
import {requireLabel} from "./requireLabel.js";
import {closeGlyph} from "./closeGlyph.js";
import {classes} from "./classes.js";

const CloseGlyph = createIconAdapter(closeGlyph);

export interface CloseButtonProps extends Omit<ButtonProps, "children"> {
  readonly "aria-label": string;
}
export const CloseButton = forwardRef<HTMLButtonElement, CloseButtonProps>(function CloseButton(
  {className, "aria-label": label, ...attributes}, ref
) {
  requireLabel(label);
  return <Button {...attributes} ref={ref} aria-label={label} className={classes("gui3-glyph-button", className)}>
    <CloseGlyph name="close" size="compact" />
  </Button>;
});
