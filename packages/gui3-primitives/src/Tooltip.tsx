import {useId, useRef, useState} from "react";
import type {PressCommand} from "@gui3/ux-core";
import {AnchoredLayer} from "./AnchoredLayer.js";
import {renderOverlayTrigger} from "./overlayTrigger.js";
import type {OverlayTriggerRenderer} from "./overlayTrigger.js";
import {useHoverIntent} from "./useHoverIntent.js";

export interface TooltipProps {
  readonly triggerLabel: string;
  readonly children: string;
  readonly onCommand?: (command: PressCommand) => void;
  readonly entityId?: number;
  readonly disabled?: boolean;
  readonly renderTrigger?: OverlayTriggerRenderer;
  readonly openDelay?: number;
  readonly closeDelay?: number;
}
export function Tooltip({triggerLabel, children, onCommand, entityId, disabled, renderTrigger, openDelay, closeDelay}: TooltipProps) {
  const id = useId();
  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);
  const panel = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const active = !disabled && !dismissed && (hovered || focused);
  useHoverIntent(disabled ? null : trigger, panel, active, () => {
    setDismissed(false); setHovered(true);
  }, () => setHovered(false), openDelay, closeDelay);
  return <>
    {renderOverlayTrigger(renderTrigger, {ref: setTrigger, children: triggerLabel, "aria-label": triggerLabel,
      entityId, disabled, "aria-describedby": id, onCommand: command => onCommand?.(command),
      onFocus: () => { setDismissed(false); setFocused(true); }, onBlur: () => setFocused(false)})}
    {active ? <AnchoredLayer trigger={trigger} ref={panel} id={id} className="gui3-tooltip" role="tooltip"
      onDismiss={() => { setDismissed(true); setHovered(false); }}>{children}</AnchoredLayer>
      : <span id={id} hidden>{children}</span>}
  </>;
}
