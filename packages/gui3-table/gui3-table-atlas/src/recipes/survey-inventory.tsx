import { useRecipeRows, type RecipeProps } from "../shared/scene-fixture";
import { useState, useRef, useEffect } from "react";
import { scenes, statuses } from "../shared/scene-fixture";
import {
  standardColumns,
  rowId,
  useAppTable,
  GridHead,
  Pager,
} from "../shared/table-engine";

export function Example(props: RecipeProps = {}) {
  const [data, setData] = useRecipeRows(props, () => scenes),
    [peek, setPeek] = useState<string | null>(null);
  const [menu, setMenu] = useState(false),
    [filters, setFilters] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const anchor = useRef<string | null>(null),
    trigger = useRef<HTMLElement | null>(null),
    close = useRef<HTMLButtonElement>(null);
  const table = useAppTable({
    data,
    columns: standardColumns,
    getRowId: rowId,
    initialState: { pagination: { pageIndex: 0, pageSize: 7 } },
    state: {
      globalFilter: search,
      columnFilters: filters.length ? [{ id: "status", value: filters }] : [],
    },
    defaultColumn: {
      filterFn: (row, id, values: string[]) =>
        values.includes(row.getValue(id)),
    },
    globalFilterFn: "includesString",
  });
  const selected = Object.keys(table.state.rowSelection).filter(
    (k) => table.state.rowSelection[k],
  );
  const visible = table.getRowModel().rows;
  const detail = data.find((r) => r.id === peek);
  const counts = table.getColumn("status")!.getFacetedUniqueValues();
  function dismiss() {
    setPeek(null);
    setMenu(false);
    requestAnimationFrame(() => trigger.current?.focus());
  }
  function inspect(id: string, el: HTMLElement, context = false) {
    trigger.current = el;
    setPeek(id);
    setMenu(context);
  }
  useEffect(() => {
    if (peek) close.current?.focus();
  }, [peek, menu]);
  return (
    <>
      <div className="ta-tools">
        <input
          aria-label="Search scenes"
          placeholder="Search scenes…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            table.setPageIndex(0);
          }}
        />
        {statuses.map((s) => (
          <button
            aria-pressed={filters.includes(s)}
            key={s}
            onClick={() => {
              setFilters(
                filters.includes(s)
                  ? filters.filter((f) => f !== s)
                  : [...filters, s],
              );
              table.setPageIndex(0);
            }}
          >
            {s} <em>{counts.get(s) || 0}</em>
          </button>
        ))}
      </div>
      {selected.length > 0 && (
        <div className="ta-banner">
          <b>{selected.length} selected</b>
          <button onClick={() => table.toggleAllRowsSelected(true)}>
            Select all matches
          </button>
          <button
            onClick={() => {
              setData(
                data.map((r) =>
                  selected.includes(r.id) ? { ...r, status: "Ready" } : r,
                ),
              );
              table.resetRowSelection();
            }}
          >
            Mark ready
          </button>
          <button onClick={() => table.resetRowSelection()}>Clear</button>
        </div>
      )}
      <div className="ta-split">
        <div className="ta-scroll">
          <table>
            <GridHead
              table={table}
              leading={
                <input
                  type="checkbox"
                  aria-label="Select page"
                  checked={table.getIsAllPageRowsSelected()}
                  ref={(el) => {
                    if (el)
                      el.indeterminate = table.getIsSomePageRowsSelected();
                  }}
                  onChange={table.getToggleAllPageRowsSelectedHandler()}
                />
              }
            />
            <tbody>
              {visible.map((row, i) => (
                <tr
                  key={row.id}
                  data-picked={row.getIsSelected()}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    inspect(
                      row.id,
                      e.currentTarget.querySelector("button")!,
                      true,
                    );
                  }}
                >
                  <td>
                    <input
                      type="checkbox"
                      aria-label={"Select " + row.id}
                      checked={row.getIsSelected()}
                      onChange={() => {}}
                      onClick={(e) => {
                        const start = visible.findIndex(
                          (r) => r.id === anchor.current,
                        );
                        const on = !row.getIsSelected();
                        if (e.shiftKey && start >= 0)
                          visible
                            .slice(Math.min(start, i), Math.max(start, i) + 1)
                            .forEach((r) => r.toggleSelected(on));
                        else row.toggleSelected(on);
                        anchor.current = row.id;
                      }}
                    />
                  </td>
                  {row.getVisibleCells().map((c) => (
                    <td key={c.id} style={{ position: "relative" }}>
                      {c.column.id === "site" ? (
                        <button
                          className="ta-link"
                          onClick={(e) => inspect(row.id, e.currentTarget)}
                          onKeyDown={(e) => {
                            if (
                              e.key === "ContextMenu" ||
                              (e.shiftKey && e.key === "F10")
                            ) {
                              e.preventDefault();
                              inspect(row.id, e.currentTarget, true);
                            }
                          }}
                        >
                          <table.FlexRender cell={c} />
                        </button>
                      ) : (
                        <table.FlexRender cell={c} />
                      )}{" "}
                      {c.column.id === "site" && (
                        <button
                          className="ta-row-action"
                          aria-label={"Actions for " + row.id}
                          onClick={(e) =>
                            inspect(row.id, e.currentTarget, true)
                          }
                        >
                          ⋯
                        </button>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {!visible.length && (
            <div className="ta-empty">
              No scenes match. Clear the search or status filters.
            </div>
          )}
        </div>
        {detail && (
          <aside
            className="ta-inspector"
            onKeyDown={(e) => {
              if (e.key === "Escape") dismiss();
            }}
          >
            <button ref={close} onClick={dismiss}>
              Close ×
            </button>
            <small>{detail.id}</small>
            <h3>{detail.site}</h3>
            {menu ? (
              <div
                role="menu"
                onKeyDown={(e) => {
                  if (["ArrowDown", "ArrowUp"].includes(e.key)) {
                    e.preventDefault();
                    const items = Array.from(
                      e.currentTarget.querySelectorAll<HTMLButtonElement>(
                        "button",
                      ),
                    );
                    items[
                      (items.indexOf(
                        document.activeElement as HTMLButtonElement,
                      ) +
                        (e.key === "ArrowDown" ? 1 : -1) +
                        items.length) %
                        items.length
                    ].focus();
                  }
                }}
              >
                <button role="menuitem" onClick={() => setMenu(false)}>
                  Inspect scene
                </button>
                <button
                  role="menuitem"
                  onClick={() => {
                    setData(
                      data.map((r) =>
                        r.id === peek ? { ...r, status: "Review" } : r,
                      ),
                    );
                    dismiss();
                  }}
                >
                  Mark for review
                </button>
              </div>
            ) : (
              <dl>
                {["owner", "sensor", "region", "coverage", "day", "status"].map(
                  (key) => (
                    <div key={key}>
                      <dt>{key}</dt>
                      <dd>{String(detail[key as keyof typeof detail])}</dd>
                    </div>
                  ),
                )}
              </dl>
            )}
          </aside>
        )}
      </div>
      <Pager table={table} />
      <table.Subscribe
        source={table.atoms.sorting}
        selector={(sort) =>
          sort.map((s) => s.id + " " + (s.desc ? "↓" : "↑")).join(" · ")
        }
      >
        {(order) => (
          <div className="ta-order">
            Sort order · {order || "Acquisition sequence"} · Shift-click a
            header to add a key
          </div>
        )}
      </table.Subscribe>
    </>
  );
}
