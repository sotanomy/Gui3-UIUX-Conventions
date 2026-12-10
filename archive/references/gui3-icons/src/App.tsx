import { useEffect, useMemo, useRef, useState } from "react";
import { containers, glyphBySlug, glyphs } from "./catalog";
import type { GlyphSpec } from "./catalog/types";
import { Icon } from "./components/Icon";
import { withViewTransition } from "./lib/platform";
import { installPaneLayout } from "./lib/pane-layout.js";
import { atlasFontHref } from "./lib/atlas-font-href";
import { CommandPaletteDialog } from "./regions/CommandPaletteDialog";
import { ElementInspector } from "./regions/ElementInspector";
import { WorkbenchTitlebar } from "./regions/WorkbenchTitlebar";
import { gui3Templates } from "./templates/registry";
import { ColorThemeContext, THEME_LABELS, useAtlasTheme } from "./theme/color-theme";
import "./styles/foundations.css";
import "./styles/workbench.css";
import "./styles/catalog-page.css";
import "./styles/inspector.css";

function matchesGlyph(g: GlyphSpec, rawQ: string): boolean {
  const q = rawQ.trim().toLowerCase().replace(/^\.?codicon-|^\.?icon-/, "");
  if (!q) return true;
  const qKebab = q.replace(/[\s_]+/g, "-");
  const hay = `${g.n} ${g.d} ${g.a.join(" ")} ${g.g} ${g.f} ${g.h}`.toLowerCase();
  if (g.n.includes(qKebab) || hay.includes(q)) return true;
  const toks = q.split(/[\s_-]+/).filter((t) => t && t !== "icon" && t !== "icons");
  return toks.every((t) => hay.includes(t));
}

