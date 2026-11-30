import { alternateTheme, isDensity, isTheme, polarity, type Density } from "./theme/appearance";
import { ColorThemeContext, type ColorTheme } from "./theme/color-theme";
import { TemplateLibrary } from "./pages/template-library";
import { atlasVersion, isStandalone } from "./lib/release-files";
import { WorkspaceCollection } from "./pages/workspace-collection";
import { atlasReferences } from "./catalog/reference-atlas";
import { isWorkspaceApp } from "./catalog/workspaces/applications";
import { collectionHome } from "./pages/adobe-collection/comparison-route";
import { isAdobeApp } from "./catalog/adobe/applications";
import { AdobeCollection } from "./pages/adobe-collection";
import { searchCatalog } from "./lib/catalog-search";
import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { applications, containers } from "./catalog";
import type { ElementSpec, ContainerNode } from "./catalog/types";
import { Icon } from "./components/Icon";
import { CatalogTree, type TreeMode } from "./regions/CatalogTree";
import { ContainerPage, type PageTab } from "./pages/ContainerPage";
import { CollectionGuide } from "./pages/CollectionGuide";
import { ElementInspector } from "./regions/ElementInspector";
import { DesignBrief } from "./regions/DesignBrief";
import { WorkbenchTitlebar } from "./regions/WorkbenchTitlebar";
import { ActivityRail, type WorkbenchView } from "./regions/ActivityRail";
import { EditorTabs } from "./regions/EditorTabs";
import { CommandPalette } from "./regions/CommandPalette";
import { CollectionActions } from "./regions/CollectionActions";
import {
  elementDesignText,
  briefMarkdown,
  copyText,
  downloadText,
  briefKey,
  restoreBrief,
  type StoredBrief,
} from "./lib/design-spec";
import "./styles/collection-guide.css";
function readStored<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}
function preferredState(node: ContainerNode) {
  return node.details && node.states.some((s) => s.id === "open")
    ? "open"
    : node.states[0].id;
}
function readHash() {
  const p = new URLSearchParams(location.hash.slice(1));
  const standaloneStart = isStandalone() && !p.size;
  const view: WorkbenchView = p.has("container") ? "catalog"
    : p.get("view") === "brief" ? "brief"
    : p.get("view") === "templates" ? "templates"
    : p.get("view") === "guide" ? "guide"
    : p.get("collection") === "adobe" ? "adobe" : "workspaces";
  return {
    view,
    collection: p.get("collection") === "adobe" ? location.hash : collectionHome,
    workspace: p.get("collection") === "workspaces" ? location.hash : standaloneStart ? "#collection=workspaces&tab=references" : "#collection=workspaces",
    id: p.get("container") || "codeoss.context-menu",
    state: p.get("state"),
    tab: p.get("tab") as PageTab | null,
    referenceId: p.get("tab") === "specification" ? p.get("ref") || undefined : undefined,
  };
}
function supportedTab(candidate: PageTab | null, node: ContainerNode): PageTab {
  if (candidate === "behavior") return node.details || isAdobeApp(node.app) || isWorkspaceApp(node.app) ? "behavior" : "preview";
  return candidate && ["states", "anatomy", "specification", "sources"].includes(candidate)
    ? candidate : "preview";
}

function routeHash(view: WorkbenchView, id: string, state: string, tab: PageTab, collection = collectionHome, workspace = "#collection=workspaces", referenceId?: string) {
  if (view === "workspaces") return workspace;
  if (view === "adobe") return collection;
  if (view === "catalog") {
    const params = new URLSearchParams({container: id, state, tab});
    if (tab === "specification" && referenceId) params.set("ref", referenceId);
    return "#" + params;
  }
  return "#view=" + view;
}

