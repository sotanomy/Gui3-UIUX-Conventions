// Configured table · React 19 / TanStack Table 9.3.1
// npm install react@19 react-dom@19 @tanstack/react-table@9.3.1
// Save as ConfiguredTable.tsx and render <ConfiguredTable />.

// shared/scene-fixture.tsx
import * as React from "react";

export type Scene = {
  id: string;
  site: string;
  region: string;
  sensor: string;
  status: string;
  coverage: number;
  cloud: number;
  day: string;
  owner: string;
  tags?: string[];
  children?: Scene[];
};
export const statuses = ["Ready", "Review", "Queued"];
const sites = [
  "Reykjavík coast",
  "Mekong delta",
  "Alpine foothills",
  "Atacama basin",
  "Osaka bay",
  "Namib dunes",
  "Patagonia shelf",
  "Lofoten islands",
  "Kyushu highlands",
  "Danube valley",
  "Sonoran plateau",
  "Coral Sea",
];
const regions = [
  "Arctic",
  "Asia Pacific",
  "Europe",
  "Americas",
  "Asia Pacific",
  "Africa",
  "Americas",
  "Arctic",
  "Asia Pacific",
  "Europe",
  "Americas",
  "Oceania",
];
export function makeScenes(count = 36): Scene[] {
  return Array.from({ length: count }, (_, i) => ({
    id: "SC-" + String(1401 + i),
    site: sites[i % sites.length],
    region: regions[i % regions.length],
    sensor: ["SAR", "Optical", "Thermal"][(i * 7 + Math.floor(i / 5)) % 3],
    status: statuses[[0, 1, 0, 2, 0, 1, 2][i % 7]],
    coverage: 120 + ((i * 157 + 200) % 950),
    cloud: (i * 13 + 8) % 96,
    day: "2026-11-" + String(25 - (i % 24)).padStart(2, "0"),
    tags: [["Coastal", "Baseline", "Priority"], ["Wetland"], ["Terrain", "Repeat"]][i % 3],
    owner: ["M. Chen", "A. Larsen", "L. Vũ", "S. Malik"][i % 4],
  }));
}
export const scenes = makeScenes();
export function StatePill({ value }: { value: string }) {
  return (
    <span className={"ta-pill " + value.toLowerCase()}>
      <i aria-hidden="true" />
      {value}
    </span>
  );
}
export function SceneLabel({ scene }: { scene: Scene }) {
  return (
    <span className="ta-site">
      <b>{scene.site}</b>
      <small>{scene.id}</small>
    </span>
  );
}

export interface RecipeProps {
  /** Supply a stable array and onRowsChange to control an editable recipe. */
  rows?: Scene[];
  /** Seeds an uncontrolled table once, replacing the demonstration records. */
  defaultRows?: Scene[];
  onRowsChange?: (rows: Scene[]) => void;
}
export function useRecipeRows(
  props: RecipeProps,
  fallback: () => Scene[],
): [Scene[], (next: Scene[]) => void] {
  const [local, setLocal] = React.useState(
    () => props.rows ?? props.defaultRows ?? fallback(),
  );
  function update(next: Scene[]) {
    if (props.rows === undefined) setLocal(next);
    props.onRowsChange?.(next);
  }
  return [props.rows ?? local, update];
}


// shared/table-engine.tsx
import * as T from "@tanstack/react-table";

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


// shared/configured-controls.tsx

// Controls for the composed table, shared by the playground and exported component.
import { useState as useControlState } from "react";

export interface TableActionSlots {
  /** Application-owned request state. Refetching preserves visible records. */
  phase?: "ready" | "loading" | "refetching" | "error";
  errorMessage?: string;
  onRetry?: () => void;
  /** Specify false to disable deep links, or a unique key for another table on the page. */
  peekQueryKey?: string | false;
  /** Additional buttons in each Actions cell. Enable Row action buttons in the builder. */
  renderCellActions?: (
    row: NonNullable<RecipeProps["rows"]>[number],
  ) => React.ReactNode;
  /** Host-supplied fields can sort, filter, resize and export their primitive values. Use a unique field ID. */
  extraColumns?: ReadonlyArray<{
    id: string;
    header: string;
    width?: number;
    value: (
      row: NonNullable<RecipeProps["rows"]>[number],
    ) => string | number | boolean;
    render?: (row: NonNullable<RecipeProps["rows"]>[number]) => React.ReactNode;
  }>;
  /** Optional chart content for the same accessible dialog. */
  renderChart?: (records: NonNullable<RecipeProps["rows"]>) => React.ReactNode;
  /** Receives selected records across all loaded pages and filters. */
  renderSelectionActions?: (
    records: NonNullable<RecipeProps["rows"]>,
  ) => React.ReactNode;
  /** Replace the standard display or editor for a specific field. */
  renderDataCell?: (
    field: string,
    row: NonNullable<RecipeProps["rows"]>[number],
    standard: React.ReactNode,
  ) => React.ReactNode;
  /** Additional controls on the command bar. Receives filtered, sorted records across pages. */
  renderTableActions?: (
    records: NonNullable<RecipeProps["rows"]>,
  ) => React.ReactNode;
}

export function newRecordId(rows: Scene[]) {
  let i = rows.length + 1;
  const ids = new Set(rows.map((r) => r.id));
  while (ids.has("row-" + i)) i++;
  return "row-" + i;
}