function useOverlayPane(query: string) {
  const [overlay, setOverlay] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const media = matchMedia(query);
    const update = () => setOverlay(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return overlay;
}

const allIcons = "ecosystem.all-glyphs";
const chipIcons = "ecosystem.eco-gui3-chip-engineering-64";

export default function App() {
  const [theme, setTheme] = useAtlasTheme();
  const workbench = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (workbench.current) return installPaneLayout(workbench.current);
  }, []);
  const [view, setView] = useState<"gui3" | "catalog" | "atlas-banner">("catalog");
  const [gui3Live, setGui3Live] = useState(true);
  const [subTab, setSubTab] = useState<"grid" | "scales">("grid");
  const [scalePage, setScalePage] = useState(1);
  const [scaleSize, setScaleSize] = useState(60);
  const [selectedId, setSelectedId] = useState(allIcons);
  const [treeFilter, setTreeFilter] = useState("");
  const [glyphFilter, setGlyphFilter] = useState("");
  const sidebarOverlay = useOverlayPane("(max-width: 740px)");
  const inspectorOverlay = useOverlayPane("(max-width: 1000px)");
  const [selectedGlyph, setSelectedGlyph] = useState<GlyphSpec>(glyphs[0]);
  const [pinnedGlyph, setPinnedGlyph] = useState<GlyphSpec | null>(null);
  const [sidebarHidden, setSidebarHidden] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [inspectorHidden, setInspectorHidden] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.isComposing || document.querySelector("dialog[open]")) return;
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (k === "k" || k === "p")) {
        e.preventDefault();
        setPaletteOpen(true);
      } else if ((e.ctrlKey || e.metaKey) && k === "j") {
        e.preventDefault();
        setPanelOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey, { capture: true });
    return () => window.removeEventListener("keydown", onKey, { capture: true });
  }, []);

  const paletteResults = useMemo(() => {
    const term = paletteQuery.trim().toLowerCase();
    if (!term) return glyphs.slice(0, 32);
    return glyphs.filter((g) => matchesGlyph(g, term)).slice(0, 40);
  }, [paletteQuery]);

  const active = containers.find((c) => c.id === selectedId) ?? containers[0];
  const activeGlyphs = useMemo(() => active.glyphSlugs.map(s => glyphBySlug.get(s)).filter((g): g is GlyphSpec => Boolean(g)), [active]);
  const foundGlyphs = useMemo(() => activeGlyphs.filter(g => matchesGlyph(g, glyphFilter)), [activeGlyphs, glyphFilter]);
  const pageCount = Math.max(1, Math.ceil(foundGlyphs.length / (scaleSize || foundGlyphs.length || 1)));
  const page = Math.min(scalePage, pageCount);
  const visibleGlyphs = scaleSize ? foundGlyphs.slice((page-1)*scaleSize, page*scaleSize) : foundGlyphs;
  function openCollection(id: string) {
    setSelectedId(id); setView("catalog"); setGlyphFilter(""); setScalePage(1);
    if (sidebarOverlay) document.getElementById("atlas-explorer")?.hidePopover();
  }
  const inspectorTarget = inspectorOverlay && !pinnedGlyph ? "atlas-inspector" : undefined;
  const groups = Array.from(new Set(containers.map((c) => c.groupTitle)));

  return (
    <ColorThemeContext.Provider value={theme}>
      <div ref={workbench} className={`workbench ${sidebarHidden ? "sidebar-hidden" : ""} ${inspectorHidden ? "inspector-hidden" : ""}`}>
        <WorkbenchTitlebar
          onGuide={() => setView("gui3")}
          sidebarOverlay={sidebarOverlay} inspectorOverlay={inspectorOverlay}
          sidebarOpen={!sidebarHidden} inspectorOpen={!inspectorHidden} panelOpen={panelOpen}
          onPrev={() => { openCollection(containers[(containers.indexOf(active) - 1 + containers.length) % containers.length].id); }}
          onNext={() => { openCollection(containers[(containers.indexOf(active) + 1) % containers.length].id); }}
          onSearch={() => setPaletteOpen(true)}
          onToggleSidebar={() => setSidebarHidden((v) => !v)}
          onTogglePanel={() => setPanelOpen((v) => !v)}
          onToggleInspector={() => setInspectorHidden((v) => !v)}
          onTheme={(next) => withViewTransition(() => setTheme(next))}
        />
        <nav className="activity-rail" aria-label="Workbench activity">
          <div>
            <button type="button" className={view === "catalog" && active.id !== chipIcons ? "active" : ""} aria-current={view === "catalog" && active.id !== chipIcons ? "page" : undefined} aria-label="Icon catalog" title="Icon catalog" onClick={() => openCollection(allIcons)}><Icon name="files" slot="activity" /></button>
            <button type="button" className={view === "catalog" && active.id === chipIcons ? "active" : ""} aria-current={view === "catalog" && active.id === chipIcons ? "page" : undefined} aria-label="Chip engineering" title="Chip engineering" onClick={() => openCollection(chipIcons)}><Icon name="register-database" slot="activity" /></button>
            <button type="button" className={view === "gui3" ? "active" : ""} aria-current={view === "gui3" ? "page" : undefined} aria-label="GUI3 Fixtures Lab" title="GUI3 Fixtures Lab" onClick={() => setView("gui3")}><Icon name="inspect" slot="activity" /></button>
            <button type="button" className={view === "atlas-banner" ? "active" : ""} aria-current={view === "atlas-banner" ? "page" : undefined} aria-label="Font downloads" title="Font downloads" onClick={() => setView("atlas-banner")}><Icon name="cloud-download" slot="activity" /></button>
          </div>
          <div>
            <button type="button" popoverTarget="reactActionsPopover" aria-label="Download actions" title="Download actions"><Icon slot="activity" name="settings-gear" /></button>
          </div>
        </nav>
        <aside data-atlas-dock="explorer" className="catalog-sidebar" aria-label="Explorer sidebar" id="atlas-explorer" popover={sidebarOverlay ? "auto" : undefined}>
          <div className="sidebar-heading"><span>Collections</span>{sidebarOverlay && <button type="button" className="icon-button" popoverTarget="atlas-explorer" popoverTargetAction="hide" aria-label="Close collections"><Icon name="close-compact" slot="compact" /></button>}</div>
          <search className="tree-filter" aria-label="Filter catalog">
            <label className="sr-only" htmlFor="reactTreeSearch">Filter containers</label>
            <Icon name="filter" />
            <input id="reactTreeSearch" type="search" value={treeFilter} onChange={(e) => setTreeFilter(e.target.value)} placeholder={`Filter ${containers.length} collections…`} />
          </search>
          <div className="tree-scroll">
            {groups.map((gt) => {
              const items = containers.filter((c) => c.groupTitle === gt && (!treeFilter || c.title.toLowerCase().includes(treeFilter.toLowerCase())));
              if (!items.length) return null;
              return (
                <details key={gt} className="tree-group-details" open>
                  <summary className="app-tree-row">
                    <Icon name="chevron-right-compact" slot="compact" className="twistie-icon" />
                    <strong>{gt}</strong><small>{items.length}</small>
                  </summary>
                  <div className="app-tree-children">
                    {items.map((c) => (
                      <div key={c.id} className={`container-tree-row ${view === "catalog" && c.id === active.id ? "selected" : ""}`}>
                        <button type="button" aria-current={view === "catalog" && c.id === active.id ? "page" : undefined} onClick={() => openCollection(c.id)}>
                          <Icon name={c.icon} /><span>{c.shortName}</span><small>{c.glyphSlugs.length}</small>
                        </button>
                      </div>
                    ))}
                  </div>
                </details>
              );
            })}
          </div>
        </aside>
        <div className="atlas-sash" data-atlas-sash="explorer" role="separator" tabIndex={0} aria-orientation="vertical" aria-label="Resize explorer" aria-controls="atlas-explorer" />
        <main className="editor-area">
          <div className="editor-scroll">
            {view === "atlas-banner" ? (
              <article className="container-page">
                <header className="page-header">
                  <div className="page-title-line"><h1>Font downloads</h1></div>
                  <p className="page-description">The full atlas contains 1,228 commercial-OSS icons and 72 internal Marvell icons.</p>
                </header>
                <div className="page-body" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  <a className="subtle-button" href={atlasFontHref("custom-icons.woff2")} download="custom-icons.woff2">Download custom-icons.woff2</a>
                  <a className="subtle-button" href={atlasFontHref("custom-icons.ttf")} download="custom-icons.ttf">Download custom-icons.ttf</a>
                  <a className="subtle-button" href={atlasFontHref("custom-icons.css")} download="custom-icons.css">Download custom-icons.css</a>
                  <a className="subtle-button" href="./gui3-app-icon-atlas-v6.5.2.html"><Icon name="link-external" />Full atlas and exports</a>
                </div>
              </article>
            ) : view === "gui3" ? (
              <article className={`container-page ${gui3Live ? "" : "gui3-inspect-active"}`}>
                <header className="page-header">
                  <div className="page-title-line"><h1>Icon fixtures</h1></div>
                  <div className="gui3-lab-bar">
                    <div className="gui3-seg">
                      <button type="button" aria-pressed={gui3Live} className={gui3Live ? "active" : ""} onClick={() => setGui3Live(true)}>Try controls</button>
                      <button type="button" aria-pressed={!gui3Live} className={!gui3Live ? "active" : ""} onClick={() => setGui3Live(false)}>Inspect parts</button>
                    </div>
                  </div>
                </header>
                <div className="gui3-cards-grid">
                  {gui3Templates.map(({ metadata, states, Specimen }) => (
                    <section key={metadata.id} className="gui3-fixture-card">
                      <div className="gui3-fixture-head"><strong>{metadata.title}</strong><code>{metadata.id}</code></div>
                      <div className="gui3-fixture-stage">
                        <Specimen
                          stateId={states[0].id}
                          live={gui3Live}
                          activeGlyphSlug={selectedGlyph.n}
                          partId={(id) => id}
                        />
                      </div>
                    </section>
                  ))}
                </div>
              </article>
            ) : (
              <article className="container-page">
                <header className="page-header">
                  <div className="page-title-line"><h1>{active.id === allIcons ? "Icon catalog" : active.shortName}</h1></div>
                  <details className="collection-info"><summary>Collection details</summary><p>{active.title}</p><p>{active.description}</p><code>{active.id}</code></details>
                </header>
                <div className="page-body catalog-body">
                  <div className="catalog-commands">
                    <search className="catalog-query" aria-label="Filter icons in this collection">
                      <Icon name="search" /><input type="search" aria-label="Filter icons in this collection" placeholder="Filter icons…" value={glyphFilter} onChange={e => {setGlyphFilter(e.target.value);setScalePage(1);}} />
                    </search>
                    <div className="catalog-tabs" aria-label="Catalog view">
                      <button type="button" aria-pressed={subTab === "grid"} onClick={() => setSubTab("grid")}><Icon name="list-flat" slot="standard" />Icons</button>
                      <button type="button" aria-pressed={subTab === "scales"} onClick={() => setSubTab("scales")}><Icon name="symbol-ruler" slot="standard" />Scales</button>
                    </div>
                  </div>
                  <div className="catalog-page-controls">
                    <output aria-live="polite">{foundGlyphs.length.toLocaleString()} {foundGlyphs.length === 1 ? "icon" : "icons"}</output>
                    <button type="button" className="icon-button" aria-label="Previous page" disabled={page <= 1} onClick={() => setScalePage(page - 1)}><Icon name="chevron-left" /></button>
                    <span>{page} / {pageCount}</span>
                    <button type="button" className="icon-button" aria-label="Next page" disabled={page >= pageCount} onClick={() => setScalePage(page + 1)}><Icon name="chevron-right" /></button>
                    <select aria-label="Rows per page" value={scaleSize} onChange={e => {setScaleSize(Number(e.target.value));setScalePage(1);}}>
                      <option value={60}>60 / page</option><option value={120}>120 / page</option><option value={0}>Show all</option>
                    </select>
                  </div>
                  {!visibleGlyphs.length ? <p className="catalog-empty">No icons match this filter.</p> : subTab === "grid" ? (
                    <div className="atlas-icon-list" aria-label="Icons at 16 pixels">
                      {visibleGlyphs.map(g => (
                        <button key={g.n} type="button" data-glyph={g.n} className="atlas-icon-row" aria-pressed={selectedGlyph.n === g.n}
                          title={g.d} popoverTarget={inspectorTarget} popoverTargetAction="show" onClick={() => setSelectedGlyph(g)}>
                          <Icon name={g.n} slot="standard" /><span>{g.n}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="atlas-scales" tabIndex={0} role="region" aria-label="Multi-scale icon comparison">
                      <table><thead><tr><th scope="col">Icon</th>{[12,14,16,20,24,36].map(sz => <th key={sz} scope="col">{sz} px</th>)}</tr></thead>
                        <tbody>{visibleGlyphs.map(g => <tr key={g.n} data-selected={selectedGlyph.n === g.n}><th scope="row"><button type="button" aria-pressed={selectedGlyph.n === g.n} popoverTarget={inspectorTarget} popoverTargetAction="show" onClick={() => setSelectedGlyph(g)} title={g.d}>{g.n}</button><small>{g.l}</small></th>
                          {[12,14,16,20,24,36].map(sz => <td key={sz}><Icon name={g.n} size={sz} /></td>)}</tr>)}</tbody>
                      </table>
                    </div>
                  )}
                </div>
              </article>
            )}
          </div>
          {panelOpen && (
            <section className="codeoss-bottom-panel" aria-label="Code-OSS Slot Tester">
              <div className="codeoss-panel-bar"><strong>SLOT TESTER · .{selectedGlyph.n}</strong></div>
              <div className="codeoss-panel-body">
                {[12,14,16,24].map(size => <span key={size} className="slot-sample"><Icon name={selectedGlyph.n} size={size} />{size} px</span>)}
              </div>
            </section>
          )}
        </main>
        <div className="atlas-sash" data-atlas-sash="inspector" role="separator" tabIndex={0} aria-orientation="vertical" aria-label="Resize inspector" aria-controls="atlas-inspector" />
        <ElementInspector overlay={inspectorOverlay} glyph={pinnedGlyph ?? selectedGlyph} pinned={pinnedGlyph !== null} onTogglePin={() => setPinnedGlyph(pinnedGlyph ? null : selectedGlyph)} />
        <footer className="statusbar">
          <div><span><Icon name="remote" slot="status" /> GUI3</span><span>{glyphs.length.toLocaleString()} icons · 1200 UPM</span></div>
          <div><span>{THEME_LABELS[theme]}</span></div>
        </footer>
      </div>
      <div id="reactActionsPopover" popover="auto" className="collection-popover">
        <strong>Font assets</strong>
        <a href="./gui3-app-icon-atlas-v6.5.2.html">Full atlas and exports</a>
        <a href={atlasFontHref("custom-icons.woff2")} download="custom-icons.woff2">Download custom-icons.woff2</a>
        <a href={atlasFontHref("custom-icons.css")} download="custom-icons.css">Download custom-icons.css</a>
      </div>
      <CommandPaletteDialog
        open={paletteOpen}
        query={paletteQuery}
        results={paletteResults}
        onQueryChange={setPaletteQuery}
        onSelect={(g) => {
          setSelectedGlyph(g);
          openCollection(allIcons);
          setSubTab("grid");
          setGlyphFilter(g.n);
          const rank = glyphs.filter(icon => matchesGlyph(icon, g.n)).findIndex(icon => icon.n === g.n);
          if (scaleSize && rank >= 0) setScalePage(1 + Math.floor(rank / scaleSize));
          setPaletteOpen(false);
          requestAnimationFrame(() => workbench.current?.querySelector<HTMLButtonElement>(
            '[data-glyph="' + CSS.escape(g.n) + '"]'
          )?.focus());
        }}
        onClose={() => setPaletteOpen(false)}
      />
    </ColorThemeContext.Provider>
  );
}
