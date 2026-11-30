import { useRecipeRows, type RecipeProps } from "../shared/scene-fixture";
import { useRef, useState } from "react";
import { scenes } from "../shared/scene-fixture";
import {
  col,
  standardColumns,
  rowId,
  useAppTable,
} from "../shared/table-engine";

const grouped = col.columns([
  col.group({
    id: "location",
    header: "Acquisition identity",
    columns: standardColumns.slice(0, 3),
  }),
  col.group({
    id: "metrics",
    header: "Observation metrics",
    columns: standardColumns.slice(3),
  }),
]);
export function Example(props: RecipeProps = {}) {
  const [data] = useRecipeRows(props, () => scenes);
  const t = useAppTable({
    data,
    columns: grouped,
    getRowId: rowId,
    initialState: { pagination: { pageSize: 8, pageIndex: 0 } },
  });
  const [key, setKey] = useState("site"),
    [narrow, setNarrow] = useState(false),
    [msg, setMsg] = useState(""),
    drag = useRef("");
  const target = t.getColumn(key)!,
    scope =
      key === "site" || key === "sensor" || key === "region"
        ? ["site", "sensor", "region"]
        : ["coverage", "cloud", "status"];
  const order = t.state.columnOrder.length
    ? t.state.columnOrder
    : standardColumns.map((c) =>
        String("accessorKey" in c ? c.accessorKey : c.id),
      );
  function move(from: string, to: string) {
    if (from === to) return;
    if (!scope.includes(to) || !scope.includes(from)) {
      setMsg("Columns can move within their header band.");
      return;
    }
    const next = order.filter((v) => v !== from);
    next.splice(order.indexOf(to), 0, from);
    t.setColumnOrder(next);
    setMsg(from + " moved.");
  }
  function pinned(c: typeof target, head = false): React.CSSProperties {
    const side = c.getIsPinned();
    return side
      ? {
          position: "sticky",
          [side === "start" ? "left" : "right"]:
            side === "start" ? c.getStart("start") : c.getAfter("end"),
          background: head ? "var(--ta-head)" : "var(--ta-paper)",
          zIndex: 2,
          boxShadow: "inset 1px 0 var(--ta-line),inset -1px 0 var(--ta-line)",
        }
      : {};
  }
  function fit() {
    const width = Math.min(
      310,
      Math.max(
        84,
        ...data.map((r) => String(r[key as keyof typeof r]).length * 8 + 40),
      ),
    );
    t.setColumnSizing((old) => ({ ...old, [key]: width }));
  }
  function preset(save: boolean) {
    try {
      const k = "survey-atlas-columns-v2";
      if (save) {
        localStorage.setItem(k, JSON.stringify(t.state.columnVisibility));
        setMsg("Visibility preset saved on this device.");
      } else {
        const raw = localStorage.getItem(k);
        if (!raw) {
          setMsg("Save a visibility preset first.");
          return;
        }
        t.setColumnVisibility(JSON.parse(raw));
        setMsg("Visibility preset restored.");
      }
    } catch {
      setMsg("Device storage unavailable.");
    }
  }
  const columnWidths = Object.fromEntries(
    t.getAllLeafColumns().map((c) => ["--col-" + c.id, c.getSize() + "px"]),
  );
  const headers = t.getHeaderGroups(),
    pos = order.filter((v) => scope.includes(v)).indexOf(key),
    within = order.filter((v) => scope.includes(v));
  return (
    <>
      <div className="ta-tools">
        <label>
          Column{" "}
          <select
            aria-label="Column"
            value={key}
            onChange={(e) => setKey(e.target.value)}
          >
            {order.map((id) => (
              <option key={id}>{id}</option>
            ))}
          </select>
        </label>
        <button disabled={pos === 0} onClick={() => move(key, within[pos - 1])}>
          ← Move
        </button>
        <button
          disabled={pos === within.length - 1}
          onClick={() => move(key, within[pos + 1])}
        >
          Move →
        </button>
        <select
          aria-label="Pin column"
          value={target.getIsPinned() || ""}
          onChange={(e) =>
            target.pin((e.target.value || false) as "start" | "end" | false)
          }
        >
          <option value="">Unpinned</option>
          <option value="start">Pin left</option>
          <option value="end">Pin right</option>
        </select>
        <button
          disabled={
            target.getIsVisible() && t.getVisibleLeafColumns().length === 1
          }
          onClick={() => target.toggleVisibility()}
        >
          {target.getIsVisible() ? "Hide" : "Show"}
        </button>
        <button onClick={fit}>Fit width</button>
        <button aria-pressed={narrow} onClick={() => setNarrow(!narrow)}>
          Narrow viewport
        </button>
      </div>
      <div className="ta-scroll" style={{ maxWidth: narrow ? 440 : "100%" }}>
        <table
          style={{
            width: t.getTotalSize(),
            tableLayout: "fixed",
            ...columnWidths,
          }}
        >
          <thead>
            {headers.map((g) => (
              <tr key={g.id}>
                {g.headers.map((h) => (
                  <th
                    key={h.id}
                    colSpan={h.colSpan}
                    scope={h.subHeaders.length ? "colgroup" : "col"}
                    draggable={!h.subHeaders.length}
                    onDragStart={() => {
                      drag.current = h.column.id;
                      setKey(h.column.id);
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => move(drag.current, h.column.id)}
                    style={{
                      width: h.subHeaders.length
                        ? h.getSize()
                        : "var(--col-" + h.column.id + ")",
                      position: "relative",
                      ...(!h.subHeaders.length ? pinned(h.column, true) : {}),
                    }}
                    title={[
                      h.column.id,
                      h.column.columnDef.meta?.kind,
                      h.column.columnDef.meta?.unit,
                      h.getSize() + " px",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  >
                    <t.FlexRender header={h} />
                    {!h.subHeaders.length && (
                      <span
                        role="separator"
                        aria-label={"Resize " + h.column.id}
                        aria-orientation="vertical"
                        tabIndex={0}
                        className="ta-handle"
                        onMouseDown={h.getResizeHandler()}
                        onTouchStart={h.getResizeHandler()}
                        onDoubleClick={() => {
                          const id = h.column.id;
                          t.setColumnSizing((old) => ({
                            ...old,
                            [id]: Math.max(
                              84,
                              ...data.map(
                                (r) =>
                                  String(r[id as keyof typeof r]).length * 8 +
                                  40,
                              ),
                            ),
                          }));
                        }}
                        onKeyDown={(e) => {
                          if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
                            e.preventDefault();
                            t.setColumnSizing((old) => ({
                              ...old,
                              [h.column.id]: Math.max(
                                60,
                                h.getSize() +
                                  (e.key === "ArrowRight" ? 12 : -12),
                              ),
                            }));
                          }
                        }}
                      />
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {t.getRowModel().rows.map((r) => (
              <tr key={r.id}>
                {r.getVisibleCells().map((c) => (
                  <td style={pinned(c.column)} key={c.id}>
                    <t.FlexRender cell={c} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="ta-foot">
        <span role="status">
          {msg ||
            target.getSize() +
              " px · " +
              t.getVisibleLeafColumns().length +
              " visible columns"}
        </span>
        <div>
          <button onClick={() => preset(true)}>Save view</button>
          <button onClick={() => preset(false)}>Restore</button>
        </div>
      </div>
    </>
  );
}
