import { useRecipeRows, type RecipeProps } from "../shared/scene-fixture";
import { useEffect, useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { makeScenes } from "../shared/scene-fixture";
import { col, rowId, useAppTable } from "../shared/table-engine";

const columns = col.columns(
  Array.from({ length: 80 }, (_, j) =>
    col.accessor((r) => (r.coverage * (j + 3) + r.cloud) % 997, {
      id: "band-" + (j + 1),
      header: "Band " + (j + 1),
    }),
  ),
);
export function Example(props: RecipeProps = {}) {
  const [data] = useRecipeRows(props, () => makeScenes(12000));
  const el = useRef<HTMLDivElement>(null),
    [tall, setTall] = useState(false);
  const probe = useRef<HTMLSpanElement>(null);
  const [geometry, setGeometry] = useState({ row: 32, header: 28 });
  useEffect(() => {
    const element = probe.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const {width: header, height: row} = entry.contentRect;
      if (row && header) setGeometry(previous =>
        previous.row === row && previous.header === header ? previous : {row,header});
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const t = useAppTable({
    data,
    columns,
    getRowId: rowId,
    manualPagination: true,
  });
  const rows = t.getRowModel().rows,
    cols = t.getAllLeafColumns(),
    height = (i: number) => geometry.row + (tall && i % 5 === 0 ? 26 : 0);
  const vr = useVirtualizer({
    count: rows.length,
    getScrollElement: () => el.current,
    estimateSize: height,
    overscan: 5,
  });
  useEffect(() => { vr.measure(); }, [geometry.row, tall, vr]);
  const vc = useVirtualizer({
    horizontal: true,
    count: cols.length,
    getScrollElement: () => el.current,
    estimateSize: () => 92,
    overscan: 2,
  });
  const x = vc.getVirtualItems(),
    y = vr.getVirtualItems();
  return (
    <>
      <span aria-hidden="true" className="ta-density-probe" ref={probe} />
      <div className="ta-tools">
        <b>{data.length.toLocaleString()} scenes × 80 bands</b>
        <button
          aria-pressed={tall}
          onClick={() => {
            setTall(!tall);
          }}
        >
          Show row notes
        </button>
        <button
          onClick={() => {
            vr.scrollToIndex(Math.max(0, Math.min(data.length - 1, 9000)), {
              align: "start",
            });
            vc.scrollToIndex(49, { align: "start" });
          }}
        >
          Jump to band 50 / row {Math.min(data.length, 9001).toLocaleString()}
        </button>
        <button
          onClick={() => {
            vr.scrollToOffset(0);
            vc.scrollToOffset(0);
          }}
        >
          Origin
        </button>
      </div>
      <div
        className="ta-virtual"
        role="region"
        tabIndex={0}
        aria-label="Scrollable sensor matrix"
        ref={el}
      >
        <div
          role="table"
          aria-rowcount={rows.length + 1}
          aria-colcount={cols.length}
          style={{
            width: vc.getTotalSize(),
            height: vr.getTotalSize() + geometry.header,
            position: "relative",
          }}
        >
          <div role="row" className="ta-vhead">
            {x.map((c) => (
              <b
                role="columnheader"
                aria-colindex={c.index + 1}
                key={c.key as number}
                style={{ left: c.start, width: c.size }}
              >
                Band {c.index + 1}
              </b>
            ))}
          </div>
          {y.map((v) => (
            <div
              role="row"
              aria-rowindex={v.index + 2}
              key={v.key as number}
              style={{
                position: "absolute",
                top: v.start + geometry.header,
                height: height(v.index),
                width: "100%",
              }}
            >
              {x.map((c) => (
                <span
                  role="cell"
                  className="ta-vcell"
                  key={c.key as number}
                  style={{ left: c.start, width: c.size, height: "100%" }}
                  title={rows[v.index].id + " · " + cols[c.index].id}
                >
                  {String(rows[v.index].getValue(cols[c.index].id))}
                  {tall && v.index % 5 === 0 && (
                    <small>{rows[v.index].id}</small>
                  )}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="ta-foot">
        <span>
          Rendered window · {y.length} rows × {x.length} columns
        </span>
        <span>Sampled intensity</span>
      </div>
    </>
  );
}
