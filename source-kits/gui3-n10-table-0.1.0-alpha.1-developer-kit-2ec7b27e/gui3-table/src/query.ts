import type { Facets, Page, TableColumn, TableQuery } from "./types.js";

export const defaultQuery: TableQuery = {
  search: "",
  filters: {},
  sorting: [],
  pageIndex: 0,
  pageSize: 50,
};

/** Shared, deterministic adapter. Facet counts apply search and every OTHER facet. */
export function queryRows<R>(
  rows: readonly R[],
  columns: readonly TableColumn<R>[],
  query: TableQuery,
): Page<R> & { facets: Facets } {
  const byId = new Map(columns.map((c) => [c.id, c]));
  const terms = query.search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const searched = terms.length
    ? rows.filter((row) => {
        return terms.every((term) =>
          columns.some((column) => {
            const raw = column.value(row);
            return raw != null && String(raw).toLowerCase().includes(term);
          }),
        );
      })
    : rows;
  const active = Object.entries(query.filters).filter(
    ([key, value]) => value !== "" && byId.has(key),
  );
  const matches = (row: R, skip?: string) =>
    active.every(
      ([key, value]) =>
        key === skip || String(byId.get(key)!.value(row) ?? "") === value,
    );
  const facets: Facets = {};
  for (const column of columns.filter((c) => c.facets)) {
    const counts = new Map(column.facets!.map((value) => [value, 0]));
    for (const row of searched) {
      if (!matches(row, column.id)) continue;
      const value = String(column.value(row) ?? "");
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    facets[column.id] = Array.from(counts, ([value, count]) => ({
      value,
      count,
    }));
  }
  const filtered = active.length
    ? searched.filter((row) => matches(row))
    : searched;
  const order = query.sorting.flatMap(({ id, desc }) => {
    const column = byId.get(id);
    return column ? [{ column, desc }] : [];
  });
  const ordered = order.length
    ? [...filtered].sort((left, right) => {
        for (const { column, desc } of order) {
          const a = column.value(left),
            b = column.value(right);
          if (a == null || b == null) {
            if (a == null && b == null) continue;
            return a == null ? 1 : -1;
          }
          const cmp = a < b ? -1 : a > b ? 1 : 0;
          if (cmp) return desc ? -cmp : cmp;
        }
        return 0;
      })
    : filtered;
  const size = Math.max(1, Math.floor(query.pageSize));
  const start = Math.max(0, query.pageIndex) * size;
  return {
    rows: ordered.slice(start, start + size),
    total: ordered.length,
    facets,
  };
}
