import * as T from "@tanstack/react-table";
import { SceneLabel, StatePill, type Scene } from "./scene-fixture";

// This comparison kit uses the same feature set across interchangeable recipes.
export const features = T.tableFeatures({
  ...T.stockFeatures,
  columnMeta: T.metaHelper<{
    kind?: "text" | "number" | "enum";
    unit?: string;
  }>(),
  sortFns: T.sortFns,
  filterFns: T.filterFns,
  aggregationFns: T.aggregationFns,
  sortedRowModel: T.createSortedRowModel(),
  filteredRowModel: T.createFilteredRowModel(),
  facetedRowModel: T.createFacetedRowModel(),
  facetedUniqueValues: T.createFacetedUniqueValues(),
  groupedRowModel: T.createGroupedRowModel(),
  expandedRowModel: T.createExpandedRowModel(),
  paginatedRowModel: T.createPaginatedRowModel(),
});
export const { useAppTable, createAppColumnHelper } = T.createTableHook({
  features,
  columnResizeMode: "onChange",
});
export const col = createAppColumnHelper<Scene>();
export const standardColumns = col.columns([
  col.accessor("site", {
    meta: { kind: "text" },
    header: "Survey site",
    size: 195,
    cell: (c) => <SceneLabel scene={c.row.original} />,
  }),
  col.accessor("sensor", {
    meta: { kind: "enum" },
    header: "Sensor",
    size: 92,
  }),
  col.accessor("region", {
    meta: { kind: "text" },
    header: "Region",
    size: 112,
  }),
  col.accessor("coverage", {
    meta: { kind: "number", unit: "km²" },
    header: "Area (km²)",
    size: 100,
    aggregationFn: "sum",
    cell: (c) => c.getValue().toLocaleString("en-US"),
  }),
  col.accessor("cloud", {
    meta: { kind: "number", unit: "%" },
    header: "Cloud %",
    size: 90,
    cell: (c) => (
      <span className="ta-meter">
        <i style={{ width: c.getValue() + "%" }} />
        {c.getValue()}%
      </span>
    ),
  }),
  col.accessor("status", {
    meta: { kind: "enum" },
    header: "Status",
    size: 98,
    cell: (c) => <StatePill value={c.getValue()} />,
  }),
]);
export const rowId = (row: Scene) => row.id;
export type SceneTable = ReturnType<typeof useAppTable<Scene>>;
export function pinnedCellStyle(
  c: ReturnType<SceneTable["getAllLeafColumns"]>[number],
  header = false,
): React.CSSProperties {
  const side = c.getIsPinned();
  if (!side) return {};
  return {
    position: "sticky",
    [side === "start" ? "insetInlineStart" : "insetInlineEnd"]:
      side === "start" ? c.getStart("start") : c.getAfter("end"),
    zIndex: header ? 4 : 2,
    background: header ? "var(--ta-head)" : "var(--ta-paper)",
    boxShadow: "inset 1px 0 var(--ta-line),inset -1px 0 var(--ta-line)",
  };
}
export function GridHead({
  table,
  leading,
  trailing,
  resizable = false,
  onFitColumn,
  trailingWidth = 168,
  pinning = false,
}: {
  table: SceneTable;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  resizable?: boolean;
  trailingWidth?: number;
  onFitColumn?: (id: string) => void;
  pinning?: boolean;
}) {
  return (
    <thead>
      {table.getHeaderGroups().map((group) => (
        <tr key={group.id}>
          {leading !== undefined && (
            <th style={resizable ? { width: 40 } : undefined}>{leading}</th>
          )}
          {group.headers.map((h) => (
            <th
              key={h.id}
              data-column-id={h.column.id}
              style={{
                ...(resizable || pinning ? { width: h.getSize() } : {}),
                ...(pinning ? pinnedCellStyle(h.column, true) : {}),
              }}
              colSpan={h.colSpan}
              scope={h.subHeaders.length ? "colgroup" : "col"}
              aria-sort={
                h.column.getIsSorted() === "asc"
                  ? "ascending"
                  : h.column.getIsSorted() === "desc"
                    ? "descending"
                    : undefined
              }
            >
              {h.isPlaceholder ? null : h.column.getCanSort() ? (
                <button
                  className="ta-heading"
                  onClick={h.column.getToggleSortingHandler()}
                >
                  <table.FlexRender header={h} />
                  <span>
                    {h.column.getIsSorted() === "asc"
                      ? "↑"
                      : h.column.getIsSorted() === "desc"
                        ? "↓"
                        : "↕"}
                  </span>
                </button>
              ) : (
                <table.FlexRender header={h} />
              )}
              {resizable && (
                <span
                  className="ta-handle"
                  tabIndex={0}
                  role="separator"
                  aria-orientation="vertical"
                  aria-label={"Resize " + h.column.id}
                  aria-valuenow={h.getSize()}
                  onMouseDown={h.getResizeHandler()}
                  onTouchStart={h.getResizeHandler()}
                  aria-valuemin={h.column.columnDef.minSize ?? 60}
                  aria-valuemax={h.column.columnDef.maxSize ?? 900}
                  title={
                    onFitColumn
                      ? "Drag to resize · double-click to fit"
                      : "Drag to resize · double-click to reset"
                  }
                  onDoubleClick={() =>
                    onFitColumn
                      ? onFitColumn(h.column.id)
                      : h.column.resetSize()
                  }
                  onKeyDown={(e) => {
                    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
                    e.preventDefault();
                    table.setColumnSizing((old) => ({
                      ...old,
                      [h.column.id]: Math.max(
                        h.column.columnDef.minSize ?? 60,
                        Math.min(
                          h.column.columnDef.maxSize ?? 900,
                          h.getSize() + (e.key === "ArrowRight" ? 12 : -12),
                        ),
                      ),
                    }));
                  }}
                />
              )}
            </th>
          ))}
          {trailing !== undefined && (
            <th
              scope="col"
              style={resizable ? { width: trailingWidth } : undefined}
            >
              {trailing}
            </th>
          )}
        </tr>
      ))}
    </thead>
  );
}
export function DataGrid({ table }: { table: SceneTable }) {
  return (
    <div className="ta-scroll">
      <table>
        <GridHead table={table} />
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getVisibleCells().map((c) => (
                <td key={c.id}>
                  <table.FlexRender cell={c} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!table.getRowModel().rows.length && (
        <div className="ta-empty">No matching scenes. Adjust your filters.</div>
      )}
    </div>
  );
}
export function Pager({ table }: { table: SceneTable }) {
  const current = table.state.pagination.pageIndex,
    pages = table.getPageCount();
  return (
    <div className="ta-foot">
      <span>{table.getRowCount().toLocaleString()} records</span>
      <div>
        <button
          aria-label="Previous page"
          disabled={!table.getCanPreviousPage()}
          onClick={() => table.previousPage()}
        >
          ‹
        </button>
        <span>
          Page {pages ? current + 1 : 0} / {pages}
        </span>
        <button
          aria-label="Next page"
          disabled={!table.getCanNextPage()}
          onClick={() => table.nextPage()}
        >
          ›
        </button>
      </div>
    </div>
  );
}
