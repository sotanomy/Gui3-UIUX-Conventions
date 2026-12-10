// GUI3 App Icon Atlas v6.5.0 — RSX-Shaped IPO React Component (v1.0 Compliant)
// Enforces all 10 1-to-1 JSX-to-RSX rules:
// - R1: Copy-ready numeric u32 IconId (0 heap clones)
// - R2: Flat readonly Gui3IconProps interface
// - R3: Single discriminated Gui3IconCommand event port
// - R4: ZERO object-spread prop spreads
// - R5: Static lowercase HTML tags (<i>, <span>, <button>)
// - R6: Explicit boolean comparisons (spin === true, label !== null)
// - R8: Static className + tokenized --gui3-icon-px CSS custom property
// - R9: Zero useEffect / useRef inside view component

import React from "react";
import { ICON_SLUGS_BY_ID, type IconId } from "../catalog/icon-ids";

export type Gui3IconSizePx = 12 | 14 | 16 | 20 | 24 | 28 | 36;
export type Gui3IconTone = "inherit" | "accent" | "marvell" | "muted" | "success" | "warning";

export type Gui3IconCommand =
  | { readonly type: "selectIcon"; readonly iconId: IconId }
  | { readonly type: "hoverIcon"; readonly iconId: IconId };

export interface Gui3IconProps {
  readonly iconId: IconId;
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
  sizePx = 16,
  spin = false,
  decorative = true,
  label = null,
  tone = "inherit",
  className = "",
  onCommand,
}: Gui3IconProps): React.ReactElement {
  const safeIdx = iconId >= 0 && iconId < ICON_SLUGS_BY_ID.length ? iconId : 0;
  const slug = ICON_SLUGS_BY_ID[safeIdx];
  const spinCls = spin === true ? " codicon-modifier-spin" : "";
  const toneCls = tone !== "inherit" ? ` gui3-tone-${tone}` : "";
  const extraCls = className !== "" ? ` ${className}` : "";
  const fullClass = `codicon codicon-${slug} gui3-icon${spinCls}${toneCls}${extraCls}`;
  const cssVars = { "--gui3-icon-px": `${sizePx}px` } as React.CSSProperties;

  if (onCommand !== undefined) {
    return (
      <button
        type="button"
        className="gui3-icon-btn"
        aria-label={label !== null ? label : slug}
        onClick={() => onCommand({ type: "selectIcon", iconId })}
        onMouseEnter={() => onCommand({ type: "hoverIcon", iconId })}
      >
        <i aria-hidden="true" className={fullClass} style={cssVars} />
        {label !== null && <span className="gui3-icon-label">{label}</span>}
      </button>
    );
  }

  if (decorative === false && label !== null) {
    return (
      <span className="gui3-icon-labeled" role="img" aria-label={label}>
        <i aria-hidden="true" className={fullClass} style={cssVars} />
        <span className="gui3-icon-label">{label}</span>
      </span>
    );
  }

  return <i aria-hidden="true" className={fullClass} style={cssVars} />;
}

export default Gui3Icon;
