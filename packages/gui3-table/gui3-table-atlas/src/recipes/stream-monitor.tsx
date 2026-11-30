import { useRecipeRows, type RecipeProps } from "../shared/scene-fixture";
import { useState, useEffect, useRef, useMemo } from "react";
import { makeScenes } from "../shared/scene-fixture";
import { col, rowId, useAppTable, GridHead } from "../shared/table-engine";
const cols = col.columns([
  col.accessor("id", { header: "Event" }),
  col.accessor("site", { header: "Location" }),
  col.accessor("sensor", { header: "Instrument" }),
  col.accessor("cloud", { header: "Cloud" }),
  col.display({ id: "quality", header: "Quality check" }),
]);
export function Example(props: RecipeProps = {}) {
  const [feed] = useRecipeRows(props, () => makeScenes(180));
  const [requested, setCursor] = useState(12),
    [live, setLive] = useState(false),
    [busy, setBusy] = useState(false);
  const cursor = Math.min(requested, feed.length);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null),
    viewport = useRef<HTMLDivElement>(null);
  function load() {
    if (timer.current || cursor >= feed.length) return;
    setBusy(true);
    timer.current = setTimeout(() => {
      setCursor((v) => Math.min(feed.length, v + 12));
      setBusy(false);
      timer.current = null;
    }, 220);
  }
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  useEffect(() => {
    if (!live || cursor >= feed.length) return;
    const id = setInterval(
      () => setCursor((v) => Math.min(feed.length, v + 1)),
      950,
    );
    return () => clearInterval(id);
  }, [live, cursor, feed.length]);
  useEffect(() => {
    if (live && viewport.current)
      viewport.current.scrollTop = viewport.current.scrollHeight;
  }, [live, cursor, feed.length]);
  const records = useMemo(() => feed.slice(0, cursor), [cursor, feed]);
  const t = useAppTable({
    data: records,
    columns: cols,
    getRowId: rowId,
    manualPagination: true,
  });
  return (
    <>
      <div className="ta-tools">
        <button aria-pressed={live} onClick={() => setLive(!live)}>
          {live ? "Pause tail" : "Follow tail"}
        </button>
        <button disabled={busy || cursor >= feed.length} onClick={load}>
          Load next 12
        </button>
        <span>Simulated event stream</span>
      </div>
      <div
        className="ta-scroll"
        style={{ maxHeight: 325 }}
        ref={viewport}
        onScroll={(e) => {
          const el = e.currentTarget;
          if (!live && el.scrollTop + el.clientHeight >= el.scrollHeight - 6)
            load();
        }}
      >
        <table>
          <GridHead table={t} />
          <tbody>
            {t.getRowModel().rows.map((r) => (
              <tr key={r.id}>
                {r.getVisibleCells().map((c) => (
                  <td key={c.id}>
                    {c.column.id === "quality" ? (
                      <QualityCheck id={r.id} />
                    ) : (
                      String(c.getValue())
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="ta-foot" role="status">
        {busy
          ? "Loading next cursor…"
          : cursor >= feed.length
            ? "End of fixture"
            : "Cursor " + feed[cursor - 1].id}{" "}
        · {cursor} events loaded
      </div>
    </>
  );
}

function QualityCheck({ id }: { id: string }) {
  const [phase, setPhase] = useState("Check"),
    [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (phase !== "Checking…") return;
    const timer = setTimeout(
      () =>
        setPhase(
          Number(id.slice(-1)) % 4 === 0 && attempt === 1
            ? "Retry"
            : "Verified",
        ),
      400,
    );
    return () => clearTimeout(timer);
  }, [phase, attempt, id]);
  return (
    <button
      disabled={phase === "Checking…" || phase === "Verified"}
      aria-label={phase + " " + id}
      onClick={() => {
        setAttempt((n) => n + 1);
        setPhase("Checking…");
      }}
    >
      {phase}
    </button>
  );
}
