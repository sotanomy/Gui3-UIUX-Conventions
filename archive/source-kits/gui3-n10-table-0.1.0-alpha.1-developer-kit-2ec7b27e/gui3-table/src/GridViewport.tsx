import { Button } from "@gui3/primitives";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { CSSProperties, KeyboardEvent, MutableRefObject } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import type { RowData, ColumnSizingState } from "@tanstack/react-table";
import { useAppTable } from "./engine.js";
import { GridRow, type ColumnSlot } from "./GridRow.js";
import type { OpenDetail } from "./GridCell.js";
import { PageCheckbox } from "./SelectionControls.js";
import { ResizeHandle, sizeVariable } from "./ResizeHandle.js";
import {
  isRowSelected,
  setRowsSelected,
  type SelectionStore,
} from "./selection.js";
import { useRowHeight } from "./use-row-height.js";
import type {
  DataGridProps,
  Page,
  RowId,
  TableQuery,
  ToolbarProps,
} from "./types.js";

const CHECK_WIDTH = 36,
  INSPECT_WIDTH = 72;
interface Props<R> {
  props: DataGridProps<R>;
  page: Page<R>;
  query: TableQuery;
  setQuery: ToolbarProps<R>["setQuery"];
  pins: ToolbarProps<R>["pins"];
  store: SelectionStore;
  onDetail?: OpenDetail<R>;
  onInspect?: (row: R, trigger: HTMLElement) => void;
  anchor: MutableRefObject<RowId | null>;
}
export function GridViewport<R extends RowData>({
  props,
  page,
  query,
  setQuery,
  pins,
  store,
  onDetail,
  onInspect,
  anchor,
}: Props<R>) {
  const { columns, getRowId, label, onEdit, onRender } = props;
  const multiSort = useRef(false);
  const scroll = useRef<HTMLDivElement>(null);
  const [probe, setProbe] = useState<HTMLSpanElement | null>(null);
  const rowHeight = useRowHeight(probe);
  const rtl = probe ? getComputedStyle(probe).direction === "rtl" : false;
  const active = useRef<{ id: RowId; column: string } | null>(null);
  function setTabStop(cell: HTMLElement) {
    const host = scroll.current;
    if (!host) return;
    const rowIndex = Number(
      cell.closest<HTMLElement>("tr[data-row-index]")?.dataset.rowIndex,
    );
    const id = allIds[rowIndex],
      column = cell.dataset.columnId;
    if (id === undefined || column === undefined) return;
    host
      .querySelectorAll<HTMLElement>('td[data-column-id][tabindex="0"]')
      .forEach((other) => {
        if (other !== cell) other.tabIndex = -1;
      });
    host
      .querySelectorAll<HTMLElement>('td[aria-selected="true"]')
      .forEach((other) => {
        if (other !== cell) other.removeAttribute("aria-selected");
      });
    cell.tabIndex = 0;
    cell.setAttribute("aria-selected", "true");
    active.current = { id, column };
  }
  const [sizing, setSizing] = useState<ColumnSizingState>({});
  const allIds = useMemo(() => page.rows.map(getRowId), [page.rows, getRowId]);
  const getScroll = useCallback(() => scroll.current, []);
  const rows = useVirtualizer({
    count: page.rows.length,
    getScrollElement: getScroll,
    estimateSize: () => rowHeight,
    overscan: 4,
    useFlushSync: false,
  });
  useLayoutEffect(() => rows.measure(), [rows, rowHeight]);
  useLayoutEffect(() => {
    if (scroll.current) scroll.current.scrollTop = 0;
  }, [query]);
  const vr = rows.getVirtualItems(),
    first = vr[0]?.index ?? 0,
    last = vr.at(-1)?.index ?? -1;
  const slice = useMemo(
    () => page.rows.slice(first, last + 1),
    [page.rows, first, last],
  );
  const defs = useMemo(
    () =>
      columns.map((c) => ({
        id: c.id,
        header: c.label,
        accessorFn: c.value,
        size: c.width ?? 128,
        minSize: c.minWidth ?? 56,
        maxSize: c.maxWidth ?? 900,
      })),
    [columns],
  );
  const pinState = useMemo(
    () => ({
      start: columns.filter((c) => pins[c.id] === "start").map((c) => c.id),
      end: columns.filter((c) => pins[c.id] === "end").map((c) => c.id),
    }),
    [columns, pins],
  );
  const table = useAppTable<R>({
    data: slice,
    columns: defs,
    getRowId: (r) => typeof getRowId(r) + ":" + String(getRowId(r)),
    state: {
      sorting: query.sorting,
      columnSizing: sizing,
      columnPinning: pinState,
    },
    onColumnSizingChange: setSizing,
  });
  const geometry = useMemo(() => {
    const source = new Map(
      columns.map((c, i) => [c.id, { column: c, sourceIndex: i }]),
    );
    const ordered = [
      ...table.getStartLeafColumns(),
      ...table.getCenterLeafColumns(),
      ...table.getEndLeafColumns(),
    ];
    let offset = CHECK_WIDTH;
    const fields = ordered.map((c, index) => {
      const { column, sourceIndex } = source.get(c.id)!;
      const size = c.getSize(),
        pinned = pins[c.id],
        variable = sizeVariable(c.id, sourceIndex);
      const style: CSSProperties = { width: "var(" + variable + ")" };
      if (pinned === "start") style.insetInlineStart = offset;
      const start = offset;
      offset += size;
      return {
        column,
        index,
        style,
        pinned,
        size,
        start,
        variable,
        sourceIndex,
      };
    });
    let end = 0;
    for (const field of [...fields].reverse())
      if (field.pinned === "end") {
        field.style.insetInlineEnd = end;
        end += field.size;
      }
    return {
      fields,
      width: offset + (onInspect ? INSPECT_WIDTH : 0),
      start: fields.filter((c) => c.pinned === "start"),
      center: fields.filter((c) => !c.pinned),
      end: fields.filter((c) => c.pinned === "end"),
    };
  }, [columns, pins, sizing, !!onInspect]);
  const horizontal = useVirtualizer({
    horizontal: true,
    isRtl: rtl,
    count: geometry.center.length,
    getScrollElement: getScroll,
    estimateSize: (i) => geometry.center[i]!.size,
    overscan: 2,
    paddingStart:
      CHECK_WIDTH + geometry.start.reduce((sum, c) => sum + c.size, 0),
    useFlushSync: false,
  });
  useLayoutEffect(() => horizontal.measure(), [horizontal, geometry]);
  const hc = horizontal.getVirtualItems();
  const left = hc[0]?.index ?? 0,
    right = hc.at(-1)?.index ?? -1;
  const slots = useMemo(() => {
    const col = (field: (typeof geometry.fields)[number]): ColumnSlot<R> => ({
      layout: field,
    });
    const slots = geometry.start.map(col);
    const c = geometry.center;
    if (left > 0)
      slots.push({ key: "before", gap: c[left]!.start - c[0]!.start });
    for (let i = left; i <= right; i++) slots.push(col(c[i]!));
    if (right < c.length - 1)
      slots.push({
        key: "after",
        gap:
          c[c.length - 1]!.start + c[c.length - 1]!.size - c[right + 1]!.start,
      });
    return slots.concat(geometry.end.map(col));
  }, [geometry, left, right]);
  const toggle = useCallback(
    (index: number, span: boolean) => {
      const id = allIds[index];
      if (id === undefined) return;
      const single = props.selectionMode === "single",
        prev = anchor.current === null ? -1 : allIds.indexOf(anchor.current);
      const ids =
        span && !single && prev >= 0
          ? allIds.slice(Math.min(prev, index), Math.max(prev, index) + 1)
          : [id];
      setRowsSelected(
        store,
        ids,
        span || !isRowSelected(store.get(), id),
        single,
      );
      if (!span || prev < 0) anchor.current = id;
    },
    [allIds, anchor, store, props.selectionMode],
  );
  const focusTask = useRef(0);
  useEffect(
    () => () => {
      focusTask.current++;
    },
    [],
  );
  function focusCell(r: number, c: number) {
    const task = ++focusTask.current,
      field = geometry.fields[c],
      host = scroll.current;
    if (!host || !field) return;
    const locate = () =>
      host.querySelector<HTMLElement>(
        'tr[data-row-index="' + r + '"] td[data-col-index="' + c + '"]',
      );
    const cell = locate();
    const top = r * rowHeight,
      header = host.querySelector("thead")?.offsetHeight ?? 0;
    if (top < host.scrollTop) host.scrollTop = top;
    else if (top + rowHeight > host.scrollTop + host.clientHeight - header)
      host.scrollTop = top + rowHeight + header - host.clientHeight;
    if (!field.pinned) {
      const logicalLeft = Math.abs(host.scrollLeft),
        direction = rtl ? -1 : 1;
      const startBound =
        CHECK_WIDTH + geometry.start.reduce((s, f) => s + f.size, 0);
      const endBound = geometry.end.reduce((s, f) => s + f.size, 0);
      if (field.start < logicalLeft + startBound)
        host.scrollLeft = direction * (field.start - startBound);
      else if (
        field.start + field.size >
        logicalLeft + host.clientWidth - endBound
      )
        host.scrollLeft =
          direction * (field.start + field.size - host.clientWidth + endBound);
    }
    if (cell) {
      cell.focus({ preventScroll: true });
      return;
    }
    const attempt = (n: number) => {
      if (task !== focusTask.current) return;
      const el = locate();
      if (el) el.focus({ preventScroll: true });
      else if (n)
        host.ownerDocument.defaultView?.requestAnimationFrame(() =>
          attempt(n - 1),
        );
    };
    attempt(12);
  }
  function navigate(e: KeyboardEvent<HTMLDivElement>) {
    if (e.defaultPrevented || e.altKey || e.metaKey) return;
    const target = e.target as HTMLElement;
    if (
      target.matches("input,select,textarea,[role=separator]") ||
      target.closest("thead")
    )
      return;
    const row = target.closest<HTMLElement>("tr[data-row-index]");
    if (!row) return;
    let r = Number(row.dataset.rowIndex),
      c = Number(
        target.closest<HTMLElement>("td[data-col-index]")?.dataset.colIndex ??
          0,
      );
    const length = page.rows.length,
      final = geometry.fields.length - 1;
    switch (e.key) {
      case "ArrowDown":
      case "j":
        r++;
        break;
      case "ArrowUp":
      case "k":
        r--;
        break;
      case "ArrowLeft":
        c += rtl ? 1 : -1;
        break;
      case "ArrowRight":
        c += rtl ? -1 : 1;
        break;
      case "Home":
        if (e.ctrlKey) r = 0;
        c = 0;
        break;
      case "End":
        if (e.ctrlKey) r = length - 1;
        c = final;
        break;
      case "PageDown":
        r += Math.max(
          1,
          Math.floor((scroll.current?.clientHeight ?? 0) / rowHeight) - 1,
        );
        break;
      case "PageUp":
        r -= Math.max(
          1,
          Math.floor((scroll.current?.clientHeight ?? 0) / rowHeight) - 1,
        );
        break;
      case " ":
      case "x":
        if (target.closest("button")) return;
        e.preventDefault();
        toggle(r, e.shiftKey);
        return;
      default:
        return;
    }
    e.preventDefault();
    focusCell(
      Math.min(length - 1, Math.max(0, r)),
      Math.min(final, Math.max(0, c)),
    );
  }
  const css: CSSProperties = { width: geometry.width };
  for (const field of geometry.fields)
    Object.assign(css, { [field.variable]: field.size + "px" });
  const scrollShadows = () => {
    const el = scroll.current;
    if (el) {
      el.dataset.startShadow = String(Math.abs(el.scrollLeft) > 1);
      el.dataset.endShadow = String(
        Math.abs(el.scrollLeft) + el.clientWidth < el.scrollWidth - 1,
      );
    }
  };
  useLayoutEffect(scrollShadows, [geometry]);
  useLayoutEffect(() => {
    const host = scroll.current,
      previous = active.current;
    if (!host || !previous) return;
    let preferred: HTMLElement | undefined;
    const cells = host.querySelectorAll<HTMLElement>("td[data-column-id]");
    for (const cell of cells) {
      const row = cell.closest<HTMLElement>("tr[data-row-index]");
      if (
        row &&
        allIds[Number(row.dataset.rowIndex)] === previous.id &&
        cell.dataset.columnId === previous.column
      ) {
        preferred = cell;
        break;
      }
    }
    const entry = preferred ?? cells[0];
    for (const cell of cells) {
      const index = cell === entry ? 0 : -1;
      if (cell.tabIndex !== index) cell.tabIndex = index;
      if (cell !== preferred && cell.hasAttribute("aria-selected"))
        cell.removeAttribute("aria-selected");
    }
    if (preferred) preferred.setAttribute("aria-selected", "true");
  }, [allIds, first, last, left, right]);
  return (
    <div
      className="g3-table-scroll"
      ref={scroll}
      onScroll={scrollShadows}
      onKeyDown={navigate}
      onFocus={(e) => {
        const target = e.target as HTMLElement;
        const cell = target.closest<HTMLElement>("td[data-column-id]");
        if (cell) setTabStop(cell);
      }}
    >
      <span
        ref={setProbe}
        aria-hidden="true"
        className="g3-table-height-probe"
      />
      <table
        aria-label={label}
        role="grid"
        aria-rowcount={page.total + 1}
        aria-colcount={columns.length + 1 + (onInspect ? 1 : 0)}
        aria-multiselectable={props.selectionMode !== "single"}
        style={css}
      >
        <thead role="rowgroup">
          <tr role="row" aria-rowindex={1}>
            <th
              role="columnheader"
              scope="col"
              aria-colindex={1}
              className="g3-table-check"
              data-pin="start"
            >
              {props.selectionMode !== "single" ? (
                <PageCheckbox ids={allIds} store={store} />
              ) : (
                <span className="g3-table-sr">Selection</span>
              )}
            </th>
            {slots.map((slot) => {
              if ("gap" in slot)
                return (
                  <th
                    key={slot.key}
                    role="presentation"
                    aria-hidden="true"
                    className="g3-table-gap"
                    style={{ width: slot.gap }}
                  />
                );
              const { column, index, style, pinned } = slot.layout,
                field = geometry.fields[index]!,
                sorted = table.getColumn(column.id)?.getIsSorted();
              return (
                <th
                  key={column.id}
                  scope="col"
                  role="columnheader"
                  aria-colindex={index + 2}
                  data-column-id={column.id}
                  data-pin={pinned}
                  aria-sort={
                    sorted === "asc"
                      ? "ascending"
                      : sorted === "desc"
                        ? "descending"
                        : undefined
                  }
                  style={style}
                >
                  <Button
                    className="g3-table-sort"
                    onPointerDown={(e) => {
                      multiSort.current = e.shiftKey;
                    }}
                    onKeyDown={(e) => {
                      multiSort.current = e.shiftKey;
                    }}
                    onCommand={() => {
                      const others = multiSort.current
                        ? query.sorting.filter((s) => s.id !== column.id)
                        : [];
                      setQuery({
                        sorting:
                          sorted === "desc"
                            ? others
                            : [
                                ...others,
                                { id: column.id, desc: sorted === "asc" },
                              ],
                      });
                    }}
                  >
                    {column.label}
                    {sorted && (
                      <span aria-hidden="true">
                        {sorted === "asc" ? " ↑" : " ↓"}
                      </span>
                    )}
                  </Button>
                  <ResizeHandle
                    column={column}
                    size={field.size}
                    index={field.sourceIndex}
                    onSize={(n) =>
                      table.setColumnSizing((s) => ({ ...s, [column.id]: n }))
                    }
                  />
                </th>
              );
            })}
            {onInspect && (
              <th role="columnheader" className="g3-table-inspect">
                Action
              </th>
            )}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {first > 0 && (
            <tr
              role="presentation"
              aria-hidden="true"
              className="g3-table-spacer"
              style={{ height: first * rowHeight }}
            />
          )}
          {table.getRowModel().rows.map((engineRow, i) => {
            const index = first + i;
            return (
              <GridRow
                key={engineRow.id}
                row={engineRow.original}
                id={allIds[index]!}
                index={index}
                absoluteIndex={query.pageIndex * query.pageSize + index}
                entry={i === 0}
                slots={slots}
                store={store}
                toggle={toggle}
                onEdit={onEdit}
                onDetail={onDetail}
                onRender={onRender}
                onInspect={onInspect}
              />
            );
          })}
          {last < page.rows.length - 1 && (
            <tr
              role="presentation"
              aria-hidden="true"
              className="g3-table-spacer"
              style={{ height: (page.rows.length - last - 1) * rowHeight }}
            />
          )}
        </tbody>
      </table>
    </div>
  );
}
