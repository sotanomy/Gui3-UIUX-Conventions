import { Button } from "@gui3/primitives";
import { memo, useRef } from "react";
import { useSelector } from "@tanstack/react-store";
import { isRowSelected, type SelectionStore } from "./selection.js";
import { GridCell, type CellLayout, type OpenDetail } from "./GridCell.js";
import type { DataGridProps, RowId } from "./types.js";

export type ColumnSlot<R> =
  { layout: CellLayout<R> } | { gap: number; key: string };
interface Props<R> {
  row: R;
  id: RowId;
  index: number;
  absoluteIndex: number;
  entry: boolean;
  slots: ColumnSlot<R>[];
  store: SelectionStore;
  toggle: (index: number, span: boolean) => void;
  onEdit: DataGridProps<R>["onEdit"];
  onRender: DataGridProps<R>["onRender"];
  onDetail?: OpenDetail<R>;
  onInspect?: (row: R, trigger: HTMLElement) => void;
}
function GridRowImpl<R>({
  row,
  id,
  index,
  absoluteIndex,
  entry,
  slots,
  store,
  toggle,
  onEdit,
  onDetail,
  onRender,
  onInspect,
}: Props<R>) {
  const inspectTrigger = useRef<HTMLButtonElement>(null);
  const selected = useSelector(store, (s) => isRowSelected(s, id));
  onRender?.("row", id);
  return (
    <tr
      role="row"
      aria-selected={selected}
      aria-rowindex={absoluteIndex + 2}
      data-row-index={index}
      data-row-id={id}
      onClick={(e) => {
        if (
          e.shiftKey &&
          (e.target as HTMLElement).closest("td") &&
          !(e.target as HTMLElement).closest("button,input")
        ) {
          e.preventDefault();
          toggle(index, true);
        }
      }}
    >
      <td
        role="gridcell"
        aria-colindex={1}
        className="g3-table-check"
        data-pin="start"
      >
        <input
          type="checkbox"
          aria-label={"Select row " + id}
          checked={selected}
          tabIndex={-1}
          onChange={() => {}}
          onClick={(e) => toggle(index, e.shiftKey)}
        />
      </td>
      {slots.map((slot) =>
        "gap" in slot ? (
          <td
            key={slot.key}
            role="presentation"
            aria-hidden="true"
            className="g3-table-gap"
            style={{ width: slot.gap }}
          />
        ) : (
          <GridCell
            key={slot.layout.column.id}
            row={row}
            layout={slot.layout}
            entry={entry && slot.layout.index === 0}
            onDetail={onDetail}
            onEdit={onEdit}
          />
        ),
      )}
      {onInspect && (
        <td role="gridcell" className="g3-table-inspect">
          <Button
            ref={inspectTrigger}
            aria-label={"Inspect row " + id}
            onCommand={() => {
              if (inspectTrigger.current)
                onInspect(row, inspectTrigger.current);
            }}
          >
            Inspect
          </Button>
        </td>
      )}
    </tr>
  );
}
export const GridRow = memo(GridRowImpl) as typeof GridRowImpl;
