import { useEffect, useRef, useState } from "react";
import { Icon } from "../Icon";
import { PracticeMenu, type PracticeChoice } from "./PracticeMenu";

const tools: PracticeChoice[] = [
  { name: "Rectangle", icon: "primitive-square", shortcut: "M" },
  { name: "Ellipse", icon: "circle-outline", shortcut: "L" },
  { name: "Polygon", icon: "symbol-misc" },
];

export function GroupedTools() {
  const [active, setActive] = useState(tools[0]);
  const [open, setOpen] = useState(false);
  const [sample, setSample] = useState("Rectangle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const opener = useRef<HTMLElement | null>(null);

  function clearHold() {
    clearTimeout(timer.current);
    timer.current = undefined;
  }
  useEffect(() => clearHold, []);

  function reveal(owner: HTMLElement) {
    opener.current = owner;
    setOpen(true);
  }
  return (
    <div onKeyDown={(event) => {
      if (open || event.ctrlKey || event.altKey || event.metaKey) return;
      const tool = tools.find((item) => item.shortcut === event.key.toUpperCase());
      if (tool) {
        event.preventDefault();
        setActive(tool);
      }
    }}>
      <p className="ap-instructions">Hold the tool with the corner triangle, then choose a shape. Use the artboard to try the selected tool.</p>
      <div className="ap-ai-workspace">
        <div className="ap-ai-rail">
          <Icon name="move" />
          <button type="button" className="ap-ai-slot" aria-label={`Grouped shape tool, ${active.name}`} aria-haspopup="menu" aria-expanded={open}
            title={active.name + (active.shortcut ? " (" + active.shortcut + ")" : "")}
            onContextMenu={(event) => event.preventDefault()}
            onPointerDown={(event) => {
              if (event.button !== 0 || event.altKey) return;
              clearHold();
              const owner = event.currentTarget;
              timer.current = setTimeout(() => reveal(owner), 350);
            }}
            onPointerUp={clearHold} onPointerLeave={clearHold} onPointerCancel={clearHold}
            onClick={(event) => {
              if (event.altKey) {
                const next = tools[(tools.indexOf(active) + 1) % tools.length];
                setActive(next);
                setOpen(false);
              } else if (event.detail === 0) {
                reveal(event.currentTarget);
              }
            }}>
            <Icon name={active.icon} />
            <span className="ap-corner" />
          </button>
          {open && <PracticeMenu label="Grouped shape tools" choices={tools} selected={active.name} opener={opener}
            onChoose={(name) => setActive(tools.find((item) => item.name === name)!)} onClose={() => setOpen(false)} />}
        </div>
        <button type="button" className="ap-ai-art" aria-label={`Draw a sample ${active.name.toLowerCase()}`}
          onClick={() => setSample(active.name)}>
          <svg viewBox="0 0 220 124" aria-hidden="true">
            <path d="M18 62H202M110 12v100" stroke="#d8cdd9" strokeDasharray="3 5" fill="none"/>
            <g stroke="#7041b4" fill="#cdb2ee" strokeWidth="2">
              {sample === "Ellipse" ? <ellipse cx="110" cy="62" rx="48" ry="35" />
                : sample === "Polygon" ? <path d="M81 29h58l24 33-24 33H81L57 62Z" />
                : <rect x="62" y="29" width="96" height="66" />}
            </g>
          </svg>
          <span>Draw sample</span>
        </button>
      </div>
      <div className="ap-bottom-line">
        <button type="button" className="subtle-button" aria-haspopup="menu" aria-expanded={open}
          onClick={(event) => reveal(event.currentTarget)}>Open tool group</button>
        <span role="status">Tool <b>{active.name}</b> · Sample <b>{sample}</b></span>
      </div>
    </div>
  );
}
