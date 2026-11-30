import {
  columnFacetingFeature,
  columnFilteringFeature,
  constructTable,
  createFacetedRowModel,
  createFacetedUniqueValues,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  type ColumnDef,
} from "@tanstack/table-core";
import { storeReactivityBindings } from "@tanstack/table-core/store-reactivity-bindings";
import type { Facets, Page, TableColumn, TableQuery } from "./types.js";

export const defaultQuery: TableQuery = {
  search: "",
  filters: {},
  sorting: [],
  pageIndex: 0,
  pageSize: 50,
};

const features = tableFeatures({
  coreReactivityFeature: storeReactivityBindings(),
  columnFilteringFeature,
  globalFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  columnFacetingFeature,
  facetedRowModel: createFacetedRowModel(),
  facetedUniqueValues: createFacetedUniqueValues(),
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
});

type QueryResult<R> = Page<R> & { facets: Facets };

/** Bind one immutable dataset to TanStack so paging and sorting can reuse upstream models. */
export function createClientQuery<R>(
  rows: readonly R[],
  columns: readonly TableColumn<R>[],
): (query: TableQuery) => QueryResult<R> {
  // The public query helper accepts primitive records as well as object records.
  type Entry = { record: R };
  const definitions: ColumnDef<typeof features, Entry>[] = columns.map((column) => ({
    id: column.id,
    accessorFn: (entry) => column.value(entry.record) ?? undefined,
    getUniqueValues: (entry) => [String(column.value(entry.record) ?? "")],
    filterFn: (row, id, value) => String(row.getValue(id) ?? "") === value,
    sortUndefined: "last",
    sortFn: (a, b, id) => {
      type Value = NonNullable<ReturnType<typeof column.value>>;
      const left = a.getValue<Value>(id), right = b.getValue<Value>(id);
      return left < right ? -1 : left > right ? 1 : 0;
    },
  }));
  const ids = new Set(columns.map((c) => c.id));
  const facetedColumns = columns.filter((c) => c.facets);
  const table = constructTable({
    features,
    columns: definitions,
    data: rows.map((record) => ({ record })),
    autoResetPageIndex: false,
    // Global search runs one row predicate. Each word can match a different column.
    getColumnCanGlobalFilter: (column) => column.id === columns[0]?.id,
    globalFilterFn: (row, _id, words: string[]) => words.every((word) =>
      columns.some((column) => {
        const value = row.getValue(column.id);
        return value != null && String(value).toLowerCase().includes(word);
      }),
    ),
  });
  let previous: TableQuery | undefined;
  return (query) => {
    if (!columns.length && query.search.trim()) return { rows: [], total: 0, facets: {} };
    if (query.search !== previous?.search) {
      const search = query.search.trim().toLowerCase();
      table.setGlobalFilter(search ? search.split(/\s+/) : undefined);
    }
    if (query.filters !== previous?.filters) {
      table.setColumnFilters(Object.entries(query.filters)
        .filter(([id, value]) => ids.has(id) && value !== "")
        .map(([id, value]) => ({ id, value })));
    }
    if (query.sorting !== previous?.sorting) table.setSorting(query.sorting.filter(({id}) => ids.has(id)));
    if (query.pageSize !== previous?.pageSize || query.pageIndex !== previous?.pageIndex) {
      table.setPagination({
        pageSize: Math.max(1, Math.floor(query.pageSize)),
        pageIndex: Math.max(0, query.pageIndex),
      });
    }
    previous = query;
    const resultRows = table.getRowModel().rows;
    const facets: Facets = {};
    for (const column of facetedColumns) {
      const counts = new Map(column.facets!.map((value) => [value, 0]));
      for (const [value, count] of table.getColumn(column.id)!.getFacetedUniqueValues()) {
        counts.set(value, count);
      }
      facets[column.id] = Array.from(counts, ([value, count]) => ({ value, count }));
    }
    return {
      rows: resultRows.map((row) => row.original.record),
      total: table.getFilteredRowModel().rows.length,
      facets,
    };
  };
}

export function queryRows<R>(
  rows: readonly R[],
  columns: readonly TableColumn<R>[],
  query: TableQuery,
): QueryResult<R> {
  return createClientQuery(rows, columns)(query);
}
