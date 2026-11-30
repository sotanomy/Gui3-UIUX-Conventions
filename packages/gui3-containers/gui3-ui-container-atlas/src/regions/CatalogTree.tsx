import { atlasVersion } from "../lib/release-files";
import { hasImplementationSource } from "../catalog/workspaces/evidence";
import { searchCatalog } from "../lib/catalog-search";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "../components/Icon";
import { applications, containers } from "../catalog";
import type { ContainerNode } from "../catalog/types";
export type TreeMode = "apps" | "patterns" | "saved";
interface Props {
  selected: string;
  templatesActive: boolean;
  onTemplates: () => void;
  referencesActive: boolean;
  onReferences: () => void;
  workspacesActive: boolean;
  onWorkspaces: () => void;
  adobeActive: boolean;
  onAdobe: () => void;
  onSelect: (id: string) => void;
  mode: TreeMode;
  onMode: (mode: TreeMode) => void;
  favorites: string[];
  onFavorite: (id: string) => void;
  query: string;
  onQuery: (query: string) => void;
}
export function CatalogTree({
  selected,
  templatesActive, onTemplates,
  referencesActive, onReferences,
  workspacesActive,
  onWorkspaces,
  adobeActive,
  onAdobe,
  onSelect,
  mode,
  onMode,
  favorites,
  onFavorite,
  query,
  onQuery,
}: Props) {
  const [sourceOnly, setSourceOnly] = useState(false);
  const [closed, setClosed] = useState<string[]>(() => [
    ...new Set(containers.map((n) => n.pattern)),
    ...containers.map((n) => `node/${n.id}`),
    ...applications.map((a) => a.id),
    ...containers
      .filter((n) => n.group !== "Workbench")
      .map((n) => `${n.app}/${n.group}`),
  ]);
  const nodes = useMemo(
    () =>
      searchCatalog(query).filter((n) =>
        (mode !== "saved" || favorites.includes(n.id)) &&
        (!sourceOnly || hasImplementationSource(n))
      ),
    [query, mode, favorites, sourceOnly],
  );
  const groups =
    mode === "patterns"
      ? [...new Set(nodes.map((n) => n.pattern))].sort().map((g) => ({
          id: g,
          name: g[0].toUpperCase() + g.slice(1),
          icon: "symbol-class",
          color: "#64748b",
          items: nodes.filter((n) => n.pattern === g),
        }))
      : applications.map((a) => ({
          ...a,
          items: nodes.filter((n) => n.app === a.id),
        }));
  useEffect(() => {
    const n = containers.find((item) => item.id === selected);
    if (!n) return;
    const parents: string[] = [];
    let parent = n.parentId;
    const visited = new Set<string>();
    while (parent && !visited.has(parent)) {
      visited.add(parent);
      parents.push(`node/${parent}`);
      parent = containers.find((item) => item.id === parent)?.parentId;
    }
    setClosed((c) =>
      c.filter(
        (id) =>
          id !== n.pattern && id !== n.app && id !== `${n.app}/${n.group}` && !parents.includes(id),
      ),
    );
  }, [selected]);
  function toggle(id: string) {
    setClosed((old) =>
      old.includes(id) ? old.filter((x) => x !== id) : [...old, id],
    );
  }
  function branchKeys(e: React.KeyboardEvent, id: string) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setClosed((c) => c.filter((x) => x !== id));
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setClosed((c) => [...new Set([...c, id])]);
    }
  }
  function treeKeys(e: React.KeyboardEvent<HTMLDivElement>) {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    const els = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>("[data-tree-focus]"),
    );
    const index = els.indexOf(document.activeElement as HTMLElement);
    const next =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? els.length - 1
          : Math.max(
              0,
              Math.min(
                els.length - 1,
                index + (e.key === "ArrowDown" ? 1 : -1),
              ),
            );
    e.preventDefault();
    els[next]?.focus();
  }
  function nodeRow(
    n: ContainerNode,
    nested: boolean,
    depth = 0,
    siblings: ContainerNode[] = [],
  ): React.ReactNode {
    const children = siblings.filter((child) => child.parentId === n.id);
    const expanded = !closed.includes(`node/${n.id}`);
    return (
      <div role="none" key={n.id}>
        <div
          className={`container-tree-row ${nested ? "nested" : ""} ${selected === n.id ? "selected" : ""}`}
          role="none"
        >
          <button
            role="treeitem"
            aria-level={(nested ? 3 : 2) + depth}
            aria-selected={selected === n.id}
            aria-expanded={children.length ? expanded : undefined}
            data-tree-focus
            style={{ paddingLeft: (nested ? 51 : 43) + depth * 13 }}
            onKeyDown={(e) => {
              if (children.length) branchKeys(e, `node/${n.id}`);
            }}
            onClick={() => {
              onSelect(n.id);
              if (children.length)
                setClosed((c) => c.filter((id) => id !== `node/${n.id}`));
            }}
            title={`${n.title} · ${n.states.length} states${n.details ? " · source traced" : ""}`}
          >
            <Icon name={patternIcon(n)} />
            <span>{n.title}</span>
            {hasImplementationSource(n) && (
              <i className="tree-source-mark" title="Implementation source">
                <Icon name="code" />
              </i>
            )}
            <small>
              {mode === "patterns"
                ? applications.find((a) => a.id === n.app)?.shortName
                : n.states.length}
            </small>
          </button>
          {children.length > 0 && (
            <button
              className="node-tree-disclosure"
              style={{ left: 34 + depth * 13 }}
              aria-label={`${expanded ? "Collapse" : "Expand"} ${n.title} parts`}
              onClick={() => toggle(`node/${n.id}`)}
            >
              <Icon name={expanded ? "chevron-down" : "chevron-right"} />
            </button>
          )}
          <button
            className={`tree-save ${favorites.includes(n.id) ? "is-saved" : ""}`}
            aria-label={`${favorites.includes(n.id) ? "Unsave" : "Save"} ${n.title}`}
            onClick={() => onFavorite(n.id)}
          >
            <Icon
              name={favorites.includes(n.id) ? "star-full" : "star-empty"}
            />
          </button>
        </div>
        {children.length > 0 && expanded && (
          <div role="group">
            {children.map((child) =>
              nodeRow(child, nested, depth + 1, siblings),
            )}
          </div>
        )}
      </div>
    );
  }
  return (
    <aside className="catalog-sidebar" aria-label="Container explorer">
      <div className="sidebar-heading">
        <span>EXPLORER</span>
        <button
          className="icon-button"
          aria-label="Expand all applications"
          title="Expand all applications"
          onClick={() => setClosed([])}
        >
          <Icon name="expand-all" />
        </button>
      </div>
      <div className="sidebar-project">
        <Icon name="library" />
        <strong>UI CONTAINER ATLAS</strong>
        <span className="version-pill">v{atlasVersion.split(".").slice(0,2).join(".")}</span>
      </div>
      <button className={`adobe-collection-link ${referencesActive ? "current" : ""}`} onClick={onReferences}
        aria-current={referencesActive ? "page" : undefined}><Icon name="references" />Spec references</button>
      <button className={`adobe-collection-link workspace-entry ${workspacesActive ? "current" : ""}`}
        onClick={onWorkspaces} aria-current={workspacesActive ? "page" : undefined}>
        <Icon name="layout"/> Canvas &amp; workspace atlas
      </button>
      <button className={`adobe-collection-link ${adobeActive ? "current" : ""}`} onClick={onAdobe}
        aria-current={adobeActive ? "page" : undefined}>
        <Icon name="library" /> Adobe interaction atlas
      </button>
      <button className={`adobe-collection-link ${templatesActive ? "current" : ""}`} onClick={onTemplates}
        aria-current={templatesActive ? "page" : undefined}><Icon name="package" />Templates &amp; downloads</button>
      <div className="tree-modes" aria-label="Browse collection">
        {(["apps", "patterns", "saved"] as const).map((m) => (
          <button
            key={m}
            className={mode === m ? "active" : ""}
            onClick={() => onMode(m)}
          >
            {m === "apps"
              ? "Applications"
              : m === "patterns"
                ? "Patterns"
                : "Saved"}
            {m === "saved" && favorites.length > 0 ? (
              <small>{favorites.length}</small>
            ) : null}
          </button>
        ))}
      </div>
      <label className="tree-filter">
        <Icon name="filter" />
        <input
          aria-label="Filter containers"
          placeholder="Filter containers…"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
        />
        {query && (
          <button
            className="icon-button"
            aria-label="Clear filter"
            onClick={() => onQuery("")}
          >
            <Icon name="close" />
          </button>
        )}
      </label>
      <label className="source-checked-control">
        <input
          type="checkbox"
          checked={sourceOnly}
          onChange={(e) => setSourceOnly(e.target.checked)}
        />
        <Icon name="code" />
        Implementation source only
      </label>
      <div className="tree-caption">
        <span>
          {mode === "apps"
            ? "APPLICATIONS"
            : mode === "patterns"
              ? "CONTAINER FAMILIES"
              : "YOUR COLLECTION"}
        </span>
        <span>{nodes.length}</span>
      </div>
      <div
        className="tree-scroll"
        onKeyDown={treeKeys}
        role="tree"
        aria-label="UI containers"
      >
        {groups
          .filter((g) => g.items.length)
          .map((g) => {
            const expanded = !closed.includes(g.id) || !!query;
            const categories = [...new Set(g.items.map((n) => n.group))];
            return (
              <div key={g.id} role="none">
                <button
                  role="treeitem"
                  aria-level={1}
                  aria-expanded={expanded}
                  className="app-tree-row"
                  data-tree-focus
                  onKeyDown={(e) => branchKeys(e, g.id)}
                  onClick={() => toggle(g.id)}
                >
                  <Icon name={expanded ? "chevron-down" : "chevron-right"} />
                  <span className="app-tree-icon" style={{ color: g.color }}>
                    <Icon name={g.icon} />
                  </span>
                  <strong>{g.name}</strong>
                  <small>{g.items.length}</small>
                </button>
                {expanded && (
                  <div role="group" className="app-tree-children">
                    {mode === "patterns" || query || mode === "saved"
                      ? g.items.map((n) => nodeRow(n, false))
                      : categories.map((category) => {
                          const key = `${g.id}/${category}`;
                          const open = !closed.includes(key);
                          const items = g.items.filter(
                            (n) => n.group === category,
                          );
                          return (
                            <div role="none" key={key}>
                              <button
                                className="category-tree-row"
                                data-tree-focus
                                role="treeitem"
                                aria-level={2}
                                aria-expanded={open}
                                onKeyDown={(e) => branchKeys(e, key)}
                                onClick={() => toggle(key)}
                              >
                                <Icon
                                  name={open ? "chevron-down" : "chevron-right"}
                                />
                                <span>{category}</span>
                                <small>{items.length}</small>
                              </button>
                              {open && (
                                <div role="group">
                                  {items
                                    .filter(
                                      (n) =>
                                        !n.parentId ||
                                        !items.some(
                                          (parent) => parent.id === n.parentId,
                                        ),
                                    )
                                    .map((n) => nodeRow(n, true, 0, items))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                  </div>
                )}
              </div>
            );
          })}
        {nodes.length === 0 && (
          <div className="tree-empty">
            <Icon name="search" />
            <strong>No matching containers</strong>
            <p>Try a container name, app, or UI pattern.</p>
            <button className="text-button" onClick={() => onQuery("")}>
              Clear filter
            </button>
          </div>
        )}
      </div>
      <div className="sidebar-bottom">
        <Icon name="source-control" />
        <div>
          <strong>{applications.length} collections</strong>
          <span>{containers.length} inspectable container pages</span>
        </div>
      </div>
    </aside>
  );
}
function patternIcon(n: ContainerNode) {
  const icons: Record<string, string> = {
    activity: "layout-activitybar-left",
    sidebar: "layout-sidebar-left",
    toolbar: "tools",
    tabs: "layout-panel-center",
    panel: "layout-panel",
    status: "layout-statusbar",
    tree: "list-tree",
    editor: "code",
    chat: "comment-discussion",
    composer: "edit",
    thread: "comment",
    canvas: "preview",
    timeline: "pulse",
    layers: "layers",
    menu: "list-flat",
    dialog: "window",
    quickpick: "search",
    terminal: "terminal",
    table: "table",
    notification: "bell",
  };
  return icons[n.pattern] || "symbol-class";
}
