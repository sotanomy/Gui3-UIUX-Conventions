import { Button } from "@gui3/primitives";
import { useLayoutEffect, useRef } from "react";
import { useSelector } from "@tanstack/react-store";
import {
  isRowSelected,
  selectedCount,
  setRowsSelected,
  type SelectionStore,
} from "./selection.js";
import type { RowId, TableQuery, TableSlots } from "./types.js";

export function PageCheckbox({
  store,
  ids,
}: {
  store: SelectionStore;
  ids: RowId[];
}) {
  const status = useSelector(store, (selection) => {
    if (!ids.length) return "none";
    const first = isRowSelected(selection, ids[0]!);
    return ids.some((id) => first !== isRowSelected(selection, id))
      ? "mixed"
      : first
        ? "all"
        : "none";
  });
  const ref = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    if (ref.current) ref.current.indeterminate = status === "mixed";
  }, [status]);
  return (
    <input
      ref={ref}
      type="checkbox"
      aria-label="Select this page"
      disabled={!ids.length}
      checked={status === "all"}
      onChange={(event) => setRowsSelected(store, ids, event.target.checked)}
    />
  );
}
export function SelectionBar<R>({
  store,
  total,
  query,
  bulk,
  actions,
}: {
  store: SelectionStore;
  total: number;
  query: TableQuery;
  bulk: boolean;
  actions: TableSlots<R>["bulkActions"];
}) {
  const s = useSelector(store);
  const count = selectedCount(s, total);
  return (
    <div className="g3-table-selection">
      <span aria-live="polite">{count.toLocaleString()} selected</span>
      {bulk && total > 0 && (s.mode !== "matching" || s.excluded.size > 0) && (
        <Button
          onCommand={() =>
            store.setState(() => ({
              mode: "matching",
              query: { search: query.search, filters: { ...query.filters } },
              excluded: new Set(),
            }))
          }
        >
          Select all {total.toLocaleString()} matching rows
        </Button>
      )}
      {count > 0 && (
        <Button
          onCommand={() =>
            store.setState(() => ({ mode: "explicit", ids: new Set() }))
          }
        >
          Clear selection
        </Button>
      )}
      {count > 0 && actions?.(s, count)}
    </div>
  );
}