export function App() {
  const initial = readHash();
  const [selected, setSelected] = useState(
    containers.find((n) => n.id === initial.id)?.id || containers[0].id,
  );
  const node = containers.find((n) => n.id === selected) || containers[0];
  const [state, setState] = useState(
    initial.state && node.states.some((s) => s.id === initial.state)
      ? initial.state
      : preferredState(node),
  );
  const [tab, setTab] = useState<PageTab>(supportedTab(initial.tab, node));
  const [requestedReference, setRequestedReference] = useState(initial.referenceId);
  const [treeMode, setTreeMode] = useState<TreeMode>("apps");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<WorkbenchView>(initial.view);
  const [inspected, setInspected] = useState<ElementSpec | null>(
    node.elements[0],
  );
  const [pin, setPin] = useState<{element: ElementSpec; specimen: ContainerNode; state: string} | null>(null);
  const displayedElement = pin?.element ?? inspected;
  const displayedSpecimen = pin?.specimen ?? node;
  const displayedState = pin?.state ?? state;
  const [inspect, setInspect] = useState(true);
  const inspectedNode =
    containers.find((n) => n.id === displayedElement?.ownerId) || displayedSpecimen;
  const [sidebar, setSidebar] = useState(() => window.innerWidth > 700);
  const [inspector, setInspector] = useState(() => window.innerWidth > 1000);
  const [favorites, setFavorites] = useState<string[]>(() =>
    readStored("atlas.favorites", []),
  );
  const [notes, setNotes] = useState<Record<string, string>>(() =>
    readStored("atlas.notes", {}),
  );
  const [storedBrief, setStoredBrief] = useState<StoredBrief[]>(() =>
    readStored("atlas.brief", []),
  );
  const [openTabs, setOpenTabs] = useState([node.id]);
  const [palette, setPalette] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [theme, setTheme] = useState<ColorTheme>(() => {
    const saved = readStored<unknown>("atlas.theme", null);
    return isTheme(saved) ? saved : readStored("atlas.dark", false) ? "dark" : "light";
  });
  const [density, setDensity] = useState<Density>(() => {
    const saved = readStored<unknown>("atlas.density", null);
    return isDensity(saved) ? saved : "compact";
  });
  const brief = restoreBrief(storedBrief);
  const paletteResults = searchCatalog(paletteQuery).slice(0, 24);
  const editorScroll = useRef<HTMLDivElement>(null);
  const collectionScroll = useRef({adobe:0, workspaces:0});
  const [workspaceRoute,setWorkspaceRoute] = useState(initial.workspace);
  const [workspaceVisited,setWorkspaceVisited] = useState(initial.view === "workspaces");
  const [collectionRoute, setCollectionRoute] = useState(initial.collection);
  const [collectionVisited, setCollectionVisited] = useState(initial.view === "adobe");
  useLayoutEffect(() => {
    const root = document.documentElement;
    const base = polarity(theme);
    root.dataset.theme = base;
    root.classList.add("gui3-root");
    root.dataset.gui3Theme = theme;
    root.dataset.gui3Density = density;
    root.classList.toggle("vscode-dark", base === "dark");
    root.classList.toggle("vscode-light", base === "light");
    try {
      localStorage.setItem("atlas.theme", JSON.stringify(theme));
      localStorage.setItem("atlas.density", JSON.stringify(density));
    } catch {}
  }, [density, theme]);
  useEffect(() => {
    for (const [key, value] of [
      ["favorites", favorites],
      ["notes", notes],
      ["brief", storedBrief],
    ])
      try {
        localStorage.setItem(`atlas.${key}`, JSON.stringify(value));
      } catch {}
  }, [favorites, notes, storedBrief]);
  useEffect(() => {
    const target = routeHash(view, selected, state, tab, collectionRoute, workspaceRoute, requestedReference);
    if (location.hash !== target) history.replaceState(null, "", target);
  }, [selected, state, tab, view, collectionRoute, workspaceRoute, requestedReference]);
  useEffect(() => {
    if (view === "adobe") setCollectionVisited(true);
    if (view === "workspaces") setWorkspaceVisited(true);
    editorScroll.current?.scrollTo(0, view === "adobe" || view === "workspaces" ? collectionScroll.current[view] : 0);
  }, [view]);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.isComposing || e.defaultPrevented || document.querySelector(".atlas-appearance:popover-open")) return;
      const typing = (e.target as HTMLElement)?.matches(
        "input,textarea,select,[contenteditable=true]",
      );
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((x) => !x);
        setPaletteQuery("");
        setPaletteIndex(0);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setSidebar((x) => !x);
      }
      if (e.key === "Escape") {
        setPalette(false);
        setMenu(false);
      }
      if (!typing && e.key === "i") {
        setInspect((x) => !x);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  useEffect(() => {
    if (!palette) return;
    const prev = document.activeElement as HTMLElement | null;
    return () => prev?.focus();
  }, [palette]);
  useEffect(() => {
    const syncHash = () => {
      const target = readHash();
      if (target.view === "adobe") setCollectionRoute(target.collection);
      if (target.view === "workspaces") setWorkspaceRoute(target.workspace);
      setView(target.view);
      if (target.view !== "catalog") return;
      const next = containers.find((item) => item.id === target.id);
      if (!next) return;
      setSelected(next.id);
      setState(
        next.states.some((item) => item.id === target.state)
          ? target.state!
          : preferredState(next),
      );
      setTab(supportedTab(target.tab, next));
      setRequestedReference(target.referenceId);
      setInspected(next.elements[0]);
      setView("catalog");
      setOpenTabs((items) =>
        items.includes(next.id) ? items : [...items.slice(-5), next.id],
      );
      if (window.innerWidth <= 700) setSidebar(false);
    };
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);
  function notify(text: string) {
    setToast(text);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3200);
  }
  function changeView(next: WorkbenchView) {
    if (view === "adobe" || view === "workspaces") collectionScroll.current[view] = editorScroll.current?.scrollTop ?? 0;
    if (view !== next) history.pushState(null, "", routeHash(next, selected, state, tab, collectionRoute, workspaceRoute, requestedReference));
    if (next !== "catalog" && window.innerWidth <= 700) setSidebar(false);
    setView(next);
  }
  function openWorkspacePage(route: string) {
    if (location.hash !== route) history.pushState(null, "", route);
    setWorkspaceRoute(route);
    setView("workspaces");
    if (window.innerWidth <= 700) setSidebar(false);
    requestAnimationFrame(() => editorScroll.current?.scrollTo(0, 0));
  }
  function navigate(id: string, requestedState?: string, designSpec?: { referenceId?: string }) {
    const next = containers.find((n) => n.id === id);
    if (!next) return;
    const nextState = requestedState && next.states.some((s) => s.id === requestedState)
      ? requestedState : preferredState(next);
    const nextTab = designSpec ? "specification" : view === "adobe" || view === "workspaces" || requestedState ? "preview" : supportedTab(tab, next);
    if (view === "adobe" || view === "workspaces") collectionScroll.current[view] = editorScroll.current?.scrollTop ?? 0;
    const target = routeHash("catalog", id, nextState, nextTab, collectionRoute, workspaceRoute, designSpec?.referenceId);
    if (target !== location.hash) history.pushState(null, "", target);
    setRequestedReference(designSpec?.referenceId);
    setSelected(id);
    setState(nextState);
    setTab(nextTab);
    setInspected(next.elements[0]);
    setView("catalog");
    setOpenTabs((t) => (t.includes(id) ? t : [...t.slice(-5), id]));
    setPalette(false);
    if (window.innerWidth <= 700) setSidebar(false);
    document.querySelector(".editor-scroll")?.scrollTo(0, 0);
  }
  function onState(id: string) {
    if (id === state || !node.states.some(item => item.id === id)) return;
    if (view === "catalog") {
      history.pushState(null, "", routeHash("catalog", selected, id, tab, collectionRoute, workspaceRoute, requestedReference));
    }
    setState(id);
    setInspected(node.elements[0]);
  }
  function onInspect(e: ElementSpec, requestPin = false) {
    if (!inspect) return;
    if (requestPin) {
      setInspector(true);
      setPin({element:e, specimen:node, state});
    }
    setInspected(e);
  }
  function toggleFavorite(id: string) {
    setFavorites((f) =>
      f.includes(id) ? f.filter((x) => x !== id) : [...f, id],
    );
  }
  function textForSelection() {
    return (
      elementDesignText(
        inspectedNode,
        displayedElement || displayedSpecimen.elements[0],
        displayedState,
        displayedSpecimen,
      ) +
      (notes[displayedSpecimen.id]
        ? `\n\nRequested change\n${notes[displayedSpecimen.id]}`
        : "")
    );
  }
  async function copySelection() {
    notify(
      (await copyText(textForSelection()))
        ? "Design text copied"
        : "Clipboard unavailable. Use Export Markdown from the brief.",
    );
  }
  function addToBrief() {
    const e = displayedElement || displayedSpecimen.elements[0];
    const entry: StoredBrief = { nodeId: inspectedNode.id, elementId: e.id, specimenId: displayedSpecimen.id, state: displayedState };
    if (storedBrief.some((saved) => briefKey(saved) === briefKey(entry))) {
      notify("This element and state are already in your brief.");
      return;
    }
    setStoredBrief((items) => items.some(saved => briefKey(saved) === briefKey(entry)) ? items : [...items, entry]);
    notify("Added to design brief");
  }
  function briefText() {
    return (
      briefMarkdown(brief) +
      "\n\n" +
      Object.entries(notes)
        .filter(([id, n]) => n && brief.some((b) => (b.specimen ?? b.node).id === id))
        .map(([id, n]) => `## Requested change: ${id}\n\n${n}`)
        .join("\n\n")
    );
  }
  function closeTab(id: string) {
    const next = openTabs.filter((x) => x !== id);
    if (!next.length) return;
    setOpenTabs(next);
    if (id === selected) navigate(next[next.length - 1]);
  }
  function selectPalette(id: string) {
    navigate(id);
    setPaletteQuery("");
  }
  const totalStates = containers.reduce((n, c) => n + c.states.length, 0);
  return (
    <ColorThemeContext.Provider value={theme}>
    <div
      className={`workbench ${!sidebar ? "sidebar-hidden" : ""} ${!inspector || view !== "catalog" ? "inspector-hidden" : ""}`}
    >
      <WorkbenchTitlebar
        onGuide={() => changeView("guide")}
        onPrevious={() =>
          navigate(
            containers[
              (containers.findIndex((n) => n.id === selected) -
                1 +
                containers.length) %
                containers.length
            ].id,
          )
        }
        onNext={() =>
          navigate(
            containers[
              (containers.findIndex((n) => n.id === selected) + 1) %
                containers.length
            ].id,
          )
        }
        onSearch={() => {
          setPalette(true);
          setPaletteQuery("");
          setPaletteIndex(0);
        }}
        onToggleSidebar={() => setSidebar((x) => !x)}
        inspectorAvailable={view === "catalog"}
        onToggleInspector={() => setInspector((x) => !x)}
        density={density} onChooseDensity={setDensity} onChooseTheme={setTheme}
      />
      <ActivityRail
        view={view}
        treeMode={treeMode}
        briefCount={brief.length}
        menuOpen={menu}
        onTemplates={() => changeView("templates")}
        onWorkspaces={() => changeView("workspaces")}
        onAdobe={() => changeView("adobe")}
        onCatalog={(mode) => {
          changeView("catalog");
          setSidebar(true);
          setTreeMode(mode);
        }}
        onBrief={() => changeView("brief")}
        onGuide={() => changeView("guide")}
        onCollectionActions={() => setMenu((x) => !x)}
      />
      <CatalogTree
        selected={view === "catalog" ? selected : ""}
        templatesActive={view === "templates"}
        referencesActive={view === "workspaces" && new URLSearchParams(workspaceRoute.slice(1)).get("tab") === "references"}
        onReferences={() => openWorkspacePage("#collection=workspaces&tab=references")}
        workspacesActive={view === "workspaces" && new URLSearchParams(workspaceRoute.slice(1)).get("tab") !== "references"}
        adobeActive={view === "adobe"}
        onTemplates={() => changeView("templates")}
        onWorkspaces={() => openWorkspacePage("#collection=workspaces")}
        onAdobe={() => changeView("adobe")}
        onSelect={navigate}
        mode={treeMode}
        onMode={(m) => {
          setTreeMode(m);
          changeView("catalog");
        }}
        favorites={favorites}
        onFavorite={toggleFavorite}
        query={query}
        onQuery={setQuery}
      />
      <main className="editor-area">
        <EditorTabs
          view={view}
          openTabs={openTabs.map((id) => containers.find((n) => n.id === id)!)}
          selected={selected}
          inspect={inspect}
          onSelect={navigate}
          onClose={closeTab}
          onToggleInspect={() => setInspect((x) => !x)}
          onCopy={copySelection}
        />
        <div className="editor-scroll" ref={editorScroll}>
          {(view === "adobe" || collectionVisited) && (
            <div hidden={view !== "adobe"}>
              <AdobeCollection onOpen={navigate} route={collectionRoute} onRouteChange={setCollectionRoute} />
            </div>
          )}
          {(view === "workspaces" || workspaceVisited) && (
            <div hidden={view !== "workspaces"}>
              <WorkspaceCollection onDesignSpec={(id, stateId, referenceId) => navigate(id, stateId, {referenceId})} onOpen={navigate} route={workspaceRoute} onRouteChange={setWorkspaceRoute} />
            </div>
          )}
          {view === "adobe" || view === "workspaces" ? null : view === "catalog" ? (
            <ContainerPage
              requestedReferenceId={requestedReference}
              node={node}
              state={state}
              onState={onState}
              tab={tab}
              onTab={setTab}
              inspect={inspect}
              onInspect={onInspect}
              onCopy={copySelection}
              onAdd={addToBrief}
              favorite={favorites.includes(node.id)}
              onFavorite={() => toggleFavorite(node.id)}
              onNavigate={navigate}
              note={notes[node.id] || ""}
              onNote={(value) => setNotes((x) => ({ ...x, [node.id]: value }))}
            />
          ) : view === "templates" ? (
            <TemplateLibrary onOpen={navigate}/>
          ) : view === "brief" ? (
            <DesignBrief
              items={brief}
              onRemove={(key) =>
                setStoredBrief((b) =>
                  b.filter(
                    (x) => briefKey(x) !== key,
                  ),
                )
              }
              onClear={() => {
                setStoredBrief([]);
                notify("Design brief cleared");
              }}
              onCopy={async () =>
                notify(
                  (await copyText(briefText()))
                    ? "Design brief copied"
                    : "Clipboard unavailable. Export Markdown to save it.",
                )
              }
              onExport={() =>
                downloadText(
                  "ui-container-design-brief.md",
                  briefText(),
                  "text/markdown",
                )
              }
            />
          ) : (
            <CollectionGuide onNavigate={navigate} />
          )}
        </div>
      </main>
      <ElementInspector
        node={inspectedNode}
        specimen={displayedSpecimen}
        state={displayedState}
        element={displayedElement}
        pinned={!!pin}
        onPin={() => inspected && setPin({element:inspected, specimen:node, state})}
        onClose={() => setInspector(false)}
        onUnpin={() => setPin(null)}
        onAdd={addToBrief}
        onCopy={copySelection}
      />
      <footer className="statusbar">
        <div>
          <span>
            <Icon name="remote" />
          </span>
          <span>
            <Icon name="source-control" />
            atlas / main
          </span>
          <span>
            <Icon name="check" />
            Reference ready
          </span>
        </div>
        <div>
          <span>{applications.length} collections</span>
          <span>{containers.length} containers</span>
          <span>{totalStates} states</span>
          <button onClick={() => setInspect((x) => !x)}>
            <Icon name="inspect" />
            {inspect ? "Inspect" : "View"}
          </button>
          <span>React · HTML specimens</span>
          <button
            title="Open collection guide"
            aria-label="Open collection guide"
            onClick={() => changeView("guide")}
          >
            <Icon name="question" />
          </button>
        </div>
      </footer>
      {toast && (
        <div className="toast" role="status">
          <Icon name="check" />
          {toast}
          <button
            className="icon-button"
            aria-label="Dismiss notification"
            onClick={() => setToast("")}
          >
            <Icon name="close" />
          </button>
        </div>
      )}
      {menu && (
        <CollectionActions
          onClose={() => setMenu(false)}
          onExport={() => {
            downloadText(
              "ui-container-atlas-catalog.json",
              JSON.stringify(
                { version: atlasVersion, applications, containers, references: atlasReferences },
                null,
                2,
              ),
              "application/json",
            );
            setMenu(false);
          }}
          onGuide={() => {
            changeView("guide");
            setMenu(false);
          }}
          onTheme={() => {
            setTheme(alternateTheme);
            setMenu(false);
          }}
        />
      )}
      {palette && (
        <CommandPalette
          query={paletteQuery}
          index={paletteIndex}
          results={paletteResults}
          onQuery={(value) => {
            setPaletteQuery(value);
            setPaletteIndex(0);
          }}
          onIndex={setPaletteIndex}
          onSelect={selectPalette}
          onClose={() => setPalette(false)}
        />
      )}
    </div>
    </ColorThemeContext.Provider>
  );
}
