import {useEffect, useRef} from "react";
import type {FocusEvent, KeyboardEvent} from "react";
import {attachRovingFocus} from "@gui3/ux-core";
import {Button} from "./Button.js";
import type {CommandChoice} from "./CommandChoice.js";

interface CommandMenuItemsProps {
  readonly items: readonly CommandChoice[];
  readonly initialEdge: "first" | "last";
  readonly choose: (id: number) => void;
  readonly leave: () => void;
}

export function CommandMenuItems({items, initialEdge, choose, leave}: CommandMenuItemsProps) {
  const group = useRef<HTMLDivElement>(null);
  const prefix = useRef({text: "", time: 0});

  useEffect(() => {
    const container = group.current;
    if (!container) return;
    const focus = attachRovingFocus(container, {selector: '[role="menuitem"]', orientation: "vertical"});
    const enabled = container.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]:enabled');
    const current = container.ownerDocument.activeElement;
    if (!container.contains(current) || current?.matches(":disabled")) {
      enabled[initialEdge === "last" ? enabled.length - 1 : 0]?.focus({preventScroll: true});
    }
    return () => focus.dispose();
  }, [items, initialEdge]);

  function keyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Tab") {
      // Let the browser continue from the restored trigger in its normal Tab order.
      leave();
      return;
    }
    if (event.key.length !== 1 || event.key === " " || event.altKey || event.ctrlKey || event.metaKey ||
        event.nativeEvent.isComposing) return;
    const key = event.key.toLocaleLowerCase();
    const previous = prefix.current;
    const query = event.timeStamp - previous.time < 600 && previous.text !== key ? previous.text + key : key;
    prefix.current = {text: query, time: event.timeStamp};
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]:enabled'));
    const start = buttons.findIndex(button => button === event.currentTarget.ownerDocument.activeElement);
    const ordered = [...buttons.slice(start + 1), ...buttons.slice(0, start + 1)];
    const match = ordered.find(button => button.textContent?.trim().toLocaleLowerCase().startsWith(query));
    if (match) {
      event.preventDefault();
      match.focus({preventScroll: true});
    }
  }

  function revealFocusedItem(event: FocusEvent<HTMLDivElement>) {
    // N05 roving focus prevents document scrolling. Reveal the active item inside this menu only.
    const panel = event.currentTarget.parentElement;
    if (!panel) return;
    const item = event.target.getBoundingClientRect();
    const viewport = panel.getBoundingClientRect();
    if (item.top < viewport.top) panel.scrollTop -= viewport.top - item.top;
    else if (item.bottom > viewport.bottom) panel.scrollTop += item.bottom - viewport.bottom;
  }

  return <div ref={group} className="gui3-command-menu-items" role="none"
    onFocus={revealFocusedItem} onKeyDown={keyboard}>
    {items.map(item => <Button key={item.id} role="menuitem" tabIndex={-1} disabled={item.disabled}
      onCommand={() => choose(item.id)}>{item.label}</Button>)}
  </div>;
}