export function RecordEntryForm({
  data,
  add,
  close,
}: {
  data: Scene[];
  add: (row: Scene) => void;
  close: () => void;
}) {
  const [site, setSite] = useControlState("");
  const [region, setRegion] = useControlState(data[0]?.region ?? "");
  const [status, setStatus] = useControlState("Queued");
  return (
    <form
      className="ta-tools ta-new-record"
      aria-label="New record"
      onSubmit={(e) => {
        e.preventDefault();
        if (!site.trim() || !region.trim()) return;
        add({
          id: newRecordId(data),
          site: site.trim(),
          region: region.trim(),
          sensor: "Unassigned",
          status,
          owner: "Unassigned",
          coverage: 0,
          cloud: 0,
          day: new Date().toISOString().slice(0, 10),
        });
      }}
    >
      <label>
        Site{" "}
        <input
          autoFocus
          required
          value={site}
          onChange={(e) => setSite(e.target.value)}
        />
      </label>
      <label>
        Region{" "}
        <input
          required
          value={region}
          onChange={(e) => setRegion(e.target.value)}
        />
      </label>
      <label>
        Status{" "}
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          {statuses.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <button type="submit" disabled={!site.trim() || !region.trim()}>
        Add record
      </button>
      <button type="button" onClick={close}>
        Cancel
      </button>
    </form>
  );
}

export function saveTableCsv(
  records: Scene[],
  columns: { id: string; title: string; value?: (r: Scene) => unknown }[],
) {
  const field = (value: unknown) => {
    const s = String(value ?? "");
    const safe =
      typeof value !== "number" && /^[\s]*[=+@-]/.test(s) ? "'" + s : s;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const lines = [
    columns.map((c) => c.title),
    ...records.map((r) =>
      columns.map((c) => (c.value ? c.value(r) : r[c.id as keyof Scene])),
    ),
  ];
  const url = URL.createObjectURL(
    new Blob(
      ["\uFEFF" + lines.map((row) => row.map(field).join(",")).join("\r\n")],
      { type: "text/csv;charset=utf-8" },
    ),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "survey-records.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function SelectionCommands({
  records,
  matching,
  outsideFilter,
  onSelect,
  onClear,
  onChange,
  onExport,
  onCompare,
  extra,
}: {
  records: Scene[];
  matching: number;
  outsideFilter: number;
  onSelect: () => void;
  onClear: () => void;
  onChange: (field: "status" | "owner", value: string) => void;
  onExport?: () => void;
  onCompare: () => void;
  extra?: TableActionSlots["renderSelectionActions"];
}) {
  const [action, setAction] = useControlState("status");
  const [status, setStatus] = useControlState("Ready"),
    [owner, setOwner] = useControlState("");
  const count = records.length;
  const current = action === "export" && !onExport ? "status" : action;
  function run() {
    if (current === "compare") onCompare();
    else if (current === "export") onExport?.();
    else if (current === "owner") onChange("owner", owner.trim());
    else onChange("status", status);
  }
  return (
    <div
      className="ta-tools ta-bulk"
      role="group"
      aria-label="Selection commands"
    >
      <b>{count} selected</b>
      {outsideFilter > 0 && <span>{outsideFilter} outside filter</span>}
      <button type="button" disabled={!matching} onClick={onSelect}>
        Select all {matching} matches
      </button>
      <select
        aria-label="Selection action"
        value={current}
        onChange={(e) => setAction(e.target.value)}
      >
        <option value="status">Set status</option>
        <option value="owner">Assign owner</option>
        <option value="compare">Compare charts</option>
        {onExport && <option value="export">Export selected CSV</option>}
      </select>
      {current === "status" && (
        <select
          aria-label="Set status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      )}
      {current === "owner" && (
        <input
          aria-label="New owner"
          placeholder="Owner name"
          value={owner}
          onChange={(e) => setOwner(e.target.value)}
        />
      )}
      <button
        type="button"
        disabled={
          (current === "owner" && !owner.trim()) ||
          (current === "compare" && count < 2)
        }
        onClick={run}
      >
        {current === "compare"
          ? "Compare " + count
          : current === "export"
            ? "Export " + count
            : "Apply to " + count}
      </button>
      {extra?.(records)}
      <button
        type="button"
        onClick={onClear}
        aria-label="Clear selection"
        title="Clear selection"
      >
        <TableCommandIcon name="close" />
      </button>
    </div>
  );
}

export function RowCommands({
  commands,
  record,
  inspect,
  duplicate,
  extra,
}: {
  commands: "both" | "inspect" | "duplicate";
  record: Scene;
  inspect: (el: HTMLElement) => void;
  duplicate: () => void;
  extra?: TableActionSlots["renderCellActions"];
}) {
  return (
    <div
      className="ta-cell-commands"
      role="group"
      aria-label={"Actions for " + record.id}
      onClick={(e) => e.stopPropagation()}
    >
      {commands !== "duplicate" && (
        <button
          type="button"
          aria-label={"Inspect " + record.id}
          title="Inspect record"
          onClick={(e) => inspect(e.currentTarget)}
        >
          <TableCommandIcon name="open" />
        </button>
      )}
      {commands !== "inspect" && (
        <button
          type="button"
          aria-label={"Duplicate " + record.id}
          title="Duplicate record"
          onClick={duplicate}
        >
          <TableCommandIcon name="copy" />
        </button>
      )}
      {extra?.(record)}
    </div>
  );
}


// foundation/state/typed-filters.ts

export const ruleFields = {
  site: ["Survey site", "text"],
  region: ["Region", "text"],
  owner: ["Owner", "text"],
  sensor: ["Sensor", "text"],
  status: ["Status", "enum"],
  coverage: ["Area (km²)", "number"],
  cloud: ["Cloud (%)", "number"],
  day: ["Acquired", "date"],
} as const;
export type RuleField = keyof typeof ruleFields;
export const ruleOperators = {
  text: ["contains", "equals", "starts with"],
  enum: ["equals", "does not equal"],
  number: ["at least", "at most", "equals"],
  date: ["on or after", "on or before", "equals"],
} as const;
export type RuleOp = (typeof ruleOperators)[keyof typeof ruleOperators][number];
export interface TypedFilterRule {
  field: RuleField;
  op: RuleOp;
  value: string;
}
export function validRule(rule: TypedFilterRule) {
  if (!Object.hasOwn(ruleFields, rule.field) || !rule.value.trim())
    return false;
  const kind = ruleFields[rule.field][1];
  if (!(ruleOperators[kind] as readonly string[]).includes(rule.op))
    return false;
  if (kind === "number") return Number.isFinite(Number(rule.value));
  if (kind === "date")
    return (
      /^\d{4}-\d{2}-\d{2}$/.test(rule.value) &&
      !Number.isNaN(Date.parse(rule.value)) &&
      new Date(rule.value).toISOString().slice(0, 10) === rule.value
    );
  return true;
}
export function matchesRules(row: Scene, rules: TypedFilterRule[]) {
  return rules.every((rule) => {
    const kind = ruleFields[rule.field][1],
      raw = row[rule.field];
    const left =
      kind === "number" ? Number(raw) : String(raw).toLocaleLowerCase();
    const right =
      kind === "number"
        ? Number(rule.value)
        : rule.value.trim().toLocaleLowerCase();
    switch (rule.op) {
      case "contains":
        return String(left).includes(String(right));
      case "starts with":
        return String(left).startsWith(String(right));
      case "at least":
      case "on or after":
        return left >= right;
      case "at most":
      case "on or before":
        return left <= right;
      case "does not equal":
        return left !== right;
      default:
        return left === right;
    }
  });
}


// foundation/control-bar/TableCommandIcon.tsx
// Exact paths from Codicon & Code-OSS App Icon Atlas v2.0.0. See third-party notices.
const commandGlyphs = {
  graph: "M112 1048H1124V976H152V0H76V1012ZM224 864V264L264 224H412L452 264V864L412 900H264ZM376 824V300H300V824ZM824 112V864L864 900H1012L1052 864V112L1012 76H864ZM976 148V824H900V148ZM524 864V412L564 376H712L752 412V864L712 900H564ZM676 824V448H600V824Z",
  search:
    "M764 0Q640 0 538.0 66.0Q436 132 386.0 244.0Q336 356 354.0 476.0Q372 596 452 684L52 1144L108 1192L508 736Q616 820 750.0 824.0Q884 828 996.0 752.0Q1108 676 1152.0 548.0Q1196 420 1156.0 290.0Q1116 160 1006.0 80.0Q896 0 764 0ZM764 748Q672 748 594.0 704.0Q516 660 470.0 582.0Q424 504 424.0 412.0Q424 320 470.0 242.0Q516 164 594.0 120.0Q672 76 764.0 76.0Q856 76 932.0 120.0Q1008 164 1054.0 242.0Q1100 320 1100.0 412.0Q1100 504 1054.0 582.0Q1008 660 932.0 706.0Q856 752 764 752Z", // search
  filter:
    "M1124 148V276L752 632V1048H452V632L76 276V148ZM524 600V976H676V600L1052 244V224H152V244Z", // filter
  sort: "M524 148 452 224V448H524V224H1052V408L1064 396L1124 456V224L1052 148ZM600 300H752V448H600ZM376 676H224V824H376ZM152 524 76 600V976L152 1048H676L752 976V600L676 524ZM152 976V600H676V976ZM600 748H452V900H600ZM976 300H900V588L812 500L760 556L912 708H964L1116 556L1064 500L976 588Z", // sort-precedence
  group:
    "M300 676H976V748H300ZM300 900H824V976H300ZM300 448H1052V524H300ZM76 224H900V300H76ZM300 300H376V976H300Z", // list-tree
  display:
    "M452 712Q500 712 542.0 744.0Q584 776 596 824H1012Q1028 824 1040.0 836.0Q1052 848 1052.0 862.0Q1052 876 1042.0 886.0Q1032 896 1020 900H596Q584 948 542.0 980.0Q500 1012 450.0 1012.0Q400 1012 358.0 980.0Q316 948 304 900H188Q172 900 160.0 890.0Q148 880 150.0 864.0Q152 848 160.0 838.0Q168 828 180 824H304Q316 776 358.0 744.0Q400 712 448 712ZM452 788Q420 788 398.0 810.0Q376 832 376.0 862.0Q376 892 398.0 914.0Q420 936 450.0 936.0Q480 936 502.0 914.0Q524 892 524.0 862.0Q524 832 502.0 810.0Q480 788 448 788ZM752 188Q800 188 842.0 220.0Q884 252 896 300H1012Q1028 300 1040.0 310.0Q1052 320 1052.0 336.0Q1052 352 1042.0 362.0Q1032 372 1020 376H896Q884 424 842.0 456.0Q800 488 750.0 488.0Q700 488 658.0 456.0Q616 424 604 376H188Q172 376 162.0 364.0Q152 352 152.0 338.0Q152 324 160.0 314.0Q168 304 180 300H604Q616 252 658.0 220.0Q700 188 752 188ZM752 264Q720 264 698.0 286.0Q676 308 676.0 338.0Q676 368 698.0 390.0Q720 412 750.0 412.0Q780 412 802.0 390.0Q824 368 824.0 338.0Q824 308 802.0 286.0Q780 264 748 264Z", // settings
  table:
    "M1012 148H112L76 188V1012L112 1048H1012L1052 1012V188ZM152 224H976V300H152ZM676 524H452V376H676ZM676 600V748H452V600ZM152 376H376V524H152ZM152 600H376V748H152ZM152 976V824H376V976ZM452 976V824H676V976ZM976 976H752V824H976ZM976 748H752V600H976ZM752 524V376H976V524Z", // table
  open: "M76 224 152 148H1052L1124 224V676H1052V224H152V824H524V900H152L76 824ZM1180 952 676 448V1156L880 952ZM752 976V632L996 880H848Z", // inspect
  copy: "M300 300 376 224H780L1052 492V1048L976 1124H376L300 1048ZM976 524 752 300H376V1048H976ZM224 76 152 148V900L224 976V148H708L632 76Z", // copy
  reset:
    "M352 224H152V148H412L452 188V448H376V300Q272 376 238.0 502.0Q204 628 256.0 748.0Q308 868 422.0 930.0Q536 992 664.0 970.0Q792 948 878.0 852.0Q964 756 974.0 626.0Q984 496 912.0 390.0Q840 284 716 244L736 172Q836 204 910.0 274.0Q984 344 1020.0 440.0Q1056 536 1048.0 638.0Q1040 740 988.0 828.0Q936 916 850.0 974.0Q764 1032 662.0 1046.0Q560 1060 462.0 1028.0Q364 996 290.0 926.0Q216 856 180.0 760.0Q144 664 152.0 562.0Q160 460 212.0 372.0Q264 284 352 224Z", // refresh
  more: "M300 600Q300 632 278.0 654.0Q256 676 224.0 676.0Q192 676 172.0 654.0Q152 632 152.0 600.0Q152 568 172.0 546.0Q192 524 224.0 524.0Q256 524 278.0 546.0Q300 568 300 600ZM676 600Q676 632 654.0 654.0Q632 676 600.0 676.0Q568 676 546.0 654.0Q524 632 524.0 600.0Q524 568 546.0 546.0Q568 524 600.0 524.0Q632 524 654.0 546.0Q676 568 676 600ZM1052 600Q1052 632 1030.0 654.0Q1008 676 976.0 676.0Q944 676 922.0 654.0Q900 632 900.0 600.0Q900 568 922.0 546.0Q944 524 976.0 524.0Q1008 524 1030.0 546.0Q1052 568 1052 600Z", // ellipsis
  add: "M1052 524V600H600V1048H524V600H76V524H524V76H600V524Z", // add
  export:
    "M980 524 804 344 856 292 1124 564 856 832 804 780 980 600H224V524ZM76 300H152V824H76Z", // export
  close:
    "M600 652 872 928 928 872 652 600 928 328 872 272 600 548 328 272 272 328 548 600 272 872 328 928Z", // close
  previous: "M444 600 772 924 724 972 376 620V576L724 224L772 272Z", // chevron-left
  next: "M756 600 428 276 476 228 824 580V624L476 976L428 928Z", // chevron-right
  check: "M1084 248 448 1000 388 996 136 640 196 596 420 912 1024 200Z", // check
} as const;
export function TableCommandIcon({
  name,
}: {
  name: keyof typeof commandGlyphs;
}) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 1200 1200"
      aria-hidden="true"
      focusable="false"
      fill="currentColor"
    >
      <path d={commandGlyphs[name]} />
    </svg>
  );
}


// foundation/control-bar/CompactCommandPanel.tsx
import {
  useId as useCommandId,
  useRef as useCommandRef,
  useEffect as useCommandEffect,
} from "react";

export function CompactCommandPanel({
  label,
  icon,
  count = 0,
  children,
  shortcut,
  open,
  setOpen,
}: {
  label: string;
  icon: Parameters<typeof TableCommandIcon>[0]["name"];
  count?: number;
  children: React.ReactNode;
  shortcut?: string;
  open: string | null;
  setOpen: (name: string | null) => void;
}) {
  const id = useCommandId(),
    trigger = useCommandRef<HTMLButtonElement>(null),
    panel = useCommandRef<HTMLDivElement>(null),
    active = open === label;
  useCommandEffect(() => {
    if (!active) return;
    const el = panel.current;
    el?.focus();
    const outside = (e: PointerEvent) => {
      if (
        !el?.contains(e.target as Node) &&
        !trigger.current?.contains(e.target as Node)
      )
        setOpen(null);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [active, setOpen]);
  return (
    <div className="ta-cmd-slot">
      <button
        type="button"
        ref={trigger}
        className="ta-cmd"
        data-filter-command={icon === "filter" || undefined}
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={active}
        aria-controls={active ? id : undefined}
        title={label + (shortcut ? " (" + shortcut + ")" : "")}
        onClick={() => setOpen(active ? null : label)}
      >
        <TableCommandIcon name={icon} />
        <span>{label}</span>
        {count > 0 && <b className="ta-cmd-count">{count}</b>}
      </button>
      {active && (
        <div
          id={id}
          role="dialog"
          aria-label={label + " settings"}
          tabIndex={-1}
          ref={panel}
          className="ta-command-panel"
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Escape") {
              e.preventDefault();
              setOpen(null);
              trigger.current?.focus();
            }
          }}
          onBlur={(e) => {
            if (
              e.relatedTarget &&
              !e.currentTarget.contains(e.relatedTarget as Node) &&
              e.relatedTarget !== trigger.current
            )
              setOpen(null);
          }}
        >
          <header>
            <strong>{label}</strong>
            <button
              type="button"
              aria-label={"Close " + label}
              onClick={() => {
                setOpen(null);
                trigger.current?.focus();
              }}
            >
              ×
            </button>
          </header>
          {children}
        </div>
      )}
    </div>
  );
}


// foundation/control-bar/RuleBar.tsx
import { useRef as useRuleRef, useState as useRuleState } from "react";


const blankRule = (): TypedFilterRule => ({
  field: "site",
  op: "contains",
  value: "",
});
export function RuleBar({
  rules,
  change,
}: {
  rules: TypedFilterRule[];
  change: (rules: TypedFilterRule[]) => void;
}) {
  const [index, setIndex] = useRuleState<number | null>(rules.length?null:0),
    [draft, setDraft] = useRuleState<TypedFilterRule>(blankRule);
  const add = useRuleRef<HTMLButtonElement>(null);
  const close = () => {
    setIndex(null);
    requestAnimationFrame(() => add.current?.focus());
  };
  const edit = (i: number) => {
    setDraft(i === rules.length ? blankRule() : { ...rules[i] });
    setIndex(i);
  };
  const kind = ruleFields[draft.field][1];
  return (
    <section className="ta-rulebar" aria-label="Filter rules">
      <div className="ta-rule-line">
        <button
          type="button"
          ref={add}
          data-add-rule
          onClick={() => edit(rules.length)}
        >
          Add rule
        </button>
        {rules.map((r, i) => (
          <span className="ta-rule-chip" key={i}>
            <button
              type="button"
              aria-label={"Edit filter " + (i + 1)}
              onClick={() => edit(i)}
            >
              {ruleFields[r.field][0]} {r.op} <b>{r.value}</b>
            </button>
            <button
              type="button"
              aria-label={"Remove filter " + (i + 1)}
              onClick={() => {
                setIndex(null);
                change(rules.filter((_, j) => j !== i));
              }}
            >
              ×
            </button>
          </span>
        ))}
      </div>
      {index !== null && (
        <form
          className="ta-rule-form"
          aria-label="Filter editor"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              close();
            }
          }}
          onSubmit={(e) => {
            e.preventDefault();
            if (!validRule(draft)) return;
            const next = rules.slice();
            next[index] = { ...draft, value: draft.value.trim() };
            change(next);
            close();
          }}
        >
          <label>
            Field
            <select
              autoFocus
              value={draft.field}
              onChange={(e) => {
                const field = e.target.value as RuleField;
                const type = ruleFields[field][1];
                setDraft({
                  field,
                  op: ruleOperators[type][0],
                  value: type === "enum" ? statuses[0] : "",
                });
              }}
            >
              {Object.entries(ruleFields).map(([k, [n]]) => (
                <option key={k} value={k}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <label>
            Operator
            <select
              value={draft.op}
              onChange={(e) =>
                setDraft({ ...draft, op: e.target.value as RuleOp })
              }
            >
              {ruleOperators[kind].map((op) => (
                <option key={op}>{op}</option>
              ))}
            </select>
          </label>
          <label>
            Value
            {kind === "enum" ? (
              <select
                value={draft.value}
                onChange={(e) => setDraft({ ...draft, value: e.target.value })}
              >
                {statuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            ) : (
              <input
                required
                type={
                  kind === "date"
                    ? "date"
                    : kind === "number"
                      ? "number"
                      : "text"
                }
                step={kind === "number" ? "any" : undefined}
                value={draft.value}
                onChange={(e) => setDraft({ ...draft, value: e.target.value })}
              />
            )}
          </label>
          <button disabled={!validRule(draft)}>Apply filter</button>
          <button type="button" onClick={close}>
            Cancel
          </button>
        </form>
      )}
    </section>
  );
}


// foundation/inspectors/SidePeek.tsx
import {
  useEffect as usePeekEffect,
  useRef as usePeekRef,
  useState as usePeekState,
} from "react";

export function SidePeek({
  row,
  close,
  onEdit,
  previous,
  next,
  linkKey,
}: {
  row: Scene;
  close: () => void;
  onEdit?: () => void;
  previous?: () => void;
  next?: () => void;
  linkKey: string | false;
}) {
  const closeBtn = usePeekRef<HTMLButtonElement>(null);
  const [linkFeedback, setLinkFeedback] = usePeekState<{
    id: string;
    message: string;
    url?: string;
  } | null>(null);
  async function copyRecordLink() {
    if (!linkKey) return;
    const url = new URL(window.location.href);
    url.searchParams.set(linkKey, row.id);
    try {
      await navigator.clipboard.writeText(url.href);
      setLinkFeedback({ id: row.id, message: "Record link copied." });
    } catch {
      setLinkFeedback({
        id: row.id,
        message: "Select and copy the record link.",
        url: url.href,
      });
    }
  }
  usePeekEffect(() => {
    closeBtn.current?.focus();
  }, []);
  return (
    <aside
      className="ta-side-peek"
      aria-label="Record details"
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        const key = e.key.toLowerCase();
        if (
          !(e.target instanceof HTMLInputElement) &&
          ["arrowdown", "arrowup", "j", "k"].includes(key)
        ) {
          e.preventDefault();
          e.stopPropagation();
          (key === "j" || key === "arrowdown" ? next : previous)?.();
          return;
        }
        if (e.key === "Escape") {
          e.stopPropagation();
          close();
        }
      }}
    >
      <header>
        <b>Record details</b>
        <button
          type="button"
          ref={closeBtn}
          aria-label="Close side peek"
          onClick={close}
        >
          ×
        </button>
      </header>
      <div
        className="ta-peek-navigation"
        role="group"
        aria-label="Inspect records"
      >
        <button
          type="button"
          disabled={!previous}
          onClick={previous}
          aria-label="Previous record"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={!next}
          onClick={next}
          aria-label="Next record"
        >
          Next
        </button>
        {linkKey && (
          <button type="button" onClick={copyRecordLink}>
            Copy link
          </button>
        )}
      </div>
      {linkFeedback?.id === row.id && (
        <div role="status">
          {linkFeedback.message}
          {linkFeedback.url && (
            <input
              readOnly
              aria-label="Record link"
              value={linkFeedback.url}
              onFocus={(e) => e.currentTarget.select()}
            />
          )}
        </div>
      )}
      <small>{row.id}</small>
      <h3 aria-live="polite">{row.site}</h3>
      <dl>
        {[
          ["Region", row.region],
          ["Sensor", row.sensor],
          ["Status", row.status],
          ["Area", row.coverage + " km²"],
          ["Cloud", row.cloud + "%"],
          ["Acquired", row.day],
          ["Owner", row.owner],
        ].map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {onEdit && (
        <button type="button" onClick={onEdit}>
          Edit record
        </button>
      )}
    </aside>
  );
}


// foundation/grid/ColumnWidthControl.tsx
import * as WidthReact from "react";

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


// foundation/grid/RichDataCells.tsx
import * as CellReact from "react";


const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
function RecordDate({ day }: { day: string }) {
  const value = new Date(day);
  return (
    <time dateTime={day} title={day}>
      {Number.isFinite(value.valueOf()) ? dateFormat.format(value) : day}
    </time>
  );
}
function CopyRecordId({ id }: { id: string }) {
  const [message, setMessage] = CellReact.useState("");
  CellReact.useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 1500);
    return () => clearTimeout(timer);
  }, [message]);
  return (
    <span className="ta-copy-id">
      <code>{id}</code>
      <button
        type="button"
        aria-label={"Copy " + id}
        title="Copy ID"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(id);
            setMessage("Copied");
          } catch {
            setMessage("Select the ID to copy");
          }
        }}
      >
        <TableCommandIcon name={message === "Copied" ? "check" : "copy"} />
      </button>
      <small role="status">{message}</small>
    </span>
  );
}
function TagList({ tags }: { tags: string[] }) {
  if (!tags.length) return <span aria-label="No tags">—</span>;
  return (
    <span className="ta-tag-list">
      {tags.slice(0, 2).map((tag, i) => (
        <span key={i}>{tag}</span>
      ))}
      {tags.length > 2 && (
        <details onClick={(e) => e.stopPropagation()}>
          <summary aria-label="Show additional tags">
            +{tags.length - 2}
          </summary>
          <span>{tags.slice(2).join(" · ")}</span>
        </details>
      )}
    </span>
  );
}
export const richColumns = col.columns([
  col.accessor("owner", {
    header: "Owner",
    size: 128,
    cell: (c) => (
      <span className="ta-owner-chip">
        <i aria-hidden="true">
          {c
            .getValue()
            .trim()
            .split(/\s+/)
            .map((s) => s[0])
            .slice(0, 2)
            .join("")}
        </i>
        {c.getValue()}
      </span>
    ),
  }),
  col.accessor("day", {
    header: "Acquired",
    size: 128,
    cell: (c) => <RecordDate day={c.getValue()} />,
  }),
  col.accessor("id", {
    header: "Record ID",
    size: 132,
    cell: (c) => <CopyRecordId id={c.getValue()} />,
  }),
  col.accessor((row) => (row.tags ?? []).join(", "), {
    id: "tags",
    header: "Tags",
    size: 200,
    cell: (c) => <TagList tags={c.row.original.tags ?? []} />,
  }),
]);


// foundation/grid/RecordChartDialog.tsx
import * as ChartReact from "react";


