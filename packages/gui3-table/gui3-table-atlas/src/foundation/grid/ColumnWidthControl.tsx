import * as WidthReact from "react";
import type { SceneTable } from "../../shared/table-engine";

export function fitRenderedColumn(root: HTMLElement, id: string) {
  const cells = root.querySelectorAll<HTMLElement>(
    '[data-column-id="' + CSS.escape(id) + '"]',
  );
  if (!cells.length) return undefined;
  const probe = document.createElement("table");
  probe.setAttribute("aria-hidden", "true");
  probe.inert = true;
  probe.style.cssText =
    "position:fixed;left:-100000px;top:0;visibility:hidden;width:max-content;table-layout:auto";
  const body = probe.createTBody();
  cells.forEach((cell) => {
    const clone = cell.cloneNode(true) as HTMLElement;
    clone.removeAttribute("style");
    clone.style.cssText =
      "width:max-content;white-space:nowrap;position:static;max-width:none";
    body.insertRow().append(clone);
  });
  root.append(probe);
  try {
    return Math.ceil(probe.getBoundingClientRect().width) + 2;
  } finally {
    probe.remove();
  }
}

export function ColumnWidthControl({
  table,
  fit,
}: {
  table: SceneTable;
  fit: (id: string) => void;
}) {
  const columns = table.getVisibleLeafColumns();
  const [chosen, setChosen] = WidthReact.useState("site");
  const column = columns.find((c) => c.id === chosen) ?? columns[0];
  const size = column?.getSize() ?? 0;
  const [draft, setDraft] = WidthReact.useState(String(size));
  WidthReact.useEffect(() => setDraft(String(size)), [size, column?.id]);
  if (!column) return null;
  const min = column.columnDef.minSize ?? 48,
    max = column.columnDef.maxSize ?? 640;
  function apply(input: HTMLInputElement) {
    const value = input.valueAsNumber;
    const width = Number.isFinite(value)
      ? Math.min(max, Math.max(min, Math.round(value)))
      : size;
    setDraft(String(width));
    if (width !== size)
      table.setColumnSizing((old) => ({ ...old, [column.id]: width }));
  }
  return (
    <fieldset className="ta-width-panel">
      <legend>Column width</legend>
      <label>
        Field{" "}
        <select
          aria-label="Width field"
          value={column.id}
          onChange={(e) => setChosen(e.target.value)}
        >
          {columns.map((c) => (
            <option key={c.id} value={c.id}>
              {String(c.columnDef.header)}
            </option>
          ))}
        </select>
      </label>
      <label>
        Width (px){" "}
        <input
          type="number"
          aria-label="Column width in pixels"
          min={min}
          max={max}
          step={1}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={(e) => apply(e.currentTarget)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              apply(e.currentTarget);
            }
            if (e.key === "Escape" && draft !== String(size)) {
              e.stopPropagation();
              setDraft(String(size));
            }
          }}
        />
      </label>
      <div>
        <button type="button" onClick={() => fit(column.id)}>
          Fit visible content
        </button>{" "}
        <button type="button" onClick={() => column.resetSize()}>
          Default width
        </button>
      </div>
    </fieldset>
  );
}
