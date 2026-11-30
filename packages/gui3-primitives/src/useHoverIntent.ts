import {useEffect, useRef} from "react";
import type {RefObject} from "react";
import {attachHoverIntent} from "@gui3/ux-core";
import {useOwnerLayoutEffect} from "./AnchoredLayer.js";

export function useHoverIntent(trigger: HTMLElement | null, panel: RefObject<HTMLDivElement | null>,
  open: boolean, onOpen: () => void, onClose: () => void, openDelay?: number, closeDelay?: number) {
  const callbacks = useRef({onOpen, onClose});
  const handle = useRef<ReturnType<typeof attachHoverIntent> | null>(null);
  useOwnerLayoutEffect(() => { callbacks.current = {onOpen, onClose}; });
  useEffect(() => {
    if (!trigger) return;
    const binding = attachHoverIntent(trigger, {getPanel: () => panel.current, openDelay, closeDelay,
      onOpen: () => callbacks.current.onOpen(), onClose: () => callbacks.current.onClose()});
    handle.current = binding;
    return () => { binding.dispose(); handle.current = null; };
  }, [trigger, panel, openDelay, closeDelay]);
  useEffect(() => { if (!open) handle.current?.close(); }, [open]);
}
