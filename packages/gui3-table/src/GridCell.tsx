import { useRef, useState } from "react";
import { Button } from "@gui3/primitives";
import type { CSSProperties } from "react";
import type { DataGridProps, TableColumn } from "./types.js";
import { TableCommandIcon } from "./TableCommandIcon.js";

export type OpenDetail<R> = (
  row: R,
  column: TableColumn<R>,
  trigger: HTMLElement,
) => void;
export interface CellLayout<R> {
  column: TableColumn<R>;
  style: CSSProperties;
  index: number;
  pinned?: "start" | "end";
}
const money = new Map<string, Intl.NumberFormat>();
function formatMoney(value: number, currency: string) {
  let formatter = money.get(currency);
  if (!formatter) {
    formatter = new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
    });
    money.set(currency, formatter);
  }
  return formatter.format(value);
}
export function GridCell<R>({
  row,
  layout,
  entry,
  onEdit,
  onDetail,
}: {
  row: R;
  layout: CellLayout<R>;
  entry: boolean;
  onEdit: DataGridProps<R>["onEdit"];
  onDetail?: OpenDetail<R>;
}) {
  const { column, style, index, pinned } = layout;
  const raw = column.value(row);
  const [draft, setDraft] = useState<string | null>(null);
  const cell = useRef<HTMLTableCellElement>(null);
  const editable = column.editable && !!onEdit && column.kind !== "chart";
  const restore = () => {
    setDraft(null);
    cell.current?.focus({ preventScroll: true });
  };
  const edit = () => {
    if (editable) setDraft(String(raw ?? ""));
  };
  const numeric = column.kind === "number" || column.kind === "currency";
  const chart = column.kind === "chart" && onDetail;
  const button = useRef<HTMLButtonElement>(null);
  const activate = () => {
    if (chart && button.current) chart(row, column, button.current);
  };
  const content = column.format
    ? column.format(row)
    : raw == null
      ? "—"
      : column.kind === "currency"
        ? formatMoney(Number(raw), column.currency ?? "USD")
        : column.kind === "boolean"
          ? raw
            ? "Yes"
            : "No"
          : String(raw);
  return (
    <td
      ref={cell}
      role="gridcell"
      aria-colindex={index + 2}
      data-column-id={column.id}
      data-col-index={index}
      data-pin={pinned}
      data-numeric={numeric || undefined}
      data-editable={editable || undefined}
      style={style}
      tabIndex={entry ? 0 : -1}
      onClick={(e) => {
        if (e.currentTarget === e.target)
          e.currentTarget.focus({ preventScroll: true });
      }}
      onDoubleClick={edit}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget || !["Enter", "F2"].includes(e.key))
          return;
        if (editable) {
          e.preventDefault();
          edit();
        } else if (chart) {
          e.preventDefault();
          cell.current?.querySelector("button")?.focus();
          cell.current?.querySelector("button")?.click();
        }
      }}
    >
      {draft !== null ? (
        <input
          aria-label={"Edit " + column.label}
          autoFocus
          required={numeric}
          type={numeric ? "number" : "text"}
          step={numeric ? "any" : undefined}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => setDraft(null)}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Escape") {
              e.preventDefault();
              restore();
            }
            if (e.key === "Enter" && e.currentTarget.reportValidity()) {
              const bool = draft.trim().toLowerCase();
              if (
                column.kind === "boolean" &&
                !["true", "false", "yes", "no"].includes(bool)
              ) {
                e.currentTarget.setCustomValidity("Enter true or false.");
                e.currentTarget.reportValidity();
                e.currentTarget.setCustomValidity("");
                return;
              }
              e.preventDefault();
              onEdit?.(
                row,
                column,
                numeric
                  ? Number(draft)
                  : column.kind === "boolean"
                    ? ["true", "yes"].includes(bool)
                    : draft,
              );
              restore();
            }
          }}
        />
      ) : chart ? (
        <Button
          ref={button}
          tabIndex={-1}
          className="g3-table-chart"
          aria-label={"Open chart detail for " + column.label}
          onCommand={activate}
        >
          <TableCommandIcon name="graph" />
          {column.format && content}
        </Button>
      ) : (
        content
      )}
    </td>
  );
}
