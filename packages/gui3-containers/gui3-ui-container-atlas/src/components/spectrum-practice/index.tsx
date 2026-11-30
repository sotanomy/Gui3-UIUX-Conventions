import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { Icon } from "../Icon";
import "./spectrum-modal-practice.css";

const formats = ["PNG", "JPEG", "SVG"] as const;
type Format = typeof formats[number];
type Layer = "workspace" | "export" | "formats";

function containTab(event: KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== "Tab") return;
  const dialog = event.currentTarget;
  const stops = Array.from(dialog.querySelectorAll<HTMLElement>("button, [tabindex='0']"));
  if (!stops.length) return;
  const first = stops[0];
  const last = stops[stops.length - 1];
  if (event.shiftKey && (document.activeElement === first || !stops.includes(document.activeElement as HTMLElement))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function retainBackdropFocus(event: PointerEvent<HTMLDialogElement>) {
  if (event.currentTarget !== event.target) return;
  const bounds = event.currentTarget.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
    event.preventDefault();
  }
}

export function SpectrumModalPractice() {
  const id = useId();
  const root = useRef<HTMLDialogElement>(null);
  const child = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const formatButton = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [layer, setLayer] = useState<Layer>("workspace");
  const [format, setFormat] = useState<Format>("PNG");
  const [active, setActive] = useState<Format>("PNG");
  const [status, setStatus] = useState("Ready to review export settings.");

  function positionChild() {
    const overlay = child.current;
    const anchor = formatButton.current;
    if (!overlay || !anchor) return;
    const bounds = anchor.getBoundingClientRect();
    const margin = 10;
    const left = Math.max(margin, Math.min(bounds.left, window.innerWidth - overlay.offsetWidth - margin));
    const below = bounds.bottom + 5;
    const top = below + overlay.offsetHeight <= window.innerHeight - margin ? below : Math.max(margin, bounds.top - overlay.offsetHeight - 5);
    overlay.style.left = left + "px";
    overlay.style.top = top + "px";
  }

  useEffect(() => {
    if (layer !== "formats") return;
    window.addEventListener("resize", positionChild);
    return () => window.removeEventListener("resize", positionChild);
  }, [layer]);

  function openExport() {
    if (root.current?.open) return;
    setFormat("PNG");
    root.current?.showModal();
    title.current?.focus();
    setLayer("export");
    setStatus("Export settings opened.");
  }

  function openFormats() {
    if (child.current?.open) return;
    setActive(format);
    child.current?.showModal();
    positionChild();
    list.current?.focus();
    setLayer("formats");
  }

  function closeFormats(choice?: Format) {
    child.current?.close();
    if (choice) setFormat(choice);
    setLayer("export");
    formatButton.current?.focus();
  }

  function closeExport(accepted = false) {
    root.current?.close();
    setLayer("workspace");
    setStatus(accepted ? "Export settings confirmed for field-study." + format.toLowerCase() + "." : "Export cancelled. Focus returned to Export asset.");
    opener.current?.focus();
  }

  function dialogKeys(event: KeyboardEvent<HTMLDialogElement>, dismiss: () => void) {
    event.stopPropagation();
    if (event.key === "Escape") {
      event.preventDefault();
      dismiss();
    } else {
      containTab(event);
    }
  }

  function listKeys(event: KeyboardEvent<HTMLDivElement>) {
    const index = formats.indexOf(active);
    switch (event.key) {
      case "ArrowDown": setActive(formats[(index + 1) % formats.length]); break;
      case "ArrowUp": setActive(formats[(index + formats.length - 1) % formats.length]); break;
      case "Home": setActive(formats[0]); break;
      case "End": setActive(formats[formats.length - 1]); break;
      case "Enter":
      case " ": closeFormats(active); break;
      default: return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <section className="spm-practice" aria-labelledby={id + "-practice"}>
      <header><Icon name="debug-start"/><h3 id={id + "-practice"}>Practice nested modal dismissal</h3></header>
      <p>Open the format choices, then press Escape twice to step back through the two layers. Clicking outside keeps the current layer open.</p>
      <div className="spm-practice-controls">
        <button type="button" className="subtle-button" ref={opener} aria-haspopup="dialog" aria-expanded={layer !== "workspace"} aria-controls={id + "-root"} onClick={openExport}>
          <Icon name="export"/>Export asset
        </button>
        <span role="status">{status}</span>
      </div>
      <dialog id={id + "-root"} className="spm-dialog spm-parent" ref={root}
        aria-modal="true" aria-labelledby={id + "-title"} aria-describedby={id + "-scope"}
        onKeyDown={(e) => dialogKeys(e, () => closeExport())}
        onCancel={(e) => { e.preventDefault(); closeExport(); }}
        onPointerDown={retainBackdropFocus}>
        <h3 id={id + "-title"} tabIndex={-1} ref={title}>Export asset</h3>
        <p id={id + "-scope"}>Choose an output format for the Field study illustration. This practice records the choice locally.</p>
        <div className="spm-file-row"><Icon name="file-media"/><strong>Field study</strong><small>Illustration</small></div>
        <div className="spm-format-row">
          <span id={id + "-format-label"}>Format</span>
          <button type="button" className="subtle-button" ref={formatButton} onClick={openFormats} aria-haspopup="dialog"
            aria-expanded={layer === "formats"} aria-controls={id + "-child"} aria-label={"Choose format, current format " + format}>
            {format}<Icon name="chevron-down"/>
          </button>
        </div>
        <footer><button type="button" className="subtle-button" onClick={() => closeExport()}>Cancel</button>
          <button type="button" className="primary-button" onClick={() => closeExport(true)}>Confirm settings</button></footer>
      </dialog>
      <dialog id={id + "-child"} className="spm-dialog spm-child" ref={child}
        aria-modal="true" aria-labelledby={id + "-choice-title"}
        onKeyDown={(e) => dialogKeys(e, () => closeFormats())}
        onCancel={(e) => { e.preventDefault(); closeFormats(); }}
        onPointerDown={retainBackdropFocus}>
        <h4 id={id + "-choice-title"}>Choose format</h4>
        <div className="spm-list" ref={list} role="listbox" tabIndex={0} aria-labelledby={id + "-choice-title"}
          aria-activedescendant={id + "-opt-" + active} onKeyDown={listKeys}>
          {formats.map((item) => <div key={item} id={id + "-opt-" + item} role="option" aria-selected={item === format}
            className={active === item ? "spm-active-format" : ""} onClick={() => closeFormats(item)}>
            <span>{item}</span>{item === format && <Icon name="check"/>}
          </div>)}
        </div>
        <button type="button" className="subtle-button" onClick={() => closeFormats()}>Back</button>
      </dialog>
    </section>
  );
}
