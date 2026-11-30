import { useRecipeRows, type RecipeProps } from "../shared/scene-fixture";
import { useState } from "react";
import { scenes } from "../shared/scene-fixture";
import { col, rowId, useAppTable, GridHead } from "../shared/table-engine";
const cols = col.columns([
  col.accessor("id", { header: "Scene ID" }),
  col.accessor("site", { header: "Location" }),
  col.accessor("region", { header: "Region" }),
  col.accessor("coverage", { header: "Area (km²)" }),
]);
export function Example(props: RecipeProps = {}) {
  const [records] = useRecipeRows(props, () => scenes);
  const [format, setFormat] = useState("CSV"),
    [scope, setScope] = useState("Filtered"),
    [query, setQuery] = useState(""),
    [view, setView] = useState("Ready"),
    [msg, setMsg] = useState("");
  const t = useAppTable({
    columns: cols,
    data: records,
    getRowId: rowId,
    state: { globalFilter: query },
    initialState: { pagination: { pageSize: 8, pageIndex: 0 } },
  });
  function exportData() {
    const rows =
      scope === "Selected"
        ? t.getFilteredSelectedRowModel().rows
        : scope === "Page"
          ? t.getRowModel().rows
          : t.getSortedRowModel().rows;
    const keys = t.getVisibleLeafColumns().map((c) => c.id);
    const records = rows.map((r) =>
      Object.fromEntries(keys.map((k) => [k, r.getValue(k)])),
    );
    const quote = (v: unknown) =>
      '"' + String(v ?? "").replace(/"/g, '""') + '"';
    const cells = [keys, ...records.map((r) => keys.map((k) => r[k]))];
    let body: string;
    if (format === "JSON") body = JSON.stringify(records, null, 2);
    else if (format === "Markdown") {
      const md = (r: unknown[]) =>
        "| " +
        r
          .map((v) =>
            String(v ?? "")
              .replace(/\|/g, "\\|")
              .replace(/[\r\n]+/g, " "),
          )
          .join(" | ") +
        " |";
      body = [
        md(keys),
        md(keys.map(() => "---")),
        ...cells.slice(1).map(md),
      ].join("\n");
    } else
      body = cells
        .map((r) => r.map(quote).join(format === "CSV" ? "," : "\t"))
        .join("\r\n");
    const blob = new Blob([body], {
      type: format === "JSON" ? "application/json" : "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download =
      "survey-export." + (format === "Markdown" ? "md" : format.toLowerCase());
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMsg(rows.length + " rows exported.");
  }
  return (
    <>
      <div className="ta-tools">
        <input
          aria-label="Filter export rows"
          placeholder="Filter records…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <label>
          View{" "}
          <select
            aria-label="View"
            value={view}
            onChange={(e) => setView(e.target.value)}
          >
            {["Ready", "Loading", "Empty", "Error"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <button onClick={() => t.getColumn("region")!.toggleVisibility()}>
          {t.getColumn("region")!.getIsVisible() ? "Hide" : "Show"} region
        </button>
      </div>
      {view === "Loading" ? (
        <div className="ta-skeleton" role="status" aria-label="Loading scenes">
          {[1, 2, 3, 4].map((n) => (
            <i key={n} />
          ))}
        </div>
      ) : view === "Empty" || view === "Error" ? (
        <div className="ta-empty">
          <b>
            {view === "Error"
              ? "Records could not be loaded"
              : "No survey records"}
          </b>
          <p>
            <button onClick={() => setView("Ready")}>
              {view === "Error" ? "Retry" : "Load sample records"}
            </button>
          </p>
        </div>
      ) : (
        <div className="ta-scroll">
          <table>
            <GridHead table={t} leading="Pick" />
            <tbody>
              {t.getRowModel().rows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <input
                      aria-label={"Select " + r.id}
                      type="checkbox"
                      checked={r.getIsSelected()}
                      onChange={r.getToggleSelectedHandler()}
                    />
                  </td>
                  {r.getVisibleCells().map((c) => (
                    <td key={c.id}>{String(c.getValue())}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {!t.getRowModel().rows.length && (
            <div className="ta-empty">No matches</div>
          )}
        </div>
      )}
      <div className="ta-tools">
        <label>
          Scope{" "}
          <select
            aria-label="Scope"
            value={scope}
            onChange={(e) => setScope(e.target.value)}
          >
            {["Filtered", "Selected", "Page"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <select
          aria-label="File format"
          value={format}
          onChange={(e) => setFormat(e.target.value)}
        >
          {["CSV", "TSV", "JSON", "Markdown"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button
          onClick={exportData}
          disabled={
            view !== "Ready" ||
            (scope === "Selected" &&
              !t.getFilteredSelectedRowModel().rows.length)
          }
        >
          Export {format}
        </button>
        <span role="status">{msg}</span>
      </div>
    </>
  );
}