export function RecordChartDialog({
  records,
  close,
  renderChart,
}: {
  records: Scene[];
  close: () => void;
  renderChart?: (records: Scene[]) => React.ReactNode;
}) {
  const dialog = ChartReact.useRef<HTMLDialogElement>(null);
  const title = ChartReact.useId();
  const [metric, setMetric] = ChartReact.useState<"cloud" | "coverage">(
    "cloud",
  );
  ChartReact.useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => {
      if (el.open) el.close();
    };
  }, []);
  const percent = metric === "cloud",
    unit = percent ? "%" : " km²";
  const maximum = percent
    ? 100
    : Math.max(
        1,
        records.reduce((n, r) => Math.max(n, r.coverage), 0),
      );
  return (
    <dialog
      ref={dialog}
      className="ta-record-dialog ta-chart-dialog"
      aria-labelledby={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header>
        <div>
          <small>
            {records.length === 1
              ? records[0].id
              : records.length + " selected records"}
          </small>
          <h2 id={title}>
            {records.length === 1
              ? records[0].site
              : "Compare selected records"}
          </h2>
        </div>
        <button
          autoFocus
          type="button"
          aria-label="Close chart"
          onClick={close}
        >
          <TableCommandIcon name="close" />
        </button>
      </header>
      {renderChart ? (
        <div className="ta-chart-body">{renderChart(records)}</div>
      ) : (
        <div className="ta-chart-body">
          <label>
            Measure{" "}
            <select
              aria-label="Chart measure"
              value={metric}
              onChange={(e) => setMetric(e.target.value as typeof metric)}
            >
              <option value="cloud">Cloud cover (%)</option>
              <option value="coverage">Surveyed area (km²)</option>
            </select>
          </label>
          <div className="ta-chart-scale">
            0 — {maximum.toLocaleString()}
            {unit}
          </div>
          <ul
            aria-label={
              percent ? "Cloud cover by record" : "Surveyed area by record"
            }
          >
            {records.map((r) => (
              <li key={r.id}>
                <span>
                  {r.site}
                  <small>{r.id}</small>
                </span>
                <span aria-hidden="true" className="ta-chart-track">
                  <i
                    style={{
                      width:
                        Math.max(
                          0,
                          Math.min(100, (100 * r[metric]) / maximum),
                        ) + "%",
                    }}
                  />
                </span>
                <strong>
                  {r[metric].toLocaleString()}
                  {unit}
                </strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </dialog>
  );
}


// foundation/grid/LoadSurface.tsx
export function LoadSurface({
  phase,
  message,
  retry,
}: {
  phase: "loading" | "error";
  message?: string;
  retry?: () => void;
}) {
  return (
    <div className="ta-load-surface" aria-live="polite">
      {phase === "loading" ? (
        <>
          <b role="status">Loading records…</b>
          <div className="ta-skeleton" aria-hidden="true" />
        </>
      ) : (
        <>
          <b role="alert">Couldn’t load records</b>
          <p>{message || "The data request failed."}</p>
          {retry && (
            <button type="button" onClick={retry}>
              Retry
            </button>
          )}
        </>
      )}
    </div>
  );
}


// recipes/configured-table.tsx










import { useState, useEffect, useRef, useMemo, useId } from "react";


export interface TableDisplayState {
  hidden: Record<string, boolean>;
  pinning: { start: string[]; end: string[] };
  viewDensity: string;
  viewWrap: string;
  columnOrder: string[];
}
const defaultDisplay: TableDisplayState = {
  hidden: {},
  pinning: { start: [], end: [] },
  viewDensity: "inherit",
  viewWrap: "inherit",
  columnOrder: [],
};
export type TableConfiguration = {
  initialDisplay?: TableDisplayState;
  initialSearch?: string;
  initialStatus?: string;
  rulesEnabled: boolean;
  sidePeek: boolean;
  initialRules: TypedFilterRule[];
  chartCells?: boolean;
  richCells?: boolean;
  initialWidths?: Record<string, number>;
  initialSorting?: { id: string; desc: boolean }[];
  toolbar: boolean;
  quickAdd: boolean;
  csv: boolean;
  cellActions: boolean;
  stepper: boolean;
  bulk: boolean;
  statusFilter: boolean;
  totals: boolean;
  sticky: boolean;
  resize: boolean;
  grouping: boolean;
  sorting: boolean;
  editing: boolean;
  modal: boolean;
  search: boolean;
  selection: boolean;
  paging: boolean;
  columns: boolean;
  rowCommands: "both" | "inspect" | "duplicate";
  groupBy: "region" | "sensor" | "status";
};
const configuredRichColumns = [...standardColumns, ...richColumns];
const noWidths: Record<string, number> = {};
const noSort: { id: string; desc: boolean }[] = [];
export const initialFeatures: TableConfiguration = {
  chartCells: true,
  richCells: false,
  rulesEnabled: false,
  sidePeek: false,
  initialRules: [],
  toolbar: true,
  quickAdd: true,
  csv: true,
  cellActions: true,
  stepper: true,
  bulk: true,
  statusFilter: false,
  totals: false,
  sticky: true,
  resize: false,
  grouping: true,
  sorting: true,
  editing: true,
  modal: true,
  search: false,
  selection: true,
  paging: false,
  columns: false,
  rowCommands: "both",
  groupBy: "region",
};

export const foundationFeatures: TableConfiguration = {
  ...initialFeatures,
  richCells: true,
  rulesEnabled: true,
  sidePeek: true,
  search: true,
  columns: true,
  paging: true,
  grouping: false,
  stepper: false,
  bulk: true,
  resize: true,
  editing: false,
  quickAdd: false,
  rowCommands: "inspect",
};
function ValueEditor({
  scene,
  save,
}: {
  scene: Scene;
  save: (n: number) => void;
}) {
  const [draft, setDraft] = useState(String(scene.coverage));
  useEffect(() => setDraft(String(scene.coverage)), [scene.coverage]);
  return (
    <input
      className="ta-number-edit"
      aria-label={"Area for " + scene.id}
      type="number"
      min="0"
      step="any"
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={(e) => {
        const n = e.target.valueAsNumber;
        if (draft.trim() && Number.isFinite(n) && n >= 0) {
          if (n !== scene.coverage) save(n);
        } else setDraft(String(scene.coverage));
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") {
          setDraft(String(scene.coverage));
          e.currentTarget.value = String(scene.coverage);
          e.currentTarget.blur();
        }
      }}
    />
  );
}

function RecordDialog({
  record,
  editable,
  close,
  save,
}: {
  record: Scene;
  editable: boolean;
  close: () => void;
  save: (change: Partial<Scene>) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [name, setName] = useState(record.site),
    [owner, setOwner] = useState(record.owner),
    [status, setStatus] = useState(record.status);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => {
      if (el.open) el.close();
    };
  }, []);
  return (
    <dialog
      className="ta-record-dialog"
      ref={dialog}
      aria-labelledby={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header>
        <div>
          <small>{record.id} · Record details</small>
          <h2 id={title}>{record.site}</h2>
        </div>
        <button type="button" onClick={close} aria-label="Close record details">
          ×
        </button>
      </header>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim() && owner.trim()) {
            save({ site: name.trim(), owner: owner.trim(), status });
            close();
          }
        }}
      >
        <dl>
          {[
            ["Region", record.region],
            ["Sensor", record.sensor],
            ["Area", record.coverage + " km²"],
            ["Cloud", record.cloud + "%"],
            ["Acquired", record.day],
            ...(!editable
              ? [
                  ["Owner", record.owner],
                  ["Status", record.status],
                ]
              : []),
          ].map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {editable && (
          <fieldset>
            <legend>Edit record</legend>
            <label>
              Survey site
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              Owner
              <input
                required
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
              />
            </label>
            <label>
              Status
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                {statuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </fieldset>
        )}
        <footer>
          {editable ? (
            <>
              <button type="button" onClick={close}>
                Cancel
              </button>
              <button
                type="submit"
                className="ta-confirm"
                disabled={!name.trim() || !owner.trim()}
              >
                Save changes
              </button>
            </>
          ) : (
            <button type="button" onClick={close}>
              Close
            </button>
          )}
        </footer>
      </form>
    </dialog>
  );
}

export function Example({
  config = initialFeatures,
  phase = "ready",
  errorMessage,
  onRetry,
  peekQueryKey = "peek",
  onConfigRulesChange,
  onSortConfig,
  onWidthsConfig,
  onDisplayConfig,
  onQueryConfig,
  renderSelectionActions,
  renderDataCell,
  extraColumns,
  renderChart,
  onGroupConfig,
  renderTableActions,
  renderCellActions,
  ...props
}: RecipeProps &
  TableActionSlots & {
    config?: TableConfiguration;
    onDisplayConfig?: (value: TableDisplayState) => void;
    onQueryConfig?: (
      patch: Pick<TableConfiguration, "initialSearch" | "initialStatus">,
    ) => void;
    onWidthsConfig?: (v: Record<string, number>) => void;
    onSortConfig?: (v: { id: string; desc: boolean }[]) => void;
    onGroupConfig?: (v: TableConfiguration["groupBy"]) => void;
    onConfigRulesChange?: (next: TypedFilterRule[]) => void;
  } = {}) {
  const [data, setData] = useRecipeRows(props, () => makeScenes(12));
  const [localSort, setLocalSort] = useState<{ id: string; desc: boolean }[]>(
      config.initialSorting ?? noSort,
    ),
    [localQuery, setLocalQuery] = useState(config.initialSearch ?? "");
  const query = onQueryConfig ? (config.initialSearch ?? "") : localQuery;
  const setQuery = (s: string) =>
    onQueryConfig ? onQueryConfig({ initialSearch: s }) : setLocalQuery(s);
  const sort = onSortConfig ? (config.initialSorting ?? noSort) : localSort;
  const setSort = (update: React.SetStateAction<typeof sort>) => {
    const next = typeof update === "function" ? update(sort) : update;
    if (onSortConfig) onSortConfig(next);
    else setLocalSort(next);
  };
  const [localWidths, setLocalWidths] = useState(
    config.initialWidths ?? noWidths,
  );
  const widths = onWidthsConfig
    ? (config.initialWidths ?? noWidths)
    : localWidths;
  const setWidths = (updater: React.SetStateAction<typeof widths>) => {
    const next = typeof updater === "function" ? updater(widths) : updater;
    (onWidthsConfig ?? setLocalWidths)(next);
  };
  const [chartIds, setChartIds] = useState<string[]>([]);
  const chartTrigger = useRef<HTMLElement | null>(null);
  function openChart(records: Scene[], trigger: HTMLElement | null) {
    chartTrigger.current = trigger;
    setChartIds(records.map((r) => r.id));
  }
  function closeChart() {
    setChartIds([]);
    requestAnimationFrame(() =>
      (chartTrigger.current?.isConnected
        ? chartTrigger.current
        : gridRoot.current
      )?.focus(),
    );
  }
  const [command, setCommand] = useState<string | null>(null);
  const [groupOverride, setGroupOverride] = useState<
    TableConfiguration["groupBy"] | null
  >(null);
  useEffect(() => setGroupOverride(null), [config.groupBy, config.grouping]);
  const groupingField = groupOverride ?? config.groupBy;
  const [peek, setPeek] = useState<string | null>(null);
  const [page, setPage] = useState({ pageIndex: 0, pageSize: 8 });
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState("");
  const [showSmall, setShowSmall] = useState(false);
  const [localStatus, setLocalStatus] = useState(config.initialStatus ?? "");
  const statusFilter = onQueryConfig
    ? (config.initialStatus ?? "")
    : localStatus;
  const setStatusFilter = (s: string) =>
    onQueryConfig ? onQueryConfig({ initialStatus: s }) : setLocalStatus(s);
  const [localDisplay, setLocalDisplay] = useState(
    config.initialDisplay ?? defaultDisplay,
  );
  const display = onDisplayConfig
    ? (config.initialDisplay ?? defaultDisplay)
    : localDisplay;
  const { hidden, pinning, viewDensity, viewWrap, columnOrder } = display;
  const applyDisplay = onDisplayConfig ?? setLocalDisplay;
  const changeDisplay = (patch: Partial<TableDisplayState>) =>
    applyDisplay({ ...display, ...patch });
  const rangeAnchor = useRef<string | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const [localRules, setLocalRules] = useState(config.initialRules);
  const rules = onConfigRulesChange ? config.initialRules : localRules;
  const changeRules = (next: TypedFilterRule[]) => {
    if (onConfigRulesChange) onConfigRulesChange(next);
    else setLocalRules(next);
    setPage((p) => ({ ...p, pageIndex: 0 }));
  };
  const viewData = useMemo(
    () =>
      config.rulesEnabled && rules.length
        ? data.filter((row) => matchesRules(row, rules))
        : data,
    [data, config.rulesEnabled, rules],
  );
  const [editPeek, setEditPeek] = useState(false);
  const gridRoot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!config.sidePeek || !peekQueryKey || typeof window === "undefined")
      return;
    const read = () => {
      setPeek(new URL(window.location.href).searchParams.get(peekQueryKey));
      setEditPeek(false);
    };
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, [config.sidePeek, peekQueryKey]);
  function writePeek(id: string | null) {
    if (!config.sidePeek || !peekQueryKey || typeof window === "undefined")
      return;
    try {
      const url = new URL(window.location.href);
      if (id === url.searchParams.get(peekQueryKey)) return;
      if (id === null) url.searchParams.delete(peekQueryKey);
      else url.searchParams.set(peekQueryKey, id);
      window.history.pushState(window.history.state, "", url);
    } catch {}
  }
  const columns = useMemo(() => {
    const base = config.richCells ? configuredRichColumns : standardColumns;
    const reserved = new Set<string>([
      "site",
      "sensor",
      "region",
      "coverage",
      "cloud",
      "status",
      "owner",
      "day",
      "id",
      "tags",
      "children",
      "__proto__",
      "prototype",
      "constructor",
    ]);
    const extra = (extraColumns ?? []).flatMap((field) => {
      if (!field.id.trim() || reserved.has(field.id)) return [];
      reserved.add(field.id);
      return [
        col.accessor(field.value, {
          id: field.id,
          header: field.header,
          size: Math.min(640, Math.max(48, field.width ?? 120)),
          cell: (ctx) =>
            field.render
              ? field.render(ctx.row.original)
              : String(ctx.getValue() ?? ""),
        }),
      ];
    });
    return extra.length ? [...base, ...col.columns(extra)] : base;
  }, [config.richCells, extraColumns]);
  const t = useAppTable({
    data: viewData,
    enableColumnPinning: config.columns,
    onColumnPinningChange: (update) =>
      changeDisplay({
        pinning: typeof update === "function" ? update(pinning) : update,
      }),
    columns,
    defaultColumn: { minSize: 48, maxSize: 640 },
    onColumnSizingChange: setWidths,
    getRowId: rowId,
    groupedColumnMode: false,
    state: {
      columnSizing: widths,
      columnPinning: config.columns ? pinning : { start: [], end: [] },
      columnOrder: config.columns ? columnOrder : [],
      grouping: config.grouping ? [groupingField] : [],
      sorting: config.sorting ? sort : [],
      columnFilters:
        config.statusFilter && statusFilter
          ? [{ id: "status", value: statusFilter }]
          : [],
      globalFilter: config.search ? query : "",
      pagination: page,
      columnVisibility: config.columns ? hidden : {},
    },
    initialState: { expanded: true },
    onSortingChange: setSort,
    onPaginationChange: setPage,
    enableSorting: config.sorting,
    manualPagination: !config.paging,
    globalFilterFn: "includesString",
    autoResetPageIndex: false,
    autoResetExpanded: false,
  });
  const count = t.getPageCount();
  useEffect(() => {
    setPage((p) => (p.pageIndex ? { ...p, pageIndex: 0 } : p));
  }, [
    config.grouping,
    groupingField,
    config.paging,
    config.search,
    config.statusFilter,
    statusFilter,
    query,
    sort,
    config.sorting,
  ]);
  useEffect(() => {
    if (config.paging && page.pageIndex >= count && page.pageIndex > 0)
      setPage((p) => ({ ...p, pageIndex: Math.max(0, count - 1) }));
  }, [config.paging, page.pageIndex, count]);
  const rows = t.getRowModel().rows;
  const detail =
    (config.sidePeek || config.modal || config.cellActions) &&
    data.find((r) => r.id === peek);
  function change(id: string, updates: Partial<Scene>) {
    setData(data.map((r) => (r.id === id ? { ...r, ...updates } : r)));
  }
  function inspect(id: string, target: HTMLElement) {
    setEditPeek(false);
    writePeek(id);
    trigger.current = target;
    setPeek(id);
  }
  function dismiss() {
    writePeek(null);
    setEditPeek(false);
    setPeek(null);
    requestAnimationFrame(() =>
      (trigger.current?.isConnected
        ? trigger.current
        : gridRoot.current
      )?.focus(),
    );
  }
  const selectedRecords = data.filter((r) => t.state.rowSelection[r.id]);
  const selected = selectedRecords.length;
  const chartIdSet = new Set(chartIds);
  const chartRecords = chartIds.length
    ? data.filter((r) => chartIdSet.has(r.id))
    : [];
  function fitColumn(id: string) {
    if (!gridRoot.current) return;
    const width = fitRenderedColumn(gridRoot.current, id);
    if (width !== undefined)
      t.setColumnSizing((old) => ({
        ...old,
        [id]: Math.min(640, Math.max(48, width)),
      }));
  }
  const actionWidth = renderCellActions
    ? 168
    : config.rowCommands === "both"
      ? 76
      : 56;
  const matches: Scene[] = [];
  const collect = (items: typeof rows) => {
    for (const row of items) {
      if (row.getIsGrouped()) collect(row.subRows);
      else matches.push(row.original);
    }
  };
  collect(t.getSortedRowModel().rows);
  const navigationRows = t.getPrePaginatedRowModel().rows;
  const navigationRecords = navigationRows.filter((r) => !r.getIsGrouped());
  const inspectedIndex = navigationRecords.findIndex((r) => r.id === peek);
  function stepTo(index: number) {
    const target = navigationRecords[index];
    if (!target) return;
    if (config.paging) {
      const position = navigationRows.indexOf(target);
      t.setPageIndex(Math.floor(position / page.pageSize));
    }
    setEditPeek(false);
    writePeek(target.id);
    setPeek(target.id);
  }
  function selectRecord(id: string, checked: boolean, extend: boolean) {
    const from = navigationRecords.findIndex(
        (r) => r.id === rangeAnchor.current,
      ),
      to = navigationRecords.findIndex((r) => r.id === id);
    const range =
      extend && from >= 0 && to >= 0
        ? navigationRecords
            .slice(Math.min(from, to), Math.max(from, to) + 1)
            .map((r) => r.id)
        : [id];
    rangeAnchor.current = id;
    t.setRowSelection((old) => {
      const changed = { ...old };
      for (const key of range) {
        if (checked) changed[key] = true;
        else delete changed[key];
      }
      return changed;
    });
  }
  const exportColumns = [
    ...t.getStartVisibleLeafColumns(),
    ...t.getCenterVisibleLeafColumns(),
    ...t.getEndVisibleLeafColumns(),
  ].map((c) => ({
    id: c.id,
    title: String(c.columnDef.header),
    value: c.accessorFn ? (r: Scene) => c.accessorFn!(r, 0) : undefined,
  }));
  function closeCommand() {
    gridRoot.current
      ?.querySelector<HTMLButtonElement>('.ta-cmd[aria-expanded="true"]')
      ?.focus();
    setCommand(null);
  }
  function clearSelection() {
    const root = gridRoot.current;
    const checkbox =
      root?.querySelector<HTMLInputElement>(
        'tr[data-picked="true"] input[type=checkbox]',
      ) ??
      root?.querySelector<HTMLInputElement>(
        'input[aria-label="Select displayed records"]',
      );
    (checkbox ?? root)?.focus();
    rangeAnchor.current = null;
    t.resetRowSelection();
  }
  const clearView = () => {
    changeRules([]);
    setQuery("");
    setStatusFilter("");
    setSort([]);
    applyDisplay(defaultDisplay);
    t.resetColumnSizing();
    t.resetRowSelection();
    rangeAnchor.current = null;
    t.setExpanded(true);
    setPage((p) => ({ ...p, pageIndex: 0 }));
    setAdding(false);
    setNotice("View reset. Record edits retained.");
  };
  const selectMatches = () =>
    t.setRowSelection((old) => ({
      ...old,
      ...Object.fromEntries(matches.map((r) => [r.id, true])),
    }));
  const groupButtons = config.grouping && (
    <button
      type="button"
      onClick={() => t.toggleAllRowsExpanded(!t.getIsAllRowsExpanded())}
    >
      {t.getIsAllRowsExpanded() ? "Collapse groups" : "Expand groups"}
    </button>
  );
  const pageRecords = rows.filter((r) => !r.getIsGrouped());
  const pageSelected = pageRecords.filter((r) => r.getIsSelected()).length;
  const colSpan =
    Number(config.cellActions) +
    t.getVisibleLeafColumns().length +
    Number(config.selection);
  const showQuery =
    data.length >= 10 ||
    showSmall ||
    !!query ||
    !!statusFilter ||
    rules.length > 0 ||
    !config.toolbar;
  const blocked = phase === "loading" || phase === "error";
  const keyboard = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (
      event.defaultPrevented ||
      event.nativeEvent.isComposing ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      (event.target instanceof HTMLElement &&
        event.target.closest(
          "dialog,[role=dialog],[role=separator],aside,[contenteditable=true],input,textarea,select",
        ))
    )
      return;
    const root = gridRoot.current;
    if (!root) return;
    const el = event.target as HTMLElement,
      key = event.key.toLowerCase();
    if (key === "/" && config.search) {
      event.preventDefault();
      event.stopPropagation();
      setShowSmall(true);
      requestAnimationFrame(() =>
        root.querySelector<HTMLInputElement>("input[type=search]")?.focus(),
      );
      return;
    }
    if (key === "f" && config.rulesEnabled) {
      event.preventDefault();
      setShowSmall(true);
      requestAnimationFrame(() => setCommand("Filter"));
      return;
    }
    const visible = Array.from(
      root.querySelectorAll<HTMLTableRowElement>("tr[data-record-id]"),
    );
    const current = el.closest<HTMLTableRowElement>("tr[data-record-id]");
    const pos = current ? visible.indexOf(current) : -1;
    if (["j", "k", "arrowdown", "arrowup"].includes(key) && visible.length) {
      event.preventDefault();
      visible[
        Math.max(
          0,
          Math.min(
            visible.length - 1,
            pos + (key === "j" || key === "arrowdown" ? 1 : -1),
          ),
        )
      ].focus();
      return;
    }
    if (!current || el !== current) return;
    if (key === "x" && config.selection) {
      event.preventDefault();
      const id = current.dataset.recordId!;
      selectRecord(id, !t.getRow(id)?.getIsSelected(), false);
    }
    if ((key === "enter" || key === " ") && (config.sidePeek || config.modal)) {
      event.preventDefault();
      inspect(current.dataset.recordId!, current);
    }
  };
  return (
    <div
      ref={gridRoot}
      className="ta-foundation-root"
      data-view-density={viewDensity}
      data-view-wrap={viewWrap}
      role="region"
      aria-label="Survey records"
      tabIndex={0}
      onKeyDown={keyboard}
    >
      {blocked ? (
        <LoadSurface
          phase={phase === "error" ? "error" : "loading"}
          message={errorMessage}
          retry={onRetry}
        />
      ) : (
        <>
          {(config.toolbar ||
            config.search ||
            config.rulesEnabled ||
            config.sorting ||
            config.resize ||
            config.columns ||
            config.grouping ||
            config.statusFilter) && (
            <div
              className="ta-compactbar"
              role="group"
              aria-label="Table control bar"
            >
              <span className="ta-collection">
                <TableCommandIcon name="table" />
                <strong>Survey records</strong>
                <small>{data.length}</small>
              </span>
              {config.search && showQuery && (
                <label className="ta-inline-search">
                  <TableCommandIcon name="search" />
                  <input
                    type="search"
                    aria-label="Filter records"
                    placeholder="Search…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
              )}
              <div className="ta-bar-actions">
                {(config.rulesEnabled || config.statusFilter) && showQuery && (
                  <CompactCommandPanel
                    label="Filter"
                    icon="filter"
                    shortcut="F"
                    count={
                      (config.rulesEnabled ? rules.length : 0) +
                      Number(!!statusFilter && config.statusFilter)
                    }
                    open={command}
                    setOpen={setCommand}
                  >
                    {config.statusFilter && (
                      <label>
                        Status filter{" "}
                        <select
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                        >
                          <option value="">All statuses</option>
                          {statuses.map((s) => (
                            <option key={s} value={s}>
                              {s} (
                              {t
                                .getColumn("status")!
                                .getFacetedUniqueValues()
                                .get(s) || 0}
                              )
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    {config.rulesEnabled && (
                      <RuleBar rules={rules} change={changeRules} />
                    )}
                    {((config.rulesEnabled && rules.length > 0) ||
                      !!statusFilter) && (
                      <button
                        type="button"
                        onClick={() => {
                          changeRules([]);
                          setStatusFilter("");
                        }}
                      >
                        Clear all filters
                      </button>
                    )}
                  </CompactCommandPanel>
                )}
                {config.sorting && (
                  <CompactCommandPanel
                    label="Sort"
                    icon="sort"
                    count={sort.length}
                    open={command}
                    setOpen={setCommand}
                  >
                    <div className="ta-sort-list">
                      {sort.map((item, i) => (
                        <div key={item.id}>
                          <span>
                            {i + 1}.{" "}
                            {String(t.getColumn(item.id)?.columnDef.header)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setSort(
                                sort.map((v, j) =>
                                  j === i ? { ...v, desc: !v.desc } : v,
                                ),
                              )
                            }
                          >
                            {item.desc ? "Descending" : "Ascending"}
                          </button>
                          <button
                            type="button"
                            aria-label={"Remove sort " + item.id}
                            onClick={() =>
                              setSort(sort.filter((v) => v.id !== item.id))
                            }
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                    <label>
                      Add sort
                      <select
                        value=""
                        onChange={(e) => {
                          if (e.target.value)
                            setSort([
                              ...sort,
                              { id: e.target.value, desc: false },
                            ]);
                        }}
                      >
                        <option value="">Choose a column…</option>
                        {t
                          .getAllLeafColumns()
                          .filter(
                            (c) =>
                              c.getCanSort() &&
                              !sort.some((v) => v.id === c.id),
                          )
                          .map((c) => (
                            <option key={c.id} value={c.id}>
                              {String(c.columnDef.header)}
                            </option>
                          ))}
                      </select>
                    </label>
                  </CompactCommandPanel>
                )}
                {config.grouping && (
                  <CompactCommandPanel
                    label="Group"
                    icon="group"
                    open={command}
                    setOpen={setCommand}
                  >
                    <label>
                      Group records by
                      <select
                        value={groupingField}
                        onChange={(e) =>
                          (onGroupConfig ?? setGroupOverride)(
                            e.target.value as TableConfiguration["groupBy"],
                          )
                        }
                      >
                        {["region", "sensor", "status"].map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    </label>
                    {groupButtons}
                  </CompactCommandPanel>
                )}
                {(config.columns || config.resize) && (
                  <CompactCommandPanel
                    label="Display"
                    icon="display"
                    count={Object.values(hidden).filter((v) => !v).length}
                    open={command}
                    setOpen={setCommand}
                  >
                    {" "}
                    <label>
                      Row density{" "}
                      <select
                        value={viewDensity === "default" ? "comfortable" : viewDensity === "comfort" ? "touch" : viewDensity}
                        onChange={(e) =>
                          changeDisplay({ viewDensity: e.target.value })
                        }
                      >
                        {["inherit", "compact", "comfortable", "touch"].map(
                          (v) => (
                            <option key={v}>{v}</option>
                          ),
                        )}
                      </select>
                    </label>
                    <label>
                      Cell wrapping{" "}
                      <select
                        value={viewWrap}
                        onChange={(e) =>
                          changeDisplay({ viewWrap: e.target.value })
                        }
                      >
                        {["inherit", "wrap", "truncate"].map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    </label>
                    {config.resize && (
                      <ColumnWidthControl table={t} fit={fitColumn} />
                    )}
                    {config.columns &&
                      t.getAllLeafColumns().map((c, i, all) => {
                        const title = String(c.columnDef.header);
                        function move(by: number) {
                          const order = all.map((col) => col.id);
                          [order[i], order[i + by]] = [order[i + by], order[i]];
                          changeDisplay({ columnOrder: order });
                        }
                        return (
                          <div className="ta-column-controls" key={c.id}>
                            <label>
                              <input
                                type="checkbox"
                                disabled={c.id === "site"}
                                checked={c.getIsVisible()}
                                onChange={(e) =>
                                  changeDisplay({
                                    hidden: {
                                      ...hidden,
                                      [c.id]: e.target.checked,
                                    },
                                  })
                                }
                              />
                              {title}
                            </label>
                            <select
                              aria-label={"Pin " + title}
                              value={c.getIsPinned() || "none"}
                              onChange={(e) =>
                                c.pin(
                                  e.target.value === "none"
                                    ? false
                                    : (e.target.value as "start" | "end"),
                                )
                              }
                            >
                              <option value="none">Unpinned</option>
                              <option value="start">Start</option>
                              <option value="end">End</option>
                            </select>
                            <button
                              type="button"
                              disabled={!i}
                              aria-label={"Move " + title + " left"}
                              onClick={() => move(-1)}
                            >
                              ‹
                            </button>
                            <button
                              type="button"
                              disabled={i === all.length - 1}
                              aria-label={"Move " + title + " right"}
                              onClick={() => move(1)}
                            >
                              ›
                            </button>
                          </div>
                        );
                      })}
                  </CompactCommandPanel>
                )}
                {config.toolbar && (
                  <CompactCommandPanel
                    label="More"
                    icon="more"
                    open={command}
                    setOpen={setCommand}
                  >
                    {data.length < 10 && (
                      <button
                        type="button"
                        onClick={() => setShowSmall(!showSmall)}
                      >
                        {showSmall ? "Hide query tools" : "Show query tools"}
                      </button>
                    )}
                    {config.quickAdd && (
                      <button type="button" onClick={() => setAdding(!adding)}>
                        <TableCommandIcon name="add" />{" "}
                        {adding ? "Cancel new record" : "New record"}
                      </button>
                    )}
                    {config.quickAdd && adding && (
                      <RecordEntryForm
                        data={data}
                        close={() => setAdding(false)}
                        add={(r) => {
                          setData([...data, r]);
                          setAdding(false);
                          setNotice("Added " + r.site + " (" + r.id + ").");
                        }}
                      />
                    )}

                    {config.csv && (
                      <button
                        type="button"
                        onClick={() => {
                          saveTableCsv(matches, exportColumns);
                          setNotice("Exported " + matches.length + " records.");
                          closeCommand();
                        }}
                      >
                        <TableCommandIcon name="export" /> Export CSV
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        clearView();
                        setGroupOverride(null);
                        closeCommand();
                      }}
                    >
                      <TableCommandIcon name="reset" /> Reset view
                    </button>
                    {renderTableActions?.(matches)}
                  </CompactCommandPanel>
                )}
              </div>
            </div>
          )}
          {phase === "refetching" && (
            <div
              className="ta-refetch-line"
              role="status"
              aria-label="Refreshing records"
            />
          )}
          <div
            className={
              "ta-record-workspace" +
              (detail && config.sidePeek ? " has-peek" : "")
            }
          >
            <div
              className={
                "ta-scroll ta-config-scroll" +
                (config.sticky ? " ta-sticky-head" : "")
              }
            >
              <table
                aria-label="Configured survey table"
                style={
                  config.resize ||
                  (config.columns &&
                    (!!pinning.start?.length || !!pinning.end?.length))
                    ? {
                        tableLayout: "fixed",
                        width:
                          t
                            .getVisibleLeafColumns()
                            .reduce((sum, c) => sum + c.getSize(), 0) +
                          (config.selection ? 40 : 0) +
                          (config.cellActions ? actionWidth : 0),
                      }
                    : undefined
                }
              >
                <GridHead
                  table={t}
                  resizable={config.resize}
                  onFitColumn={fitColumn}
                  trailingWidth={actionWidth}
                  pinning={config.columns}
                  trailing={config.cellActions ? "Actions" : undefined}
                  leading={
                    config.selection ? (
                      <input
                        type="checkbox"
                        aria-label="Select displayed records"
                        disabled={!pageRecords.length}
                        checked={
                          pageSelected > 0 &&
                          pageSelected === pageRecords.length
                        }
                        ref={(el) => {
                          if (el)
                            el.indeterminate =
                              pageSelected > 0 &&
                              pageSelected < pageRecords.length;
                        }}
                        onChange={(e) => {
                          const next = e.target.checked;
                          t.setRowSelection((old) => {
                            const changed = { ...old };
                            for (const row of pageRecords) {
                              if (next) changed[row.id] = true;
                              else delete changed[row.id];
                            }
                            return changed;
                          });
                        }}
                      />
                    ) : undefined
                  }
                />
                <tbody>
                  {rows.map((row) => {
                    if (row.getIsGrouped())
                      return (
                        <tr className="ta-group" key={row.id}>
                          <td colSpan={colSpan}>
                            <button
                              type="button"
                              className="ta-link"
                              aria-expanded={row.getIsExpanded()}
                              onClick={row.getToggleExpandedHandler()}
                            >
                              {row.getIsExpanded() ? "▾" : "▸"}{" "}
                              {String(row.getValue(groupingField))}{" "}
                              <small>({row.subRows.length})</small>
                            </button>
                          </td>
                        </tr>
                      );
                    const r = row.original;
                    return (
                      <tr
                        key={row.id}
                        data-record-id={r.id}
                        data-inspected={
                          (config.sidePeek && r.id === peek) || undefined
                        }
                        tabIndex={-1}
                        className={config.modal ? "ta-inspect-row" : ""}
                        data-picked={config.selection && row.getIsSelected()}
                        onClick={(e) => {
                          if (
                            !config.modal ||
                            (e.target as HTMLElement).closest(
                              "button,input,select,a,label,details,summary",
                            )
                          )
                            return;
                          inspect(
                            r.id,
                            e.currentTarget.querySelector<HTMLButtonElement>(
                              ".ta-site-trigger",
                            )!,
                          );
                        }}
                      >
                        {config.selection && (
                          <td>
                            <input
                              type="checkbox"
                              aria-label={"Select " + r.id}
                              checked={row.getIsSelected()}
                              onChange={(e) =>
                                selectRecord(
                                  r.id,
                                  e.target.checked,
                                  Boolean(
                                    (e.nativeEvent as MouseEvent).shiftKey,
                                  ),
                                )
                              }
                            />
                          </td>
                        )}
                        {row.getVisibleCells().map((c) => {
                          const standard =
                            config.chartCells && c.column.id === "cloud" ? (
                              <span className="ta-chart-cell">
                                <span>{r.cloud}%</span>
                                <button
                                  type="button"
                                  aria-label={"Chart for " + r.id}
                                  title="Open record chart"
                                  aria-haspopup="dialog"
                                  onClick={(e) =>
                                    openChart([r], e.currentTarget)
                                  }
                                >
                                  <TableCommandIcon name="graph" />
                                </button>
                              </span>
                            ) : c.column.id === "site" && config.modal ? (
                              <button
                                type="button"
                                className="ta-site-trigger ta-link"
                                aria-haspopup={
                                  config.sidePeek ? undefined : "dialog"
                                }
                                aria-label={
                                  "Open " + r.site + " (" + r.id + ")"
                                }
                                onClick={(e) => inspect(r.id, e.currentTarget)}
                              >
                                {r.site}
                              </button>
                            ) : config.editing && c.column.id === "status" ? (
                              <select
                                aria-label={"Status for " + r.id}
                                value={r.status}
                                onChange={(e) =>
                                  change(r.id, { status: e.target.value })
                                }
                              >
                                {statuses.map((s) => (
                                  <option key={s}>{s}</option>
                                ))}
                              </select>
                            ) : config.stepper && c.column.id === "coverage" ? (
                              <div className="ta-cell-stepper">
                                <button
                                  type="button"
                                  aria-label={"Decrease area for " + r.id}
                                  disabled={r.coverage <= 0}
                                  onClick={() =>
                                    change(r.id, {
                                      coverage: Math.max(0, r.coverage - 1),
                                    })
                                  }
                                >
                                  −
                                </button>
                                {config.editing ? (
                                  <ValueEditor
                                    scene={r}
                                    save={(n) => change(r.id, { coverage: n })}
                                  />
                                ) : (
                                  <span>{r.coverage}</span>
                                )}
                                <button
                                  type="button"
                                  aria-label={"Increase area for " + r.id}
                                  onClick={() =>
                                    change(r.id, { coverage: r.coverage + 1 })
                                  }
                                >
                                  +
                                </button>
                              </div>
                            ) : config.editing && c.column.id === "coverage" ? (
                              <ValueEditor
                                scene={r}
                                save={(n) => change(r.id, { coverage: n })}
                              />
                            ) : (
                              <t.FlexRender cell={c} />
                            );
                          return (
                            <td
                              key={c.id}
                              data-column-id={c.column.id}
                              style={
                                config.columns
                                  ? pinnedCellStyle(c.column)
                                  : undefined
                              }
                            >
                              {renderDataCell
                                ? renderDataCell(c.column.id, r, standard)
                                : standard}
                            </td>
                          );
                        })}
                        {config.cellActions && (
                          <td>
                            <RowCommands
                              commands={config.rowCommands}
                              record={r}
                              extra={renderCellActions}
                              inspect={(target) => inspect(r.id, target)}
                              duplicate={() => {
                                const clone = {
                                  ...r,
                                  id: newRecordId(data),
                                  site: r.site + " (copy)",
                                };
                                setData([...data, clone]);
                                setNotice(
                                  "Duplicated " +
                                    r.id +
                                    " as " +
                                    clone.id +
                                    ".",
                                );
                              }}
                            />
                          </td>
                        )}
                      </tr>
                    );
                  })}
                  {!rows.length && (
                    <tr>
                      <td className="ta-empty" colSpan={colSpan}>
                        {data.length ? (
                          <>
                            No matching records.{" "}
                            <button
                              type="button"
                              onClick={() => {
                                changeRules([]);
                                setQuery("");
                                setStatusFilter("");
                              }}
                            >
                              Clear filters
                            </button>
                          </>
                        ) : (
                          "No records yet."
                        )}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {config.selection && config.bulk && selected > 0 && (
              <SelectionCommands
                records={selectedRecords}
                matching={matches.length}
                outsideFilter={
                  selected -
                  matches.filter((r) => t.state.rowSelection[r.id]).length
                }
                onSelect={selectMatches}
                onClear={clearSelection}
                onCompare={() =>
                  openChart(
                    selectedRecords,
                    document.activeElement as HTMLElement,
                  )
                }
                onExport={
                  config.csv
                    ? () => {
                        saveTableCsv(selectedRecords, exportColumns);
                        setNotice(
                          "Exported " + selected + " selected records.",
                        );
                      }
                    : undefined
                }
                extra={renderSelectionActions}
                onChange={(field, value) => {
                  setData(
                    data.map((r) =>
                      t.state.rowSelection[r.id] ? { ...r, [field]: value } : r,
                    ),
                  );
                  setNotice(
                    "Updated " +
                      field +
                      " for " +
                      selected +
                      " selected records.",
                  );
                }}
              />
            )}
            {config.sidePeek && detail && (
              <SidePeek
                row={detail}
                previous={
                  inspectedIndex > 0
                    ? () => stepTo(inspectedIndex - 1)
                    : undefined
                }
                next={
                  inspectedIndex >= 0 &&
                  inspectedIndex < navigationRecords.length - 1
                    ? () => stepTo(inspectedIndex + 1)
                    : undefined
                }
                linkKey={peekQueryKey}
                close={dismiss}
                onEdit={config.editing ? () => setEditPeek(true) : undefined}
              />
            )}
          </div>
          {config.totals && (
            <div className="ta-totals">
              <b>Filtered totals</b>
              <span>{matches.length} records</span>
              <span>
                Area{" "}
                {matches.reduce((n, r) => n + r.coverage, 0).toLocaleString()}{" "}
                km²
              </span>
              <span>
                Mean cloud{" "}
                {matches.length
                  ? (
                      matches.reduce((n, r) => n + r.cloud, 0) / matches.length
                    ).toFixed(1) + "%"
                  : "—"}
              </span>
            </div>
          )}
          <div className="ta-foot">
            <span>
              {matches.length} of {data.length} records
              {config.selection && !config.bulk && selected > 0 && (
                <>
                  {" "}
                  · {selected} selected{" "}
                  <button type="button" onClick={clearSelection}>
                    Clear
                  </button>
                </>
              )}
            </span>
            <span role="status">{notice}</span>
            {config.paging && (
              <div>
                <button
                  type="button"
                  disabled={!t.getCanPreviousPage()}
                  onClick={() => t.previousPage()}
                >
                  Previous
                </button>
                <span>
                  Page {count ? page.pageIndex + 1 : 0} / {count}
                </span>
                <button
                  type="button"
                  disabled={!t.getCanNextPage()}
                  onClick={() => t.nextPage()}
                >
                  Next
                </button>
              </div>
            )}
          </div>
          {chartRecords.length > 0 && (
            <RecordChartDialog
              records={chartRecords}
              close={closeChart}
              renderChart={renderChart}
            />
          )}
          {detail && (!config.sidePeek || editPeek) && (
            <RecordDialog
              key={detail.id}
              record={detail}
              editable={config.editing}
              close={config.sidePeek ? () => setEditPeek(false) : dismiss}
              save={(changes) => change(detail.id, changes)}
            />
          )}
        </>
      )}
    </div>
  );
}


const tableCSS = "/* Generated by @gui3/tokens. Edit tokens/*.dtcg.json and run npm run build. */\n\n.gui3-root {\n  color-scheme: light;\n  --_g-editor-bg: #ffffff;\n  --_g-editor-fg: #1f2328;\n  --_g-sidebar-bg: #f6f8fa;\n  --_g-sidebar-fg: #1f2328;\n  --_g-activity-bg: #ffffff;\n  --_g-activity-fg: #1f2328;\n  --_g-activity-inactive-fg: #656d76;\n  --_g-activity-active-border: #0969da;\n  --_g-status-bg: #ffffff;\n  --_g-status-fg: #656d76;\n  --_g-status-focus-ring: #0969da;\n  --_g-tab-active-bg: #ffffff;\n  --_g-tab-active-fg: #1f2328;\n  --_g-tab-inactive-bg: #f6f8fa;\n  --_g-tab-inactive-fg: #656d76;\n  --_g-title-bg: #ffffff;\n  --_g-title-fg: #656d76;\n  --_g-border: #d0d7de;\n  --_g-muted-fg: #656d76;\n  --_g-hover-bg: #f4f6f8;\n  --_g-hover-fg: #1f2328;\n  --_g-selection-bg: #eff1f3;\n  --_g-selection-fg: #1f2328;\n  --_g-selection-inactive-bg: #eff1f3;\n  --_g-selection-inactive-fg: #1f2328;\n  --_g-focus-ring: #0969da;\n  --_g-input-bg: #ffffff;\n  --_g-input-fg: #1f2328;\n  --_g-input-border: #8b9095;\n  --_g-button-bg: #1f883d;\n  --_g-button-fg: #ffffff;\n  --_g-button-hover-bg: #1a7f37;\n  --_g-link-fg: #0969da;\n  --_g-widget-bg: #ffffff;\n  --_g-widget-fg: #1f2328;\n  --_g-widget-border: #d0d7de;\n  --_g-shadow-color: #00000029;\n  --_g-error-fg: #cf222e;\n  --_g-warning-fg: #966400;\n  --_g-info-fg: #0969da;\n  --_g-badge-bg: #0969da;\n  --_g-badge-fg: #ffffff;\n  --_g-success-fg: #1a7f37;\n  --_g-disabled-fg: #b0b0b0;\n  --_g-syntax-keyword-fg: #cf222e;\n  --_g-syntax-string-fg: #0a3069;\n  --_g-syntax-comment-fg: #6e7781;\n  --gui3-activity-bar-width: 48px;\n  --gui3-activity-item-size: 48px;\n  --gui3-activity-icon-size: 24px;\n  --gui3-tab-height: 35px;\n  --gui3-activity-indicator-width: 2px;\n  --gui3-sidebar-width: 320px;\n  --gui3-sidebar-min-width: 170px;\n  --gui3-view-title-height: 35px;\n  --gui3-pane-header-height: 22px;\n  --gui3-status-bar-height: 22px;\n  --gui3-title-bar-height: 35px;\n  --gui3-data-line-height: 24px;\n  --gui3-indent-size: 8px;\n  --gui3-border-width: 1px;\n  --gui3-focus-width: 2px;\n  --gui3-radius-control: 3px;\n  --gui3-radius-widget: 5px;\n  --gui3-popover-header-shift: 0px;\n  --gui3-inspector-width: 280px;\n  --gui3-splitter-hit-size: 6px;\n  --gui3-space-1: 2px;\n  --gui3-space-2: 4px;\n  --gui3-space-3: 6px;\n  --gui3-space-4: 8px;\n  --gui3-space-5: 12px;\n  --gui3-space-6: 16px;\n  --gui3-space-8: 24px;\n  --gui3-icon-size: 16px;\n  --gui3-icon-compact-size: 12px;\n  --gui3-icon-status-size: 14px;\n  --gui3-font-size: var(--vscode-font-size, 13px);\n  --gui3-font-size-small: var(--vscode-fontSize-label1, 12px);\n  --gui3-font-size-status: var(--vscode-fontSize-label1, 12px);\n  --gui3-line-height: 18px;\n  --gui3-font-ui: var(--vscode-font-family, Inter, \"Segoe UI\", Arial, sans-serif);\n  --gui3-font-mono: var(--vscode-editor-font-family, SFMono-Regular, Consolas, \"Liberation Mono\", monospace);\n  --gui3-font-icon: AtlasCustomIcons, codicon;\n  --gui3-row-height: 22px;\n  --gui3-table-row-height: 32px;\n  --gui3-control-height: 28px;\n  --gui3-action-target-size: 24px;\n  --gui3-toolbar-height: 40px;\n  --gui3-table-header-height: 28px;\n  --gui3-motion-fast: 80ms;\n  --gui3-motion-enter: 120ms;\n  --gui3-motion-exit: 80ms;\n  --gui3-z-content: 0;\n  --gui3-z-sticky: 1;\n  --gui3-z-popover: 10;\n  --gui3-z-dialog: 20;\n  --gui3-z-tooltip: 30;\n  --gui3-elevation-popover: 0px 2px 8px 0px var(--gui3-shadow-color);\n  --gui3-elevation-dialog: 0px 8px 24px 0px var(--gui3-shadow-color);\n  --gui3-editor-bg: var(--vscode-editor-background, var(--_g-editor-bg));\n  --gui3-editor-fg: var(--vscode-editor-foreground, var(--_g-editor-fg));\n  --gui3-sidebar-bg: var(--vscode-sideBar-background, var(--_g-sidebar-bg));\n  --gui3-sidebar-fg: var(--vscode-sideBar-foreground, var(--vscode-foreground, var(--_g-sidebar-fg)));\n  --gui3-activity-bg: var(--vscode-activityBar-background, var(--_g-activity-bg));\n  --gui3-activity-fg: var(--vscode-activityBar-foreground, var(--_g-activity-fg));\n  --gui3-activity-inactive-fg: var(--vscode-activityBar-inactiveForeground, var(--_g-activity-inactive-fg));\n  --gui3-activity-active-border: var(--vscode-activityBar-activeBorder, var(--_g-activity-active-border));\n  --gui3-status-bg: var(--vscode-statusBar-background, var(--_g-status-bg));\n  --gui3-status-fg: var(--vscode-statusBar-foreground, var(--_g-status-fg));\n  --gui3-status-focus-ring: var(--vscode-statusBar-focusBorder, var(--vscode-focusBorder, var(--_g-status-focus-ring)));\n  --gui3-tab-active-bg: var(--vscode-tab-activeBackground, var(--_g-tab-active-bg));\n  --gui3-tab-active-fg: var(--vscode-tab-activeForeground, var(--_g-tab-active-fg));\n  --gui3-tab-inactive-bg: var(--vscode-tab-inactiveBackground, var(--_g-tab-inactive-bg));\n  --gui3-tab-inactive-fg: var(--vscode-tab-inactiveForeground, var(--_g-tab-inactive-fg));\n  --gui3-title-bg: var(--vscode-titleBar-activeBackground, var(--_g-title-bg));\n  --gui3-title-fg: var(--vscode-titleBar-activeForeground, var(--_g-title-fg));\n  --gui3-border: var(--vscode-contrastBorder, var(--vscode-panel-border, var(--_g-border)));\n  --gui3-muted-fg: var(--vscode-descriptionForeground, var(--_g-muted-fg));\n  --gui3-hover-bg: var(--vscode-list-hoverBackground, var(--_g-hover-bg));\n  --gui3-hover-fg: var(--vscode-list-hoverForeground, var(--vscode-foreground, var(--_g-hover-fg)));\n  --gui3-selection-bg: var(--vscode-list-activeSelectionBackground, var(--_g-selection-bg));\n  --gui3-selection-fg: var(--vscode-list-activeSelectionForeground, var(--_g-selection-fg));\n  --gui3-selection-inactive-bg: var(--vscode-list-inactiveSelectionBackground, var(--_g-selection-inactive-bg));\n  --gui3-selection-inactive-fg: var(--vscode-list-inactiveSelectionForeground, var(--vscode-foreground, var(--_g-selection-inactive-fg)));\n  --gui3-focus-ring: var(--vscode-focusBorder, var(--_g-focus-ring));\n  --gui3-input-bg: var(--vscode-input-background, var(--_g-input-bg));\n  --gui3-input-fg: var(--vscode-input-foreground, var(--_g-input-fg));\n  --gui3-input-border: var(--vscode-contrastBorder, var(--vscode-input-border, var(--_g-input-border)));\n  --gui3-button-bg: var(--vscode-button-background, var(--_g-button-bg));\n  --gui3-button-fg: var(--vscode-button-foreground, var(--_g-button-fg));\n  --gui3-button-hover-bg: var(--vscode-button-hoverBackground, var(--_g-button-hover-bg));\n  --gui3-link-fg: var(--vscode-textLink-foreground, var(--_g-link-fg));\n  --gui3-widget-bg: var(--vscode-editorWidget-background, var(--_g-widget-bg));\n  --gui3-widget-fg: var(--vscode-editorWidget-foreground, var(--vscode-foreground, var(--_g-widget-fg)));\n  --gui3-widget-border: var(--vscode-contrastBorder, var(--vscode-widget-border, var(--_g-widget-border)));\n  --gui3-shadow-color: var(--vscode-widget-shadow, var(--_g-shadow-color));\n  --gui3-error-fg: var(--vscode-errorForeground, var(--_g-error-fg));\n  --gui3-warning-fg: var(--vscode-list-warningForeground, var(--_g-warning-fg));\n  --gui3-info-fg: var(--vscode-notificationsInfoIcon-foreground, var(--_g-info-fg));\n  --gui3-badge-bg: var(--vscode-badge-background, var(--_g-badge-bg));\n  --gui3-badge-fg: var(--vscode-badge-foreground, var(--_g-badge-fg));\n  --gui3-success-fg: var(--vscode-testing-iconPassed, var(--vscode-gitDecoration-addedResourceForeground, var(--_g-success-fg)));\n  --gui3-disabled-fg: var(--vscode-disabledForeground, var(--_g-disabled-fg));\n  --gui3-syntax-keyword-fg: var(--vscode-symbolIcon-keywordForeground, var(--vscode-editor-foreground, var(--_g-syntax-keyword-fg)));\n  --gui3-syntax-string-fg: var(--vscode-symbolIcon-stringForeground, var(--vscode-editor-foreground, var(--_g-syntax-string-fg)));\n  --gui3-syntax-comment-fg: var(--vscode-descriptionForeground, var(--vscode-editor-foreground, var(--_g-syntax-comment-fg)));\n}\n\n@media (prefers-color-scheme: dark) {\n\n.gui3-root[data-gui3-theme=\"auto\"] {\n  color-scheme: dark;\n  --_g-editor-bg: #282c34;\n  --_g-editor-fg: #abb2bf;\n  --_g-sidebar-bg: #21252b;\n  --_g-sidebar-fg: #abb2bf;\n  --_g-activity-bg: #282c34;\n  --_g-activity-fg: #d7dae0;\n  --_g-activity-inactive-fg: #71757c;\n  --_g-activity-active-border: #d7dae0;\n  --_g-status-bg: #21252b;\n  --_g-status-fg: #9da5b4;\n  --_g-status-focus-ring: #9da5b4;\n  --_g-tab-active-bg: #282c34;\n  --_g-tab-active-fg: #dcdcdc;\n  --_g-tab-inactive-bg: #21252b;\n  --_g-tab-inactive-fg: #898b8e;\n  --_g-title-bg: #282c34;\n  --_g-title-fg: #9da5b4;\n  --_g-border: #3e4452;\n  --_g-muted-fg: #abb2bf;\n  --_g-hover-bg: #2c313a;\n  --_g-hover-fg: #abb2bf;\n  --_g-selection-bg: #2c313a;\n  --_g-selection-fg: #d7dae0;\n  --_g-selection-inactive-bg: #323842;\n  --_g-selection-inactive-fg: #d7dae0;\n  --_g-focus-ring: #61afef;\n  --_g-input-bg: #1d1f23;\n  --_g-input-fg: #abb2bf;\n  --_g-input-border: #737578;\n  --_g-button-bg: #404754;\n  --_g-button-fg: #ffffff;\n  --_g-button-hover-bg: #4d5565;\n  --_g-link-fg: #61afef;\n  --_g-widget-bg: #21252b;\n  --_g-widget-fg: #cccccc;\n  --_g-widget-border: #181a1f;\n  --_g-shadow-color: #0000005c;\n  --_g-error-fg: #f48771;\n  --_g-warning-fg: #d19a66;\n  --_g-info-fg: #61afef;\n  --_g-badge-bg: #282c34;\n  --_g-badge-fg: #d7dae0;\n  --_g-success-fg: #8cc265;\n  --_g-disabled-fg: #7a7c80;\n  --_g-syntax-keyword-fg: #c678dd;\n  --_g-syntax-string-fg: #98c379;\n  --_g-syntax-comment-fg: #8f939c;\n}\n\n}\n\n:where(.vscode-light, .vs) .gui3-root[data-gui3-theme=\"auto\"],\n.gui3-root[data-gui3-theme=\"auto\"]:where(.vscode-light, .vs) {\n  color-scheme: light;\n  --_g-editor-bg: #ffffff;\n  --_g-editor-fg: #1f2328;\n  --_g-sidebar-bg: #f6f8fa;\n  --_g-sidebar-fg: #1f2328;\n  --_g-activity-bg: #ffffff;\n  --_g-activity-fg: #1f2328;\n  --_g-activity-inactive-fg: #656d76;\n  --_g-activity-active-border: #0969da;\n  --_g-status-bg: #ffffff;\n  --_g-status-fg: #656d76;\n  --_g-status-focus-ring: #0969da;\n  --_g-tab-active-bg: #ffffff;\n  --_g-tab-active-fg: #1f2328;\n  --_g-tab-inactive-bg: #f6f8fa;\n  --_g-tab-inactive-fg: #656d76;\n  --_g-title-bg: #ffffff;\n  --_g-title-fg: #656d76;\n  --_g-border: #d0d7de;\n  --_g-muted-fg: #656d76;\n  --_g-hover-bg: #f4f6f8;\n  --_g-hover-fg: #1f2328;\n  --_g-selection-bg: #eff1f3;\n  --_g-selection-fg: #1f2328;\n  --_g-selection-inactive-bg: #eff1f3;\n  --_g-selection-inactive-fg: #1f2328;\n  --_g-focus-ring: #0969da;\n  --_g-input-bg: #ffffff;\n  --_g-input-fg: #1f2328;\n  --_g-input-border: #8b9095;\n  --_g-button-bg: #1f883d;\n  --_g-button-fg: #ffffff;\n  --_g-button-hover-bg: #1a7f37;\n  --_g-link-fg: #0969da;\n  --_g-widget-bg: #ffffff;\n  --_g-widget-fg: #1f2328;\n  --_g-widget-border: #d0d7de;\n  --_g-shadow-color: #00000029;\n  --_g-error-fg: #cf222e;\n  --_g-warning-fg: #966400;\n  --_g-info-fg: #0969da;\n  --_g-badge-bg: #0969da;\n  --_g-badge-fg: #ffffff;\n  --_g-success-fg: #1a7f37;\n  --_g-disabled-fg: #b0b0b0;\n  --_g-syntax-keyword-fg: #cf222e;\n  --_g-syntax-string-fg: #0a3069;\n  --_g-syntax-comment-fg: #6e7781;\n}\n\n.gui3-root[data-gui3-theme=\"dark\"],\n:where(.vscode-dark, .vs-dark) .gui3-root:is(:not([data-gui3-theme]), [data-gui3-theme=\"auto\"]),\n.gui3-root:is(:not([data-gui3-theme]), [data-gui3-theme=\"auto\"]):where(.vscode-dark, .vs-dark) {\n  color-scheme: dark;\n  --_g-editor-bg: #282c34;\n  --_g-editor-fg: #abb2bf;\n  --_g-sidebar-bg: #21252b;\n  --_g-sidebar-fg: #abb2bf;\n  --_g-activity-bg: #282c34;\n  --_g-activity-fg: #d7dae0;\n  --_g-activity-inactive-fg: #71757c;\n  --_g-activity-active-border: #d7dae0;\n  --_g-status-bg: #21252b;\n  --_g-status-fg: #9da5b4;\n  --_g-status-focus-ring: #9da5b4;\n  --_g-tab-active-bg: #282c34;\n  --_g-tab-active-fg: #dcdcdc;\n  --_g-tab-inactive-bg: #21252b;\n  --_g-tab-inactive-fg: #898b8e;\n  --_g-title-bg: #282c34;\n  --_g-title-fg: #9da5b4;\n  --_g-border: #3e4452;\n  --_g-muted-fg: #abb2bf;\n  --_g-hover-bg: #2c313a;\n  --_g-hover-fg: #abb2bf;\n  --_g-selection-bg: #2c313a;\n  --_g-selection-fg: #d7dae0;\n  --_g-selection-inactive-bg: #323842;\n  --_g-selection-inactive-fg: #d7dae0;\n  --_g-focus-ring: #61afef;\n  --_g-input-bg: #1d1f23;\n  --_g-input-fg: #abb2bf;\n  --_g-input-border: #737578;\n  --_g-button-bg: #404754;\n  --_g-button-fg: #ffffff;\n  --_g-button-hover-bg: #4d5565;\n  --_g-link-fg: #61afef;\n  --_g-widget-bg: #21252b;\n  --_g-widget-fg: #cccccc;\n  --_g-widget-border: #181a1f;\n  --_g-shadow-color: #0000005c;\n  --_g-error-fg: #f48771;\n  --_g-warning-fg: #d19a66;\n  --_g-info-fg: #61afef;\n  --_g-badge-bg: #282c34;\n  --_g-badge-fg: #d7dae0;\n  --_g-success-fg: #8cc265;\n  --_g-disabled-fg: #7a7c80;\n  --_g-syntax-keyword-fg: #c678dd;\n  --_g-syntax-string-fg: #98c379;\n  --_g-syntax-comment-fg: #8f939c;\n}\n\n.gui3-root[data-gui3-theme=\"hc-dark\"],\n:where(.vscode-high-contrast, .hc-black) .gui3-root:is(:not([data-gui3-theme]), [data-gui3-theme=\"auto\"]),\n.gui3-root:is(:not([data-gui3-theme]), [data-gui3-theme=\"auto\"]):where(.vscode-high-contrast, .hc-black) {\n  color-scheme: dark;\n  --_g-editor-bg: #000000;\n  --_g-editor-fg: #ffffff;\n  --_g-sidebar-bg: #000000;\n  --_g-sidebar-fg: #ffffff;\n  --_g-activity-bg: #000000;\n  --_g-activity-fg: #ffffff;\n  --_g-activity-inactive-fg: #e0e0e0;\n  --_g-activity-active-border: #fce100;\n  --_g-status-bg: #000000;\n  --_g-status-fg: #ffffff;\n  --_g-status-focus-ring: #fce100;\n  --_g-tab-active-bg: #000000;\n  --_g-tab-active-fg: #ffffff;\n  --_g-tab-inactive-bg: #000000;\n  --_g-tab-inactive-fg: #e0e0e0;\n  --_g-title-bg: #000000;\n  --_g-title-fg: #ffffff;\n  --_g-border: #ffffff;\n  --_g-muted-fg: #e0e0e0;\n  --_g-hover-bg: #171717;\n  --_g-hover-fg: #ffffff;\n  --_g-selection-bg: #ffffff;\n  --_g-selection-fg: #000000;\n  --_g-selection-inactive-bg: #262626;\n  --_g-selection-inactive-fg: #ffffff;\n  --_g-focus-ring: #fce100;\n  --_g-input-bg: #000000;\n  --_g-input-fg: #ffffff;\n  --_g-input-border: #ffffff;\n  --_g-button-bg: #ffffff;\n  --_g-button-fg: #000000;\n  --_g-button-hover-bg: #e6e6e6;\n  --_g-link-fg: #6fcfff;\n  --_g-widget-bg: #000000;\n  --_g-widget-fg: #ffffff;\n  --_g-widget-border: #ffffff;\n  --_g-shadow-color: #00000000;\n  --_g-error-fg: #ff9d9d;\n  --_g-warning-fg: #ffe15e;\n  --_g-info-fg: #6fcfff;\n  --_g-badge-bg: #ffffff;\n  --_g-badge-fg: #000000;\n  --_g-success-fg: #82f79d;\n  --_g-disabled-fg: #a5a5a5;\n  --_g-syntax-keyword-fg: #d8adff;\n  --_g-syntax-string-fg: #9cf0b4;\n  --_g-syntax-comment-fg: #c2c2c2;\n}\n\n.gui3-root[data-gui3-theme=\"hc-light\"],\n:where(.vscode-high-contrast-light, .hc-light) .gui3-root:is(:not([data-gui3-theme]), [data-gui3-theme=\"auto\"]),\n.gui3-root:is(:not([data-gui3-theme]), [data-gui3-theme=\"auto\"]):where(.vscode-high-contrast-light, .hc-light) {\n  color-scheme: light;\n  --_g-editor-bg: #ffffff;\n  --_g-editor-fg: #000000;\n  --_g-sidebar-bg: #ffffff;\n  --_g-sidebar-fg: #000000;\n  --_g-activity-bg: #ffffff;\n  --_g-activity-fg: #000000;\n  --_g-activity-inactive-fg: #333333;\n  --_g-activity-active-border: #0000aa;\n  --_g-status-bg: #ffffff;\n  --_g-status-fg: #000000;\n  --_g-status-focus-ring: #0000aa;\n  --_g-tab-active-bg: #ffffff;\n  --_g-tab-active-fg: #000000;\n  --_g-tab-inactive-bg: #ffffff;\n  --_g-tab-inactive-fg: #333333;\n  --_g-title-bg: #ffffff;\n  --_g-title-fg: #000000;\n  --_g-border: #000000;\n  --_g-muted-fg: #333333;\n  --_g-hover-bg: #eeeeee;\n  --_g-hover-fg: #000000;\n  --_g-selection-bg: #102d7b;\n  --_g-selection-fg: #ffffff;\n  --_g-selection-inactive-bg: #dddddd;\n  --_g-selection-inactive-fg: #000000;\n  --_g-focus-ring: #0000aa;\n  --_g-input-bg: #ffffff;\n  --_g-input-fg: #000000;\n  --_g-input-border: #000000;\n  --_g-button-bg: #102d7b;\n  --_g-button-fg: #ffffff;\n  --_g-button-hover-bg: #001f66;\n  --_g-link-fg: #0000aa;\n  --_g-widget-bg: #ffffff;\n  --_g-widget-fg: #000000;\n  --_g-widget-border: #000000;\n  --_g-shadow-color: #00000000;\n  --_g-error-fg: #8b0000;\n  --_g-warning-fg: #584100;\n  --_g-info-fg: #002080;\n  --_g-badge-bg: #000000;\n  --_g-badge-fg: #ffffff;\n  --_g-success-fg: #075700;\n  --_g-disabled-fg: #767676;\n  --_g-syntax-keyword-fg: #5f157f;\n  --_g-syntax-string-fg: #145c21;\n  --_g-syntax-comment-fg: #535353;\n}\n\n.gui3-root[data-gui3-density=\"comfortable\"] {\n  --gui3-row-height: 32px;\n  --gui3-table-row-height: 36px;\n  --gui3-control-height: 32px;\n  --gui3-action-target-size: 32px;\n  --gui3-toolbar-height: 44px;\n  --gui3-table-header-height: 36px;\n}\n\n.gui3-root[data-gui3-density=\"touch\"] {\n  --gui3-row-height: 44px;\n  --gui3-table-row-height: 44px;\n  --gui3-control-height: 44px;\n  --gui3-action-target-size: 44px;\n  --gui3-toolbar-height: 52px;\n  --gui3-table-header-height: 44px;\n}\n\n.gui3-root[data-gui3-chrome=\"compact\"] {\n  --gui3-activity-bar-width: 36px;\n  --gui3-activity-item-size: 28px;\n  --gui3-activity-icon-size: 16px;\n}\n\n.gui3-root[data-gui3-tabs=\"compact\"] {\n  --gui3-tab-height: 22px;\n}\n\n@media (prefers-reduced-motion: reduce) {\n\n.gui3-root {\n  --gui3-motion-fast: 0ms;\n  --gui3-motion-enter: 0ms;\n  --gui3-motion-exit: 0ms;\n}\n\n}\n\n@media (forced-colors: active) {\n\n.gui3-root.gui3-root {\n  --gui3-editor-bg: Canvas;\n  --gui3-editor-fg: CanvasText;\n  --gui3-sidebar-bg: Canvas;\n  --gui3-sidebar-fg: CanvasText;\n  --gui3-activity-bg: Canvas;\n  --gui3-activity-fg: CanvasText;\n  --gui3-activity-inactive-fg: CanvasText;\n  --gui3-activity-active-border: Highlight;\n  --gui3-status-bg: Canvas;\n  --gui3-status-fg: CanvasText;\n  --gui3-status-focus-ring: Highlight;\n  --gui3-tab-active-bg: Canvas;\n  --gui3-tab-active-fg: CanvasText;\n  --gui3-tab-inactive-bg: Canvas;\n  --gui3-tab-inactive-fg: CanvasText;\n  --gui3-title-bg: Canvas;\n  --gui3-title-fg: CanvasText;\n  --gui3-border: CanvasText;\n  --gui3-muted-fg: CanvasText;\n  --gui3-hover-bg: Canvas;\n  --gui3-hover-fg: CanvasText;\n  --gui3-selection-bg: Highlight;\n  --gui3-selection-fg: HighlightText;\n  --gui3-selection-inactive-bg: Canvas;\n  --gui3-selection-inactive-fg: CanvasText;\n  --gui3-focus-ring: Highlight;\n  --gui3-input-bg: Field;\n  --gui3-input-fg: FieldText;\n  --gui3-input-border: ButtonBorder;\n  --gui3-button-bg: ButtonFace;\n  --gui3-button-fg: ButtonText;\n  --gui3-button-hover-bg: ButtonFace;\n  --gui3-link-fg: LinkText;\n  --gui3-widget-bg: Canvas;\n  --gui3-widget-fg: CanvasText;\n  --gui3-widget-border: CanvasText;\n  --gui3-shadow-color: Canvas;\n  --gui3-error-fg: CanvasText;\n  --gui3-warning-fg: CanvasText;\n  --gui3-info-fg: CanvasText;\n  --gui3-badge-bg: Highlight;\n  --gui3-badge-fg: HighlightText;\n  --gui3-success-fg: CanvasText;\n  --gui3-disabled-fg: GrayText;\n  --gui3-syntax-keyword-fg: CanvasText;\n  --gui3-syntax-string-fg: CanvasText;\n  --gui3-syntax-comment-fg: CanvasText;\n}\n\n}\n\n.ta-example {\n  --ta-bg-base: #ffffff;\n  --ta-fg-base: #333333;\n  --ta-hd-base: #f3f3f3;\n  --ta-bd-base: #d4d4d4;\n  --ta-hl-base: #e8e8e8;\n  --ta-dim-base: #616161;\n  --ta-fc-base: #007acc;\n  --ta-sel-base: #cce8ff;\n  --ta-paper: var(--vscode-editor-background, var(--ta-bg-base));\n  --ta-ink: var(--vscode-foreground, var(--ta-fg-base));\n  --ta-dim: var(--vscode-descriptionForeground, var(--ta-dim-base));\n  --ta-line: var(\n    --vscode-tree-tableColumnsBorder,\n    var(--vscode-panel-border, var(--ta-bd-base))\n  );\n  --ta-head: var(--vscode-sideBar-background, var(--ta-hd-base));\n  --ta-accent: var(--vscode-focusBorder, var(--ta-fc-base));\n  --ta-tint: var(--vscode-list-hoverBackground, var(--ta-hl-base));\n  --ta-selection: var(\n    --vscode-list-inactiveSelectionBackground,\n    var(--ta-sel-base)\n  );\n  --ta-pad: 5px;\n  --ta-size: 13px;\n  color: var(--ta-ink);\n  background: var(--ta-paper);\n  font: var(--ta-size)/1.4\n    var(--vscode-font-family, \"Segoe UI\", system-ui, sans-serif);\n  font-variant-numeric: tabular-nums;\n  position: relative;\n  min-width: 0;\n  color-scheme: light;\n}\n.ta-example * {\n  box-sizing: border-box;\n}\n.ta-example[data-density=\"compact\"] {\n  --ta-pad: 2px;\n  --ta-size: 12px;\n}\n.ta-example[data-density=\"comfort\"] {\n  --ta-pad: 9px;\n  --ta-size: 14px;\n}\n.ta-example table {\n  width: 100%;\n  border-spacing: 0;\n  text-align: left;\n  font: inherit;\n  background: var(--ta-paper);\n  color: var(--ta-ink);\n}\n.ta-example th,\n.ta-example td {\n  padding: var(--ta-pad) 12px;\n  border-bottom: 1px solid var(--ta-line);\n  white-space: nowrap;\n  text-align: left;\n  vertical-align: middle;\n}\n.ta-example[data-wrap=\"true\"] :is(td, th) {\n  white-space: normal;\n  overflow-wrap: anywhere;\n}\n.ta-example th {\n  font-weight: 600;\n}\n.ta-example thead th {\n  background: var(--ta-head);\n  color: var(--ta-dim);\n  font-size: 0.88em;\n  position: sticky;\n  top: 0;\n  z-index: 1;\n}\n.ta-example tbody tr:hover,\n.ta-example tr[data-picked=\"true\"] {\n  background: var(--ta-tint);\n}\n.ta-example :is(button, input, select) {\n  font: inherit;\n  color: inherit;\n}\n.ta-example button,\n.ta-example select,\n.ta-example input:not([type=\"checkbox\"], [type=\"range\"]) {\n  background: var(--ta-paper);\n  border: 1px solid var(--ta-line);\n  border-radius: 2px;\n  padding: 5px 9px;\n}\n.ta-example button {\n  cursor: pointer;\n}\n.ta-example button:hover:not(:disabled) {\n  color: var(--ta-accent);\n  border-color: var(--ta-accent);\n}\n.ta-example button:disabled {\n  opacity: 0.42;\n  cursor: default;\n}\n.ta-example :focus-visible {\n  outline: 2px solid var(--ta-accent);\n  outline-offset: 1px;\n}\n.ta-example input[type=\"checkbox\"],\n.ta-example input[type=\"range\"] {\n  accent-color: var(--ta-accent);\n}\n.ta-example button[aria-pressed=\"true\"],\n.ta-example td[aria-selected=\"true\"] {\n  background: var(--ta-tint);\n  color: var(--ta-accent);\n  box-shadow: inset 0 0 0 1px var(--ta-accent);\n}\n.ta-example .ta-heading,\n.ta-example .ta-link {\n  border: 0;\n  background: transparent;\n  padding: 0;\n  text-align: left;\n  color: inherit;\n  font-weight: inherit;\n}\n.ta-heading span,\n.ta-editmark {\n  color: var(--ta-dim);\n  opacity: 0.65;\n  margin-left: 5px;\n}\n.ta-site {\n  display: grid;\n  gap: 1px;\n}\n.ta-site b {\n  font-weight: 560;\n}\n.ta-example small,\n.ta-example em {\n  color: var(--ta-dim);\n  font-size: 0.82em;\n  font-style: normal;\n}\n.ta-site small {\n  font: 11px/1.3 var(--vscode-editor-font-family, Consolas, monospace);\n  letter-spacing: 0.035em;\n}\n.ta-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  padding: 2px 7px;\n  font-size: 0.86em;\n  font-weight: 600;\n  border-radius: 2px;\n  border: 0;\n  color: var(--ta-ink);\n  background: transparent;\n}\n.ta-pill i {\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  background: currentColor;\n}\n.ta-pill.ready i {\n  background: var(--vscode-testing-iconPassed, #388a34);\n}\n.ta-pill.review i {\n  background: var(--vscode-editorWarning-foreground, #b58000);\n}\n.ta-pill.queued i {\n  background: var(--vscode-descriptionForeground, var(--ta-dim));\n}\n.ta-meter {\n  display: inline-block;\n  position: relative;\n  min-width: 50px;\n  text-align: right;\n  padding-bottom: 4px;\n}\n.ta-meter i {\n  height: 2px;\n  background: var(--ta-accent);\n  position: absolute;\n  bottom: 0;\n  left: 0;\n}\n.ta-scroll {\n  overflow: auto;\n  max-height: 420px;\n  min-width: 0;\n  scrollbar-width: thin;\n}\n.ta-tools,\n.ta-foot,\n.ta-banner,\n.ta-range {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n  padding: 10px 12px;\n  background: var(--ta-paper);\n  border-bottom: 1px solid var(--ta-line);\n}\n.ta-tools span,\n.ta-foot {\n  color: var(--ta-dim);\n  font-size: 0.91em;\n}\n.ta-tools label,\n.ta-range label {\n  display: inline-flex;\n  gap: 6px;\n  align-items: center;\n}\n.ta-tools input:not([type=\"checkbox\"]) {\n  max-width: 200px;\n}\n.ta-foot {\n  justify-content: space-between;\n  border: 0;\n  border-top: 1px solid var(--ta-line);\n}\n.ta-foot > div {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n}\n.ta-banner,\n.ta-group,\n.ta-example tfoot {\n  background: var(--ta-tint);\n  color: var(--ta-ink);\n}\n.ta-example .ta-group > td,\n.ta-example .ta-group > th {\n  font-weight: 600;\n}\n.ta-split {\n  display: flex;\n  align-items: stretch;\n  min-width: 0;\n}\n.ta-split > .ta-scroll {\n  flex: 1;\n}\n.ta-inspector {\n  flex: 0 0 min(225px, 45%);\n  border-left: 1px solid var(--ta-line);\n  padding: 13px;\n  overflow: auto;\n}\n.ta-inspector > small {\n  display: block;\n  margin-top: 18px;\n}\n.ta-inspector h3 {\n  margin: 4px 0 12px;\n}\n.ta-inspector dl > div {\n  display: flex;\n  justify-content: space-between;\n  gap: 6px;\n  padding: 6px 0;\n  border-bottom: 1px solid var(--ta-line);\n}\n.ta-inspector dt {\n  text-transform: capitalize;\n  color: var(--ta-dim);\n}\n.ta-inspector dd {\n  margin: 0;\n}\n.ta-empty {\n  padding: 34px 16px;\n  text-align: center;\n}\n.ta-example .ta-handle {\n  position: absolute;\n  right: 0;\n  top: 0;\n  bottom: 0;\n  width: 7px;\n  border-right: 2px solid var(--ta-line);\n  cursor: col-resize;\n  touch-action: none;\n}\n.ta-example .ta-hist {\n  display: flex;\n  align-items: flex-end;\n  gap: 3px;\n  height: 30px;\n}\n.ta-example .ta-hist button {\n  padding: 0;\n  width: 14px;\n  background: var(--ta-accent);\n  border: 0;\n  border-radius: 2px 2px 0 0;\n}\n.ta-diff {\n  margin: 0;\n  background: var(--ta-head);\n  padding: 10px 32px;\n}\n.ta-diff ins {\n  color: var(--ta-accent);\n}\n.ta-dirty {\n  box-shadow: inset 3px 0 var(--vscode-editorWarning-foreground, #b58000);\n}\n.ta-example td form {\n  display: flex;\n  gap: 3px;\n  flex-wrap: wrap;\n}\n.ta-example td form input {\n  width: 82px;\n}\n.ta-example [role=\"alert\"] {\n  color: var(--vscode-errorForeground, #c72e0f);\n}\n.ta-example td[role=\"gridcell\"] {\n  user-select: none;\n}\n.ta-virtual {\n  height: 310px;\n  overflow: auto;\n  position: relative;\n}\n.ta-vhead {\n  position: sticky;\n  top: 0;\n  height: 32px;\n  z-index: 1;\n  background: var(--ta-head);\n}\n.ta-vhead > b,\n.ta-vcell {\n  position: absolute;\n  padding: 6px 10px;\n  border-right: 1px solid var(--ta-line);\n  border-bottom: 1px solid var(--ta-line);\n}\n.ta-vcell small {\n  display: block;\n}\n.ta-skeleton {\n  padding: 12px;\n}\n.ta-skeleton i {\n  display: block;\n  height: 21px;\n  margin: 12px 0;\n  background: var(--ta-head);\n  width: 86%;\n}\n@media (max-width: 640px) {\n  .ta-example td,\n  .ta-example th {\n    padding-left: 9px;\n    padding-right: 9px;\n  }\n  .ta-inspector {\n    position: absolute;\n    right: 0;\n    z-index: 3;\n    background: var(--ta-paper);\n    width: min(84%, 260px);\n    border: 1px solid var(--ta-line);\n    box-shadow: 0 4px 15px #0002;\n  }\n  .ta-tools {\n    gap: 5px;\n  }\n}\n.ta-order {\n  padding: 5px 12px;\n  color: var(--ta-dim);\n  font-size: 11px;\n  border-top: 1px solid var(--ta-line);\n}\n.ta-example .ta-row-action {\n  opacity: 0;\n  position: absolute;\n  right: 3px;\n  top: 50%;\n  transform: translateY(-50%);\n  padding: 0px 4px;\n  background: var(--ta-paper);\n}\n.ta-example tr:hover .ta-row-action,\n.ta-example .ta-row-action:focus-visible {\n  opacity: 1;\n}\n\n.ta-example[data-night=\"true\"],\n.vscode-dark .ta-example,\n.vscode-high-contrast .ta-example {\n  --ta-bg-base: #1e1e1e;\n  --ta-fg-base: #cccccc;\n  --ta-hd-base: #252526;\n  --ta-bd-base: #454545;\n  --ta-hl-base: #2a2d2e;\n  --ta-dim-base: #b1b1b1;\n  --ta-fc-base: #007fd4;\n  --ta-sel-base: #37373d;\n  color-scheme: dark;\n}\n.ta-example input:not([type=\"checkbox\"], [type=\"range\"]) {\n  background: var(--vscode-input-background, var(--ta-paper));\n  color: var(--vscode-input-foreground, var(--ta-ink));\n  border-color: var(--vscode-input-border, var(--ta-line));\n  border-radius: 2px;\n}\n.ta-example tr[data-picked=\"true\"],\n.ta-example td[aria-selected=\"true\"] {\n  background: var(--ta-selection);\n  color: var(--vscode-list-inactiveSelectionForeground, var(--ta-ink));\n}\n.ta-example :focus-visible {\n  outline: 1px solid var(--ta-accent);\n  outline-offset: -1px;\n}\n.ta-example[data-look=\"grid\"] :is(td, th),\n.ta-example[data-look=\"matrix\"] :is(th, td),\n.ta-example[data-look=\"audit\"] :is(th, td) {\n  border-inline-end: 1px solid var(--ta-line);\n}\n.ta-example[data-look=\"quiet\"] tbody :is(th, td) {\n  border-color: transparent;\n}\n.ta-example[data-look=\"totals\"] tfoot :is(th, td) {\n  border-top: 2px solid var(--ta-line);\n  font-weight: 650;\n}\n.ta-example[data-look=\"metrics\"] td:not(:first-child) {\n  text-align: end;\n  font-variant-numeric: tabular-nums;\n}\n.ta-example[data-look=\"stripe\"] tbody tr:nth-child(even) {\n  background: var(--vscode-tree-tableOddRowsBackground, var(--ta-head));\n}\n.ta-example:is([data-look=\"matrix\"], [data-look=\"log\"])\n  :is(th, td, .ta-vcell, .ta-vhead) {\n  font-family: var(--vscode-editor-font-family, Consolas, monospace);\n}\n.ta-example[data-look=\"log\"] tbody td {\n  padding-block: calc(var(--ta-pad) * 0.65);\n}\n.ta-example[data-look=\"queue\"] tbody :first-child:is(td, th) {\n  font-weight: 650;\n  border-inline-start: 2px solid var(--ta-line);\n}\n.ta-example[data-look=\"tree\"] tbody :first-child:is(th, td) {\n  border-inline-start: 1px solid\n    var(--vscode-tree-indentGuidesStroke, var(--ta-line));\n  padding-left: 18px;\n}\n.ta-example[data-look=\"audit\"] :first-child:is(th, td) {\n  background: var(--ta-head);\n  font-weight: 600;\n}\n.ta-example[data-look=\"register\"] thead th {\n  font-family: var(--vscode-editor-font-family, Consolas, monospace);\n  border-inline-end: 1px solid var(--ta-line);\n}\n@media (forced-colors: active) {\n  .ta-example :focus-visible,\n  .ta-example [aria-selected=\"true\"] {\n    outline: 2px solid Highlight;\n  }\n  .ta-pill i {\n    border: 2px solid CanvasText;\n  }\n}\n\n/* Feature builder and its exported React table */\n.ta-example .ta-number-edit {\n  width: 6.25em;\n}\n.ta-example .ta-inspect-row {\n  cursor: pointer;\n}\n.ta-example .ta-inspect-row:hover {\n  background: var(--ta-tint);\n}\n.ta-example .ta-column-chooser {\n  position: relative;\n}\n.ta-example .ta-column-chooser summary {\n  cursor: pointer;\n}\n.ta-example .ta-column-chooser > div {\n  position: absolute;\n  z-index: 2;\n  padding: 8px 12px;\n  background: var(--ta-paper);\n  border: 1px solid var(--ta-line);\n  min-width: 135px;\n}\n.ta-example .ta-column-chooser label {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  white-space: nowrap;\n}\n.ta-example .ta-record-dialog {\n  background: var(--vscode-editorWidget-background, var(--ta-paper));\n  color: var(--ta-ink);\n  border: 1px solid var(--ta-line);\n  width: min(420px, 92vw);\n  max-height: 85dvh;\n  overflow: auto;\n  padding: 0;\n  font: inherit;\n  box-shadow: 0 5px 24px #0004;\n}\n.ta-record-dialog::backdrop {\n  background: rgb(0 0 0 / 0.35);\n}\n.ta-record-dialog header,\n.ta-record-dialog footer {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 12px 16px;\n  background: var(--ta-head);\n}\n.ta-record-dialog header {\n  border-bottom: 1px solid var(--ta-line);\n}\n.ta-record-dialog h2 {\n  margin: 2px 0 0;\n  font: 600 18px/1.3 var(--vscode-font-family, \"Segoe UI\", sans-serif);\n}\n.ta-record-dialog form > dl {\n  margin: 14px 16px;\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 10px;\n}\n.ta-record-dialog dt,\n.ta-record-dialog small {\n  color: var(--ta-dim);\n}\n.ta-record-dialog dd {\n  margin: 0;\n}\n.ta-record-dialog fieldset {\n  margin: 12px 16px;\n  border: 1px solid var(--ta-line);\n  padding: 8px 10px;\n}\n.ta-record-dialog fieldset label {\n  display: grid;\n  grid-template-columns: 82px 1fr;\n  gap: 8px;\n  align-items: center;\n  margin: 5px 0;\n}\n.ta-record-dialog fieldset :is(input, select) {\n  min-width: 0;\n  width: 100%;\n}\n.ta-record-dialog footer {\n  justify-content: flex-end;\n  gap: 6px;\n  border-top: 1px solid var(--ta-line);\n}\n.ta-example .ta-confirm {\n  background: var(--vscode-button-background, #0e639c);\n  color: var(--vscode-button-foreground, white);\n}\n\n.ta-commandbar,\n.ta-totals,\n.ta-cell-commands,\n.ta-cell-stepper {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n}\n.ta-commandbar,\n.ta-totals {\n  flex-wrap: wrap;\n  padding: 6px 10px;\n  border-bottom: 1px solid var(--ta-line);\n  background: var(--ta-head);\n}\n.ta-commandbar strong,\n.ta-totals b {\n  margin-right: 6px;\n}\n.ta-totals {\n  gap: 15px;\n}\n.ta-example .ta-commandbar button,\n.ta-example .ta-cell-commands button {\n  font-size: inherit;\n  white-space: nowrap;\n  padding: 2px 6px;\n}\n.ta-example .ta-cell-stepper button {\n  padding: 0 4px;\n  min-width: 20px;\n  min-height: 21px;\n}\n.ta-example .ta-cell-stepper input {\n  width: 4.5em;\n}\n.ta-cell-stepper span {\n  min-width: 3ch;\n  text-align: right;\n}\n.ta-example .ta-bulk {\n  background: var(--ta-selection);\n  padding: 5px 10px;\n}\n.ta-example .ta-new-record {\n  padding: 7px 10px;\n}\n.ta-sticky-head thead {\n  position: sticky;\n  top: 0;\n  z-index: 1;\n  background: var(--ta-head);\n}\n.ta-example .ta-commandbar button:focus-visible,\n.ta-example .ta-cell-commands button:focus-visible {\n  outline: 1px solid var(--ta-accent);\n}\n.ta-example .ta-config-scroll:not(.ta-sticky-head) thead th {\n  position: relative;\n  top: auto;\n}\n.ta-example .ta-column-chooser > div {\n  z-index: 5;\n  min-width: 215px;\n}\n.ta-example .ta-column-controls {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  padding: 2px 0;\n}\n.ta-example .ta-column-controls label {\n  flex: 1;\n}\n\n.ta-foundation-root{position:relative;min-width:0}.ta-foundation-root:focus-visible,.ta-foundation-root tr:focus-visible{outline:2px solid var(--ta-accent);outline-offset:-2px}\n.ta-foundation-root .ta-commandbar{min-height:44px}.ta-foundation-root>.ta-tools{min-height:40px}.ta-foundation-root>.ta-rulebar,.ta-foundation-root>.ta-foot{min-height:36px}\n.ta-record-count{font-variant-numeric:tabular-nums;color:var(--ta-dim);margin-inline-end:auto}\n.ta-record-workspace{min-width:0}.ta-record-workspace.has-peek{display:grid;grid-template-columns:minmax(0,1fr) minmax(190px,25%)}\n.ta-side-peek{min-width:0;border-inline-start:1px solid var(--ta-line);padding:10px 12px;background:var(--vscode-sideBar-background,var(--ta-head));overflow:auto;max-height:420px}\n.ta-side-peek header{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}.ta-side-peek small,.ta-side-peek dt{color:var(--ta-dim)}.ta-side-peek h3{margin:2px 0 12px}.ta-side-peek dl{margin:0 0 10px}.ta-side-peek dl>div{display:grid;grid-template-columns:minmax(66px,.8fr) 1fr;gap:5px;padding:3px 0}.ta-side-peek dd{margin:0}\n.ta-rulebar{background:var(--ta-paper);border-bottom:1px solid var(--ta-line);padding:5px 10px}\n.ta-rule-line,.ta-rule-form,.ta-rule-chip{display:flex;align-items:center;flex-wrap:wrap;gap:5px}.ta-rule-chip{gap:0;border:1px solid var(--ta-line);border-radius:2px}.ta-example .ta-rule-chip button{border:0}.ta-rule-form{margin-top:6px}.ta-rule-form label{display:flex;align-items:center;gap:4px}\n.ta-load-surface{min-height:230px;padding:24px}.ta-skeleton{height:140px;margin-top:12px;background:repeating-linear-gradient(to bottom,var(--ta-head) 0 14px,transparent 14px 24px)}\n.ta-foundation-root[data-view-density=compact]{--ta-pad:2px}.ta-foundation-root[data-view-density=comfort]{--ta-pad:9px}.ta-foundation-root[data-view-density=default]{--ta-pad:5px}\n.ta-example .ta-foundation-root[data-view-wrap=wrap] :is(th,td){white-space:normal;overflow-wrap:anywhere}.ta-example .ta-foundation-root[data-view-wrap=truncate] :is(th,td){white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.ta-foundation-root .ta-column-chooser>div{min-width:min(320px,80vw);max-height:min(350px,60vh);overflow:auto}\n@media(max-width:720px){.ta-record-workspace.has-peek{display:flex;flex-direction:column-reverse}.ta-side-peek{border-inline-start:0;border-bottom:1px solid var(--ta-line);max-height:230px}.ta-side-peek dl{display:grid;grid-template-columns:repeat(2,1fr);gap:0 10px}}\n\n.ta-record-workspace.has-peek{position:relative;display:block}\n.ta-side-peek{position:absolute;inset-block:0;inset-inline-end:0;box-sizing:border-box;width:clamp(480px,38vw,600px);max-width:100%;max-height:none;z-index:6;box-shadow:-4px 0 12px #0002}\n.ta-peek-navigation{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:12px}\n.ta-example tr[data-inspected=true]>td{background:var(--vscode-list-inactiveSelectionBackground,var(--ta-head));box-shadow:inset 0 1px var(--vscode-focusBorder,#007acc)}\n@media(max-width:720px){.ta-side-peek{position:fixed;inset:0;width:100%;height:100dvh;max-height:none;z-index:100;padding:16px}.ta-side-peek dl{display:block}}\n\n/* The table container, including split editor panes, owns its density breakpoint. */\n.ta-foundation-root{container-type:inline-size}\n.ta-compactbar{box-sizing:border-box;position:relative;z-index:8;display:flex;align-items:center;flex-wrap:nowrap;gap:8px;height:40px;padding:0 8px;background:var(--ta-head);border-bottom:1px solid var(--ta-line);color:var(--ta-ink)}\n.ta-collection,.ta-inline-search,.ta-bar-actions,.ta-cmd{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}\n.ta-collection{font-size:13px}.ta-collection>svg,.ta-inline-search>svg{color:var(--ta-dim);flex:none}.ta-collection>small,.ta-cmd-count{font-variant-numeric:tabular-nums;font-size:11px}\n.ta-collection>small{padding:1px 4px;border-radius:3px;color:var(--ta-dim);background:var(--ta-paper)}\n.ta-inline-search{min-width:38px;width:clamp(80px,21%,220px);height:28px;box-sizing:border-box;border:1px solid var(--ta-line);border-radius:4px;background:var(--ta-paper);padding-inline:6px}\n.ta-inline-search:focus-within{outline:2px solid var(--ta-accent)}\n.ta-example .ta-inline-search input[type=search]{min-width:0;width:100%;padding:0;border:0;background:transparent;outline:none}\n.ta-bar-actions{margin-inline-start:auto;gap:2px}.ta-example button.ta-cmd{font-size:12px;height:28px;min-width:28px;padding:0 6px;border:1px solid transparent;border-radius:4px;background:transparent;color:var(--ta-ink);line-height:1}\n.ta-cmd svg{flex:none}.ta-example .ta-cmd:hover,.ta-example .ta-cmd[aria-expanded=true]{background:var(--ta-paper);border-color:var(--ta-line)}.ta-cmd-count{color:var(--ta-accent);font-weight:600}\n.ta-command-panel{box-sizing:border-box;position:absolute;inset-block-start:calc(100% + 2px);inset-inline-end:2px;width:min(340px,calc(100% - 4px));max-height:min(410px,55dvh);overflow:auto;padding:10px;display:grid;gap:6px;border:1px solid var(--ta-line);border-radius:4px;box-shadow:0 4px 14px #0003;background:var(--vscode-editorWidget-background,var(--ta-paper));color:var(--ta-ink);white-space:normal}\n.ta-command-panel header,.ta-command-panel label,.ta-sort-list>div{display:flex;align-items:center;justify-content:space-between;gap:6px}\n.ta-command-panel header{padding-bottom:4px;border-bottom:1px solid var(--ta-line)}.ta-command-panel header button{padding:0;width:26px;height:26px}.ta-command-panel .ta-rulebar{border:0;padding:0;background:transparent}.ta-command-panel .ta-rule-form{display:grid;grid-template-columns:auto 1fr}.ta-command-panel .ta-rule-form label{grid-column:1/-1}.ta-command-panel .ta-rule-form :is(input,select){width:62%;box-sizing:border-box;min-width:0}.ta-command-panel .ta-rule-line{gap:5px}.ta-cmd-slot{display:flex;align-items:center}\n.ta-record-workspace{position:relative}.ta-record-workspace>.ta-bulk{position:absolute;inset-inline-start:50%;inset-block-end:8px;transform:translateX(-50%);width:max-content;max-width:calc(100% - 12px);box-sizing:border-box;z-index:5;display:flex;align-items:center;justify-content:center;gap:5px;padding:5px 8px;border:1px solid var(--ta-line);border-radius:7px;box-shadow:0 3px 12px #0003;background:var(--vscode-editorWidget-background,var(--ta-paper));font-size:12px}\n.ta-record-workspace:has(>.ta-bulk) .ta-config-scroll{scroll-padding-block-end:50px;padding-bottom:48px;box-sizing:border-box}\n.ta-refetch-line{position:absolute;top:38px;inset-inline:0;height:2px;background:var(--ta-accent);z-index:9}.ta-foundation-root>.ta-foot{min-height:32px;padding:2px 8px;box-sizing:border-box}\n.ta-example[data-density=compact] .ta-foundation-root tbody tr:not(.ta-group)>td{height:32px;box-sizing:border-box;padding-block:2px}\n@container (max-width:735px){.ta-collection strong{display:none}.ta-compactbar{gap:5px}.ta-bar-actions{gap:0}}\n@container (max-width:530px){.ta-cmd>span,.ta-collection{display:none}.ta-example button.ta-cmd{padding:0 4px}.ta-inline-search{flex:1;width:auto}.ta-compactbar{padding:0 4px}.ta-record-workspace>.ta-bulk{max-width:calc(100% - 4px)}}\n.ta-cell-commands button{display:inline-grid;place-items:center;min-width:24px;height:24px;padding:2px}.ta-command-panel>button{display:inline-flex;align-items:center;gap:7px;justify-content:flex-start;text-align:start}\n\n.ta-width-panel{margin:0;padding:6px;display:grid;gap:5px;border:1px solid var(--ta-line)}.ta-width-panel legend{padding:0 3px}.ta-width-panel input{width:6em}\n.ta-chart-cell,.ta-owner-chip,.ta-copy-id,.ta-tag-list{display:inline-flex;align-items:center;gap:5px;max-width:100%}\n.ta-example .ta-chart-cell button,.ta-example .ta-copy-id button{display:inline-grid;place-items:center;padding:2px;min-width:24px;height:24px;border-color:transparent;background:transparent;color:var(--ta-accent)}\n.ta-example .ta-chart-cell button:hover,.ta-example .ta-copy-id button:hover{border-color:var(--ta-line)}\n.ta-chart-cell{width:100%;justify-content:space-between}.ta-owner-chip i{width:20px;height:20px;display:grid;place-items:center;border-radius:50%;font:600 9px system-ui;color:var(--ta-ink);background:var(--ta-selection)}\n.ta-copy-id code{user-select:all}.ta-tag-list>span,.ta-tag-list summary{font-size:11px;background:var(--ta-head);border:1px solid var(--ta-line);border-radius:3px;padding:0 4px}.ta-tag-list summary{cursor:pointer}.ta-tag-list details[open]>span{white-space:normal}\n.ta-config-scroll td[data-column-id=coverage]{text-align:end}.ta-config-scroll td[data-column-id]{overflow:hidden;text-overflow:ellipsis}\n.ta-chart-dialog{width:min(540px,calc(100vw - 32px));color:var(--ta-ink);background:var(--ta-paper)}.ta-chart-body{padding:14px;max-height:60dvh;overflow:auto}.ta-chart-scale{text-align:end;font-size:11px;color:var(--ta-dim);margin-top:12px}\n.ta-chart-body ul{padding:0;margin:4px 0;list-style:none}.ta-chart-body li{display:grid;grid-template-columns:minmax(72px,1fr) minmax(50px,1.4fr) auto;align-items:center;gap:10px;padding:6px 0;border-top:1px solid var(--ta-line)}.ta-chart-body li small{display:block;color:var(--ta-dim)}.ta-chart-track{height:8px;background:var(--ta-head)}.ta-chart-track i{display:block;height:100%;background:var(--ta-accent)}\n.ta-bulk input:not([type=checkbox]){max-width:100px}.ta-record-workspace>.ta-bulk{flex-wrap:wrap}\n@container (max-width:530px){.ta-record-workspace:has(>.ta-bulk) .ta-config-scroll{padding-bottom:96px}}\n\n/* In a narrow editor group, keep the inline inspector and bulk actions in reading order. */\n@container (max-width: 650px) {\n  .ta-record-workspace.has-peek { display: flex; flex-direction: column; }\n  .ta-record-workspace.has-peek > .ta-side-peek {\n    position: static;\n    width: 100%;\n    height: auto;\n    max-height: min(300px, 50dvh);\n    border-inline-start: 0;\n    border-block-start: 1px solid var(--vscode-panel-border, var(--ta-line));\n    box-shadow: none;\n  }\n  .ta-record-workspace.has-peek > .ta-bulk {\n    position: static;\n    transform: none;\n    align-self: center;\n    margin-block: 4px;\n  }\n}\n\n/*!\n * Code-OSS widget CSS, adapted to semantic table controls.\n * Upstream microsoft/vscode 1.140.0, src/vs/base/browser/ui/.\n * MIT License\n *\n * Copyright (c) 2015 - present Microsoft Corporation\n *\n * Permission is hereby granted, free of charge, to any person obtaining a copy\n * of this software and associated documentation files (the \"Software\"), to deal\n * in the Software without restriction, including without limitation the rights\n * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell\n * copies of the Software, and to permit persons to whom the Software is\n * furnished to do so, subject to the following conditions:\n *\n * The above copyright notice and this permission notice shall be included in all\n * copies or substantial portions of the Software.\n *\n * THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\n * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\n * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\n * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\n * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\n * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\n * SOFTWARE.\n */\n\n/* actionbar/actionbar.css */\n.ta-example .ta-bar-actions button.ta-cmd {\n\tdisplay: flex;\n\tfont-size: 11px;\n\tpadding: 3px;\n\tborder-radius: var(--vscode-cornerRadius-medium);\n}\n\n/* actionbar/actionbar.css */\n.ta-example .ta-bar-actions button.ta-cmd svg {\n\tdisplay: flex;\n\talign-items: center;\n\twidth: 16px;\n\theight: 16px;\n}\n\n/* button/button.css */\n[data-table-atlas-workbench] button.primary,\n.ta-example button.ta-confirm {\n\tbox-sizing: border-box;\n\tdisplay: flex;\n\twidth: 100%;\n\tpadding: 4px 8px;\n\tborder-radius: 4px;\n\ttext-align: center;\n\tcursor: pointer;\n\tjustify-content: center;\n\talign-items: center;\n\tborder: 1px solid var(--vscode-button-border, transparent);\n\tline-height: 16px;\n\tfont-size: 12px;\n\toverflow-wrap: normal;\n}\n\n/* button/button.css */\n.ta-example button:disabled,\n[data-table-atlas-workbench] button.primary:disabled {\n\topacity: 0.4 !important;\n\tcursor: default;\n}\n\n/* inputbox/inputBox.css */\n.ta-example .ta-inline-search input[type=search] {\n\tdisplay: inline-block;\n\tbox-sizing:\tborder-box;\n\twidth: 100%;\n\theight: 100%;\n\tline-height: inherit;\n\tborder: none;\n\tfont-family: inherit;\n\tfont-size: inherit;\n\tresize: none;\n\tcolor: inherit;\n}\n\n/* selectBox/selectBox.css */\n.ta-example select {\n\twidth: 100%;\n\tcursor: pointer;\n\tborder-radius: var(--vscode-cornerRadius-small);\n}\n\n/* dialog/dialog.css */\n.ta-example .ta-record-dialog::backdrop {\n\tbackground: rgba(0, 0, 0, 0.5);\n}\n\n/* table/table.css */\n.ta-example :where(th, td)[data-column-id] {\n\tbox-sizing: border-box;\n\tflex-shrink: 0;\n\toverflow: hidden;\n\twhite-space: nowrap;\n\ttext-overflow: ellipsis;\n}\n\n/* Adapt widget allocation to a 40px command bar and native table/dialog layout.\n   Host-provided --vscode-* properties inherit through both export paths. */\n.ta-example .ta-bar-actions button.ta-cmd {\n  border-radius: var(--vscode-cornerRadius-medium, 4px);\n  color: var(--vscode-icon-foreground, var(--ta-ink));\n}\n.ta-example button.ta-cmd[aria-expanded=\"true\"],\n.ta-example .ta-bar-actions button.ta-cmd:active {\n  background: var(--vscode-toolbar-activeBackground, var(--ta-selection));\n}\n.ta-example .ta-bar-actions button.ta-cmd:hover,\n.ta-example :is(.ta-chart-cell, .ta-copy-id, .ta-cell-commands) button:hover {\n  background: var(--vscode-toolbar-hoverBackground, var(--ta-tint));\n  color: var(--vscode-icon-foreground, var(--ta-ink));\n  outline: 1px dashed var(--vscode-toolbar-hoverOutline, transparent);\n  outline-offset: -1px;\n}\n.ta-example .ta-inline-search {\n  color: var(--vscode-input-foreground, var(--ta-ink));\n  background: var(--vscode-input-background, var(--ta-paper));\n  border-color: var(--vscode-input-border, var(--ta-line));\n}\n.ta-example .ta-inline-search input[type=search] {\n  padding: 0;\n  background: transparent;\n}\n.ta-example input::placeholder {\n  color: var(--vscode-input-placeholderForeground, var(--ta-dim));\n}\n.ta-example .ta-inline-search:focus-within {\n  outline: 1px solid var(--vscode-focusBorder, var(--ta-accent));\n  outline-offset: -1px;\n}\n.ta-example select {\n  width: auto;\n  max-width: 100%;\n  border-radius: var(--vscode-cornerRadius-small, 2px);\n  border-color: var(--vscode-dropdown-border, var(--ta-line));\n  background: var(--vscode-dropdown-background, var(--ta-paper));\n  color: var(--vscode-dropdown-foreground, var(--ta-ink));\n}\n.ta-example .ta-command-panel {\n  background: var(--vscode-editorWidget-background, var(--ta-paper));\n  color: var(--vscode-editorWidget-foreground, var(--ta-ink));\n  border-color: var(--vscode-editorWidget-border, var(--vscode-contrastBorder, var(--ta-line)));\n  box-shadow: var(--vscode-shadow-lg, 0 4px 14px var(--vscode-widget-shadow, #0003));\n}\n.ta-example .ta-command-panel button:hover:not(:disabled) {\n  background: var(--vscode-toolbar-hoverBackground, var(--ta-tint));\n}\n.ta-example .ta-record-dialog {\n  border-color: var(--vscode-dialog-border, var(--vscode-contrastBorder, var(--ta-line)));\n  border-radius: var(--vscode-cornerRadius-xLarge, 8px);\n  background: var(--vscode-editorWidget-background, var(--ta-paper));\n  color: var(--vscode-editorWidget-foreground, var(--ta-ink));\n  box-shadow: var(--vscode-shadow-xl, 0 8px 32px var(--vscode-widget-shadow, #0005));\n}\n[data-table-atlas-workbench] button.primary,\n.ta-example button.ta-confirm {\n  width: auto;\n  color: var(--vscode-button-foreground, #fff);\n  background-color: var(--vscode-button-background, #0e639c);\n}\n[data-table-atlas-workbench] button.primary:hover:not(:disabled),\n.ta-example button.ta-confirm:hover:not(:disabled) {\n  color: var(--vscode-button-foreground, #fff);\n  background-color: var(--vscode-button-hoverBackground, #1177bb);\n  filter: none;\n}\n.ta-example table:focus-within tbody tr[data-picked=\"true\"] > td {\n  background-color: var(--vscode-list-activeSelectionBackground, var(--ta-selection));\n  color: var(--vscode-list-activeSelectionForeground, var(--ta-ink));\n}\n.ta-example table:not(:focus-within) tbody tr[data-picked=\"true\"] > td {\n  background-color: var(--vscode-list-inactiveSelectionBackground, var(--ta-selection));\n  color: var(--vscode-list-inactiveSelectionForeground, var(--ta-ink));\n}\n.ta-example tr[data-record-id]:focus-visible {\n  outline: 1px solid var(--vscode-list-focusOutline, var(--ta-accent));\n  outline-offset: -1px;\n}\n.ta-example .ta-config-scroll .ta-handle:hover,\n.ta-example .ta-config-scroll .ta-handle:focus-visible {\n  border-inline-end-color: var(--vscode-sash-hoverBorder, var(--ta-accent));\n}\n.ta-example[data-wrap=\"true\"] :is(td, th)[data-column-id] {\n  white-space: normal;\n}\n:is(.vscode-high-contrast, .vscode-high-contrast-light) .ta-example {\n  --ta-line: var(--vscode-contrastBorder, currentColor);\n}\n@media (forced-colors: active) {\n  .ta-example .ta-chart-track i { background: Highlight; forced-color-adjust: none; }\n  .ta-example :is(tr[data-picked=\"true\"], button[aria-expanded=\"true\"]) { outline: 1px solid Highlight; outline-offset: -1px; }\n}\n\n/* N03 role bindings shared by the Atlas, copied TSX and package downloads. */\n.gui3-root.ta-example, .gui3-root .ta-example {\n  --ta-paper: var(--gui3-editor-bg);\n  --ta-ink: var(--gui3-editor-fg);\n  --ta-dim: var(--gui3-muted-fg);\n  --ta-line: var(--gui3-border);\n  --ta-head: var(--gui3-sidebar-bg);\n  --ta-accent: var(--gui3-focus-ring);\n  --ta-tint: var(--gui3-hover-bg);\n  --ta-selection: var(--gui3-selection-inactive-bg);\n  color: var(--ta-ink);\n  font-family: var(--gui3-font-ui);\n}\n.gui3-root .ta-foundation-root[data-view-density=\"inherit\"],\n.gui3-root.ta-example .ta-foundation-root[data-view-density=\"inherit\"] {\n  --ta-row: var(--gui3-table-row-height);\n}\n.ta-foundation-root[data-view-density=\"compact\"] { --ta-row: 2rem; }\n.ta-foundation-root:is([data-view-density=\"comfortable\"], [data-view-density=\"default\"]) { --ta-row: 2.25rem; }\n.ta-foundation-root:is([data-view-density=\"touch\"], [data-view-density=\"comfort\"]) { --ta-row: 2.75rem; }\n.gui3-root .ta-example .ta-foundation-root tbody tr:not(.ta-group)>td,\n.ta-example.gui3-root .ta-foundation-root tbody tr:not(.ta-group)>td {\n  height: var(--ta-row, var(--gui3-table-row-height));\n}\n.gui3-root .ta-example tr[data-picked=\"true\"] > td,\n.ta-example.gui3-root tr[data-picked=\"true\"] > td,\n.gui3-root .ta-example td[aria-selected=\"true\"],\n.ta-example.gui3-root td[aria-selected=\"true\"] {\n  color: var(--gui3-selection-fg);\n  background: var(--gui3-selection-bg);\n}\n.gui3-root .ta-example tr[data-inspected=\"true\"] > td,\n.ta-example.gui3-root tr[data-inspected=\"true\"] > td { box-shadow: inset 0 var(--gui3-border-width) var(--gui3-focus-ring); }\n.gui3-root .ta-example tr[data-inspected=\"true\"] > td:first-child,\n.ta-example.gui3-root tr[data-inspected=\"true\"] > td:first-child { border-inline-start: var(--gui3-focus-width) solid var(--gui3-focus-ring); }\n.gui3-root :is(.ta-example, .ta-foundation-root) :focus-visible,\n.ta-example.gui3-root :focus-visible { outline: var(--gui3-focus-width) solid var(--gui3-focus-ring); outline-offset: calc(-1 * var(--gui3-focus-width)); }\n.gui3-root .ta-compactbar { min-height: var(--gui3-toolbar-height); height: auto; }\n.gui3-root .ta-foundation-root .ta-bar-actions button.ta-cmd {\n  min-height: var(--gui3-control-height);\n  min-width: var(--gui3-control-height);\n}\n.gui3-root[data-gui3-density=\"touch\"] .ta-compactbar { flex-wrap: wrap; padding-block: .25rem; }\n.gui3-root[data-gui3-density=\"touch\"] .ta-bar-actions { max-width:100%; flex-wrap:wrap; }\n.gui3-root[data-gui3-theme^=\"hc\"] :where([aria-pressed=\"true\"], [data-picked=\"true\"] > td:first-child) {\n  outline: var(--gui3-border-width) solid currentColor; outline-offset: calc(-1 * var(--gui3-border-width));\n}\n:where(.gui3-root) .ta-example :where(tbody>tr>td), .gui3-root.ta-example :where(tbody>tr>td) {height:var(--gui3-table-row-height);}\n.gui3-root .ta-example thead th, .gui3-root.ta-example thead th {height:var(--gui3-table-header-height);}\n.ta-density-probe {position:absolute;visibility:hidden;pointer-events:none;inline-size:var(--gui3-table-header-height,28px);block-size:var(--gui3-table-row-height,32px);}\n.ta-example .ta-virtual .ta-vhead, .ta-example .ta-virtual .ta-vhead > b {height:var(--gui3-table-header-height,28px);}\n";
export default function ConfiguredTable(props:RecipeProps & TableActionSlots={}){
  return <section className="gui3-root ta-example" data-gui3-theme="light" data-gui3-density="compact" data-look="grid" data-density="compact" data-wrap="false" data-night="false">
    <style>{tableCSS}</style>
    <Example {...props} config={{"chartCells":true,"richCells":true,"rulesEnabled":true,"sidePeek":true,"initialRules":[],"toolbar":true,"quickAdd":false,"csv":true,"cellActions":true,"stepper":false,"bulk":true,"statusFilter":false,"totals":false,"sticky":true,"resize":true,"grouping":false,"sorting":true,"editing":false,"modal":true,"search":true,"selection":true,"paging":true,"columns":true,"rowCommands":"inspect","groupBy":"region"}}/>
  </section>;
}
