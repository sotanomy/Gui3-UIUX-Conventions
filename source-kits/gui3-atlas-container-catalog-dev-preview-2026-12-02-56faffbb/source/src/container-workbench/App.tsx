import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createRoot } from "react-dom/client";
import { ColorThemeContext } from "@gui3/container-reference-source/src/theme/color-theme";
import {
  themeLabels,
  isTheme,
  polarity,
  type ColorTheme,
} from "@gui3/container-reference-source/src/theme/appearance";
import "@vscode/codicons/dist/codicon.css";
import "@gui3/container-reference-source/src/styles/foundations.css";
import "@gui3/container-reference-source/src/styles/themes/gui3-shell.css";
import "@gui3/container-reference-source/src/styles/transient-specimens.css";
import {
  authoredStateCount,
  benchmark,
  byId,
  catalog,
  collectionIcons,
  collectionLabels,
  counts,
  directoryHref,
  entryHref,
  iterationHistory,
  labNodes,
  referenceCount,
  type Collection,
} from "./catalog";
import { Benchmark, Directory } from "./Directory";
import { ContainerPage } from "./ContainerPage";
import { CommandDialog, type DialogMode } from "./CommandDialog";
import { Icon } from "./parts";
import "./workbench.css";
function currentRoute() {
  return new URLSearchParams(location.hash.slice(1));
}
function App() {
  const [route, setRoute] = useState(currentRoute),
    [dialog, setDialog] = useState<DialogMode | null>(null),
    [expanded, setExpanded] = useState(() => innerWidth > 760);
  const [theme, setTheme] = useState<ColorTheme>(() => {
    try {
      const value = localStorage.getItem("gui3.container-atlas.theme");
      if (isTheme(value)) return value;
    } catch {}
    return "light";
  });
  const main = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add("gui3-root");
    root.dataset.gui3Theme = theme;
    root.dataset.theme = polarity(theme);
    root.dataset.gui3Density = "compact";
    root.classList.toggle("vscode-dark", polarity(theme) === "dark");
    root.classList.toggle("vscode-light", polarity(theme) === "light");
    try {
      localStorage.setItem("gui3.container-atlas.theme", theme);
    } catch {}
  }, [theme]);
  const close = useCallback(() => setDialog(null), []);
  useEffect(() => {
    function sync() {
      setRoute(currentRoute());
      setDialog(null);
      if (innerWidth <= 760) setExpanded(false);
      main.current?.scrollTo(0, 0);
    }
    function keys(e: KeyboardEvent) {
      if (e.defaultPrevented || e.isComposing) return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "p") {
        e.preventDefault();
        setDialog("quick");
      }
      if (
        mod &&
        e.key.toLowerCase() === "b" &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        setExpanded((x) => !x);
      }
    }
    window.addEventListener("hashchange", sync);
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("keydown", keys);
    };
  }, []);
  const id = route.get("container") ?? "",
    entry = byId.get(id);
  const bench = !id && route.get("view") === "benchmark";
  const rawFamily = route.get("family") ?? "all",
    family: Collection = Object.hasOwn(collectionLabels, rawFamily)
      ? (rawFamily as Collection)
      : "all";
  const current = entry ? entry.collection : family;
  const caption = id
    ? (entry?.title ?? "Unknown container")
    : bench
      ? "Chip-GW view map"
      : collectionLabels[family];
  useEffect(() => {
    document.title = caption + " · GUI3 Atlas Framework";
  }, [caption]);
  const nav = (
    href: string,
    label: string,
    icon: string,
    selected: boolean,
  ) => (
    <a
      href={href}
      className="cw-rail-link"
      title={label}
      aria-label={label}
      aria-current={selected ? "page" : undefined}
    >
      <Icon name={icon} />
    </a>
  );
  return (
    <ColorThemeContext.Provider value={theme}>
      <div className="cw-shell">
        <a
          className="cw-skip"
          href="#cw-main"
          onClick={(e) => {
            e.preventDefault();
            main.current?.focus();
          }}
        >
          Skip to workspace
        </a>
        <header className="cw-titlebar" aria-label="Title bar">
          <a className="cw-brand" href={directoryHref()}>
            <Icon name="circuit-board" />
            <b>GUI3</b>
            <span>Atlas Framework</span>
          </a>
          <button
            aria-label="Toggle explorer"
            aria-expanded={expanded}
            title="Toggle explorer (Ctrl+B)"
            onClick={() => setExpanded(!expanded)}
          >
            <Icon name="layout-sidebar-left" />
          </button>
          <button className="cw-command" onClick={() => setDialog("quick")}>
            <Icon name="search" />
            <span>Quick Open</span>
            <kbd>Ctrl P</kbd>
          </button>
          <label className="cw-theme">
            <Icon name="color-mode" />
            <select
              aria-label="Color theme"
              value={theme}
              onChange={(e) => setTheme(e.target.value as ColorTheme)}
            >
              {Object.entries(themeLabels).map(([key, label]) => (
                <option value={key} key={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </header>
        <div className={"cw-body " + (expanded ? "cw-expanded" : "")}>
          <nav className="cw-rail" aria-label="Activity bar">
            {nav(
              directoryHref(),
              "Container catalog",
              "library",
              !bench && current !== "engineering" && current !== "artcraft",
            )}
            {nav(
              directoryHref("engineering"),
              "Engineering labs",
              "beaker",
              !bench && current === "engineering",
            )}
            {nav(
              directoryHref("artcraft"),
              "ArtCraft studies",
              "layers",
              !bench && current === "artcraft",
            )}
            {nav(
              "#view=benchmark",
              "Chip-GW view map",
              "type-hierarchy",
              bench,
            )}
            <a
              className="cw-rail-link cw-rail-bottom"
              title="Verification evidence"
              aria-label="Verification evidence"
              href="./container-catalog-qa/index.html"
            >
              <Icon name="checklist" />
            </a>
          </nav>
          {expanded && (
            <aside className="cw-explorer" aria-label="Explorer">
              <div className="cw-sidebar-label">EXPLORER</div>
              <h2>Container library</h2>
              <nav aria-label="Collections">
                {(Object.keys(collectionLabels) as Collection[]).map((key) => (
                  <a
                    key={key}
                    href={directoryHref(key)}
                    aria-current={
                      !bench && current === key ? "page" : undefined
                    }
                  >
                    <Icon name={collectionIcons[key]} />
                    <span>{collectionLabels[key]}</span>
                    <small>{counts[key]}</small>
                  </a>
                ))}
              </nav>
              <h2>Reference & review</h2>
              <nav aria-label="Reference and review">
                <a href="#view=benchmark">
                  <Icon name="type-hierarchy" />
                  <span>Chip-GW view map</span>
                  <small>{benchmark.length}</small>
                </a>
                <a href="#case=register-draft">
                  <Icon name="play-circle" />
                  <span>Convention cases</span>
                </a>
                <a href="./atlas-casebook/index.html">
                  <Icon name="book" />
                  <span>Authored casebook</span>
                </a>
                <a href="./container-catalog-qa/index.html">
                  <Icon name="checklist" />
                  <span>Verification evidence</span>
                </a>
                <a href={iterationHistory}>
                  <Icon name="history" />
                  <span>Iterator history</span>
                </a>
              </nav>
            </aside>
          )}
          <section className="cw-workspace">
            <nav className="cw-viewbar" aria-label="Workspace views">
              <a
                href={directoryHref()}
                aria-current={!bench ? "page" : undefined}
              >
                <Icon name="library" />
                Container catalog
              </a>
              <a
                href="#view=benchmark"
                aria-current={bench ? "page" : undefined}
              >
                <Icon name="type-hierarchy" />
                Chip-GW map
              </a>
              <a href="#case=register-draft">
                <Icon name="beaker" />
                Convention cases
              </a>
            </nav>
            <main
              id="cw-main"
              data-entry={id || undefined}
              data-view={id ? "container" : bench ? "benchmark" : "directory"}
              tabIndex={-1}
              ref={main}
            >
              {id ? (
                entry ? (
                  <ContainerPage
                    key={id + "/" + (route.get("state") ?? "")}
                    entry={entry}
                    stateId={route.get("state")}
                    tab={route.get("tab")}
                    quick={() => setDialog("quick")}
                    status={() => setDialog("status")}
                  />
                ) : (
                  <section className="cw-page">
                    <h1>Unknown container</h1>
                    <a href={directoryHref()}>
                      Return to the container catalog
                    </a>
                  </section>
                )
              ) : bench ? (
                <Benchmark
                  key={route.get("q") ?? ""}
                  initialQuery={route.get("q") ?? ""}
                />
              ) : (
                <Directory key={family} family={family} />
              )}
            </main>
          </section>
        </div>
        <footer className="cw-status" aria-label="Status bar">
          <button onClick={() => setDialog("status")}>
            <Icon name="info" />
            <b>Atlas status</b>
          </button>
          <span>{caption}</span>
          <span className="cw-spacer" />
          <span className="cw-stats">
            {referenceCount} references · {labNodes.size} labs ·{" "}
            {authoredStateCount} authored states
          </span>
          <a href={entryHref("codeoss.status-bar")} title="Status Bar specimen">
            <Icon name="layout-statusbar" />
            <span>Status bar</span>
          </a>
        </footer>
      </div>
      {dialog && (
        <CommandDialog
          mode={dialog}
          close={close}
          entry={entry}
          locationLabel={caption}
        />
      )}
    </ColorThemeContext.Provider>
  );
}
createRoot(document.getElementById("cw-root")!).render(<App />);
