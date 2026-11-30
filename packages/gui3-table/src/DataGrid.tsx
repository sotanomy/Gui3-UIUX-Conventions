import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@gui3/primitives";
import { Modal } from "@gui3/containers";
import { useSelector } from "@tanstack/react-store";
import type { RowData } from "@tanstack/react-table";
import type {
  DataGridProps,
  Facets,
  Page,
  RowId,
  TableColumn,
  TableExtension,
  TableQuery,
} from "./types.js";
import { createSelectionStore, type SelectionStore } from "./selection.js";
import { defaultQuery } from "./query.js";
import { usePage } from "./use-page.js";
import { Toolbar } from "./Toolbar.js";
import { TableCommandIcon } from "./TableCommandIcon.js";
import { GridViewport } from "./GridViewport.js";
import { SelectionBar } from "./SelectionControls.js";

const noFacets: Facets = {};
const emptyPage: Page<never> = { rows: [], total: 0 };
type Detail<R> = { row: R; column?: TableColumn<R> };
function Extensions<R>({
  extensions,
  rows,
  query,
  store,
}: {
  extensions: readonly TableExtension<R>[];
  rows: R[];
  query: TableQuery;
  store: SelectionStore;
}) {
  const selection = useSelector(store);
  return (
    <div className="g3-table-extensions">
      {extensions.map((extension) => (
        <Fragment key={extension.id}>
          {extension.render({ rows, query, selection })}
        </Fragment>
      ))}
    </div>
  );
}
export function DataGrid<R extends RowData>(props: DataGridProps<R>) {
  const { source, columns, label, slots, initialQuery } = props;
  const [query, changeQuery] = useState<TableQuery>(() => ({
    ...defaultQuery,
    ...initialQuery,
  }));
  const [revision, retry] = useState(0);
  const [localStore] = useState(createSelectionStore);
  const store = props.selectionStore ?? localStore;
  const [pins, setPins] = useState(
    () =>
      Object.fromEntries(columns.map((c) => [c.id, c.pin])) as Record<
        string,
        "start" | "end" | undefined
      >,
  );
  const [detail, setDetail] = useState<Detail<R> | null>(null);
  const trigger = useRef<HTMLElement | null>(null),
    root = useRef<HTMLElement>(null),
    anchor = useRef<RowId | null>(null);
  const onPin = useCallback(
    (id: string, side?: "start" | "end") =>
      setPins((old) => ({ ...old, [id]: side })),
    [],
  );
  const setQuery = useCallback(
    (patch: Partial<TableQuery>) => {
      if (patch.filters || patch.search !== undefined) {
        if (store.get().mode === "matching")
          store.setState(() => ({ mode: "explicit", ids: new Set() }));
      }
      anchor.current = null;
      changeQuery((prev) => ({
        ...prev,
        ...patch,
        pageIndex: patch.pageIndex ?? 0,
      }));
    },
    [store],
  );
  const queryCallback = useRef(props.onQueryChange);
  queryCallback.current = props.onQueryChange;
  useEffect(() => {
    queryCallback.current?.(query);
  }, [query]);
  const result = usePage(source, columns, query, revision);
  const page = result.phase === "ready" ? result.page : emptyPage;
  const count = page.total,
    pages = Math.ceil(count / query.pageSize);
  useEffect(() => {
    if (result.phase === "ready" && query.pageIndex >= Math.max(1, pages))
      setQuery({ pageIndex: Math.max(0, pages - 1) });
  }, [query.pageIndex, pages, result.phase, setQuery]);
  const openChart = useCallback(
    (row: R, column: TableColumn<R>, button: HTMLElement) => {
      trigger.current = button;
      setDetail({ row, column });
    },
    [],
  );
  const inspect = useCallback((row: R, button: HTMLElement) => {
    trigger.current = button;
    setDetail({ row });
  }, []);
  const close = useCallback(() => setDetail(null), []);
  return (
    <section
      ref={root}
      className="g3-table"
      aria-label={label + " workbench"}
      onKeyDown={(e) => {
        const el = e.target as HTMLElement;
        if (
          e.defaultPrevented ||
          e.ctrlKey ||
          e.metaKey ||
          e.altKey ||
          el.closest("[data-gui3-portal],dialog")
        )
          return;
        if (
          el.matches(
            "input:not([type=checkbox]),textarea,select,[contenteditable=true]",
          )
        ) {
          if (e.key === "Escape" && el.dataset.gridCommand === "search") {
            e.preventDefault();
            if (query.search) setQuery({ search: "" });
            else
              root.current
                ?.querySelector<HTMLElement>('[role=gridcell][tabindex="0"]')
                ?.focus();
          }
          return;
        }
        if (e.key === "/" || e.key === "f") {
          const command = root.current?.querySelector<HTMLElement>(
            '[data-grid-command="' +
              (e.key === "/" ? "search" : "filter") +
              '"]',
          );
          if (command) {
            e.preventDefault();
            if (command.tagName === "INPUT") {
              command.focus();
              (command as HTMLInputElement).select();
            } else command.click();
          }
        }
      }}
    >
      <Toolbar
        label={label}
        columns={columns}
        query={query}
        setQuery={setQuery}
        pins={pins}
        onPin={onPin}
        facets={page.facets ?? noFacets}
        slots={slots}
        onRender={props.onRender}
      />
      <div className="g3-table-body" aria-busy={result.phase === "loading"}>
        <GridViewport
          props={props}
          page={page}
          query={query}
          setQuery={setQuery}
          pins={pins}
          store={store}
          anchor={anchor}
          onDetail={slots?.chartDetail ? openChart : undefined}
          onInspect={slots?.inspector ? inspect : undefined}
        />
        {(!page.rows.length || result.phase !== "ready") && (
          <div className="g3-table-message">
            {result.phase === "loading" ? (
              "Loading rows…"
            ) : result.phase === "error" ? (
              <>
                <span>{result.message}</span>
                <Button onCommand={() => retry((r) => r + 1)}>Retry</Button>
              </>
            ) : (
              "No matching rows"
            )}
          </div>
        )}
      </div>
      {result.phase === "ready" && (
        <SelectionBar
          store={store}
          total={count}
          query={query}
          bulk={props.selectionMode !== "single"}
          actions={slots?.bulkActions}
        />
      )}
      <footer className="g3-table-footer">
        <span aria-live="polite" aria-atomic="true">
          {result.phase === "loading"
            ? "Loading rows"
            : result.phase === "error"
              ? "Error loading rows: " + result.message
              : count.toLocaleString() + " matching rows"}
        </span>
        <div className="g3-table-pagination">
          <Button
            aria-label="Previous page"
            disabled={result.phase !== "ready" || query.pageIndex === 0}
            onCommand={() => setQuery({ pageIndex: query.pageIndex - 1 })}
          >
            <TableCommandIcon name="previous" />
          </Button>
          <span>
            Page {pages ? query.pageIndex + 1 : 0} / {pages.toLocaleString()}
          </span>
          <Button
            aria-label="Next page"
            disabled={result.phase !== "ready" || query.pageIndex >= pages - 1}
            onCommand={() => setQuery({ pageIndex: query.pageIndex + 1 })}
          >
            <TableCommandIcon name="next" />
          </Button>
        </div>
      </footer>
      {props.extensions?.length ? (
        <Extensions
          extensions={props.extensions}
          rows={page.rows}
          query={query}
          store={store}
        />
      ) : null}
      <Modal
        open={!!detail}
        title={detail?.column ? "Chart detail" : "Row inspector"}
        triggerRef={trigger}
        returnFocusRef={trigger}
        onClose={close}
      >
        {detail &&
          (detail.column
            ? slots?.chartDetail?.({
                row: detail.row,
                column: detail.column,
                close,
              })
            : slots?.inspector?.(detail.row))}
      </Modal>
    </section>
  );
}
