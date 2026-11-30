import type { Theme, Density } from "../appearance";
import { makeScenes, type Scene } from "../../shared/scene-fixture";
import { useState } from "react";
import {
  Example,
  initialFeatures,
  foundationFeatures,
  type TableConfiguration,
} from "../../recipes/configured-table";
import { looks } from "../catalog";
import { copySource, copyText, downloadText } from "../use-recipe-source";
import { PackageActions } from "../PackageActions";
import { Codicon } from "../Codicon";
const sections = {
  Controls: [
    [
      "toolbar",
      "Table control bar",
      "Reset the view and expand or collapse all groups",
    ],
    ["quickAdd", "New record", "Add a record from the control bar"],
    ["csv", "CSV export", "Export filtered, sorted rows with visible fields"],
    [
      "cellActions",
      "Row action buttons",
      "Put commands inside an Actions cell",
    ],
    [
      "chartCells",
      "Chart cells",
      "Open a measurement chart from the Cloud field",
    ],
    [
      "richCells",
      "Rich fields",
      "Owner, acquisition date, copyable record ID and tags",
    ],
    ["stepper", "Numeric cell buttons", "Increase or decrease area in place"],
    [
      "bulk",
      "Bulk actions",
      "Set status, assign owners, export or compare selected records",
    ],
  ],
  "Data & rows": [
    [
      "rulesEnabled",
      "Typed filters",
      "Combine editable field and operator rules",
    ],
    ["sidePeek", "Side peek", "Inspect a record alongside the table"],
    ["grouping", "Group rows", "Group by region, sensor or status"],
    ["sorting", "Sort columns", "Shift-click to sort by multiple fields"],
    ["editing", "Edit values", "Change area and status in cells"],
    [
      "modal",
      "Open on row click",
      "Click a row to open the side peek or modal",
    ],
    ["selection", "Select rows", "Select a record or the displayed page"],
    ["search", "Search records", "Filter across fields"],
    ["statusFilter", "Status filter", "Filter by status with matching counts"],
  ],
  "Layout & summary": [
    ["columns", "Choose columns", "Show, hide and reorder fields"],
    [
      "resize",
      "Resize columns",
      "Drag, enter pixels, fit displayed content or reset",
    ],
    ["sticky", "Sticky header", "Keep field names visible while scrolling"],
    ["paging", "Paginate", "Browse eight displayed rows per page"],
    ["totals", "Filtered totals", "Show surveyed area and mean cloud cover"],
  ],
} as const;
const options = Object.values(sections).flat();
type SwitchKey = (typeof options)[number][0];
const recipeId = "configured-table";

