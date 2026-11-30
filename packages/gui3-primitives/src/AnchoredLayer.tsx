import {createContext, forwardRef, useContext, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState} from "react";
import type {HTMLAttributes} from "react";
import {Portal, registerOverlay} from "@gui3/ux-core";
import type {DismissReason} from "@gui3/ux-core";
import {classes} from "./classes.js";
import {observeAnchorMovement} from "./observeAnchorMovement.js";

export const useOwnerLayoutEffect = typeof document === "undefined" ? useEffect : useLayoutEffect;

export const focusableElements = 'button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href],[tabindex]:not([tabindex="-1"])';
export function focusFirst(panel: HTMLElement) {
  const target = Array.from(panel.querySelectorAll<HTMLElement>(focusableElements))
    .find(element => element.tabIndex >= 0 && element.getClientRects().length > 0 && !element.closest('[inert],[hidden]'));
  (target ?? panel).focus({preventScroll: true});
}

// CSS zoom changes viewport rectangles but fixed offsets still use the portal's local CSS pixels.
function effectiveZoom(element: HTMLElement) {
  const native = (element as HTMLElement & {currentCSSZoom?: number}).currentCSSZoom;
  if (native && Number.isFinite(native)) return native;
  let zoom = 1;
  for (let node: Element | null = element; node; node = node.parentElement ?? (node.getRootNode() as ShadowRoot).host) {
    const raw = element.ownerDocument.defaultView!.getComputedStyle(node).getPropertyValue("zoom");
    const amount = Number.parseFloat(raw);
    if (amount > 0) zoom *= raw.includes("%") ? amount / 100 : amount;
  }
  return zoom;
}

function place(trigger: HTMLElement, panel: HTMLElement, matchWidth: boolean) {
  const doc = trigger.ownerDocument;
  const view = doc.defaultView!;
  const zoom = effectiveZoom(trigger);
  const inherited = effectiveZoom(panel.parentElement!);
  panel.style.setProperty("zoom", String(zoom / inherited));
  const anchor = trigger.getBoundingClientRect();
  const css = view.getComputedStyle(panel);
  const margin = Number.parseFloat(css.getPropertyValue("--gui3-space-2")) || 4;
  const visual = view.visualViewport;
  const x0 = (visual?.offsetLeft ?? 0) / zoom;
  const y0 = (visual?.offsetTop ?? 0) / zoom;
  const width = (visual?.width ?? doc.documentElement.clientWidth) / zoom;
  const height = (visual?.height ?? doc.documentElement.clientHeight) / zoom;
  const availableWidth = Math.max(1, width - 2 * margin);
  panel.style.setProperty("--n06-layer-max-width", availableWidth + "px");
  if (matchWidth) panel.style.setProperty("--n06-layer-width", Math.min(availableWidth, anchor.width / zoom) + "px");
  const below = y0 + height - anchor.bottom / zoom - 2 * margin;
  const above = anchor.top / zoom - y0 - 2 * margin;
  const naturalHeight = panel.scrollHeight + panel.offsetHeight - panel.clientHeight;
  const flip = naturalHeight > below && above > below;
  const availableHeight = Math.max(1, flip ? above : below);
  panel.style.setProperty("--n06-layer-max-height", Math.min(availableHeight, height - 2 * margin) + "px");
  const rect = panel.getBoundingClientRect();
  const panelWidth = rect.width / zoom;
  const panelHeight = rect.height / zoom;
  const start = css.direction === "rtl" ? anchor.right / zoom - panelWidth : anchor.left / zoom;
  const left = Math.max(x0 + margin, Math.min(start, x0 + width - panelWidth - margin));
  const top = Math.max(y0 + margin, Math.min(flip ? anchor.top / zoom - margin - panelHeight : anchor.bottom / zoom + margin,
    y0 + height - panelHeight - margin));
  panel.style.setProperty("--n06-layer-x", left + "px");
  panel.style.setProperty("--n06-layer-y", top + "px");
  panel.dataset.placement = flip ? "above" : "below";
}

// React context retains the logical opener chain across physically separate document portals.
const OpenerChain = createContext<readonly HTMLElement[]>([]);

interface AnchoredLayerProps extends HTMLAttributes<HTMLDivElement> {
  readonly trigger: HTMLElement | null;
  readonly onDismiss: (reason: DismissReason) => void;
  readonly initialFocus?: "none" | "first" | "container";
  readonly matchTriggerWidth?: boolean;
}

