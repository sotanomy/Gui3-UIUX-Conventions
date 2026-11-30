import { useRecipeRows, type RecipeProps } from "../shared/scene-fixture";
import { useState, useEffect, useMemo } from "react";
import { rankItem, compareItems } from "@tanstack/match-sorter-utils";
import { scenes } from "../shared/scene-fixture";
import {
  rowId,
  useAppTable,
  standardColumns,
  DataGrid,
  Pager,
} from "../shared/table-engine";

const base = {
  q: "",
  field: "sensor",
  op: "is",
  value: "",
  cap: 100,
  low: 0,
  view: "full",
  sort: "",
  desc: false,
};
function readQuery() {
  const p = new URLSearchParams(typeof location==="undefined"?"":location.search),
    sort = p.get("sort") || "";
  const field = ["coverage", "region", "sensor"].includes(p.get("field") || "")
    ? p.get("field")!
    : "sensor";
  const cap = Math.min(100, Math.max(0, Number(p.get("cap") ?? 100) || 0));
  return {
    low: Math.min(cap, Math.max(0, Number(p.get("low")) || 0)),
    view: p.get("view") === "summary" ? "summary" : "full",
    q: p.get("q") || "",
    field,
    op:
      field === "coverage"
        ? p.get("op") === "at most"
          ? "at most"
          : "at least"
        : p.get("op") === "is not"
          ? "is not"
          : "is",
    value: p.get("value") || "",
    cap,
    sort: ["region", "site", "sensor", "coverage", "cloud", "status"].includes(
      sort,
    )
      ? sort
      : "",
    desc: p.get("desc") === "1",
  };
}
export function Example(props: RecipeProps = {}) {
  const [records] = useRecipeRows(props, () => scenes);
  const [query, set] = useState(readQuery);
  useEffect(() => {
    const restore = () => set(readQuery());
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  function change(patch: Partial<typeof base>) {
    const state = { ...query, ...patch };
    set(state);
    const url = new URL(location.href);
    Object.entries(state).forEach(([key, v]) => {
      if (v === base[key as keyof typeof base]) url.searchParams.delete(key);
      else url.searchParams.set(key, typeof v === "boolean" ? "1" : String(v));
    });
    try {
      history.replaceState(null, "", url);
    } catch {
      /* Embedded file previews can restrict History. */
    }
  }
  const matches = useMemo(() => {
    const ranked = records
      .filter(
        (r) =>
          !query.value ||
          (query.field === "coverage"
            ? query.op === "at least"
              ? r.coverage >= Number(query.value)
              : r.coverage <= Number(query.value)
            : (r[query.field as "sensor" | "region"] === query.value) ===
              (query.op === "is")),
      )
      .map((r) => ({
        r,
        rank: rankItem(
          [r.id, r.site, r.region, r.sensor, r.status].join(" "),
          query.q,
        ),
      }))
      .filter((m) => !query.q || m.rank.passed);
    return (
      query.q ? ranked.sort((a, b) => compareItems(a.rank, b.rank)) : ranked
    ).map((m) => m.r);
  }, [records, query.q, query.field, query.op, query.value]);
  const data = useMemo(
    () => matches.filter((r) => r.cloud >= query.low && r.cloud <= query.cap),
    [matches, query.cap, query.low],
  );
  const t = useAppTable({
    columns: standardColumns,
    data,
    getRowId: rowId,
    state: {
      columnVisibility:
        query.view === "summary" ? { sensor: false, region: false } : {},
      sorting: query.sort ? [{ id: query.sort, desc: query.desc }] : [],
    },
    initialState: { pagination: { pageIndex: 0, pageSize: 6 } },
    onSortingChange: (up) => {
      const list =
        typeof up === "function"
          ? up(query.sort ? [{ id: query.sort, desc: query.desc }] : [])
          : up;
      change({ sort: list[0]?.id || "", desc: list[0]?.desc || false });
    },
  });
  const values = Array.from(
    new Set(records.map((r) => r[query.field as "sensor" | "region"])),
  );
  return (
    <>
      <div className="ta-tools">
        <input
          aria-label="Ranked search"
          placeholder="Find a site or sensor…"
          value={query.q}
          onChange={(e) => change({ q: e.target.value })}
        />
        <select
          aria-label="Filter field"
          value={query.field}
          onChange={(e) =>
            change({
              field: e.target.value,
              value: "",
              op: e.target.value === "coverage" ? "at least" : "is",
            })
          }
        >
          <option>sensor</option>
          <option>region</option>
          <option>coverage</option>
        </select>
        <select
          aria-label="Operator"
          value={query.op}
          onChange={(e) => change({ op: e.target.value })}
        >
          {(query.field === "coverage"
            ? ["at least", "at most"]
            : ["is", "is not"]
          ).map((op) => (
            <option key={op}>{op}</option>
          ))}
        </select>
        {query.field === "coverage" ? (
          <input
            aria-label="Area threshold"
            type="number"
            min="0"
            placeholder="Area (km²)"
            value={query.value}
            onChange={(e) => change({ value: e.target.value })}
          />
        ) : (
          <select
            aria-label="Filter value"
            value={query.value}
            onChange={(e) => change({ value: e.target.value })}
          >
            <option value="">Any value</option>
            {values.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        )}
        <select
          aria-label="Query view"
          value={query.view}
          onChange={(e) => change({ view: e.target.value })}
        >
          <option value="full">Full view</option>
          <option value="summary">Summary view</option>
        </select>
        <button onClick={() => change(base)}>Reset</button>
      </div>
      <div className="ta-range">
        <label>
          Cloud ≥ {query.low}%{" "}
          <input
            type="range"
            aria-label="Minimum cloud cover"
            min="0"
            max={query.cap}
            value={query.low}
            onChange={(e) => change({ low: Number(e.target.value) })}
          />
        </label>
        <label>
          Cloud ≤ {query.cap}%{" "}
          <input
            aria-label="Maximum cloud cover"
            type="range"
            min={query.low}
            max="100"
            value={query.cap}
            onChange={(e) => change({ cap: Number(e.target.value) })}
          />
        </label>
        <div className="ta-hist" aria-label="Cloud cover distribution">
          {Array.from({ length: 10 }, (_, i) => {
            const n = matches.filter(
              (r) => Math.floor(r.cloud / 10) === i,
            ).length;
            return (
              <button
                key={i}
                style={{
                  height: 4 + n * 3,
                  opacity: i * 10 > query.cap ? 0.25 : 1,
                }}
                title={i * 10 + "–" + (i * 10 + 9) + "% · " + n + " scenes"}
                aria-label={"Set cloud cap to " + (i * 10 + 9)}
                onClick={() =>
                  change({
                    cap: i * 10 + 9,
                    low: Math.min(query.low, i * 10 + 9),
                  })
                }
              />
            );
          })}
        </div>
      </div>
      <DataGrid table={t} />
      <Pager table={t} />
    </>
  );
}