export function FeatureBuilder({
  night, theme, density,
  notify,
}: {
  night: boolean; theme: Theme; density: Density;
  notify: (s: string) => void;
}) {
  const [config, setConfig] = useState<TableConfiguration>(foundationFeatures);
  const [section, setSection] = useState<keyof typeof sections>("Controls");
  const [previewRows, setPreviewRows] = useState(() => makeScenes(12));
  const [emptySample, setEmptySample] = useState<Scene[]>([]);
  const [presetRevision, setPresetRevision] = useState(0);
  function choosePreset(next: TableConfiguration) {
    setConfig({ ...next });
    setPreviewState("ready");
    setPresetRevision((v) => v + 1);
    const url = new URL(window.location.href);
    if (url.searchParams.has("peek")) {
      url.searchParams.delete("peek");
      try {
        history.replaceState(history.state, "", url);
      } catch {
        /* Standalone file preview */
      }
    }
  }
  function toggle(key: SwitchKey, on: boolean) {
    setConfig((old) => {
      const next = { ...old, [key]: on };
      if (on && (key === "quickAdd" || key === "csv")) next.toolbar = true;
      if (on && key === "bulk") next.selection = true;
      if (!on && key === "toolbar") {
        next.quickAdd = false;
        next.csv = false;
      }
      if (!on && key === "richCells")
        next.initialSorting = next.initialSorting?.filter(
          ({ id }) => !["owner", "day", "id", "tags"].includes(id),
        );
      if (!on && key === "selection") next.bulk = false;
      return next;
    });
  }
  const [paneWidth, setPaneWidth] = useState("auto");
  const [look, setLook] = useState("grid"),
    [wrap, setWrap] = useState(false);
  const [view, setView] = useState<"play" | "code">("play");
  const [previewState, setPreviewState] = useState<
    "ready" | "empty" | "loading" | "refetching" | "error"
  >("ready");
  const prefs = { look, density, night, theme, wrap, config };
  const selected = options.filter(([key]) => config[key]);
  const full = () => copySource(recipeId, prefs);
  return (
    <section className="ta-builder">
      <header className="builder-heading">
        <h1>Build a table</h1>
      </header>
      <div className="ta-preset-strip">
        <b>Starting configuration</b>
        <button
          type="button"
          onClick={() => {
            choosePreset(foundationFeatures);
          }}
        >
          Tier 1 foundation
        </button>
        <button
          type="button"
          onClick={() => {
            choosePreset(initialFeatures);
          }}
        >
          Grouped operations
        </button>
        <button
          type="button"
          onClick={() => {
            choosePreset({
              ...foundationFeatures,
              ...Object.fromEntries(options.map(([key]) => [key, true])),
              rowCommands: "both",
            });
          }}
        >
          All {options.length} features
        </button>
        <a
          href="./table-feature-coverage.html"
          target="_blank"
          rel="noreferrer"
        >
          Feature coverage &amp; references
        </a>
        <a href="./compact-table-design.html" target="_blank" rel="noreferrer">
          Compact design requirements
        </a>
        <a href="./foundation-review.html" target="_blank" rel="noreferrer">
          v2.5.1 engineering review
        </a>
        <a href="./foundation-starter.tgz" download>
          Client/server starter ↓
        </a>
      </div>
      <details className="ta-feature-disclosure">
        <summary>
          Configure features &amp; appearance{" "}
          <small>{selected.length} enabled</small>
        </summary>
        <fieldset className="builder-controls">
          <legend>Table features</legend>
          <div
            className="builder-categories"
            role="group"
            aria-label="Feature categories"
          >
            {(Object.keys(sections) as (keyof typeof sections)[]).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={section === k}
                onClick={() => setSection(k)}
              >
                {k}{" "}
                <small>
                  {sections[k].filter(([id]) => config[id]).length}/
                  {sections[k].length}
                </small>
              </button>
            ))}
          </div>
          <div className="builder-options">
            {sections[section].map(([key, label, hint]) => (
              <label className="builder-option" key={key}>
                <input
                  type="checkbox"
                  checked={!!config[key]}
                  onChange={(e) => toggle(key, e.target.checked)}
                />
                <span>
                  <strong>{label}</strong>
                  <small>{hint}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="builder-settings">
          {config.cellActions && (
            <label>
              Row buttons{" "}
              <select
                value={config.rowCommands}
                onChange={(e) =>
                  setConfig((v) => ({
                    ...v,
                    rowCommands: e.target
                      .value as TableConfiguration["rowCommands"],
                  }))
                }
              >
                <option value="both">Inspect + duplicate</option>
                <option value="inspect">Inspect</option>
                <option value="duplicate">Duplicate</option>
              </select>
            </label>
          )}
          {config.grouping && (
            <label>
              Group by{" "}
              <select
                value={config.groupBy}
                onChange={(e) =>
                  setConfig((v) => ({
                    ...v,
                    groupBy: e.target.value as TableConfiguration["groupBy"],
                  }))
                }
              >
                <option value="region">Region</option>
                <option value="sensor">Sensor</option>
                <option value="status">Status</option>
              </select>
            </label>
          )}
          <label>
            Table style{" "}
            <select value={look} onChange={(e) => setLook(e.target.value)}>
              {looks.map(([v, label]) => (
                <option key={v} value={v}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label>
            <input
              type="checkbox"
              checked={wrap}
              onChange={(e) => setWrap(e.target.checked)}
            />{" "}
            Wrap text
          </label>
        </div>
      </details>
      <div className="tabs builder-tabs">
        <button aria-pressed={view === "play"} onClick={() => setView("play")}>
          <Codicon name="table" /> Live table
        </button>
        <button aria-pressed={view === "code"} onClick={() => setView("code")}>
          <Codicon name="code" /> Get code
        </button>
        <div className="ta-review-state">
          <label>
            Preview width{" "}
            <select
              value={paneWidth}
              onChange={(e) => setPaneWidth(e.target.value)}
            >
              <option value="auto">Fit</option>
              <option value="768">768 px</option>
              <option value="320">320 px</option>
            </select>
          </label>
          <label>
            Preview state{" "}
            <select
              value={previewState}
              onChange={(e) => {
                const next = e.target.value as typeof previewState;
                if (next === "empty") setEmptySample([]);
                setPreviewState(next);
              }}
            >
              {["ready", "loading", "refetching", "empty", "error"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        </div>
        <small>{selected.length} features enabled</small>
      </div>
      <div hidden={view !== "play"} className="panel">
        <div
          className="ta-example"
          style={{
            maxWidth: paneWidth === "auto" ? undefined : Number(paneWidth),
          }}
          data-look={look}
          data-density={density}
          data-night={night}
          data-wrap={wrap}
        >
          <Example
            key={presetRevision}
            onDisplayConfig={(initialDisplay) =>
              setConfig((v) => ({ ...v, initialDisplay }))
            }
            onQueryConfig={(patch) => setConfig((v) => ({ ...v, ...patch }))}
            config={config}
            onWidthsConfig={(initialWidths) =>
              setConfig((v) => ({ ...v, initialWidths }))
            }
            onSortConfig={(initialSorting) =>
              setConfig((v) => ({ ...v, initialSorting }))
            }
            onGroupConfig={(groupBy) => setConfig((v) => ({ ...v, groupBy }))}
            onConfigRulesChange={(initialRules) =>
              setConfig((v) => ({ ...v, initialRules }))
            }
            phase={previewState === "empty" ? "ready" : previewState}
            rows={previewState === "empty" ? emptySample : previewRows}
            onRowsChange={
              previewState === "empty" ? setEmptySample : setPreviewRows
            }
            onRetry={() => setPreviewState("ready")}
          />
        </div>
      </div>
      {view === "code" && (
        <section className="panel">
          <div className="code-handoff">
            <div>
              <b>ConfiguredTable.tsx</b>
              <span>
                {selected.map(([, n]) => n).join(" · ") || "Basic table"}
              </span>
            </div>
            <PackageActions
              id={recipeId}
              prefs={prefs}
              copy={async () =>
                notify(
                  (await copyText(full()))
                    ? "Configured TSX copied."
                    : "Use Download TSX to save the component.",
                )
              }
            />
          </div>
          <div className="panel-top">
            <strong>React + TypeScript</strong>
            <button onClick={() => downloadText(full(), "ConfiguredTable.tsx")}>
              Download TSX
            </button>
          </div>
          <p className="source-note">
            The export includes the selected behaviors, appearance and example
            data. Pass your own rows and onRowsChange to keep edits in your app.
          </p>
          <details className="notes">
            <summary>Extend fields, charts and selected-row actions</summary>
            <p>
              Supply extraColumns with a unique ID, header and value accessor.
              Its value participates in sorting and CSV export. Add render to
              display an interactive cell.
            </p>
            <pre>
              <code>{`<ConfiguredTable
  extraColumns={[{ id: "clear", header: "Clear sky (%)", width: 112,
    value: row => 100 - row.cloud }]}
  renderSelectionActions={rows =>
    <button onClick={() => review(rows)}>Review {rows.length}</button>}
  renderChart={rows => <MyChart records={rows} />}
/>`}</code>
            </pre>
            <p>
              Implement review and MyChart in your app. The built-in chart is
              available by default.
            </p>
          </details>
          {(config.cellActions || config.toolbar) && (
            <details className="notes">
              <summary>Add your own control buttons</summary>
              <p>
                Inside your application, pass a renderer for each control you
                want to add.
              </p>
              <pre>
                <code>
                  {'import ConfiguredTable from "./ConfiguredTable";\n\n<ConfiguredTable' +
                    (config.cellActions
                      ? "\n  renderCellActions={row => (\n    <button onClick={() => navigator.clipboard.writeText(row.id)}>Copy ID</button>\n  )}"
                      : "") +
                    (config.toolbar
                      ? '\n  renderTableActions={records => (\n    <button onClick={() => navigator.clipboard.writeText(records.map(r => r.id).join(", "))}>Copy matching IDs</button>\n  )}'
                      : "") +
                    "\n/>"}
                </code>
              </pre>
            </details>
          )}
          <pre className="code" tabIndex={0}>
            <code>{full()}</code>
          </pre>
        </section>
      )}
    </section>
  );
}
