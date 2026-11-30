import {useId, useRef, useState} from "react";
import type {KeyboardEvent, ReactNode} from "react";
import {AnchoredLayer, focusableElements, focusFirst} from "./AnchoredLayer.js";
import type {OverlayTriggerRenderer} from "./overlayTrigger.js";
import {renderOverlayTrigger} from "./overlayTrigger.js";
import {useHoverIntent} from "./useHoverIntent.js";

export interface DisclosureSurfaceProps {
  readonly triggerLabel: string;
  readonly label: string;
  readonly children: ReactNode;
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly disabled?: boolean;
  readonly renderTrigger?: OverlayTriggerRenderer;
  readonly className?: string;
}
interface SurfaceProps extends DisclosureSurfaceProps {
  readonly hover?: boolean;
  readonly openDelay?: number;
  readonly closeDelay?: number;
}
function tabbable(container: ParentNode) {
  return Array.from(container.querySelectorAll<HTMLElement>(focusableElements)).filter(element =>
    element.tabIndex >= 0 && element.getClientRects().length > 0 && !element.closest('[inert],[hidden]'));
}
export function DisclosureSurface({triggerLabel, label, children, open, defaultOpen = false, onOpenChange,
  disabled, renderTrigger, className, hover, openDelay, closeDelay}: SurfaceProps) {
  if (!label.trim()) throw new TypeError("An overlay dialog requires a nonblank label.");
  const id = useId();
  const [internal, setInternal] = useState(defaultOpen);
  const expanded = !disabled && (open ?? internal);
  const panel = useRef<HTMLDivElement | null>(null);
  const latched = useRef(false);
  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);
  const update = (next: boolean) => {
    if (!next) latched.current = false;
    if (open === undefined) setInternal(next);
    if (next !== expanded) onOpenChange?.(next);
  };
  useHoverIntent(hover && !disabled ? trigger : null, panel, expanded,
    () => update(true), () => { if (!latched.current && !panel.current?.contains(trigger?.ownerDocument.activeElement ?? null)) update(false); },
    openDelay, closeDelay);
  const activate = () => {
    if (expanded && (!hover || latched.current)) { update(false); return; }
    latched.current = true;
    if (panel.current) focusFirst(panel.current);
    update(true);
  };
  const onTab = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !trigger || !panel.current || !panel.current.contains(event.target as Node)) return;
    const members = tabbable(panel.current);
    const owner = trigger.ownerDocument;
    const boundary = event.shiftKey ? members[0] : members.at(-1);
    if (members.length && owner.activeElement !== boundary && owner.activeElement !== panel.current) return;
    // Portal DOM order differs from reading order. Return Shift-Tab to the trigger; continue Tab after it.
    const neighbors = tabbable(trigger.closest(".gui3-layer") ?? trigger.getRootNode() as Document | ShadowRoot);
    const next = event.shiftKey ? trigger : neighbors.slice(neighbors.indexOf(trigger) + 1)
      .find(element => !panel.current?.contains(element) && element.closest("[data-gui3-portal]") === trigger.closest("[data-gui3-portal]"));
    if (next) {
      event.preventDefault();
      next.focus({preventScroll: true});
    } else {
      trigger.focus({preventScroll: true});
    }
    update(false);
  };
  return <>
    {renderOverlayTrigger(renderTrigger, {ref: setTrigger, children: triggerLabel, "aria-label": triggerLabel,
      disabled, "aria-haspopup": "dialog", "aria-expanded": expanded, "aria-controls": expanded ? id : undefined,
      onCommand: activate})}
    {expanded && <AnchoredLayer ref={panel} trigger={trigger} id={id} role="dialog" aria-label={label}
      className={className} tabIndex={-1} onKeyDown={onTab} onDismiss={() => update(false)}
      initialFocus={latched.current || !hover ? "first" : "none"}>{children}</AnchoredLayer>}
  </>;
}
