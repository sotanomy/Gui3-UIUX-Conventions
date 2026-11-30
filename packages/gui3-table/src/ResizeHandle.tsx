import { useRef } from "react";
import type { TableColumn } from "./types.js";

export function sizeVariable(id: string, index: number) {
  return /^[a-z][a-z\d-]*$/i.test(id)
    ? "--col-" + id + "-size"
    : "--g3-table-column-" + index;
}
export function ResizeHandle<R>({
  column,
  size,
  index,
  onSize,
}: {
  column: TableColumn<R>;
  size: number;
  index: number;
  onSize: (n: number) => void;
}) {
  const drag = useRef<{
    x: number;
    width: number;
    next: number;
    dir: number;
  } | null>(null);
  const min = column.minWidth ?? 56,
    max = column.maxWidth ?? 900;
  const clamp = (value: number) =>
    Math.max(min, Math.min(max, Math.round(value)));
  return (
    <span
      role="separator"
      tabIndex={0}
      aria-orientation="vertical"
      aria-label={"Resize " + column.label}
      aria-valuenow={size}
      aria-valuemin={min}
      aria-valuemax={max}
      className="g3-table-resizer"
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        e.stopPropagation();
        const rtl =
          getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1;
        onSize(
          clamp(
            size +
              (e.key === "ArrowRight" ? 1 : -1) * rtl * (e.shiftKey ? 1 : 12),
          ),
        );
      }}
      onDoubleClick={() => onSize(clamp(column.width ?? 128))}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = {
          x: e.clientX,
          width: size,
          next: size,
          dir: getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1,
        };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        d.next = clamp(d.width + (e.clientX - d.x) * d.dir);
        e.currentTarget
          .closest("table")
          ?.style.setProperty(sizeVariable(column.id, index), d.next + "px");
      }}
      onLostPointerCapture={(e) => {
        if (drag.current) {
          e.currentTarget
            .closest("table")
            ?.style.setProperty(
              sizeVariable(column.id, index),
              drag.current.width + "px",
            );
          drag.current = null;
        }
      }}
      onPointerUp={(e) => {
        if (!drag.current) return;
        const next = drag.current.next;
        drag.current = null;
        onSize(next);
        if (e.currentTarget.hasPointerCapture(e.pointerId))
          e.currentTarget.releasePointerCapture(e.pointerId);
      }}
    />
  );
}
