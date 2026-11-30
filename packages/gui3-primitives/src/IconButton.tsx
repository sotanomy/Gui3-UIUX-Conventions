import {forwardRef} from "react";
import {Icon, isIconName} from "@gui3/ux-core/icons";
import type {IconProps} from "@gui3/ux-core/icons";
import {Button} from "./Button.js";
import type {ButtonProps} from "./Button.js";
import {classes} from "./classes.js";

export interface IconButtonProps extends Omit<ButtonProps, "children"> {
  readonly icon: IconProps["name"];
  readonly "aria-label": string;
}

import {requireLabel} from "./requireLabel.js";

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  {icon, className, "aria-label": label, ...attributes}, ref
) {
  requireLabel(label);
  if (isIconName(icon)) return <Button {...attributes} ref={ref} aria-label={label}
    className={classes("gui3-glyph-button", className)}><Icon name={icon} /></Button>;
  throw new RangeError("Unknown GUI3 icon: " + icon);
});
