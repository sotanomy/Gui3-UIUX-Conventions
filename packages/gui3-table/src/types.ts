import type { ReactNode } from "react";
import type { Selection, SelectionStore } from "./selection.js";

export type RowId = number | string;
export type CellKind =
  "text" | "number" | "currency" | "boolean" | "status" | "chart";
export interface TableColumn<R> {
  id: string;
  label: string;
  value: (row: R) => string | number | boolean | null | undefined;
  kind?: CellKind;
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  pin?: "start" | "end";
  /** Exact-value facet options, also usable for server-provided vocabularies. */
  facets?: readonly string[];
  editable?: boolean;
  currency?: string;
  format?: (row: R) => ReactNode;
}
export interface TableQuery {
  search: string;
  filters: Record<string, string>;
  sorting: { id: string; desc: boolean }[];
  pageIndex: number;
  pageSize: number;
}
export interface Page<R> {
  rows: R[];
  total: number;
  facets?: Facets;
}
export type DataSource<R> =
  | { mode: "client"; rows: readonly R[] }
  | {
      mode: "server";
      load: (query: TableQuery, signal: AbortSignal) => Promise<Page<R>>;
    };
export interface TableSlots<R> {
  chartDetail?: (context: {
    row: R;
    column: TableColumn<R>;
    close: () => void;
  }) => ReactNode;
  toolbarActions?: ReactNode;
  inspector?: (row: R) => ReactNode;
  bulkActions?: (selection: Selection, totalSelected: number) => ReactNode;
  savedViews?: ReactNode;
}
export interface DataGridProps<R> {
  label: string;
  columns: readonly TableColumn<R>[];
  source: DataSource<R>;
  getRowId: (row: R) => RowId;
  selectionMode?: "single" | "bulk";
  selectionStore?: SelectionStore;
  initialQuery?: Partial<TableQuery>;
  extensions?: readonly TableExtension<R>[];
  slots?: TableSlots<R>;
  onEdit?: (
    row: R,
    column: TableColumn<R>,
    value: string | number | boolean,
  ) => void;
  onQueryChange?: (query: TableQuery) => void;
  onRender?: (kind: "row" | "toolbar", id?: RowId) => void;
}
export type TableExtensionPoint =
  | "grouping"
  | "aggregation"
  | "treeData"
  | "facetedSidebar"
  | "cellRange"
  | "batchEditing"
  | "asyncCell";
/** Separate host entry points may consume this contract; no extension is loaded by Tier 1. */
export interface TableExtension<
  R,
  K extends TableExtensionPoint = TableExtensionPoint,
> {
  id: string;
  point: K;
  render: (context: {
    rows: readonly R[];
    query: TableQuery;
    selection: Selection;
  }) => ReactNode;
}
export interface FacetValue {
  value: string;
  count: number;
}
export type Facets = Record<string, FacetValue[]>;
export interface ToolbarProps<R> {
  label: string;
  query: TableQuery;
  setQuery: (patch: Partial<TableQuery>) => void;
  columns: readonly TableColumn<R>[];
  facets: Facets;
  pins: Record<string, "start" | "end" | undefined>;
  onPin: (columnId: string, side?: "start" | "end") => void;
  slots?: TableSlots<R>;
  onRender?: DataGridProps<R>["onRender"];
}
