import React from "react";
import { ICON_SLUGS, type IconId } from "../catalog/icon-ids";
import "./icon.css";

export type Gui3IconSlot = "standard" | "compact" | "status" | "activity";
export type Gui3IconSizePx = 12 | 14 | 16 | 20 | 24 | 28 | 36;
export type Gui3IconTone = "inherit" | "accent" | "marvell" | "muted" | "success" | "warning";

export type Gui3IconCommand =
  | { readonly type: "selectIcon"; readonly iconId: IconId }
  | { readonly type: "hoverIcon"; readonly iconId: IconId };

export interface Gui3IconProps {
  readonly iconId: IconId;
  readonly slot?: Gui3IconSlot;
  readonly disabled?: boolean;
  readonly sizePx?: Gui3IconSizePx;
  readonly spin?: boolean;
  readonly decorative?: boolean;
  readonly label?: string | null;
  readonly tone?: Gui3IconTone;
  readonly className?: string;
  readonly onCommand?: (cmd: Gui3IconCommand) => void;
}

export function Gui3Icon({
  iconId,
  slot = "standard",
  sizePx,
  disabled = false,
  spin = false,
  decorative = true,
  label = null,
  tone = "inherit",
  className = "",
  onCommand,
}: Gui3IconProps): React.ReactElement {
  const safeIdx = Number.isInteger(iconId) && iconId >= 0 && iconId < ICON_SLUGS.length ? iconId : 0;
  const slug = ICON_SLUGS[safeIdx];
  const spinCls = spin === true ? " codicon-modifier-spin" : "";
  const toneCls = tone !== "inherit" ? ` gui3-tone-${tone}` : "";
  const extraCls = className !== "" ? ` ${className}` : "";
  const fullClass = `codicon codicon-${slug} gui3-icon${spinCls}${toneCls}${extraCls}`;
  const cssVars = sizePx === undefined ? undefined : { "--gui3-icon-px": `${sizePx}px` } as React.CSSProperties;

  if (onCommand !== undefined) {
    return (
      <button
        type="button"
        disabled={disabled}
        className="gui3-icon-btn"
        aria-label={label?.trim() || slug}
        onClick={() => onCommand({ type: "selectIcon", iconId })}
        onMouseEnter={() => { if (!disabled) onCommand({ type: "hoverIcon", iconId }); }}
        onFocus={() => onCommand({ type: "hoverIcon", iconId })}
      >
        <i aria-hidden="true" className={fullClass} data-gui3-icon-slot={slot} style={cssVars} />
        {label !== null && <span className="gui3-icon-label">{label}</span>}
      </button>
    );
  }

  if (decorative === false) {
    return (
      <span className="gui3-icon-labeled" role="img" aria-label={label?.trim() || slug}>
        <i aria-hidden="true" className={fullClass} data-gui3-icon-slot={slot} style={cssVars} />
        {label !== null && <span className="gui3-icon-label">{label}</span>}
      </span>
    );
  }

  return <i aria-hidden="true" className={fullClass} data-gui3-icon-slot={slot} style={cssVars} />;
}

export default Gui3Icon;
