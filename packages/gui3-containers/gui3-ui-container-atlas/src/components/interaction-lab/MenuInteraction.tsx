import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../Icon";
import type { LabProps } from "./types";

type Position = { left: number; top: number; flip: boolean };
export function MenuInteraction({ node, onEvent }: LabProps) {
  const [open, setOpen] = useState(false),
    [submenu, setSubmenu] = useState(false),
    [checked, setChecked] = useState(false),
    [query, setQuery] = useState("");
  const [position, setPosition] = useState<Position>({
    left: 0,
    top: 0,
    flip: false,
  });
  const trigger = useRef<HTMLButtonElement>(null),
    menu = useRef<HTMLDivElement>(null),
    sub = useRef<HTMLDivElement>(null),
    submenuTrigger = useRef<HTMLButtonElement>(null);
  const isPicker = node.details?.kind === "quickpick",
    isPopover = node.details?.kind === "popover";
  const popupId = `lab-menu-${node.id.replaceAll(".", "-")}`;
  const commands = [
    "Open analyzer",
    "Zoom to selection",
    "Reveal in explorer",
    "Copy reference",
  ];
  const filtered = commands.filter((name) =>
    name.toLowerCase().includes(query.toLowerCase()),
  );
  function dismiss(reason: string, restore = false) {
    setOpen(false);
    setSubmenu(false);
    onEvent(`open → closed · ${reason}`);
    if (restore) trigger.current?.focus();
  }
  function show(clientX?: number, clientY?: number) {
    const rect = trigger.current?.getBoundingClientRect();
    const x = clientX ?? rect?.left ?? 20,
      y = clientY ?? rect?.bottom ?? 20;
    const height = isPicker ? 270 : 245;
    setPosition({
      left: Math.max(8, Math.min(x, window.innerWidth - 278)),
      top: Math.max(8, Math.min(y + 5, window.innerHeight - height - 8)),
      flip: x + 490 > window.innerWidth,
    });
    setQuery("");
    setSubmenu(false);
    setOpen(true);
    onEvent(
      `closed → open · ${clientX === undefined ? "explicit trigger" : "contextmenu event"}; position clamped to viewport`,
    );
  }
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (
        !menu.current?.contains(e.target as Node) &&
        !trigger.current?.contains(e.target as Node)
      )
        dismiss("outside pointer");
    };
    document.addEventListener("pointerdown", outside);
    const focus = menu.current?.querySelector<HTMLElement>(
      isPicker ? "input" : "[data-lab-item]:not([disabled])",
    );
    focus?.focus();
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  useEffect(() => {
    if (submenu)
      sub.current?.querySelector<HTMLElement>("[data-lab-item]")?.focus();
  }, [submenu]);
  function execute(name: string) {
    onEvent(`open → executed · ${name} (fixture only)`);
    setOpen(false);
    setSubmenu(false);
    trigger.current?.focus();
  }
  function keyboard(e: React.KeyboardEvent) {
    const insideSub = !!(e.target as HTMLElement).closest("[data-lab-submenu]");
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      if (insideSub || submenu) {
        setSubmenu(false);
        submenuTrigger.current?.focus();
        onEvent("submenu → menu · Escape");
      } else dismiss("Escape", true);
      return;
    }
    if (e.key === "Tab") {
      dismiss("Tab left transient menu");
      return;
    }
    if (
      e.key === "ArrowRight" &&
      document.activeElement === submenuTrigger.current
    ) {
      e.preventDefault();
      setSubmenu(true);
      onEvent("menu → submenu · ArrowRight");
      return;
    }
    if (e.key === "ArrowLeft" && insideSub) {
      e.preventDefault();
      setSubmenu(false);
      submenuTrigger.current?.focus();
      onEvent("submenu → menu · ArrowLeft");
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const root = insideSub
      ? sub.current
      : menu.current?.querySelector(".lab-menu-main");
    const items = Array.from(
      root?.querySelectorAll<HTMLElement>("[data-lab-item]:not([disabled])") ||
        [],
    );
    if (!items.length) return;
    const current = items.indexOf(document.activeElement as HTMLElement);
    const index =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? items.length - 1
          : current < 0
            ? e.key === "ArrowDown"
              ? 0
              : items.length - 1
            : (current + (e.key === "ArrowDown" ? 1 : -1) + items.length) %
              items.length;
    items[index]?.focus();
    onEvent(`open → focused · ${items[index]?.textContent?.trim()}`);
  }
  return (
    <div
      className="lab-menu-demo"
      onContextMenu={(e) => {
        e.preventDefault();
        show(e.clientX, e.clientY);
      }}
    >
      <div className="lab-instructions">
        <strong>
          {isPicker
            ? "Filter commands and use arrow keys."
            : isPopover
              ? "Open an anchored transient surface."
              : "Right-click this region or use the button."}
        </strong>
        <span>
          Arrows navigate · Enter activates · Escape closes and restores the
          trigger.
        </span>
      </div>
      <button
        className="subtle-button"
        ref={trigger}
        aria-haspopup={isPicker ? "listbox" : "menu"}
        aria-expanded={open}
        aria-controls={open ? popupId : undefined}
        onClick={() => (open ? dismiss("trigger toggled", true) : show())}
      >
        <Icon name={isPicker ? "search" : "list-flat"} />
        {isPicker
          ? "Open command picker fixture"
          : isPopover
            ? "Open popover fixture"
            : "Open context menu fixture"}
      </button>
      {open &&
        createPortal(
          <div
            ref={menu}
            id={popupId}
            className={`lab-menu-popup ${isPicker ? "lab-picker-popup" : ""}`}
            style={{ left: position.left, top: position.top }}
            onKeyDown={keyboard}
            aria-label="Fixture command surface"
          >
            <div className="lab-menu-caption">
              {isPicker ? "COMMAND PICKER" : "CONTEXT ACTIONS"}
              <span>Atlas fixture</span>
            </div>
            {isPicker && (
              <label className="lab-picker-filter">
                <Icon name="search" />
                <input
                  aria-label="Filter fixture commands"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Type a command…"
                />
              </label>
            )}
            <div
              className="lab-menu-main"
              role={isPicker ? "listbox" : "menu"}
              aria-label="Fixture menu commands"
            >
              {isPicker ? (
                filtered.length ? (
                  filtered.map((name) => (
                    <button
                      key={name}
                      role="option"
                      aria-selected={false}
                      data-lab-item
                      onClick={() => execute(name)}
                    >
                      <Icon name="symbol-method" />
                      <span>{name}</span>
                    </button>
                  ))
                ) : (
                  <p className="lab-picker-empty">No matching commands</p>
                )
              ) : (
                <>
                  <button
                    role="menuitem"
                    data-lab-item
                    onClick={() => execute("Open analyzer")}
                  >
                    <Icon name="go-to-file" />
                    <span>Open analyzer</span>
                    <kbd>Enter</kbd>
                  </button>
                  <button
                    role="menuitemcheckbox"
                    aria-checked={checked}
                    data-lab-item
                    onClick={() => {
                      setChecked((value) => !value);
                      onEvent(
                        `open → ${checked ? "unchecked" : "checked"} · Pin view`,
                      );
                    }}
                  >
                    <Icon name={checked ? "check" : "circle-small"} />
                    <span>Pin view</span>
                  </button>
                  <button
                    role="menuitem"
                    aria-haspopup="menu"
                    aria-expanded={submenu}
                    data-lab-item
                    ref={submenuTrigger}
                    onPointerEnter={() => {
                      setSubmenu(true);
                      onEvent("menu → submenu · pointer entered submenu item");
                    }}
                    onClick={() => {
                      setSubmenu(true);
                      onEvent("menu → submenu · activation");
                    }}
                  >
                    <Icon name="symbol-number" />
                    <span>Display format</span>
                    <Icon
                      name={position.flip ? "chevron-left" : "chevron-right"}
                    />
                  </button>
                  <div className="lab-menu-separator" role="separator" />
                  <button role="menuitem" data-lab-item disabled>
                    <Icon name="export" />
                    <span>Export selection</span>
                    <kbd>Unavailable</kbd>
                  </button>
                  <button
                    role="menuitem"
                    data-lab-item
                    onClick={() => execute("Copy reference")}
                  >
                    <Icon name="copy" />
                    <span>Copy reference</span>
                  </button>
                </>
              )}
            </div>
            {submenu && !isPicker && (
              <div
                ref={sub}
                className={`lab-submenu ${position.flip ? "lab-submenu-flipped" : ""}`}
                data-lab-submenu
                role="menu"
                aria-label="Fixture display format"
              >
                {[
                  "Binary",
                  "Hexadecimal",
                  "Unsigned decimal",
                  "Signed decimal",
                ].map((name) => (
                  <button
                    key={name}
                    role="menuitemradio"
                    aria-checked={name === "Hexadecimal"}
                    data-lab-item
                    onClick={() => execute(`Display format: ${name}`)}
                  >
                    <Icon
                      name={name === "Hexadecimal" ? "check" : "circle-small"}
                    />
                    <span>{name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}
