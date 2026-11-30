import { useEffect, useRef } from "react";
import type { CSSProperties, RefObject } from "react";
import { Icon } from "../Icon";

export interface PracticeChoice {
  name: string;
  icon: string;
  shortcut?: string;
}

interface Props {
  label: string;
  choices: PracticeChoice[];
  selected: string;
  opener: RefObject<HTMLElement | null>;
  onChoose: (choice: string) => void;
  onClose: () => void;
  style?: CSSProperties;
}

export function PracticeMenu({ label, choices, selected, opener, onChoose, onClose, style }: Props) {
  const menu = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    const current = menu.current;
    const items = current?.querySelectorAll<HTMLButtonElement>("button");
    const chosen = current?.querySelector<HTMLButtonElement>('[aria-checked="true"]');
    (chosen ?? items?.[0])?.focus({ preventScroll: true });
    function dismissOutside(event: PointerEvent) {
      if (current?.contains(event.target as Node) || opener.current?.contains(event.target as Node)) return;
      closeRef.current();
    }
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [opener]);

  function restore() {
    onClose();
    opener.current?.focus({ preventScroll: true });
  }
  return (
    <div className="ap-menu" ref={menu} role="menu" aria-label={label} style={style}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" || event.key === "Tab") {
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
          }
          restore();
          return;
        }
        if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        const items = Array.from(event.currentTarget.querySelectorAll("button"));
        const index = items.indexOf(document.activeElement as HTMLButtonElement);
        const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1
          : (index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
        items[next]?.focus({ preventScroll: true });
      }}>
      {choices.map((choice) => (
        <button key={choice.name} type="button" role="menuitemradio" aria-checked={selected === choice.name}
          tabIndex={-1} onClick={() => { onChoose(choice.name); restore(); }}>
          <Icon name={selected === choice.name ? "check" : choice.icon} />
          <span>{choice.name}</span>
          {choice.shortcut && <kbd>{choice.shortcut}</kbd>}
        </button>
      ))}
    </div>
  );
}
