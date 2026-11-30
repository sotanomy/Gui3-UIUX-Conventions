import { Codicon } from "./Codicon";
import { optionInfo } from "./decision/options";
import { FeatureBuilder } from "./builder/FeatureBuilder";
import { RecipeGallery } from "./RecipeGallery";
import { PackageActions } from "./PackageActions";
import { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { groups, recipes, looks } from "./catalog";
import { files, components, snapshots } from "../generated/files";
import {
  copySource,
  copyText,
  downloadText,
  recipeFiles,
} from "./use-recipe-source";
import { StylePicker } from "./StylePicker";
import matrix from "../reference.json";
import { densities, themes, useAppearance, type Theme, type Density } from "./appearance";
import "../shared/vendor/gui3-tokens-0.4.0.css";
import "./workbench.css";
import "../shared/table-skins.css";
import "../shared/codeoss-widget-rules.css";
import "../shared/gui3-table.css";
import "./gui3-workbench.css";

const resolve = () =>
  recipes.find((r) => r.id === location.hash.slice(1)) || recipes[0];
const featureId = (i: number) => "F" + String(i).padStart(2, "0");
function Atlas() {
  const [gallery, setGallery] = useState(
    !recipes.some((r) => r.id === location.hash.slice(1)),
  );
  const [builder, setBuilder] = useState(
    !location.hash || location.hash === "#builder",
  );
  function buildTable() {
    setBuilder(true);
    setGallery(true);
    setMobile(false);
    if (location.hash !== "#builder") location.hash = "builder";
  }
  function home() {
    setBuilder(false);
    setGallery(true);
    setMobile(false);
    setSearch("");
    if (location.hash !== "#gallery") location.hash = "gallery";
  }
  const [id, choose] = useState(resolve().id),
    current = recipes.find((r) => r.id === id)!;
  const [tab, switchTab] = useState("Play"),
    [look, setLook] = useState(resolve().look),
    [wrap, setWrap] = useState(false);
  const { theme, setTheme, density, setDensity, night } = useAppearance();
  const [nav, setNav] = useState("Recipes"),
    [search, setSearch] = useState(""),
    [mobile, setMobile] = useState(false),
    [version, reset] = useState(0),
    [source, setSource] = useState(""),
    [state, setState] = useState("Baseline"),
    [status, notify] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    input = useRef<HTMLInputElement>(null);
  function showMsg(s: string) {
    notify(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => notify(""), 3200);
  }
  function open(next: string, update = true) {
    const r = recipes.find((v) => v.id === next)!;
    setBuilder(false);
    setGallery(false);
    choose(next);
    setLook(r.look);
    switchTab("Play");
    setState("Baseline");
    setSource("");
    setNav("Recipes");
    setMobile(false);
    reset((v) => v + 1);
    if (update && location.hash.slice(1) !== next) {
      const u = new URL(location.href);
      u.hash = next;
      [
        "q",
        "field",
        "op",
        "value",
        "cap",
        "low",
        "view",
        "sort",
        "desc",
      ].forEach((k) => u.searchParams.delete(k));
      try {
        history.pushState({}, "", u);
      } catch {
        location.hash = next;
      }
    }
  }
  useEffect(() => {
    const onHash = () => {
      if (
        !location.hash ||
        location.hash === "#builder" ||
        location.hash === "#gallery"
      ) {
        setBuilder(location.hash !== "#gallery");
        setGallery(true);
        setMobile(false);
      } else open(resolve().id, false);
    };
    const find = (e: KeyboardEvent) => {
      if (
        e.defaultPrevented ||
        e.isComposing ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        !(e.target instanceof HTMLElement) ||
        e.target.closest("dialog,[role=dialog],[contenteditable=true]")
      )
        return;
      const tag = e.target.tagName;
      if (e.key === "/" && !["INPUT", "SELECT", "TEXTAREA"].includes(tag)) {
        e.preventDefault();
        setMobile(true);
        requestAnimationFrame(() => input.current?.focus());
      }
      if (e.key === "Escape") setMobile(false);
    };
    window.addEventListener("popstate", onHash);
    window.addEventListener("hashchange", onHash);
    window.addEventListener("keydown", find);
    return () => {
      window.removeEventListener("popstate", onHash);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("keydown", find);
    };
  }, []);
  const View = components[id],
    prefs = { look, density, wrap, night, theme },
    recipePath = "recipes/" + id + ".tsx",
    activePath = source || "Complete component",
    full = () => copySource(id, prefs);
  async function copy(all: boolean) {
    const ok = await copyText(
      all
        ? full()
        : activePath === "Complete component"
          ? full()
          : files[activePath],
    );
    showMsg(
      ok
        ? all
          ? "Complete TSX copied, including styles and fixture."
          : "File copied."
        : "Clipboard unavailable. Use Download TSX.",
    );
  }
  const query = search.trim().toLowerCase(),
    matches = (r: typeof current) =>
      [
        r.name,
        r.intent,
        r.scope,
        ...r.ids.map((n) => {
          const a = matrix.find((v) => v[0] === featureId(n));
          return a ? a.slice(0, 8).join(" ") : "";
        }),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
  const recipeList = recipes.filter(matches);
  const filtered = matrix.filter((row) =>
    row.slice(0, 8).join(" ").toLowerCase().includes(query),
  );
  return (
    <div
      data-table-atlas-workbench=""
      data-gui3-theme={theme} data-gui3-density={density}
      className={"gui3-root app " + (night ? "night" : "")}
    >
      <header className="mast">
        <Codicon name="table" />
        <b>Table Atlas</b>
        <span className="mastdivide" />
        <span>Code-OSS workbench</span>
        <div className="mast-right">
          <span>Theme</span>
          <select
            aria-label="Workbench theme"
            value={theme}
            onChange={(e) => setTheme(e.target.value as Theme)}
          >
            {Object.entries(themes).map(([value,label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <span>Density</span>
          <select aria-label="Workbench density" value={density} onChange={e=>setDensity(e.target.value as Density)}>
            {Object.entries(densities).map(([value,label])=><option key={value} value={value}>{label}</option>)}
          </select>
        </div>
      </header>
      <div className="layout">
        <div className="activity" aria-label="Workbench views">
          <button
            title="Build a table"
            aria-label="Build a table"
            aria-current={builder ? "page" : undefined}
            onClick={buildTable}
          >
            <Codicon name="layout" size={24} />
          </button>
          <button
            title="Search recipes"
            aria-label="Search recipes"
            onClick={() => {
              setMobile(true);
              requestAnimationFrame(() => input.current?.focus());
            }}
          >
            <Codicon name="search" size={23} />
          </button>
        </div>
        <button className="mobile-toggle" onClick={() => setMobile(!mobile)}>
          <Codicon name="files" /> {mobile ? "Close explorer" : "Explorer"}
        </button>
        <aside className={"rail " + (mobile ? "open" : "")}>
          <div className="rail-title">Explorer</div>
          <div className="search">
            <Codicon name="search" />
            <input
              ref={input}
              placeholder="Find recipe or feature"
              aria-label="Find recipe or feature"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <kbd>/</kbd>
          </div>
          <button className="browse-home" onClick={buildTable}>
            <Codicon name="table" /> Build a table
          </button>
          <button className="browse-home" onClick={home}>
            Compare table options
          </button>
          <div className="nav-switch">
            {["Recipes", "Features"].map((n) => (
              <button
                aria-pressed={nav === n}
                key={n}
                onClick={() => setNav(n)}
              >
                {n}{" "}
                <small>
                  {n === "Recipes" ? recipes.length : matrix.length}
                </small>
              </button>
            ))}
          </div>
          <nav aria-label="Table library">
            {nav === "Recipes"
              ? groups.map((g, i) => (
                  <section key={g}>
                    {recipeList.some((r) => r.group === i) && <h3>{g}</h3>}
                    {recipeList
                      .filter((r) => r.group === i)
                      .map((r) => (
                        <button
                          key={r.id}
                          aria-current={
                            !gallery && r.id === id ? "page" : undefined
                          }
                          onClick={() => open(r.id)}
                        >
                          <Codicon name={optionInfo[r.id].icon} />
                          {r.name}
                        </button>
                      ))}
                  </section>
                ))
              : filtered.map((row) => (
                  <button
                    className="feature-link"
                    key={row[0]}
                    onClick={() =>
                      open(
                        recipes.find((r) =>
                          r.ids.includes(Number(row[0].slice(1))),
                        )!.id,
                      )
                    }
                  >
                    <b>{row[0]}</b>
                    {row[2]}
                  </button>
                ))}
            {(nav === "Recipes" ? !recipeList.length : !filtered.length) && (
              <p>
                No matches.{" "}
                <button onClick={() => setSearch("")}>Clear search</button>
              </p>
            )}
          </nav>
          <div className="rail-bottom">
            TanStack Table <b>9.3.1</b>
          </div>
        </aside>
        <main>
          <div className="editor-strip">
            <button className={builder ? "active" : ""} onClick={buildTable}>
              <Codicon name="table" /> Table builder
            </button>
            <button
              className={gallery && !builder ? "active" : ""}
              onClick={home}
            >
              <Codicon name="layout" />
              Recipe guide
            </button>
            {!gallery && (
              <span className="active">
                <Codicon name={optionInfo[id].icon} />
                {current.name}
              </span>
            )}
          </div>
          <div className="editor-body">
            <div hidden={!builder}>
              <FeatureBuilder theme={theme} density={density} night={night} notify={showMsg} />
            </div>
            <div hidden={!gallery || builder}>
              <RecipeGallery items={recipeList} open={open} night={night} />
            </div>
            {!gallery && (
              <>
                <div className="crumb">
                  <button className="crumb-link" onClick={home}>
                    All tables
                  </button>{" "}
                  <span>/</span> {groups[current.group]} <span>/</span>{" "}
                  <b>{current.name}</b>
                </div>
                <div className="title-row">
                  <div>
                    <h1>{current.name}</h1>
                    <p>{current.intent}</p>
                  </div>
                </div>
                <div className="tabs">
                  {["Play", "Styles", "State review", "Get code"].map((n) => (
                    <button
                      key={n}
                      aria-pressed={tab === n}
                      onClick={() => switchTab(n)}
                    >
                      {n}
                      {n === "Styles" && <small>{looks.length}</small>}
                    </button>
                  ))}
                </div>
                <section className="panel" hidden={tab !== "Play"}>
                  <div className="panel-top">
                    <strong>
                      <span className="dot" />
                      Live preview
                    </strong>
                    <div>
                      <label>
                        Style{" "}
                        <select
                          aria-label="Table style"
                          value={look}
                          onChange={(e) => setLook(e.target.value)}
                        >
                          {looks.map(([k, n]) => (
                            <option value={k} key={k}>
                              {n}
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
                        Wrap
                      </label>
                      <button
                        aria-label="Reset example"
                        title="Reset example"
                        onClick={() => {
                          open(id, false);
                          if (id === "query-console") {
                            const u = new URL(location.href);
                            u.search = "";
                            try {
                              history.replaceState({}, "", u);
                            } catch {}
                          }
                        }}
                      >
                        ↺
                      </button>
                    </div>
                  </div>
                  <div
                    className="ta-example"
                    data-look={look}
                    data-density={density}
                    data-wrap={wrap}
                    data-night={night}
                  >
                    <View key={id + version} />
                  </div>
                </section>
                {tab === "Styles" && (
                  <section className="panel">
                    <div className="panel-top">
                      <strong>Table styles</strong>
                      <button onClick={() => switchTab("Play")}>
                        View selected style →
                      </button>
                    </div>
                    <StylePicker
                      night={night}
                      look={look}
                      select={(v) => {
                        setLook(v);
                        switchTab("Play");
                      }}
                    />
                  </section>
                )}
                {tab === "Get code" && (
                  <section className="panel">
                    <div className="panel-top">
                      <strong>React + TypeScript</strong>
                      <div>
                        <button onClick={() => copy(false)}>Copy file</button>
                        <button
                          onClick={() => downloadText(full(), id + ".tsx")}
                        >
                          Download TSX
                        </button>
                      </div>
                    </div>
                    <div className="code-handoff">
                      <div>
                        <b>{current.name}</b>
                        <span>
                          {looks.find((l) => l[0] === look)?.[1]} · {density}{" "}
                          density · {themes[theme]}
                          {wrap ? " · Wrap" : ""}
                        </span>
                      </div>
                      <PackageActions
                        key={id}
                        id={id}
                        prefs={prefs}
                        copy={() => copy(true)}
                      />
                    </div>
                    <div className="source-files">
                      {[
                        "Complete component",
                        ...recipeFiles(id).filter(
                          (p) =>
                            p !== recipePath && !p.includes("worker-source"),
                        ),
                        recipePath,
                        ...(id === "worker-sort"
                          ? ["shared/sort.worker.ts"]
                          : []),
                        "shared/table-skins.css",
                      ].map((path) => (
                        <button
                          key={path}
                          aria-pressed={activePath === path}
                          onClick={() => setSource(path)}
                        >
                          {path.split("/").at(-1)}
                        </button>
                      ))}
                    </div>
                    <pre className="code" tabIndex={0}>
                      <code>
                        {activePath === "Complete component"
                          ? full()
                          : files[activePath]}
                      </code>
                    </pre>
                    <div className="source-note">
                      Copy TSX includes the selected appearance, sample records
                      and required helpers in one TSX file.
                    </div>
                  </section>
                )}
                {tab === "State review" && (
                  <section className="panel">
                    <div className="panel-top">
                      <strong>Static review states</strong>
                      <div>
                        {["Baseline", "Active", "Edge"].map((s) => (
                          <button
                            key={s}
                            aria-pressed={state === s}
                            onClick={() => setState(s)}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                    {snapshots[id]?.[state] ? (
                      <>
                        <div className="review-caption">
                          {snapshots[id][state].caption}
                        </div>
                        <div
                          inert
                          className="ta-example"
                          data-density={density}
                          data-look={look}
                          data-night={night}
                          data-wrap={wrap}
                          dangerouslySetInnerHTML={{
                            __html: snapshots[id][state].html,
                          }}
                        />
                      </>
                    ) : (
                      <p className="source-note">State capture pending.</p>
                    )}
                  </section>
                )}
                <div className="under">
                  <section className="try">
                    <small>Interaction check</small>
                    <p>{current.try}</p>
                  </section>
                  <section>
                    <small>Feature coverage</small>
                    <div className="tags">
                      {current.ids.map((n) => (
                        <button
                          key={n}
                          title={matrix[n - 1][2]}
                          onClick={() => {
                            setSearch(featureId(n));
                            setNav("Features");
                            setMobile(true);
                          }}
                        >
                          {featureId(n)}
                        </button>
                      ))}
                    </div>
                  </section>
                </div>
                <details className="notes" key={id}>
                  <summary>Implementation notes & references</summary>
                  <p>{current.scope}</p>
                  <ul>
                    {current.ids.map((n) => (
                      <li key={n}>
                        <b>{featureId(n)}</b> {matrix[n - 1][2]}{" "}
                        <small>· {matrix[n - 1][4]}</small>
                      </li>
                    ))}
                  </ul>
                  <a
                    href="https://docs.google.com/spreadsheets/d/1VCX6fbPY6-0FmA5vb9yMLQCFnJUHLVbzlZKGlFA2gVg/edit"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Feature matrix ↗
                  </a>{" "}
                  ·{" "}
                  <a
                    href="https://tanstack.com/table/latest/docs/guide/features"
                    target="_blank"
                    rel="noreferrer"
                  >
                    TanStack feature guide ↗
                  </a>
                </details>
              </>
            )}
          </div>
        </main>
      </div>
      <footer className="statusline">
        <span>
          <Codicon name="table" />{" "}
          {builder ? "Table builder" : gallery ? "Recipe guide" : current.name}
        </span>
        <span>
          {builder ? "Live configuration" : gallery ? "13 recipes" : tab} ·{" "}
          {themes[theme]}
        </span>
      </footer>
      <div className={"toast " + (status ? "visible" : "")} role="status">
        {status}
      </div>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Atlas />);
