import type { CSSProperties, ReactElement } from "react";
import { BasePressable } from "@gui3/ux-core";
import { ICON_SLUGS, type IconId } from "./icon-ids.js";

export type Gui3IconSlot = "activity" | "standard" | "compact" | "status";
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

export function isValidIconId(iconId: unknown): iconId is IconId {
  return typeof iconId === "number" && Number.isInteger(iconId) && iconId >= 0 && iconId < ICON_SLUGS.length;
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
}: Gui3IconProps): ReactElement {
  const valid = isValidIconId(iconId);
  const safeIdx = valid ? iconId : 0;
  const slug = ICON_SLUGS[safeIdx];
  const spinCls = spin === true ? " codicon-modifier-spin" : "";
  const toneCls = tone !== "inherit" ? ` gui3-tone-${tone}` : "";
  const extraCls = className !== "" ? ` ${className}` : "";
  const fullClass = `codicon codicon-${slug} gui3-icon${spinCls}${toneCls}${extraCls}`;
  const cssVars = sizePx === undefined
    ? undefined
    : ({ "--atlas-slot-size": `${sizePx}px` } as CSSProperties);
  const fallbackAttr = valid ? undefined : "true";

  if (onCommand !== undefined) {
    return (
      <BasePressable
        disabled={disabled}
        entityId={safeIdx}
        className="gui3-icon-btn"
        aria-label={label?.trim() || slug}
        onCommand={() => onCommand({ type: "selectIcon", iconId: safeIdx as IconId })}
        onMouseEnter={() => {
          if (!disabled) onCommand({ type: "hoverIcon", iconId: safeIdx as IconId });
        }}
        onFocus={() => onCommand({ type: "hoverIcon", iconId: safeIdx as IconId })}
      >
        <i
          aria-hidden="true"
          className={fullClass}
          data-gui3-icon-slot={slot}
          data-gui3-icon-id={safeIdx}
          data-gui3-icon-fallback={fallbackAttr}
          style={cssVars}
        />
        {label !== null && <span className="gui3-icon-label">{label}</span>}
      </BasePressable>
    );
  }

  if (decorative === false) {
    return (
      <span className="gui3-icon-labeled" role="img" aria-label={label?.trim() || slug}>
        <i
          aria-hidden="true"
          className={fullClass}
          data-gui3-icon-slot={slot}
          data-gui3-icon-id={safeIdx}
          data-gui3-icon-fallback={fallbackAttr}
          style={cssVars}
        />
        {label !== null && <span className="gui3-icon-label">{label}</span>}
      </span>
    );
  }

  return (
    <i
      aria-hidden="true"
      className={fullClass}
      data-gui3-icon-slot={slot}
      data-gui3-icon-id={safeIdx}
      data-gui3-icon-fallback={fallbackAttr}
      style={cssVars}
    />
  );
}

export default Gui3Icon;