export const AnchoredLayer = forwardRef<HTMLDivElement, AnchoredLayerProps>(function AnchoredLayer(
  {trigger, onDismiss, initialFocus = "none", matchTriggerWidth = false, className, ...attributes}, ref
) {
  const ancestors = useContext(OpenerChain);
  const openers = useMemo(() => trigger ? [trigger, ...ancestors] : ancestors, [trigger, ancestors]);
  const [panel, setPanel] = useState<HTMLDivElement | null>(null);
  useImperativeHandle(ref, () => panel!, [panel]);
  const dismiss = useRef(onDismiss);
  const focusMode = useRef(initialFocus);
  useOwnerLayoutEffect(() => { dismiss.current = onDismiss; focusMode.current = initialFocus; });
  useOwnerLayoutEffect(() => {
    if (!trigger || !panel) return;
    const doc = trigger.ownerDocument;
    const view = doc.defaultView!;
    const update = () => place(trigger, panel, matchTriggerWidth);
    update();
    const observer = new view.ResizeObserver(update);
    observer.observe(trigger);
    observer.observe(panel);
    const stopWatchingAnchor = observeAnchorMovement(trigger, update);
    view.addEventListener("resize", update);
    view.visualViewport?.addEventListener("resize", update);
    view.visualViewport?.addEventListener("scroll", update);
    doc.addEventListener("scroll", update, true);
    // N05 owns the stack and restores the trigger. Passive hover must preserve an unrelated editor's focus.
    let previousFocus = doc.activeElement as HTMLElement | null;
    const captureFocus = () => { previousFocus = doc.activeElement as HTMLElement | null; };
    doc.addEventListener("keydown", captureFocus, true);
    doc.addEventListener("pointerdown", captureFocus, true);
    const keepOutsideFocus = (previous: HTMLElement | null) => {
      if (doc.activeElement !== trigger || !previous || previous === trigger || panel.contains(previous) ||
          !previous.isConnected || !previous.focus) return;
      if (previous === doc.body) trigger.blur();
      else previous.focus({preventScroll: true});
    };
    let focusInPanel = panel.contains(doc.activeElement);
    const trackOwner = (event: FocusEvent) => { focusInPanel = event.composedPath().includes(panel); };
    doc.addEventListener("focusin", trackOwner, true);
    const overlay = registerOverlay({trigger, element: panel, onDismiss: reason => {
      if (reason === "outside" || focusMode.current === "none") keepOutsideFocus(previousFocus);
      dismiss.current(reason);
    }});
    if (focusMode.current === "first") focusFirst(panel);
    if (focusMode.current === "container") panel.focus({preventScroll: true});
    return () => {
      observer.disconnect();
      stopWatchingAnchor();
      view.removeEventListener("resize", update);
      view.visualViewport?.removeEventListener("resize", update);
      view.visualViewport?.removeEventListener("scroll", update);
      doc.removeEventListener("scroll", update, true);
      doc.removeEventListener("keydown", captureFocus, true);
      doc.removeEventListener("pointerdown", captureFocus, true);
      const previous = doc.activeElement as HTMLElement | null;
      doc.removeEventListener("focusin", trackOwner, true);
      const ownedFocus = panel.contains(previous) || previous === trigger || (previous === doc.body && focusInPanel);
      overlay.dispose();
      keepOutsideFocus(previous);
      // A single React commit can remove the inner trigger as well as its panel.
      // Let normal focus changes finish, then choose the nearest surviving opener in this document.
      if (ownedFocus) queueMicrotask(() => {
        if (doc.activeElement && doc.activeElement !== doc.body) return;
        const surviving = openers.find(opener => opener.ownerDocument === doc && opener.isConnected &&
          !opener.matches(":disabled") && !opener.closest("[inert],[hidden]") && opener.getClientRects().length > 0);
        surviving?.focus({preventScroll: true});
      });
    };
  }, [trigger, panel, matchTriggerWidth, openers]);
  return <Portal trigger={trigger}><OpenerChain.Provider value={openers}><div {...attributes} ref={setPanel}
    className={classes("gui3-layer", className)} /></OpenerChain.Provider></Portal>;
});
