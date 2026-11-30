import { useState } from "react";
import {
  useAppTable,
  createAppColumnHelper,
  serverTable,
} from "../core/create-app-table";
import {
  useServerPage,
  type DataTableQueryParams,
  type LoadPage,
} from "../state/query";
type Item = { id: string; name: string };
const demo: Item[] = [
  { id: "a", name: "Calibration" },
  { id: "b", name: "Verification" },
  { id: "c", name: "Acquisition" },
];
const helper = createAppColumnHelper<Item>();
const cols = helper.columns([
  helper.accessor("name", {
    header: "Survey",
    sortFn: "text",
    filterFn: "includesString",
    meta: { kind: "text", label: "Survey" },
  }),
]);
export function ClientExample() {
  const t = useAppTable(
    {
      columns: cols,
      data: demo,
      getRowId: (r) => r.id,
      initialState: { pagination: { pageIndex: 0, pageSize: 8 } },
    },
    () => null,
  );
  return (
    <section>
      <button onClick={() => t.getColumn("name")?.toggleSorting()}>
        Sort by survey
      </button>
      <table>
        <thead>
          <tr>
            <th>Selected</th>
            <th>Survey</th>
          </tr>
        </thead>
        <t.Subscribe selector={(s) => s.sorting}>
          {() => (
            <tbody>
              {t.getRowModel().rows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <t.Subscribe selector={(s) => !!s.rowSelection[r.id]}>
                      {(checked) => (
                        <input
                          type="checkbox"
                          aria-label={"Select " + r.original.name}
                          checked={checked}
                          onChange={() => r.toggleSelected()}
                        />
                      )}
                    </t.Subscribe>
                  </td>
                  <td>{r.original.name}</td>
                </tr>
              ))}
            </tbody>
          )}
        </t.Subscribe>
      </table>
    </section>
  );
}
const remote = serverTable.createAppColumnHelper<Item>();
const fields = remote.columns([
  remote.accessor("name", {
    header: "Survey",
    meta: { kind: "text", label: "Survey" },
  }),
]);
const fixture: LoadPage<Item> = async (q, signal) => {
  signal.throwIfAborted();
  const filtered = demo.filter((r) =>
    r.name.toLowerCase().includes(q.search.toLowerCase()),
  );
  const offset = q.pagination.pageIndex * q.pagination.pageSize;
  return {
    rows: filtered.slice(offset, offset + q.pagination.pageSize),
    total: filtered.length,
  };
};
export function ServerExample({ load = fixture }: { load?: LoadPage<Item> }) {
  const [query, set] = useState<DataTableQueryParams>({
    search: "",
    sorting: [],
    pagination: { pageIndex: 0, pageSize: 2 },
  });
  const [revision, retry] = useState(0);
  const { result, phase, error } = useServerPage(query, load, revision);
  const t = serverTable.useAppTable({
    data: result?.rows ?? [],
    columns: fields,
    getRowId: (r) => r.id,
    rowCount: result?.total ?? 0,
    state: { pagination: query.pagination, sorting: query.sorting },
  });
  const page = query.pagination.pageIndex,
    change = (delta: number) =>
      set((q) => ({
        ...q,
        pagination: {
          ...q.pagination,
          pageIndex: q.pagination.pageIndex + delta,
        },
      }));
  return (
    <section>
      <label>
        Search{" "}
        <input
          value={query.search}
          onChange={(e) =>
            set({
              ...query,
              search: e.target.value,
              pagination: { ...query.pagination, pageIndex: 0 },
            })
          }
        />
      </label>
      <p role="status">{phase === "error" ? error : phase}</p>
      {phase === "error" && (
        <button onClick={() => retry(revision + 1)}>Retry</button>
      )}
      <table>
        <thead>
          <tr>
            <th>Survey</th>
          </tr>
        </thead>
        <tbody>
          {t.getRowModel().rows.map((r) => (
            <tr key={r.id}>
              <td>{r.original.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button
        disabled={page === 0 || phase !== "ready"}
        onClick={() => change(-1)}
      >
        Previous
      </button>
      <button
        disabled={!t.getCanNextPage() || phase !== "ready"}
        onClick={() => change(1)}
      >
        Next
      </button>
    </section>
  );
}
