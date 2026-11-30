declare module "react" { interface DialogHTMLAttributes<T> { closedby?: "any" | "closerequest" | "none"; } }
import { useEffect, useRef, useState } from "react";
import type { GlyphSpec } from "../catalog/types";
import { Icon } from "../components/Icon";
import { isImeComposing } from "../lib/platform";

export function CommandPaletteDialog(props: {
  open: boolean;
  query: string;
  results: GlyphSpec[];
  onQueryChange: (q: string) => void;
  onSelect: (g: GlyphSpec) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lastCompEnd = useRef<number | null>(null);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (props.open && !dlg.open) dlg.showModal();
    else if (!props.open && dlg.open) dlg.close();
  }, [props.open]);

  useEffect(() => {
    if (props.open) dialogRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [props.open, idx, props.query]);

  return (
    <dialog
      ref={dialogRef}
      className="palette-dialog"
      closedby="any"
      aria-label="GUI3 Quick Open Palette"
      onClose={props.onClose}
      onClick={(e) => { if (e.target === dialogRef.current) props.onClose(); }}
    >
      <search className="palette-input" aria-label="Quick open icons">
        <label className="sr-only" htmlFor="reactPaletteInput">Search 1,300 Codicon-styled icons</label>
        <Icon name="search" />
        <input
          id="reactPaletteInput"
          type="search"
          role="combobox" aria-controls="reactPaletteResults" aria-expanded={props.open} aria-autocomplete="list"
          aria-activedescendant={props.results[idx] ? "palette-" + props.results[idx].n : undefined}
          value={props.query}
          onCompositionEnd={(e) => { lastCompEnd.current = e.timeStamp; }}
          onChange={(e) => { props.onQueryChange(e.target.value); setIdx(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.max(0, Math.min(props.results.length - 1, i + 1))); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)); }
            else if (e.key === "Enter" && props.results[idx]) {
              if (isImeComposing(e, lastCompEnd.current)) return;
              e.preventDefault();
              props.onSelect(props.results[idx]);
            }
          }}
          placeholder="Jump to any icon (e.g. chevron-up, component-instance, rive)…"
        />
        <form method="dialog">
          <button type="submit" className="icon-button" aria-label="Close Quick Open"><Icon name="close" /></button>
        </form>
      </search>
      <div className="palette-caption"><span>Icons</span><span>{props.results.length} shown</span></div>
      <div className="palette-results" id="reactPaletteResults" role="listbox" aria-label="Matching icons">
        {!props.results.length && <p className="catalog-empty">No matching icons.</p>}
        {props.results.map((g, i) => (
          <button
            key={g.n} id={"palette-" + g.n} role="option" aria-selected={i === idx} tabIndex={-1}
            type="button"
            className={i === idx ? "selected" : ""}
            onMouseEnter={() => setIdx(i)}
            onClick={() => props.onSelect(g)}
          >
            <Icon name={g.n} />
            <div><strong style={{ fontFamily: "Consolas, monospace" }}>{g.n}</strong><span>{g.d} · {g.f}</span></div>
            <small>{g.h}</small>
          </button>
        ))}
      </div>
    </dialog>
  );
}
