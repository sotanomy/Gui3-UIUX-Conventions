import {forwardRef, useEffect, useId, useImperativeHandle, useRef, useState} from "react";
import {flushSync} from "react-dom";
import {Icon} from "@gui3/ux-core/icons";
import {AnchoredLayer} from "./AnchoredLayer.js";
import {Button} from "./Button.js";
import type {ButtonProps} from "./Button.js";
import {CommandMenuItems} from "./CommandMenuItems.js";
import {itemCommand} from "./CommandChoice.js";
import type {CommandChoice, MenuCommand} from "./CommandChoice.js";
import {classes} from "./classes.js";

export interface CommandMenuTriggerProps extends Omit<ButtonProps,
  "children" | "onCommand" | "aria-haspopup" | "aria-expanded" | "aria-controls" | "type"> {
  readonly label: string;
  readonly items: readonly CommandChoice[];
  readonly onCommand: (command: MenuCommand) => void;
}

export const CommandMenuTrigger = forwardRef<HTMLButtonElement, CommandMenuTriggerProps & {iconOnly?: boolean}>(
  function CommandMenuTrigger({label, items, onCommand, entityId, disabled, pending, iconOnly, className,
    onKeyDown, ...attributes}, ref) {
    const trigger = useRef<HTMLButtonElement>(null);
    useImperativeHandle(ref, () => trigger.current!);
    const menuId = useId();
    const [initialEdge, setInitialEdge] = useState<"first" | "last" | null>(null);
    const menuDisabled = disabled || !items.some(item => !item.disabled);
    const unavailable = menuDisabled || pending ||
      attributes["aria-disabled"] === true || attributes["aria-disabled"] === "true";
    const open = initialEdge !== null && !unavailable;
    useEffect(() => {
      if (unavailable) setInitialEdge(null);
    }, [unavailable]);

    function leave() {
      flushSync(() => setInitialEdge(null));
      // Tab's native default action and subsequent commands continue from the trigger.
      trigger.current?.focus({preventScroll: true});
    }

    return <>
      <Button {...attributes} ref={trigger} disabled={menuDisabled} pending={pending}
        aria-haspopup="menu" aria-controls={open ? menuId : undefined} aria-expanded={open}
        aria-label={iconOnly ? label : attributes["aria-label"]} className={classes("gui3-menu-trigger", className)}
        onCommand={() => setInitialEdge(open ? null : "first")}
        onKeyDown={event => {
          onKeyDown?.(event);
          if (event.defaultPrevented || unavailable || event.altKey || event.ctrlKey || event.metaKey ||
              event.nativeEvent.isComposing || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
          event.preventDefault();
          setInitialEdge(event.key === "ArrowUp" ? "last" : "first");
        }}>{!iconOnly && label}<Icon name="ellipsis" /></Button>
      {open && <AnchoredLayer trigger={trigger.current} id={menuId} role="menu" aria-label={label}
        className="gui3-command-menu" onDismiss={() => setInitialEdge(null)}>
        <CommandMenuItems items={items} initialEdge={initialEdge} leave={leave}
          choose={id => { leave(); onCommand(itemCommand("menu", id, entityId)); }} />
      </AnchoredLayer>}
    </>;
  }
);
