import React, { useEffect, useRef, useState } from "react";
import {
  benchmark,
  catalog,
  entryHref,
  iterationHistory,
  matchEntry,
  searchMatch,
  type Entry,
} from "./catalog";
import { Icon } from "./parts";
export type DialogMode = "quick" | "status";
export function CommandDialog({
  mode,
  entry,
  locationLabel,
  close,
}: {
  mode: DialogMode;
  entry?: Entry;
  locationLabel: string;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    searchBox = useRef<HTMLInputElement>(null),
    [query, setQuery] = useState(""),
    [index, setIndex] = useState(0);
  useEffect(() => {
    const target = document.activeElement as HTMLElement | null;
    const el = ref.current!;
    el.showModal();
    if (mode === "quick") searchBox.current?.focus();
    return () => {
      el.close();
      if (target?.isConnected) target.focus();
    };
  }, [mode]);
  const catalogs = catalog
    .filter((e) => matchEntry(e, query))
    .slice(0, 14)
    .map((e) => ({ title: e.title, meta: e.author, href: entryHref(e.id) }));
  const matches = query.trim()
    ? benchmark
        .filter((b) => searchMatch(b.id + " " + b.badge + " " + b.title, query))
        .slice(0, 6)
        .map((b) => ({
          title: b.title,
          meta: "Chip-GW · " + b.badge,
          href: "#view=benchmark&q=" + encodeURIComponent(b.id),
        }))
    : [];
  const options = [...catalogs, ...matches].slice(0, 20);
  function open(i: number) {
    if (!options[i]) return;
    location.hash = options[i].href;
    close();
  }
  useEffect(() => {
    document
      .getElementById("cw-option-" + index)
      ?.scrollIntoView({ block: "nearest" });
  }, [index]);
  return (
    <dialog
      ref={ref}
      className={"cw-dialog " + (mode === "status" ? "cw-status-dialog" : "")}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      aria-labelledby="cw-dialog-title"
    >
      <div className="cw-dialog-inner">
        <header>
          <h2 id="cw-dialog-title">
            {mode === "quick" ? "Quick Open" : "Workbench status"}
          </h2>
          <button aria-label="Close dialog" onClick={close}>
            <Icon name="close" />
          </button>
        </header>
        {mode === "quick" ? (
          <>
            <label className="cw-search">
              <Icon name="search" />
              <input
                ref={searchBox}
                role="combobox"
                aria-label="Search containers and benchmark views"
                aria-controls="cw-options"
                aria-expanded={true}
                aria-autocomplete="list"
                aria-activedescendant={
                  options.length ? "cw-option-" + index : undefined
                }
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setIndex(0);
                }}
                placeholder="Search containers and Chip-GW views…"
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                    e.preventDefault();
                    setIndex(
                      Math.max(
                        0,
                        Math.min(
                          options.length - 1,
                          index + (e.key === "ArrowDown" ? 1 : -1),
                        ),
                      ),
                    );
                  } else if (e.key === "Enter") {
                    e.preventDefault();
                    open(index);
                  }
                }}
              />
            </label>
            <div
              id="cw-options"
              className="cw-options"
              role="listbox"
              aria-label="Quick Open results"
            >
              {options.map((o, i) => (
                <div
                  key={o.href}
                  role="option"
                  id={"cw-option-" + i}
                  aria-selected={i === index}
                  onPointerMove={() => setIndex(i)}
                  onClick={() => open(i)}
                >
                  <span>{o.title}</span>
                  <small>{o.meta}</small>
                </div>
              ))}
            </div>
            {!options.length && <p role="status">No matches.</p>}
            <footer>↑ ↓ to move · Enter to open · Esc to close</footer>
          </>
        ) : (
          <>
            <dl className="cw-status-fields">
              <dt>Current view</dt>
              <dd>{locationLabel}</dd>
              <dt>Selection</dt>
              <dd>{entry?.id ?? "Directory"}</dd>
              <dt>Catalog</dt>
              <dd>{catalog.length} containers</dd>
              <dt>Reference map</dt>
              <dd>{benchmark.length} Chip-GW views</dd>
            </dl>
            <div className="cw-links">
              <a href="#container=gui3.problems-panel" onClick={close}>
                Open Problems panel
              </a>
              <a href="./container-catalog-qa/index.html">
                Open coverage and portion screenshots
              </a>
              <a href={iterationHistory}>
                Previous iterator outputs and decisions{" "}
                <Icon name="link-external" />
              </a>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
