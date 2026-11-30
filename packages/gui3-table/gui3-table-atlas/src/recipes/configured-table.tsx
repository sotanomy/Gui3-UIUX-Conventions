import {
  ColumnWidthControl,
  fitRenderedColumn,
} from "../foundation/grid/ColumnWidthControl";
import { RecordChartDialog } from "../foundation/grid/RecordChartDialog";
import { richColumns } from "../foundation/grid/RichDataCells";
import { TableCommandIcon } from "../foundation/control-bar/TableCommandIcon";
import { CompactCommandPanel } from "../foundation/control-bar/CompactCommandPanel";
import { RuleBar } from "../foundation/control-bar/RuleBar";
import { SidePeek } from "../foundation/inspectors/SidePeek";
import { LoadSurface } from "../foundation/grid/LoadSurface";
import {
  matchesRules,
  type TypedFilterRule,
} from "../foundation/state/typed-filters";
import {
  RecordEntryForm,
  SelectionCommands,
  RowCommands,
  newRecordId,
  saveTableCsv,
  type TableActionSlots,
} from "../shared/configured-controls";
import { useState, useEffect, useRef, useMemo, useId } from "react";
import {
  useRecipeRows,
  makeScenes,
  statuses,
  type Scene,
  type RecipeProps,
} from "../shared/scene-fixture";
import {
  col,
  standardColumns,
  rowId,
  useAppTable,
  GridHead,
  pinnedCellStyle,
} from "../shared/table-engine";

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
