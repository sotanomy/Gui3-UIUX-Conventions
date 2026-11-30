import { Store } from "@tanstack/store";
import type { RowId, TableQuery } from "./types.js";

export type Selection =
  | { mode: "explicit"; ids: ReadonlySet<RowId> }
  | {
      mode: "matching";
      query: Pick<TableQuery, "search" | "filters">;
      excluded: ReadonlySet<RowId>;
    };
export type SelectionStore = Store<Selection>;
export function createSelectionStore(): SelectionStore {
  return new Store<Selection>({ mode: "explicit", ids: new Set<RowId>() });
}
/** For a matching descriptor, id must belong to the descriptor's result set. */
export function isRowSelected(selection: Selection, id: RowId) {
  return selection.mode === "matching"
    ? !selection.excluded.has(id)
    : selection.ids.has(id);
}
export function selectedCount(s: Selection, total: number) {
  return s.mode === "matching"
    ? Math.max(0, total - s.excluded.size)
    : s.ids.size;
}
export function setRowsSelected(
  store: SelectionStore,
  ids: RowId[],
  checked: boolean,
  single = false,
) {
  store.setState((s) => {
    if (single)
      return { mode: "explicit", ids: new Set(checked ? ids.slice(-1) : []) };
    const keys = new Set(s.mode === "matching" ? s.excluded : s.ids);
    for (const id of ids) {
      if (s.mode === "matching" ? !checked : checked) keys.add(id);
      else keys.delete(id);
    }
    return s.mode === "matching"
      ? { ...s, excluded: keys }
      : { mode: "explicit", ids: keys };
  });
}
