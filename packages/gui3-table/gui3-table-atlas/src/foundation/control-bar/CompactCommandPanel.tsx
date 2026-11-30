import {
  useId as useCommandId,
  useRef as useCommandRef,
  useEffect as useCommandEffect,
} from "react";
import { TableCommandIcon } from "./TableCommandIcon";
export function CompactCommandPanel({
  label,
  icon,
  count = 0,
  children,
  shortcut,
  open,
  setOpen,
}: {
  label: string;
  icon: Parameters<typeof TableCommandIcon>[0]["name"];
  count?: number;
  children: React.ReactNode;
  shortcut?: string;
  open: string | null;
  setOpen: (name: string | null) => void;
}) {
  const id = useCommandId(),
    trigger = useCommandRef<HTMLButtonElement>(null),
    panel = useCommandRef<HTMLDivElement>(null),
    active = open === label;
  useCommandEffect(() => {
    if (!active) return;
    const el = panel.current;
    el?.focus();
    const outside = (e: PointerEvent) => {
      if (
        !el?.contains(e.target as Node) &&
        !trigger.current?.contains(e.target as Node)
      )
        setOpen(null);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [active, setOpen]);
  return (
    <div className="ta-cmd-slot">
      <button
        type="button"
        ref={trigger}
        className="ta-cmd"
        data-filter-command={icon === "filter" || undefined}
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={active}
        aria-controls={active ? id : undefined}
        title={label + (shortcut ? " (" + shortcut + ")" : "")}
        onClick={() => setOpen(active ? null : label)}
      >
        <TableCommandIcon name={icon} />
        <span>{label}</span>
        {count > 0 && <b className="ta-cmd-count">{count}</b>}
      </button>
      {active && (
        <div
          id={id}
          role="dialog"
          aria-label={label + " settings"}
          tabIndex={-1}
          ref={panel}
          className="ta-command-panel"
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Escape") {
              e.preventDefault();
              setOpen(null);
              trigger.current?.focus();
            }
          }}
          onBlur={(e) => {
            if (
              e.relatedTarget &&
              !e.currentTarget.contains(e.relatedTarget as Node) &&
              e.relatedTarget !== trigger.current
            )
              setOpen(null);
          }}
        >
          <header>
            <strong>{label}</strong>
            <button
              type="button"
              aria-label={"Close " + label}
              onClick={() => {
                setOpen(null);
                trigger.current?.focus();
              }}
            >
              ×
            </button>
          </header>
          {children}
        </div>
      )}
    </div>
  );
}
