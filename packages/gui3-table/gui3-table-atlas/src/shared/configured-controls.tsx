import { TableCommandIcon } from "../foundation/control-bar/TableCommandIcon";
// Controls for the composed table, shared by the playground and exported component.
import { useState as useControlState } from "react";
import { statuses, type Scene, type RecipeProps } from "./scene-fixture";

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
