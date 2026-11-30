import { useRecipeRows, type RecipeProps } from "../shared/scene-fixture";
import { useRef, useState } from "react";
import { scenes, type Scene } from "../shared/scene-fixture";
import { col, useAppTable, rowId } from "../shared/table-engine";

const columns = col.columns([
  col.accessor("coverage", { header: "Area (km²)" }),
  col.accessor("cloud", { header: "Cloud (%)" }),
]);
const fields = ["coverage", "cloud"] as const;
export function Example(props: RecipeProps = {}) {
  const [data, setData] = useRecipeRows(props, () => scenes.slice(0, 10)),
    [undo, setUndo] = useState<Scene[][]>([]),
    [msg, announce] = useState("");
  const [focus, setFocus] = useState([0, 0]),
    grid = useRef<HTMLTableElement>(null);
  const t = useAppTable({
    data,
    columns,
    getRowId: rowId,
    autoResetCellSelection: false,
    initialState: {
      cellSelection: data.length
        ? [
            {
              anchorRowId: data[0].id,
              focusRowId: data[0].id,
              anchorColumnId: "coverage",
              focusColumnId: "coverage",
            },
          ]
        : [],
    },
  });
  const rows = t.getRowModel().rows;
  function restore() {
    if (!undo.length) return;
    setData(undo[undo.length - 1]);
    setUndo(undo.slice(0, -1));
    announce("Paste undone.");
  }
  const selected = rows.flatMap((r) =>
    r.getVisibleCells().filter((c) => c.getIsSelected()),
  );
  function copy(e: React.ClipboardEvent) {
    const matrix = rows
      .map((r) =>
        r
          .getVisibleCells()
          .map((c) => (c.getIsSelected() ? String(c.getValue()) : "")),
      )
      .filter((v) => v.some(Boolean));
    const cols = [0, 1].filter((i) => matrix.some((v) => v[i]));
    const out = matrix.map((row) => cols.map((i) => row[i]));
    if (!out.length) return;
    e.preventDefault();
    e.clipboardData.setData(
      "text/plain",
      out.map((r) => r.join("\t")).join("\n"),
    );
    e.clipboardData.setData(
      "text/html",
      "<table>" +
        out
          .map(
            (r) =>
              "<tr>" + r.map((v) => "<td>" + v + "</td>").join("") + "</tr>",
          )
          .join("") +
        "</table>",
    );
    announce(selected.length + " cells copied.");
  }
  function paste(e: React.ClipboardEvent) {
    e.preventDefault();
    const raw = e.clipboardData
      .getData("text/plain")
      .replace(/\r/g, "")
      .replace(/\n$/, "");
    const markup = e.clipboardData.getData("text/html");
    let values: string[][];
    if (raw) values = raw.split("\n").map((row) => row.split("\t"));
    else if (markup) {
      const template = document.createElement("template");
      template.innerHTML = markup;
      const pasted = template.content.querySelector("table");
      if (!pasted) return;
      values = Array.from(pasted.rows, (row) =>
        Array.from(row.cells, (cell) => cell.textContent || ""),
      );
    } else return;
    if (!values.length || !values[0].length) return;
    const next = data.map((r) => ({ ...r }));
    const [a, b] = focus;
    for (const [i, row] of values.entries())
      for (const [j, v] of row.entries()) {
        const target = next[a + i],
          field = fields[b + j],
          n = Number(v);
        if (
          !target ||
          !field ||
          !v.trim() ||
          !Number.isFinite(n) ||
          n < 0 ||
          (field === "cloud" && n > 100)
        ) {
          announce(
            "Paste rejected. Use numeric values inside the grid and cloud cover from 0 to 100.",
          );
          return;
        }
        target[field] = n;
      }
    setUndo([...undo.slice(-19), data]);
    setData(next);
    announce("Pasted " + values.length + " row(s).");
  }
  return (
    <>
      <div className="ta-tools">
        <b>Numeric measurements</b>
        <span>Drag or Shift + arrows to select</span>
        <button disabled={!undo.length} onClick={restore}>
          Undo paste
        </button>
      </div>
      <div className="ta-scroll">
        <table
          role="grid"
          aria-label="Measurements"
          ref={grid}
          onCopy={copy}
          onPaste={paste}
        >
          <thead>
            <tr>
              <th>Survey site</th>
              <th>Area (km²)</th>
              <th>Cloud (%)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.id}>
                <th scope="row">{r.original.site}</th>
                {r.getVisibleCells().map((c, j) => (
                  <td
                    role="gridcell"
                    key={c.id}
                    data-pos={i + "-" + j}
                    tabIndex={i === focus[0] && j === focus[1] ? 0 : -1}
                    aria-selected={c.getIsSelected()}
                    onMouseDown={(e) => {
                      c.getSelectionStartHandler()(e);
                      setFocus([i, j]);
                    }}
                    onMouseEnter={c.getSelectionExtendHandler()}
                    onKeyDown={(e) => {
                      if ((e.ctrlKey || e.metaKey) && e.key === "z") {
                        e.preventDefault();
                        restore();
                        return;
                      }
                      const directions: Record<string, number[]> = {
                        ArrowLeft: [0, -1],
                        ArrowRight: [0, 1],
                        ArrowUp: [-1, 0],
                        ArrowDown: [1, 0],
                      };
                      const d = directions[e.key];
                      if (!d) return;
                      e.preventDefault();
                      const ri = Math.min(
                          rows.length - 1,
                          Math.max(0, i + d[0]),
                        ),
                        ci = Math.min(1, Math.max(0, j + d[1]));
                      const old = t.state.cellSelection.at(-1);
                      t.setCellSelection([
                        {
                          anchorRowId:
                            e.shiftKey && old ? old.anchorRowId : rows[ri].id,
                          anchorColumnId:
                            e.shiftKey && old ? old.anchorColumnId : fields[ci],
                          focusRowId: rows[ri].id,
                          focusColumnId: fields[ci],
                        },
                      ]);
                      setFocus([ri, ci]);
                      grid.current
                        ?.querySelector<HTMLElement>(
                          '[data-pos="' + ri + "-" + ci + '"]',
                        )
                        ?.focus();
                    }}
                  >
                    {String(c.getValue())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="ta-foot">
        <b>
          {selected.length} selected · Sum{" "}
          {selected
            .reduce((n, c) => n + Number(c.getValue()), 0)
            .toLocaleString()}
        </b>
        <span role="status">{msg || "Ctrl / ⌘ C, V, Z"}</span>
      </div>
    </>
  );
}
