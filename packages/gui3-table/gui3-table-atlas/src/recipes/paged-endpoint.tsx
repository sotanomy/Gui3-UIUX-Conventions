import { useRecipeRows, type RecipeProps } from "../shared/scene-fixture";
import { useEffect, useState } from "react";
import type { SortingState } from "@tanstack/react-table";
import { makeScenes, type Scene } from "../shared/scene-fixture";
import {
  standardColumns,
  rowId,
  useAppTable,
  DataGrid,
  Pager,
} from "../shared/table-engine";

function fetchPage(
  fixture: Scene[],
  term: string,
  sorting: SortingState,
  page: number,
  size: number,
) {
  const rows = fixture.filter((r) =>
    (r.site + " " + r.id + " " + r.sensor)
      .toLowerCase()
      .includes(term.toLowerCase()),
  );
  const sort = sorting[0];
  if (sort) {
    const field = sort.id as keyof Omit<Scene, "children">;
    rows.sort(
      (a, b) =>
        String(a[field]).localeCompare(String(b[field]), "en", {
          numeric: true,
        }) * (sort.desc ? -1 : 1),
    );
  }
  return {
    total: rows.length,
    rows: rows.slice(page * size, (page + 1) * size),
  };
}
export function Example(props: RecipeProps = {}) {
  const [fixture] = useRecipeRows(props, () => makeScenes(487));
  const [manual, setManual] = useState(true);
  const [term, setTerm] = useState(""),
    [sorting, setSorting] = useState<SortingState>([]),
    [page, setPage] = useState({ pageIndex: 0, pageSize: 6 });
  const [result, setResult] = useState(() => fetchPage(fixture, "", [], 0, 6)),
    [pending, setPending] = useState(false),
    [failed, setFailed] = useState(false),
    [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!manual) {
      setPending(false);
      return;
    }
    setPending(true);
    const timer = setTimeout(() => {
      if (!failed)
        setResult(
          fetchPage(fixture, term, sorting, page.pageIndex, page.pageSize),
        );
      setPending(false);
    }, 260);
    return () => clearTimeout(timer);
  }, [fixture, manual, term, sorting, page, failed, attempt]);
  const t = useAppTable({
    columns: standardColumns,
    data: manual ? result.rows : fixture,
    getRowId: rowId,
    rowCount: manual ? result.total : undefined,
    manualPagination: manual,
    manualSorting: manual,
    manualFiltering: manual,
    enableMultiSort: false,
    state: { sorting, pagination: page, globalFilter: term },
    onPaginationChange: setPage,
    onSortingChange: (up) => {
      setPage((p) => ({ ...p, pageIndex: 0 }));
      setSorting(up);
    },
  });
  return (
    <>
      <div className="ta-tools">
        <select
          aria-label="Data processing"
          value={manual ? "endpoint" : "client"}
          onChange={(e) => {
            setManual(e.target.value === "endpoint");
            setPage({ ...page, pageIndex: 0 });
            setFailed(false);
          }}
        >
          <option value="endpoint">Manual endpoint</option>
          <option value="client">Client row models</option>
        </select>
        <input
          aria-label="Endpoint query"
          placeholder="Search endpoint…"
          value={term}
          onChange={(e) => {
            setTerm(e.target.value);
            setPage({ ...page, pageIndex: 0 });
          }}
        />
        <button onClick={() => setFailed(true)} disabled={failed || !manual}>
          Simulate failure
        </button>
        <span>
          Local endpoint fixture · {fixture.length.toLocaleString()} records
        </span>
      </div>
      {failed ? (
        <div className="ta-empty" role="alert">
          <b>Page request failed</b>
          <p>The last successful page is retained.</p>
          <button
            onClick={() => {
              setFailed(false);
              setAttempt(attempt + 1);
            }}
          >
            Retry request
          </button>
        </div>
      ) : (
        <div aria-busy={pending}>
          <DataGrid table={t} />
          <Pager table={t} />
        </div>
      )}
      <div className="ta-foot" role="status">
        {!manual
          ? "Processed locally"
          : pending
            ? "Fetching page…"
            : failed
              ? "Request failed"
              : "Request complete"}{" "}
        · offset {page.pageIndex * page.pageSize} · limit {page.pageSize}
      </div>
    </>
  );
}
