import React, { useMemo, useState } from "react";
import {
  benchmark,
  benchmarkFolder,
  byId,
  catalog,
  collectionLabels,
  counts,
  directoryHref,
  entryHref,
  matchEntry,
  searchMatch,
  type Collection,
} from "./catalog";
import { Icon } from "./parts";

export function Directory({ family }: { family: Collection }) {
  const [query, search] = useState(""),
    [pattern, setPattern] = useState("");
  const groupEntries = useMemo(
    () => catalog.filter((e) => family === "all" || e.collection === family),
    [family],
  );
  const patterns = [...new Set(groupEntries.map((e) => e.pattern))].sort();
  const rows = groupEntries.filter(
    (e) => (!pattern || e.pattern === pattern) && matchEntry(e, query),
  );
  return (
    <section className="cw-page">
      <div className="cw-kicker">Framework / Library</div>
      <h1>
        {family === "all"
          ? "UI/UX container catalog"
          : collectionLabels[family]}
      </h1>
      <p className="cw-intro">
        {family === "all"
          ? "Browse workbench containers, inspect their states, and try engineering and composition workflows."
          : family === "artcraft"
            ? "GUI3 studies of layered composition and camera framing in ArtCraft. Each study runs locally."
            : family === "engineering"
              ? "Runnable GUI3 workbench examples with the interaction, expected result and keyboard path beside each preview."
              : "Open a container to inspect its parts, keyboard behavior and authored states."}
      </p>
      {family === "all" && (
        <div className="cw-shortcuts" aria-label="Featured collections">
          {(
            ["codeoss", "engineering", "artcraft", "trace"] as Collection[]
          ).map((f) => (
            <a key={f} href={directoryHref(f)}>
              {collectionLabels[f]} <small>{counts[f]}</small>
            </a>
          ))}
        </div>
      )}
      <div className="cw-filterbar">
        <label className="cw-search">
          <Icon name="search" />
          <input
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
            aria-label="Filter containers"
            placeholder="Filter by container, app or behavior"
          />
        </label>
        <label className="cw-select-label">
          Pattern
          <select
            aria-label="Pattern"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
          >
            <option value="">All patterns</option>
            {patterns.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="cw-list-summary" role="status">
        {rows.length} of {groupEntries.length} containers
      </div>
      <div className="cw-directory-list" aria-label="Container directory">
        <div className="cw-list-head">
          <span>Container</span>
          <span>Collection</span>
          <span>Preview</span>
        </div>
        {rows.map((entry) => (
          <a
            key={entry.id}
            href={entryHref(entry.id)}
            className="cw-row"
            data-catalog-id={entry.id}
          >
            <span>
              <Icon name={entry.live ? "play" : "symbol-structure"} />
              <b>{entry.title}</b>
            </span>
            <span>{entry.author}</span>
            <span>{entry.live ? "Live lab" : entry.states + " states"}</span>
          </a>
        ))}
      </div>
      {rows.length === 0 && (
        <div className="cw-empty">
          No containers match these filters.{" "}
          <button
            onClick={() => {
              search("");
              setPattern("");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </section>
  );
}
const groups = [...new Set(benchmark.map((row) => row.group))];
export function Benchmark({ initialQuery = "" }: { initialQuery?: string }) {
  const [query, search] = useState(initialQuery),
    [group, setGroup] = useState("");
  const rows = benchmark.filter(
    (r) =>
      (!group || r.group === group) &&
      searchMatch(
        [r.id, r.title, r.badge, r.group, byId.get(r.target)?.title].join(" "),
        query,
      ),
  );
  return (
    <section className="cw-page">
      <div className="cw-kicker">Framework / Benchmark</div>
      <h1>Chip-GW view map</h1>
      <p className="cw-intro">
        Find a view from the reference and open the GUI3 specimen for its
        primary interaction. The specimens use small, local sample datasets.
      </p>
      <a className="cw-text-link" href={benchmarkFolder}>
        Open the Chip-GW source folder <Icon name="link-external" />
      </a>
      <div className="cw-filterbar">
        <label className="cw-search">
          <Icon name="search" />
          <input
            type="search"
            aria-label="Find a benchmark view"
            placeholder="Find L17, a simulator, a sequence…"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <label className="cw-select-label">
          Section
          <select
            aria-label="Benchmark section"
            value={group}
            onChange={(e) => setGroup(e.target.value)}
          >
            <option value="">All sections</option>
            {groups.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="cw-list-summary" role="status">
        {rows.length} of {benchmark.length} reference views
      </div>
      {groups.map((g) => {
        const items = rows.filter((r) => r.group === g);
        return (
          items.length > 0 && (
            <section className="cw-map-group" key={g}>
              <h2>
                {g} <small>{items.length}</small>
              </h2>
              {items.map((row) => (
                <a
                  className="cw-benchmark-row"
                  key={row.id}
                  data-view-id={row.id}
                  href={entryHref(row.target)}
                >
                  <span>
                    <code>{row.badge}</code> {row.title}
                  </span>
                  <span>
                    {byId.get(row.target)!.title} <Icon name="arrow-right" />
                  </span>
                </a>
              ))}
            </section>
          )
        );
      })}
      {!rows.length && (
        <div className="cw-empty">
          No reference views match.{" "}
          <button
            onClick={() => {
              search("");
              setGroup("");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </section>
  );
}
