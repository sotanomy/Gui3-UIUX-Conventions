import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ElementInspectorPane } from './components/ElementInspectorPane';
import { FixturesLabView } from './components/FixturesLabView';
import { Gui3Icon, Gui3IconFontStylesheet, Icon, type Gui3IconTone } from './components/Gui3Icon';
import { CrossAtlasBar, readBootParams, syncSovereignRootTheme } from '../../../packages/gui3-atlas-framework-core/atlasNavigation';
import { QuickOpenPalette } from './components/QuickOpenPalette';
import { useScrollableRegionFocus } from '../../../packages/gui3-atlas-framework-core/scrollableRegions';
import {
  GLYPH_BY_ID,
  GLYPH_BY_SLUG,
  ICONS_1300,
  ICON_CONTAINERS_75,
  ICON_FAMILIES,
  matchesGlyphQuery,
  type GlyphRecord,
} from './data/icons1300Data';
import {
  GUI3_ICON_FIXTURES_10,
  GUI3_MODULAR_ATLAS_SUITE_V0120,
  PRODUCT_ICON_CHROME_SLOTS,
} from './data/iconTemplates10Data';
import { resolveWorkbenchSizeTokens } from './tokens/sizeTokens';
import { VSCODE_THEMES } from './tokens/sovereignThemeTokens';
import type {
  AtlasEditorTabId,
  BottomPanelTab,
  PlatformOS,
  ThemeId,
  TierFilterMode,
  UiStyleMode,
} from './types';

const ALL_COLLECTION_ID = 'ecosystem.all-glyphs';
const CHIP64_COLLECTION_ID = 'ecosystem.eco-gui3-chip-engineering-64';

const INITIAL_SUBSET_SLUGS = [
  'register-database',
  'uvm-ral-mirror',
  'shmoo-plot-vdd-freq',
  'eye-pam6',
  'osfp-1600g-module',
  'vault-facet',
  'filter',
  'search',
];

function downloadBlobFile(filename: string, content: string, mime = 'application/json;charset=utf-8') {
  if (typeof document === 'undefined') return;
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function App() {
  useScrollableRegionFocus();
  // VS Code 1.150.0 Core State (with ?theme=, ?style=, ?quickopen=1 boot support)
  const boot = useMemo(() => readBootParams('dark-2026'), []);
  const [themeId, setThemeId] = useState<ThemeId>(boot.themeId);
  const [uiStyle, setUiStyle] = useState<UiStyleMode>(boot.uiStyle);
  const [platform, setPlatform] = useState<PlatformOS>('windows');

  // Shell Region Visibility & Dimensions
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [sidebarWidth, setSidebarWidth] = useState(258);
  const [inspectorVisible, setInspectorVisible] = useState(true);
  const [inspectorWidth, setInspectorWidth] = useState(286);
  const [bottomPanelVisible, setBottomPanelVisible] = useState(true);
  const [bottomPanelHeight, setBottomPanelHeight] = useState(122);
  const [bottomPanelTab, setBottomPanelTab] = useState<BottomPanelTab>('slot-tester');
  const [splitRightOpen, setSplitRightOpen] = useState(false);
  const [rightPaneTab, setRightPaneTab] = useState<AtlasEditorTabId>('fixtures');

  // Active Navigation, Filters & Selection
  const [activeTab, setActiveTab] = useState<AtlasEditorTabId>('catalog');
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>(ALL_COLLECTION_ID);
  const [treeFilter, setTreeFilter] = useState('');
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [glyphQuery, setGlyphQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<TierFilterMode>('all');
  const [familyFilter, setFamilyFilter] = useState<string>('all');
  const [catalogMode, setCatalogMode] = useState<'cards' | 'list'>('cards');
  const [cardGlyphPx, setCardGlyphPx] = useState<number>(20);
  const [showCardGridBg, setShowCardGridBg] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(120);
  const [pageIndex, setPageIndex] = useState<number>(1);
  const [scalesTone, setScalesTone] = useState<Gui3IconTone>('inherit');
  const [scalesSpin, setScalesSpin] = useState<boolean>(false);
  const [focusedFixtureSlug, setFocusedFixtureSlug] = useState<string | null>(null);

  // Selected & Pinned Glyph + Subset Bag + Product-Icon Chrome Overrides
  const [selectedGlyphId, setSelectedGlyphId] = useState<number>(
    () => GLYPH_BY_SLUG.get('register-database')?.id ?? 0
  );
  const [pinnedGlyphId, setPinnedGlyphId] = useState<number | null>(null);
  const [subsetBagIds, setSubsetBagIds] = useState<number[]>(() =>
    INITIAL_SUBSET_SLUGS.map((s) => GLYPH_BY_SLUG.get(s)?.id).filter((id): id is number => id !== undefined)
  );
  const [chromeSlotIcons, setChromeSlotIcons] = useState<Record<string, string>>(() =>
    Object.fromEntries(PRODUCT_ICON_CHROME_SLOTS.map((s) => [s.slotId, s.defaultIcon]))
  );
  const [exportLang, setExportLang] = useState<'tsx' | 'ts-u32' | 'rust-u32' | 'product-json'>('tsx');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Quick Open Palette (Ctrl+K / Cmd+K / Ctrl+P / F1 / /)
  const [quickOpen, setQuickOpen] = useState(boot.quickOpen);
  const [quickQuery, setQuickQuery] = useState(boot.quickQuery);

  useEffect(() => {
    syncSovereignRootTheme(themeId);
  }, [themeId]);

  // Drag Resize Refs
  const dragState = useRef<{
    kind: 'sidebar' | 'inspector' | 'panel';
    startCoord: number;
    startSize: number;
  } | null>(null);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const st = dragState.current;
      if (!st) return;
      if (st.kind === 'sidebar') {
        setSidebarWidth(Math.max(190, Math.min(440, st.startSize + (e.clientX - st.startCoord))));
      } else if (st.kind === 'inspector') {
        setInspectorWidth(Math.max(230, Math.min(440, st.startSize - (e.clientX - st.startCoord))));
      } else if (st.kind === 'panel') {
        setBottomPanelHeight(Math.max(88, Math.min(300, st.startSize - (e.clientY - st.startCoord))));
      }
    };
    const onUp = () => {
      dragState.current = null;
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  // Capture-Phase Global Keyboard Shortcuts: Ctrl+K / Cmd+K / Ctrl+P / F1 / / / Ctrl+J / Ctrl+B
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.keyCode === 229) return;
      const key = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;

      if ((mod && (key === 'k' || key === 'p')) || e.key === 'F1') {
        e.preventDefault();
        e.stopPropagation();
        if (e.shiftKey && key === 'p') {
          setQuickQuery('>');
          setQuickOpen(true);
        } else {
          setQuickOpen((prev) => !prev);
        }
        return;
      }

      if (mod && key === 'j') {
        e.preventDefault();
        setBottomPanelVisible((v) => !v);
        return;
      }

      if (mod && key === 'b') {
        e.preventDefault();
        setSidebarVisible((v) => !v);
        return;
      }

      // `/` outside text inputs opens Quick Open immediately
      const tag = (e.target as HTMLElement | null)?.tagName;
      const isEditable = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (!mod && !e.altKey && e.key === '/' && !isEditable && !quickOpen) {
        e.preventDefault();
        setQuickQuery('');
        setQuickOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [quickOpen]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((cur) => (cur === msg ? null : cur)), 2800);
  };

  // Resolve Theme & Size CSS Variables
  const activeTheme = VSCODE_THEMES[themeId] ?? VSCODE_THEMES['dark-2026'];
  const rootCssVars = useMemo<React.CSSProperties>(() => {
    const isFloating = uiStyle === '2026-floating';
    const sizeVars = resolveWorkbenchSizeTokens({
      panelsCornerRadius: isFloating ? 8 : 0,
      panelsSpacing: isFloating ? 4 : 0,
    });
    return {
      ...sizeVars,
      ...activeTheme.tokens,
      colorScheme: activeTheme.isLight ? 'light' : 'dark',
    } as React.CSSProperties;
  }, [activeTheme, uiStyle]);

  // Active Collection & Filtered Glyphs
  const activeCollection = useMemo(
    () => ICON_CONTAINERS_75.find((c) => c.id === selectedCollectionId) ?? ICON_CONTAINERS_75[0],
    [selectedCollectionId]
  );

  const collectionGlyphs = useMemo<GlyphRecord[]>(
    () =>
      activeCollection.glyphIds
        .map((id) => GLYPH_BY_ID.get(id))
        .filter((g): g is GlyphRecord => g !== undefined),
    [activeCollection]
  );

  const filteredGlyphs = useMemo<GlyphRecord[]>(() => {
    return collectionGlyphs.filter((g) => {
      if (tierFilter === 'commercial-oss' && g.tier !== 'commercial-oss') return false;
      if (tierFilter === 'chip-64' && !g.isChip64) return false;
      if (tierFilter === 'internal-marvell' && g.tier !== 'internal-marvell') return false;
      if (tierFilter === 'line-fill' && !/-(line|fill)$/.test(g.n)) return false;
      if (tierFilter === 'compact-12' && !g.n.endsWith('-compact')) return false;
      if (familyFilter !== 'all' && g.f !== familyFilter) return false;
      return matchesGlyphQuery(g, glyphQuery);
    });
  }, [collectionGlyphs, tierFilter, familyFilter, glyphQuery]);

  const totalPages = Math.max(
    1,
    pageSize === 0 ? 1 : Math.ceil(filteredGlyphs.length / pageSize)
  );
  const safePage = Math.min(pageIndex, totalPages);
  const visibleGlyphs = useMemo(
    () =>
      pageSize === 0
        ? filteredGlyphs
        : filteredGlyphs.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filteredGlyphs, pageSize, safePage]
  );

  const selectedGlyph = GLYPH_BY_ID.get(selectedGlyphId) ?? ICONS_1300[0];
  const inspectedGlyph =
    (pinnedGlyphId !== null ? GLYPH_BY_ID.get(pinnedGlyphId) : undefined) ?? selectedGlyph;

  // Sidebar Tree Groups (75 Collections across 3 canonical domains)
  const treeGroups = useMemo(() => {
    const titles = Array.from(new Set(ICON_CONTAINERS_75.map((c) => c.groupTitle)));
    const q = treeFilter.trim().toLowerCase();
    return titles
      .map((gt) => ({
        title: gt,
        items: ICON_CONTAINERS_75.filter(
          (c) =>
            c.groupTitle === gt &&
            (!q ||
              c.shortName.toLowerCase().includes(q) ||
              c.title.toLowerCase().includes(q) ||
              c.slug.toLowerCase().includes(q))
        ),
      }))
      .filter((grp) => grp.items.length > 0);
  }, [treeFilter]);

  const filteredTreeFixtures = useMemo(() => {
    const q = treeFilter.trim().toLowerCase();
    return GUI3_ICON_FIXTURES_10.filter(
      (f) =>
        !q ||
        f.metadata.title.toLowerCase().includes(q) ||
        f.metadata.slug.toLowerCase().includes(q)
    );
  }, [treeFilter]);

  const toggleGroup = (title: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  const expandAllGroups = () => setCollapsedGroups({});
  const collapseAllGroups = () => {
    const all: Record<string, boolean> = { '10 GUI3 & Silicon Fixtures': true };
    for (const c of ICON_CONTAINERS_75) all[c.groupTitle] = true;
    setCollapsedGroups(all);
  };

  const toggleSubsetBag = (id: number) => {
    setSubsetBagIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const selectCollection = (id: string) => {
    setSelectedCollectionId(id);
    setPageIndex(1);
    if (activeTab !== 'catalog' && activeTab !== 'scales') {
      setActiveTab('catalog');
    }
  };

  const cycleCollection = (delta: number) => {
    const idx = ICON_CONTAINERS_75.findIndex((c) => c.id === activeCollection.id);
    const next = ICON_CONTAINERS_75[(idx + delta + ICON_CONTAINERS_75.length) % ICON_CONTAINERS_75.length];
    selectCollection(next.id);
  };

  // Generated Exporter Code for Subset Bag
  const subsetGlyphs = useMemo(
    () => subsetBagIds.map((id) => GLYPH_BY_ID.get(id)).filter((g): g is GlyphRecord => Boolean(g)),
    [subsetBagIds]
  );

  const generatedExportCode = useMemo(() => {
    if (exportLang === 'tsx') {
      const rows = subsetGlyphs
        .map(
          (g) =>
            `      {/* ${g.n} (${g.h} · ${g.l}) */}\n      <Gui3Icon iconId={ICON_ID.${g.ci}} slot="standard" tone="${
              g.tier === 'internal-marvell' ? 'marvell' : g.isChip64 ? 'accent' : 'inherit'
            }" />`
        )
        .join('\n');
      return `import { Gui3Icon, ICON_ID } from '@gui3/icons';\n\nexport function SiliconToolbarIcons() {\n  return (\n    <div className="gui3-toolbar-strip">\n${rows}\n    </div>\n  );\n}`;
    }
    if (exportLang === 'ts-u32') {
      const entries = subsetGlyphs
        .map((g) => `  /** ${g.d} (${g.h} · ${g.f} · ${g.l}) */\n  ${g.ci}: ${g.id} as IconId,`)
        .join('\n');
      return `export type IconId = number & { readonly __brand: 'Gui3IconId' };\n\nexport const SUBSET_ICON_ID = {\n${entries}\n} as const;`;
    }
    if (exportLang === 'rust-u32') {
      const consts = subsetGlyphs
        .map((g) => `    /// ${g.d} (${g.h} · .codicon-${g.n})\n    pub const ${g.ci}: Self = Self(${g.id});`)
        .join('\n');
      return `#[repr(transparent)]\n#[derive(Copy, Clone, Debug, Eq, PartialEq, Hash)]\npub struct IconId(pub u32);\n\nimpl IconId {\n${consts}\n}`;
    }
    const iconDefs: Record<string, { fontCharacter: string }> = {};
    for (const sl of PRODUCT_ICON_CHROME_SLOTS) {
      const slug = chromeSlotIcons[sl.slotId] ?? sl.defaultIcon;
      const g = GLYPH_BY_SLUG.get(slug) ?? ICONS_1300[0];
      iconDefs[sl.vscodeId] = { fontCharacter: g.u };
    }
    return JSON.stringify(
      {
        $schema: 'vscode://schemas/product-icon-theme',
        name: 'GUI3 Sovereign Product Icons v0.13.0 (1200-UPM)',
        fonts: [
          {
            id: 'gui3-custom-icons',
            src: [{ path: './custom-icons.woff2', format: 'woff2' }],
            weight: 'normal',
            style: 'normal',
          },
        ],
        iconDefinitions: iconDefs,
      },
      null,
      2
    );
  }, [exportLang, subsetGlyphs, chromeSlotIcons]);

  // Render any of the 5 Editor Tab Bodies (supports both Primary and Split-Right Dual Pane!)
  const renderEditorPaneContent = (tabId: AtlasEditorTabId) => {
    if (tabId === 'fixtures') {
      return (
        <FixturesLabView
          activeGlyph={inspectedGlyph}
          onSelectGlyphBySlug={(slug) => {
            const g = GLYPH_BY_SLUG.get(slug);
            if (g) setSelectedGlyphId(g.id);
          }}
          focusedFixtureSlug={focusedFixtureSlug}
          onFocusFixtureSlug={setFocusedFixtureSlug}
        />
      );
    }

    if (tabId === 'product-icons') {
      return (
        <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              padding: '10px 12px',
              borderRadius: 6,
              border: '1px solid rgba(128,128,128,0.22)',
              background: 'color-mix(in srgb, var(--gui3-wb-sideBar-background) 75%, var(--gui3-wb-editor-background))',
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Icon name="paintcan" tone="accent" />
                <span>@gui3/product-icons — Live VS Code 1.150.0 Workbench Chrome Slot Mapper</span>
              </div>
              <div style={{ fontSize: 12, opacity: 0.78, marginTop: 2 }}>
                Click <strong>Use .{inspectedGlyph.n}</strong> on any slot below to live-swap the running Activity Bar, Twistie, Tab Close, or Status Bar chrome icon and export <code>vscode-product-icon-theme.json</code>.
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="gui3-icon-btn"
                style={{ border: '1px solid rgba(128,128,128,0.3)', padding: '4px 10px', fontSize: 12 }}
                onClick={() => {
                  setChromeSlotIcons(
                    Object.fromEntries(PRODUCT_ICON_CHROME_SLOTS.map((s) => [s.slotId, s.defaultIcon]))
                  );
                  showToast('Reset all 12 VS Code 1.150.0 chrome slots to canonical defaults');
                }}
              >
                <Icon name="discard" size={14} />
                <span>Reset Defaults</span>
              </button>
              <button
                type="button"
                className="gui3-icon-btn"
                style={{
                  border: '1px solid var(--gui3-wb-focusBorder)',
                  background: 'var(--gui3-wb-button-background, #005fb8)',
                  color: 'var(--gui3-wb-button-foreground, #fff)',
                  padding: '4px 10px',
                  fontSize: 12,
                }}
                onClick={() => {
                  setExportLang('product-json');
                  setActiveTab('exporter');
                }}
              >
                <Icon name="json" size={14} />
                <span>Inspect Theme JSON</span>
              </button>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(128,128,128,0.28)', textAlign: 'left' }}>
                  <th style={{ padding: '7px 8px' }}>Region</th>
                  <th style={{ padding: '7px 8px' }}>VS Code Product Slot ID</th>
                  <th style={{ padding: '7px 8px' }}>Live Glyph</th>
                  <th style={{ padding: '7px 8px' }}>Optical Token</th>
                  <th style={{ padding: '7px 8px' }}>Live Remap Action</th>
                </tr>
              </thead>
              <tbody>
                {PRODUCT_ICON_CHROME_SLOTS.map((slot) => {
                  const curSlug = chromeSlotIcons[slot.slotId] ?? slot.defaultIcon;
                  const modified = curSlug !== slot.defaultIcon;
                  return (
                    <tr
                      key={slot.slotId}
                      style={{ borderBottom: '1px solid rgba(128,128,128,0.14)' }}
                    >
                      <td style={{ padding: '7px 8px', fontWeight: 600 }}>{slot.region}</td>
                      <td style={{ padding: '7px 8px' }}>
                        <code className="monaco-monospace">{slot.vscodeId}</code>
                        <div style={{ fontSize: 11, opacity: 0.88 }}>{slot.description}</div>
                      </td>
                      <td style={{ padding: '7px 8px', whiteSpace: 'nowrap' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <Icon name={curSlug} size={slot.sizePx} tone={modified ? 'accent' : 'inherit'} />
                          <code className="monaco-monospace">.{curSlug}</code>
                        </span>
                      </td>
                      <td className="monaco-monospace" style={{ padding: '7px 8px', fontSize: 11, opacity: 0.8 }}>
                        {slot.sizePx}px · {slot.token}
                      </td>
                      <td style={{ padding: '7px 8px', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'inline-flex', gap: 5 }}>
                          <button
                            type="button"
                            className="gui3-icon-btn"
                            style={{ border: '1px solid rgba(128,128,128,0.3)', padding: '2px 8px', fontSize: 11.5 }}
                            onClick={() => {
                              setChromeSlotIcons((prev) => ({ ...prev, [slot.slotId]: inspectedGlyph.n }));
                              showToast(`Mapped ${slot.vscodeId} → .codicon-${inspectedGlyph.n}`);
                            }}
                          >
                            <Icon name={inspectedGlyph.n} size={13} />
                            <span>Use .{inspectedGlyph.n}</span>
                          </button>
                          {modified && (
                            <button
                              type="button"
                              className="gui3-icon-btn"
                              title="Restore slot default"
                              onClick={() =>
                                setChromeSlotIcons((prev) => ({ ...prev, [slot.slotId]: slot.defaultIcon }))
                              }
                            >
                              <Icon name="discard" size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    if (tabId === 'exporter') {
      return (
        <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Subset Bag & Code Generator */}
          <section
            style={{
              borderRadius: 8,
              border: '1px solid rgba(128,128,128,0.24)',
              padding: 12,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Icon name="icon-subset-bag" tone="accent" />
                  <span>Starred Subset Bag ({subsetGlyphs.length} icons) — Sovereign TS / Rust u32 &amp; Theme Exporter</span>
                </div>
                <div style={{ fontSize: 12, opacity: 0.78, marginTop: 2 }}>
                  Star any icon in the 1,300-glyph catalog to add it here and export tree-shaken React JSX, branded <code>u32</code> TypeScript IDs, or Rust Dioxus constants.
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="gui3-icon-btn"
                  style={{ border: '1px solid rgba(128,128,128,0.3)', padding: '4px 9px', fontSize: 11.5 }}
                  onClick={() =>
                    downloadBlobFile(
                      exportLang === 'rust-u32'
                        ? 'gui3_icon_ids.rs'
                        : exportLang === 'product-json'
                        ? 'vscode-product-icon-theme.json'
                        : exportLang === 'ts-u32'
                        ? 'subset-icon-ids.ts'
                        : 'SiliconToolbarIcons.tsx',
                      generatedExportCode,
                      'text/plain;charset=utf-8'
                    )
                  }
                >
                  <Icon name="cloud-download" size={14} />
                  <span>Download File</span>
                </button>
              </div>
            </div>

            {/* Bag Chips */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {subsetGlyphs.map((g) => (
                <span
                  key={g.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '3px 7px',
                    borderRadius: 999,
                    border: '1px solid rgba(128,128,128,0.28)',
                    fontSize: 11.5,
                  }}
                >
                  <Gui3Icon iconId={g.id} sizePx={14} />
                  <button
                    type="button"
                    onClick={() => setSelectedGlyphId(g.id)}
                    className="monaco-monospace"
                    style={{ border: 0, background: 'transparent', color: 'inherit', cursor: 'pointer', padding: 0, fontSize: 11.5 }}
                  >
                    {g.n}
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${g.n} from subset bag`}
                    onClick={() => toggleSubsetBag(g.id)}
                    style={{ border: 0, background: 'transparent', color: 'inherit', cursor: 'pointer', padding: 0, opacity: 0.7 }}
                  >
                    <Icon name="close-compact" slot="compact" />
                  </button>
                </span>
              ))}
            </div>

            {/* Format Tabs */}
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {[
                { id: 'tsx' as const, label: 'React <Gui3Icon /> JSX' },
                { id: 'ts-u32' as const, label: 'TypeScript Branded u32 ICON_ID' },
                { id: 'rust-u32' as const, label: 'Rust Dioxus IconId(pub u32)' },
                { id: 'product-json' as const, label: 'vscode-product-icon-theme.json' },
              ].map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => setExportLang(fmt.id)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 5,
                    border:
                      exportLang === fmt.id
                        ? '1px solid var(--gui3-wb-focusBorder)'
                        : '1px solid rgba(128,128,128,0.28)',
                    background: exportLang === fmt.id ? 'rgba(0,120,212,0.2)' : 'transparent',
                    color: 'inherit',
                    fontSize: 12,
                    cursor: 'pointer',
                  }}
                >
                  {fmt.label}
                </button>
              ))}
            </div>

            <pre
              className="monaco-monospace"
              style={{
                margin: 0,
                padding: 10,
                borderRadius: 6,
                border: '1px solid rgba(128,128,128,0.24)',
                background: 'color-mix(in srgb, var(--gui3-wb-editor-background) 85%, #000 15%)',
                fontSize: 11.5,
                lineHeight: 1.45,
                overflowX: 'auto',
                userSelect: 'text',
              }}
            >
              {generatedExportCode}
            </pre>
          </section>

          {/* Modular Multi-Atlas v0.12.0 Suite Roadmap on Shared 1.150.0 @gui3/atlas-framework */}
          <section
            style={{
              borderRadius: 8,
              border: '1px solid rgba(128,128,128,0.24)',
              padding: 12,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Icon name="layers-active" tone="accent" />
                <span>Modular @gui3/atlas-framework v0.13.0 Suite (Shared VS Code 1.150.0 Core)</span>
              </div>
              <div style={{ fontSize: 12, opacity: 0.78, marginTop: 2 }}>
                Each domain package ships its own 100%-element-integrated Atlas on this exact 1.150.0 Workbench Core (`Ctrl+K`, 8 themes, VS Code scrollbars, collapsible tree, pinned right inspector) for modular review.
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 10 }}>
              {GUI3_MODULAR_ATLAS_SUITE_V0120.map((suite) => (
                <div
                  key={suite.trackId}
                  style={{
                    borderRadius: 6,
                    border:
                      suite.trackId === 'Track 03A'
                        ? '1px solid var(--gui3-wb-focusBorder, #005fb8)'
                        : '1px solid rgba(128,128,128,0.24)',
                    background:
                      suite.trackId === 'Track 03A' ? 'rgba(0,120,212,0.1)' : 'transparent',
                    padding: 10,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 5,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 12.5 }}>
                      <Icon name={suite.icon} tone="accent" />
                      <span>{suite.trackId} · {suite.title}</span>
                    </span>
                  </div>
                  <code className="monaco-monospace" style={{ fontSize: 10.5, opacity: 0.8 }}>
                    {suite.packageNames} · {suite.status}
                  </code>
                  <div style={{ fontSize: 11, fontWeight: 600 }}>{suite.elementCount}</div>
                  <div style={{ fontSize: 11.5, opacity: 0.78 }}>{suite.summary}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      );
    }

    // Shared Collection Header + Filter Bar for `catalog` and `scales`
    return (
      <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* Collection Header Card */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            padding: '8px 12px',
            borderRadius: 6,
            border: '1px solid rgba(128,128,128,0.22)',
            background: 'color-mix(in srgb, var(--gui3-wb-sideBar-background) 70%, var(--gui3-wb-editor-background))',
          }}
        >
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
              <Icon name={activeCollection.icon} size={18} tone="accent" />
              <strong style={{ fontSize: 14 }}>{activeCollection.shortName}</strong>
              <span
                className="monaco-monospace"
                style={{
                  fontSize: 11,
                  padding: '1px 7px',
                  borderRadius: 999,
                  background: 'rgba(0,120,212,0.18)',
                }}
              >
                {filteredGlyphs.length.toLocaleString()} / {activeCollection.glyphIds.length.toLocaleString()} icons
              </span>
              <code style={{ fontSize: 10.5, opacity: 0.88 }}>{activeCollection.id}</code>
            </div>
            <div style={{ fontSize: 11.5, opacity: 0.78, marginTop: 2 }}>
              {activeCollection.pattern} · {activeCollection.license}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <button
              type="button"
              className="gui3-icon-btn"
              title="Previous Collection"
              onClick={() => cycleCollection(-1)}
            >
              <Icon name="chevron-left" />
            </button>
            <button
              type="button"
              className="gui3-icon-btn"
              title="Next Collection"
              onClick={() => cycleCollection(1)}
            >
              <Icon name="chevron-right" />
            </button>
          </div>
        </div>

        {/* Code-OSS Compact 40px Single-Row Filter & Density Toolbar */}
        <div
          style={{
            minHeight: 40,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 6,
            padding: '4px 8px',
            borderRadius: 6,
            border: '1px solid rgba(128,128,128,0.24)',
            background: 'var(--gui3-wb-sideBar-background)',
          }}
        >
          <div
            style={{
              flex: '1 1 135px',
              minWidth: 120,
              height: 28,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '0 8px',
              borderRadius: 4,
              border: '1px solid var(--gui3-wb-input-border, rgba(128,128,128,0.3))',
              background: 'var(--gui3-wb-input-background)',
            }}
          >
            <Icon name="search" size={14} />
            <input
              type="search"
              value={glyphQuery}
              onChange={(e) => {
                setGlyphQuery(e.target.value);
                setPageIndex(1);
              }}
              placeholder="Filter by slug, ICON_ID, 0xF6D0, alias, group, keyword…"
              aria-label="Filter icons in active collection"
              style={{
                flex: 1,
                border: 0,
                outline: 'none',
                background: 'transparent',
                color: 'var(--gui3-wb-input-foreground)',
                fontSize: 12,
              }}
            />
            {glyphQuery && (
              <button
                type="button"
                onClick={() => {
                  setGlyphQuery('');
                  setPageIndex(1);
                }}
                style={{ border: 0, background: 'transparent', color: 'inherit', cursor: 'pointer', padding: 0 }}
                aria-label="Clear filter"
              >
                <Icon name="close-compact" slot="compact" />
              </button>
            )}
          </div>

          {/* Family Selector (35 Families) */}
          <select
            aria-label="Filter by icon family"
            value={familyFilter}
            onChange={(e) => {
              setFamilyFilter(e.target.value);
              setPageIndex(1);
            }}
            style={{
              height: 28,
              maxWidth: 145,
              padding: '0 6px',
              borderRadius: 4,
              border: '1px solid rgba(128,128,128,0.3)',
              background: 'var(--gui3-wb-dropdown-background, var(--gui3-wb-input-background))',
              color: 'inherit',
              fontSize: 11.5,
            }}
          >
            <option value="all">All 35 Families</option>
            {ICON_FAMILIES.map((fam) => (
              <option key={fam} value={fam}>
                {fam}
              </option>
            ))}
          </select>

          {tabId === 'catalog' ? (
            <>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11.5 }}>
                <span>{cardGlyphPx}px</span>
                <input
                  type="range"
                  min={12}
                  max={40}
                  step={2}
                  value={cardGlyphPx}
                  onChange={(e) => setCardGlyphPx(Number(e.target.value))}
                  aria-label="Icon preview pixel size"
                  style={{ width: 68 }}
                />
              </label>
              <button
                type="button"
                className="gui3-icon-btn"
                aria-pressed={showCardGridBg}
                title="Toggle 8px pixel-grid card backdrop"
                onClick={() => setShowCardGridBg((v) => !v)}
                style={{
                  height: 28,
                  border: '1px solid rgba(128,128,128,0.28)',
                  background: showCardGridBg ? 'rgba(0,120,212,0.2)' : 'transparent',
                  fontSize: 11.5,
                }}
              >
                <Icon name="grid-dots" size={14} />
                <span>Grid</span>
              </button>
              <div
                style={{
                  display: 'inline-flex',
                  borderRadius: 4,
                  border: '1px solid rgba(128,128,128,0.3)',
                  overflow: 'hidden',
                }}
              >
                <button
                  type="button"
                  onClick={() => setCatalogMode('cards')}
                  style={{
                    height: 26,
                    padding: '0 8px',
                    border: 0,
                    fontSize: 11.5,
                    cursor: 'pointer',
                    background: catalogMode === 'cards' ? 'rgba(0,120,212,0.25)' : 'transparent',
                    color: 'inherit',
                  }}
                >
                  <Icon name="view-grid" size={13} /> Cards
                </button>
                <button
                  type="button"
                  onClick={() => setCatalogMode('list')}
                  style={{
                    height: 26,
                    padding: '0 8px',
                    border: 0,
                    fontSize: 11.5,
                    cursor: 'pointer',
                    background: catalogMode === 'list' ? 'rgba(0,120,212,0.25)' : 'transparent',
                    color: 'inherit',
                  }}
                >
                  <Icon name="list-flat" size={13} /> List
                </button>
              </div>
            </>
          ) : (
            <>
              <select
                aria-label="Optical matrix tone"
                value={scalesTone}
                onChange={(e) => setScalesTone(e.target.value as Gui3IconTone)}
                style={{
                  height: 28,
                  padding: '0 6px',
                  borderRadius: 4,
                  border: '1px solid rgba(128,128,128,0.3)',
                  background: 'var(--gui3-wb-dropdown-background, var(--gui3-wb-input-background))',
                  color: 'inherit',
                  fontSize: 11.5,
                }}
              >
                <option value="inherit">Tone: inherit</option>
                <option value="accent">Tone: accent</option>
                <option value="marvell">Tone: marvell</option>
                <option value="success">Tone: success</option>
                <option value="warning">Tone: warning</option>
                <option value="muted">Tone: muted</option>
              </select>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11.5, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={scalesSpin}
                  onChange={(e) => setScalesSpin(e.target.checked)}
                />
                <span>Spin</span>
              </label>
            </>
          )}
        </div>

        {/* Tier Quick-Filter Pills + Pagination Strip */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            fontSize: 11.5,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {[
              { id: 'all' as const, label: 'All Tiers (1,300)' },
              { id: 'commercial-oss' as const, label: 'Commercial-OSS (1,228)' },
              { id: 'chip-64' as const, label: 'Chip-Engineering MIT (64)' },
              { id: 'internal-marvell' as const, label: 'Internal Marvell (72)' },
              { id: 'line-fill' as const, label: 'Line/Fill Pairs' },
              { id: 'compact-12' as const, label: '*-compact (12px)' },
            ].map((tf) => (
              <button
                key={tf.id}
                type="button"
                onClick={() => {
                  setTierFilter(tf.id);
                  setPageIndex(1);
                }}
                style={{
                  padding: '2px 8px',
                  borderRadius: 999,
                  border:
                    tierFilter === tf.id
                      ? '1px solid var(--gui3-wb-focusBorder)'
                      : '1px solid rgba(128,128,128,0.26)',
                  background: tierFilter === tf.id ? 'rgba(0,120,212,0.2)' : 'transparent',
                  color: 'inherit',
                  cursor: 'pointer',
                  fontSize: 11,
                }}
              >
                {tf.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className="gui3-icon-btn"
              disabled={safePage <= 1}
              onClick={() => setPageIndex(Math.max(1, safePage - 1))}
              aria-label="Previous page"
            >
              <Icon name="chevron-left" />
            </button>
            <span className="monaco-monospace">
              Page {safePage} / {totalPages}
            </span>
            <button
              type="button"
              className="gui3-icon-btn"
              disabled={safePage >= totalPages}
              onClick={() => setPageIndex(Math.min(totalPages, safePage + 1))}
              aria-label="Next page"
            >
              <Icon name="chevron-right" />
            </button>
            <select
              aria-label="Icons per page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPageIndex(1);
              }}
              style={{
                padding: '2px 6px',
                borderRadius: 4,
                border: '1px solid rgba(128,128,128,0.3)',
                background: 'var(--gui3-wb-dropdown-background, var(--gui3-wb-input-background))',
                color: 'inherit',
                fontSize: 11,
              }}
            >
              <option value={60}>60 / page</option>
              <option value={120}>120 / page</option>
              <option value={240}>240 / page</option>
              <option value={0}>Show All ({filteredGlyphs.length})</option>
            </select>
          </div>
        </div>

        {/* Glyph Grid / Compact List / Multi-Scale Matrix */}
        {visibleGlyphs.length === 0 ? (
          <div style={{ padding: 32, textAlign: 'center', opacity: 0.88 }}>
            No icons match the current filter. Clear search or switch tier pill above.
          </div>
        ) : tabId === 'scales' ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(128,128,128,0.28)', textAlign: 'left' }}>
                  <th style={{ padding: '6px 8px' }}>Glyph &amp; Branded ID</th>
                  {[12, 14, 16, 20, 24, 28, 36].map((sz) => (
                    <th key={sz} className="monaco-monospace" style={{ padding: '6px 8px', textAlign: 'center' }}>
                      {sz}px
                    </th>
                  ))}
                  <th style={{ padding: '6px 8px' }}>Codepoint / License</th>
                </tr>
              </thead>
              <tbody>
                {visibleGlyphs.map((g) => {
                  const isSel = g.id === inspectedGlyph.id;
                  return (
                    <tr
                      key={g.id}
                      onClick={() => setSelectedGlyphId(g.id)}
                      style={{
                        cursor: 'pointer',
                        background: isSel ? 'rgba(0,120,212,0.16)' : 'transparent',
                        borderBottom: '1px solid rgba(128,128,128,0.12)',
                      }}
                    >
                      <td style={{ padding: '6px 8px' }}>
                        <strong className="monaco-monospace">{g.n}</strong>
                        <div style={{ fontSize: 10.5, opacity: 0.7 }}>ICON_ID.{g.ci}</div>
                      </td>
                      {[12, 14, 16, 20, 24, 28, 36].map((sz) => (
                        <td key={sz} style={{ padding: '6px 8px', textAlign: 'center' }}>
                          <Gui3Icon iconId={g.id} sizePx={sz} tone={scalesTone} spin={scalesSpin} />
                        </td>
                      ))}
                      <td className="monaco-monospace" style={{ padding: '6px 8px', fontSize: 11, opacity: 0.8 }}>
                        {g.h} · {g.l}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : catalogMode === 'list' ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
              gap: 4,
            }}
          >
            {visibleGlyphs.map((g) => {
              const isSel = g.id === inspectedGlyph.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSelectedGlyphId(g.id)}
                  title={`${g.d} (${g.h} · ${g.f})`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    padding: '5px 8px',
                    borderRadius: 5,
                    border: isSel
                      ? '1px solid var(--gui3-wb-focusBorder)'
                      : '1px solid rgba(128,128,128,0.16)',
                    background: isSel ? 'rgba(0,120,212,0.16)' : 'transparent',
                    color: 'inherit',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                    <Gui3Icon iconId={g.id} sizePx={16} />
                    <span
                      className="monaco-monospace"
                      style={{ fontSize: 11.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    >
                      {g.n}
                    </span>
                  </span>
                  <code style={{ fontSize: 10, opacity: 0.88 }}>{g.h}</code>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="icon-grid-cards">
            {visibleGlyphs.map((g) => {
              const isSel = g.id === inspectedGlyph.id;
              const starred = subsetBagIds.includes(g.id);
              return (
                <div
                  key={g.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSel}
                  onClick={() => setSelectedGlyphId(g.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedGlyphId(g.id);
                    }
                  }}
                  title={`${g.n} — ${g.d} (${g.h} · ${g.f})`}
                  className={`icon-card-btn${isSel ? ' selected' : ''}${showCardGridBg ? ' icon-card-grid-bg' : ''}`}
                >
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSubsetBag(g.id);
                    }}
                    title={starred ? 'Remove from Subset Bag' : 'Add to Subset Bag'}
                    style={{
                      position: 'absolute',
                      top: 4,
                      right: 5,
                      opacity: starred ? 1 : 0.35,
                      cursor: 'pointer',
                    }}
                  >
                    <Icon name={starred ? 'star-full' : 'star-empty'} size={12} tone={starred ? 'warning' : 'inherit'} />
                  </span>
                  {g.isChip64 && (
                    <span
                      className="monaco-monospace"
                      style={{
                        position: 'absolute',
                        top: 4,
                        left: 5,
                        fontSize: 8.5,
                        opacity: 0.88,
                        color: 'var(--gui3-success-fg)',
                      }}
                    >
                      CHIP
                    </span>
                  )}
                  {g.tier === 'internal-marvell' && (
                    <span
                      className="monaco-monospace"
                      style={{
                        position: 'absolute',
                        top: 4,
                        left: 5,
                        fontSize: 8.5,
                        opacity: 0.82,
                        color: '#ff7b86',
                      }}
                    >
                      MRVL
                    </span>
                  )}
                  <Gui3Icon iconId={g.id} sizePx={cardGlyphPx} />
                  <span
                    className="monaco-monospace"
                    style={{
                      fontSize: 10.5,
                      maxWidth: '100%',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      opacity: 0.9,
                    }}
                  >
                    {g.n}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const editorTabs: { id: AtlasEditorTabId; label: string; icon: string; badge?: string }[] = [
    { id: 'catalog', label: 'Icon Catalog', icon: 'files', badge: '1,300' },
    { id: 'scales', label: 'Optical Scales (12–36px)', icon: 'symbol-ruler' },
    { id: 'fixtures', label: '10 GUI3 & Silicon Fixtures', icon: 'inspect', badge: '40' },
    { id: 'product-icons', label: '@gui3/product-icons Mapper', icon: 'paintcan' },
    { id: 'exporter', label: 'Subset Bag & Multi-Atlas Suite', icon: 'icon-subset-bag', badge: String(subsetBagIds.length) },
  ];

  const isFloating = uiStyle === '2026-floating';
  const twistieIcon = chromeSlotIcons['tree-twistie'] ?? 'chevron-right-compact';
  const tabCloseIcon = chromeSlotIcons['tab-close'] ?? 'close-compact';

  return (
    <div
      className={`monaco-workbench gui3-root ${platform} ${
        isFloating ? 'modern-ui' : 'modern-ui-compact'
      }`}
      data-gui3-version="0.13.0"
      data-gui3-active-theme={themeId}
      data-quickopen-active={quickOpen ? 'true' : 'false'}
      style={rootCssVars}
    >
      {/* Dynamic 2,311+ .codicon-* & .icon-* selector rules */}
      <Gui3IconFontStylesheet />

      {/* 1. VS Code 1.150.0 Custom Title Bar (UIC-TTL-001) */}
      <header className="wb-titlebar" style={{ height: isFloating ? 38 : 35 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, height: '100%' }}>
          {platform === 'mac' ? (
            <div className="window-controls-mac" aria-label="macOS Window Controls">
              <button type="button" className="mac-dot" style={{ background: '#ff5f57' }} aria-label="Close" />
              <button type="button" className="mac-dot" style={{ background: '#febc2e' }} aria-label="Minimize" />
              <button type="button" className="mac-dot" style={{ background: '#28c840' }} aria-label="Zoom" />
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, paddingLeft: 10 }}>
              <Icon name="register-database" size={16} tone="accent" />
              <strong style={{ fontSize: 12, whiteSpace: 'nowrap' }}>GUI3 Icons Atlas v0.13.0</strong>
            </div>
          )}
          <button
            type="button"
            className="gui3-icon-btn"
            title="Previous Collection"
            onClick={() => cycleCollection(-1)}
          >
            <Icon name="arrow-left" size={14} />
          </button>
          <button
            type="button"
            className="gui3-icon-btn"
            title="Next Collection"
            onClick={() => cycleCollection(1)}
          >
            <Icon name="arrow-right" size={14} />
          </button>
        </div>

        {/* Command Center Pill — Opens Immediate Ctrl+K Frosted-Glass Quick Open */}
        <button
          type="button"
          className="wb-command-center"
          onClick={() => {
            setQuickQuery('');
            setQuickOpen(true);
          }}
          title="Quick Open 1,300 Icons, 75 Collections, 10 Fixtures & Themes (Ctrl+K / Cmd+K / Ctrl+P)"
        >
          <Icon name={chromeSlotIcons['title-command-search'] ?? 'search'} size={14} />
          <span style={{ flex: 1, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', opacity: 0.86 }}>
            @gui3/icons@6.6.0 — Search 1,300 glyphs, @collections (75), #fixtures (10)
          </span>
          <kbd
            className="monaco-monospace"
            style={{
              fontSize: 10.5,
              padding: '1px 5px',
              borderRadius: 4,
              border: '1px solid rgba(128,128,128,0.32)',
              background: 'rgba(128,128,128,0.14)',
            }}
          >
            {platform === 'mac' ? '⌘K' : 'Ctrl+K'}
          </kbd>
        </button>

        {/* Right Layout & Theme Toggles + Windows/Linux 138px Window Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 3, height: '100%' }}>
          <button
            type="button"
            className="gui3-icon-btn"
            aria-pressed={sidebarVisible}
            title="Toggle Primary Side Bar (Ctrl+B)"
            onClick={() => setSidebarVisible((v) => !v)}
          >
            <Icon name={sidebarVisible ? 'layout-sidebar-left' : 'layout-sidebar-left-off'} size={15} />
          </button>
          <button
            type="button"
            className="gui3-icon-btn"
            aria-pressed={bottomPanelVisible}
            title="Toggle Bottom Slot & Tone Tester Panel (Ctrl+J)"
            onClick={() => setBottomPanelVisible((v) => !v)}
          >
            <Icon name={bottomPanelVisible ? 'layout-panel' : 'layout-panel-off'} size={15} />
          </button>
          <button
            type="button"
            className="gui3-icon-btn"
            aria-pressed={inspectorVisible}
            title="Toggle Right 16x16 UPM Element Inspector"
            onClick={() => setInspectorVisible((v) => !v)}
          >
            <Icon name={inspectorVisible ? 'layout-sidebar-right' : 'layout-sidebar-right-off'} size={15} />
          </button>
          <button
            type="button"
            className="gui3-icon-btn"
            title="Toggle 2026 Floating Cards (8px) vs Compact Classic (0px)"
            onClick={() => setUiStyle((m) => (m === '2026-floating' ? 'compact-classic' : '2026-floating'))}
          >
            <Icon name={isFloating ? 'layout-density-default' : 'layout-density-compact'} size={15} />
          </button>
          <button
            type="button"
            className="gui3-icon-btn"
            title="Cycle Official 1.150.0 Color Themes (8)"
            onClick={() => {
              const keys = Object.keys(VSCODE_THEMES) as ThemeId[];
              const next = keys[(keys.indexOf(themeId) + 1) % keys.length];
              setThemeId(next);
              showToast(`Theme: ${VSCODE_THEMES[next].label}`);
            }}
          >
            <Icon name="color-mode" size={15} />
          </button>

          {platform !== 'mac' && (
            <div className="window-controls-win" aria-label="Window Controls">
              <button type="button" className="window-control-win-btn" aria-label="Minimize">
                <Icon name="chrome-minimize" size={14} />
              </button>
              <button type="button" className="window-control-win-btn" aria-label="Maximize">
                <Icon name="chrome-maximize" size={14} />
              </button>
              <button type="button" className="window-control-win-btn close" aria-label="Close">
                <Icon name="chrome-close" size={14} />
              </button>
            </div>
          )}
        </div>
      </header>

      <CrossAtlasBar activeId="atlas-01" themeId={themeId} onNotify={showToast} />

      {/* 2. Main 1.150.0 Workbench Body */}
      <div className="wb-body">
        {/* Activity Bar Rail (UIC-NAV-001) */}
        <nav
          className="wb-activitybar wb-card"
          aria-label="Activity Bar"
          style={{ marginRight: isFloating ? 4 : 0 }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
            <button
              type="button"
              className={`wb-act-btn ${
                activeTab === 'catalog' && selectedCollectionId !== CHIP64_COLLECTION_ID ? 'active' : ''
              }`}
              title="All 75 Collections (1,300 Icons)"
              onClick={() => {
                setSelectedCollectionId(ALL_COLLECTION_ID);
                setTierFilter('all');
                setActiveTab('catalog');
                setSidebarVisible(true);
              }}
            >
              <Icon name={chromeSlotIcons['activity-catalog'] ?? 'files'} slot="activity" />
            </button>
            <button
              type="button"
              className={`wb-act-btn ${
                activeTab === 'catalog' && selectedCollectionId === CHIP64_COLLECTION_ID ? 'active' : ''
              }`}
              title="Silicon Chip-Development Engineering (64 MIT Glyphs · 0xF6D0-0xF70F)"
              onClick={() => {
                setSelectedCollectionId(CHIP64_COLLECTION_ID);
                setTierFilter('all');
                setActiveTab('catalog');
              }}
            >
              <Icon name={chromeSlotIcons['activity-chip64'] ?? 'register-database'} slot="activity" />
              <span className="wb-act-badge">64</span>
            </button>
            <button
              type="button"
              className={`wb-act-btn ${activeTab === 'fixtures' ? 'active' : ''}`}
              title="10 GUI3 & Silicon Interactive Fixtures (40 States)"
              onClick={() => setActiveTab('fixtures')}
            >
              <Icon name={chromeSlotIcons['activity-fixtures'] ?? 'inspect'} slot="activity" />
              <span className="wb-act-badge">10</span>
            </button>
            <button
              type="button"
              className={`wb-act-btn ${activeTab === 'product-icons' ? 'active' : ''}`}
              title="@gui3/product-icons VS Code 1.150.0 Chrome Mapper"
              onClick={() => setActiveTab('product-icons')}
            >
              <Icon name={chromeSlotIcons['activity-product-icons'] ?? 'paintcan'} slot="activity" />
            </button>
            <button
              type="button"
              className={`wb-act-btn ${activeTab === 'exporter' ? 'active' : ''}`}
              title="Subset Bag, TS/Rust u32 Exporter & Multi-Atlas Suite"
              onClick={() => setActiveTab('exporter')}
            >
              <Icon name={chromeSlotIcons['activity-exporter'] ?? 'icon-subset-bag'} slot="activity" />
              <span className="wb-act-badge">{subsetBagIds.length}</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
            <button
              type="button"
              className="wb-act-btn"
              title="Quick Open Command Palette (Ctrl+K)"
              onClick={() => {
                setQuickQuery('>');
                setQuickOpen(true);
              }}
            >
              <Icon name="settings-gear" slot="activity" />
            </button>
          </div>
        </nav>

        {/* Primary Side Bar — Authentic Collapsible VS Code Explorer Tree (UIC-SHL-010) */}
        {sidebarVisible && (
          <>
            <aside
              className="wb-sidebar wb-card"
              aria-label="Primary Side Bar — 75 Icon Collections Explorer"
              style={{ width: sidebarWidth, flexShrink: 0 }}
            >
              <div
                style={{
                  height: 35,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 8px 0 12px',
                  borderBottom: '1px solid rgba(128,128,128,0.18)',
                  flexShrink: 0,
                }}
              >
                <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                  EXPLORER · 75 COLLECTIONS
                </span>
                <div style={{ display: 'flex', gap: 2 }}>
                  <button
                    type="button"
                    className="gui3-icon-btn"
                    title="Expand All Tree Groups"
                    onClick={expandAllGroups}
                  >
                    <Icon name="expand-all" size={14} />
                  </button>
                  <button
                    type="button"
                    className="gui3-icon-btn"
                    title="Collapse All Tree Groups"
                    onClick={collapseAllGroups}
                  >
                    <Icon name="collapse-all" size={14} />
                  </button>
                </div>
              </div>

              {/* Tree Search Filter */}
              <div style={{ padding: '6px 8px', borderBottom: '1px solid rgba(128,128,128,0.14)' }}>
                <div
                  style={{
                    height: 26,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '0 7px',
                    borderRadius: 4,
                    border: '1px solid var(--gui3-wb-input-border, rgba(128,128,128,0.28))',
                    background: 'var(--gui3-wb-input-background)',
                  }}
                >
                  <Icon name="filter" size={13} />
                  <input
                    type="search"
                    value={treeFilter}
                    onChange={(e) => setTreeFilter(e.target.value)}
                    placeholder="Filter 75 collections & 10 fixtures…"
                    aria-label="Filter explorer tree"
                    style={{
                      flex: 1,
                      border: 0,
                      outline: 'none',
                      background: 'transparent',
                      color: 'var(--gui3-wb-input-foreground)',
                      fontSize: 11.5,
                    }}
                  />
                </div>
              </div>

              {/* Collapsible VS Code Tree Body */}
              <div role="tree" tabIndex={0} aria-label="GUI3 Icon Collections and Fixtures" style={{ flex: 1, overflowY: 'auto', paddingBottom: 8 }}>
                {treeGroups.map((grp) => {
                  const isCollapsed = Boolean(collapsedGroups[grp.title]);
                  return (
                    <div key={grp.title} role="treeitem" aria-expanded={!isCollapsed}>
                      <button
                        type="button"
                        className="wb-tree-group-header"
                        onClick={() => toggleGroup(grp.title)}
                        onKeyDown={(e) => {
                          if (e.key === 'ArrowLeft' && !isCollapsed) toggleGroup(grp.title);
                          if (e.key === 'ArrowRight' && isCollapsed) toggleGroup(grp.title);
                        }}
                      >
                        <Icon
                          name={twistieIcon}
                          slot="compact"
                          className={isCollapsed ? 'wb-twistie' : 'wb-twistie expanded'}
                        />
                        <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {grp.title}
                        </span>
                        <span
                          className="monaco-monospace"
                          style={{ fontSize: 10, opacity: 0.88, paddingLeft: 4 }}
                        >
                          {grp.items.length}
                        </span>
                      </button>

                      {!isCollapsed && (
                        <div role="group">
                          {grp.items.map((col) => {
                            const selected =
                              (activeTab === 'catalog' || activeTab === 'scales') &&
                              col.id === activeCollection.id;
                            return (
                              <button
                                key={col.id}
                                type="button"
                                role="treeitem"
                                aria-selected={selected}
                                className={`wb-tree-item ${selected ? 'selected' : ''}`}
                                onClick={() => selectCollection(col.id)}
                                title={col.title}
                              >
                                <Icon name={col.icon} size={15} />
                                <span
                                  style={{
                                    flex: 1,
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {col.shortName}
                                </span>
                                <span
                                  className="monaco-monospace"
                                  style={{ fontSize: 10.5, opacity: 0.88 }}
                                >
                                  {col.glyphIds.length}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Collapsible 10 GUI3 & Silicon Fixtures Group */}
                {filteredTreeFixtures.length > 0 && (
                  <div role="treeitem" aria-expanded={!collapsedGroups['10 GUI3 & Silicon Fixtures']}>
                    <button
                      type="button"
                      className="wb-tree-group-header"
                      onClick={() => toggleGroup('10 GUI3 & Silicon Fixtures')}
                    >
                      <Icon
                        name={twistieIcon}
                        slot="compact"
                        className={
                          collapsedGroups['10 GUI3 & Silicon Fixtures']
                            ? 'wb-twistie'
                            : 'wb-twistie expanded'
                        }
                      />
                      <span style={{ flex: 1 }}>10 GUI3 &amp; Silicon Fixtures</span>
                      <span className="monaco-monospace" style={{ fontSize: 10, opacity: 0.88 }}>
                        {filteredTreeFixtures.length}
                      </span>
                    </button>
                    {!collapsedGroups['10 GUI3 & Silicon Fixtures'] && (
                      <div role="group">
                        {filteredTreeFixtures.map((fix) => {
                          const selected =
                            activeTab === 'fixtures' && focusedFixtureSlug === fix.metadata.slug;
                          return (
                            <button
                              key={fix.metadata.slug}
                              type="button"
                              role="treeitem"
                              aria-selected={selected}
                              className={`wb-tree-item ${selected ? 'selected' : ''}`}
                              onClick={() => {
                                setFocusedFixtureSlug(fix.metadata.slug);
                                setActiveTab('fixtures');
                              }}
                              title={fix.metadata.title}
                            >
                              <Icon name={fix.metadata.icon} size={15} tone="accent" />
                              <span
                                style={{
                                  flex: 1,
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {fix.metadata.slug}
                              </span>
                              <span className="monaco-monospace" style={{ fontSize: 10, opacity: 0.88 }}>
                                4st
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </aside>

            <div
              className="wb-sash-v"
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize Explorer Sidebar"
              onMouseDown={(e) => {
                dragState.current = {
                  kind: 'sidebar',
                  startCoord: e.clientX,
                  startSize: sidebarWidth,
                };
              }}
            />
          </>
        )}

        {/* Center Column: Editor Part (UIC-EDA-001) + Collapsible Bottom Panel (UIC-SHL-011) */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          {/* Editor Area (Supports Single or Split-Right Dual Group!) */}
          <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: isFloating ? 4 : 0 }}>
            {/* Primary Editor Group */}
            <main
              className="wb-card"
              style={{
                flex: 1,
                minWidth: 0,
                background: 'var(--gui3-wb-editor-background)',
                color: 'var(--gui3-wb-editor-foreground)',
              }}
            >
              <div className="wb-tabs-strip">
                <div role="tablist" aria-label="Icons Atlas Editor Tabs" style={{ display: 'flex', alignItems: 'flex-end', gap: 2 }}>
                  {editorTabs.map((tb) => {
                    const active = activeTab === tb.id;
                    return (
                      <button
                        key={tb.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        className={`wb-tab ${active ? 'active' : ''}`}
                        onClick={() => setActiveTab(tb.id)}
                      >
                        <Icon name={tb.icon} size={15} tone={active ? 'accent' : 'inherit'} />
                        <span>{tb.label}</span>
                        {tb.badge && (
                          <span
                            className="monaco-monospace"
                            style={{
                              fontSize: 10,
                              padding: '0 5px',
                              borderRadius: 999,
                              background: 'var(--gui3-wb-badge-background, #616161)',
                              color: 'var(--gui3-wb-badge-foreground, #ffffff)',
                            }}
                          >
                            {tb.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Editor Group Action Bar */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 3, paddingBottom: 4 }}>
                  <button
                    type="button"
                    className="gui3-icon-btn"
                    aria-pressed={splitRightOpen}
                    title="Split Editor Right"
                    onClick={() => setSplitRightOpen((v) => !v)}
                  >
                    <Icon name={chromeSlotIcons['tab-split'] ?? 'split-horizontal'} size={15} />
                  </button>
                </div>
              </div>

              {/* Breadcrumbs Strip */}
              <div
                style={{
                  height: 24,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '0 12px',
                  fontSize: 11.5,
                  borderBottom: '1px solid rgba(128,128,128,0.14)',
                  color: 'var(--gui3-wb-breadcrumb-foreground, var(--gui3-wb-descriptionForeground))',
                  flexShrink: 0,
                }}
              >
                <span>packages/gui3-icons</span>
                <Icon name="chevron-right-compact" slot="compact" />
                <span>{activeCollection.groupKind}</span>
                <Icon name="chevron-right-compact" slot="compact" />
                <strong style={{ color: 'var(--gui3-wb-foreground)' }}>{activeCollection.shortName}</strong>
                <Icon name="chevron-right-compact" slot="compact" />
                <code className="monaco-monospace">.codicon-{inspectedGlyph.n}</code>
              </div>

              <div style={{ flex: 1, overflowY: 'auto' }}>{renderEditorPaneContent(activeTab)}</div>
            </main>

            {/* Optional Split-Right Secondary Editor Group */}
            {splitRightOpen && (
              <section
                className="wb-card"
                aria-label="Split Right Editor Group"
                style={{
                  flex: 1,
                  minWidth: 0,
                  background: 'var(--gui3-wb-editor-background)',
                  color: 'var(--gui3-wb-editor-foreground)',
                }}
              >
                <div className="wb-tabs-strip">
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2 }}>
                    {(['fixtures', 'scales', 'product-icons', 'exporter'] as AtlasEditorTabId[]).map((tid) => {
                      const meta = editorTabs.find((t) => t.id === tid)!;
                      const active = rightPaneTab === tid;
                      return (
                        <button
                          key={tid}
                          type="button"
                          className={`wb-tab ${active ? 'active' : ''}`}
                          onClick={() => setRightPaneTab(tid)}
                        >
                          <Icon name={meta.icon} size={14} />
                          <span>{meta.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div style={{ paddingBottom: 4 }}>
                    <button
                      type="button"
                      className="gui3-icon-btn"
                      title="Close Split Editor Group"
                      onClick={() => setSplitRightOpen(false)}
                    >
                      <Icon name={tabCloseIcon} slot="compact" />
                    </button>
                  </div>
                </div>
                <div style={{ flex: 1, overflowY: 'auto' }}>{renderEditorPaneContent(rightPaneTab)}</div>
              </section>
            )}
          </div>

          {/* Collapsible Bottom Panel — Code-OSS Slot & Tone Tester (Ctrl+J) */}
          {bottomPanelVisible && (
            <>
              <div
                className="wb-sash-h"
                role="separator"
                aria-orientation="horizontal"
                aria-label="Resize Bottom Panel"
                onMouseDown={(e) => {
                  dragState.current = {
                    kind: 'panel',
                    startCoord: e.clientY,
                    startSize: bottomPanelHeight,
                  };
                }}
              />
              <section
                className="wb-card"
                aria-label="Bottom Panel — Code-OSS Slot & Tone Tester"
                style={{
                  height: bottomPanelHeight,
                  flexShrink: 0,
                  background: 'var(--gui3-wb-panel-background, var(--gui3-wb-editor-background))',
                  color: 'var(--gui3-wb-foreground)',
                }}
              >
                <div
                  style={{
                    height: 30,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 10px',
                    borderBottom: '1px solid rgba(128,128,128,0.18)',
                    flexShrink: 0,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {[
                      { id: 'slot-tester' as const, label: `SLOT & TONE TESTER (.${inspectedGlyph.n})` },
                      { id: 'law-audit' as const, label: 'GUI3-LAW-009 DIAGNOSTICS (0 ERRORS)' },
                    ].map((pt) => (
                      <button
                        key={pt.id}
                        type="button"
                        onClick={() => setBottomPanelTab(pt.id)}
                        style={{
                          padding: '3px 4px',
                          border: 0,
                          borderBottom:
                            bottomPanelTab === pt.id
                              ? '2px solid var(--gui3-wb-panelTitle-activeBorder, var(--gui3-wb-focusBorder))'
                              : '2px solid transparent',
                          background: 'transparent',
                          color: 'inherit',
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: 'pointer',
                          opacity: bottomPanelTab === pt.id ? 1 : 0.68,
                        }}
                      >
                        {pt.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="gui3-icon-btn"
                    title="Hide Bottom Panel (Ctrl+J)"
                    onClick={() => setBottomPanelVisible(false)}
                  >
                    <Icon name={tabCloseIcon} slot="compact" />
                  </button>
                </div>

                <div style={{ flex: 1, overflow: 'auto', padding: '8px 12px' }}>
                  {bottomPanelTab === 'slot-tester' ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14 }}>
                      {[
                        { label: 'Activity 24px', slot: 'activity' as const, sz: 24 },
                        { label: 'Standard 16px', slot: 'standard' as const, sz: 16 },
                        { label: 'Status 14px', slot: 'status' as const, sz: 14 },
                        { label: 'Compact 12px', slot: 'compact' as const, sz: 12 },
                      ].map((sl) => (
                        <div
                          key={sl.slot}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 7,
                            padding: '4px 10px',
                            borderRadius: 6,
                            border: '1px solid rgba(128,128,128,0.24)',
                          }}
                        >
                          <Gui3Icon iconId={inspectedGlyph.id} slot={sl.slot} sizePx={sl.sz} />
                          <span className="monaco-monospace" style={{ fontSize: 11 }}>
                            {sl.label}
                          </span>
                        </div>
                      ))}
                      <span style={{ width: 1, height: 20, background: 'rgba(128,128,128,0.28)' }} />
                      {(['inherit', 'accent', 'marvell', 'success', 'warning', 'muted'] as Gui3IconTone[]).map(
                        (tn) => (
                          <span
                            key={tn}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11.5 }}
                          >
                            <Gui3Icon iconId={inspectedGlyph.id} sizePx={16} tone={tn} />
                            <code className="monaco-monospace">{tn}</code>
                          </span>
                        )
                      )}
                    </div>
                  ) : (
                    <div className="monaco-monospace" style={{ fontSize: 11.5, display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <div>
                        <Icon name="pass-filled" size={13} tone="success" /> [GUI3-LAW-009] Runtime icon sovereignty verified: custom-icons.woff2 (1200 UPM) · 1,300 branded u32 IconIds · 0 external CDN requests.
                      </div>
                      <div>
                        <Icon name="pass-filled" size={13} tone="success" /> [VS-1.150.0-CORE] 8 official themes · 8px/10px VS Code scrollbars · 7px connected tab shoulders · capture-phase Ctrl+K Quick Open active.
                      </div>
                    </div>
                  )}
                </div>
              </section>
            </>
          )}
        </div>

        {/* Right-Hand Secondary Side Bar — Pinned 16x16 (1200-UPM) Pixel-Grid Element Inspector (UIC-SHL-012) */}
        {inspectorVisible && (
          <>
            <div
              className="wb-sash-v"
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize Element Inspector"
              onMouseDown={(e) => {
                dragState.current = {
                  kind: 'inspector',
                  startCoord: e.clientX,
                  startSize: inspectorWidth,
                };
              }}
            />
            <ElementInspectorPane
              width={inspectorWidth}
              glyph={inspectedGlyph}
              pinned={pinnedGlyphId !== null}
              onTogglePin={() =>
                setPinnedGlyphId((prev) => (prev !== null ? null : selectedGlyph.id))
              }
              inSubsetBag={subsetBagIds.includes(inspectedGlyph.id)}
              onToggleSubsetBag={toggleSubsetBag}
              themeId={themeId}
              onChangeTheme={setThemeId}
              uiStyle={uiStyle}
              onChangeUiStyle={setUiStyle}
              platform={platform}
              onChangePlatform={setPlatform}
              onSelectAliasSlug={(al) => {
                const g = GLYPH_BY_SLUG.get(al);
                if (g) setSelectedGlyphId(g.id);
              }}
            />
          </>
        )}
      </div>

      {/* 3. VS Code 1.150.0 Status Bar (UIC-STS-001) */}
      <footer className="wb-statusbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <button
            type="button"
            className="wb-status-item"
            style={{
              background: 'var(--gui3-wb-statusBarItem-remoteBackground, #005fb8)',
              color: 'var(--gui3-wb-statusBarItem-remoteForeground, #ffffff)',
              fontWeight: 600,
            }}
            onClick={() => setActiveTab('exporter')}
          >
            <Icon name={chromeSlotIcons['status-remote'] ?? 'remote'} slot="status" />
            <span>GUI3 v0.13.0 · 1.150.0 Core</span>
          </button>
          <button
            type="button"
            className="wb-status-item"
            onClick={() => {
              setQuickQuery('');
              setQuickOpen(true);
            }}
          >
            <Icon name={chromeSlotIcons['panel-slot-tester'] ?? 'symbol-ruler'} slot="status" />
            <span>1,300 Icons · 75 Collections · 1200 UPM</span>
          </button>
          <button
            type="button"
            className="wb-status-item monaco-monospace"
            onClick={() => setInspectorVisible(true)}
          >
            <Gui3Icon iconId={inspectedGlyph.id} slot="status" />
            <span>
              ICON_ID.{inspectedGlyph.ci} ({inspectedGlyph.h})
            </span>
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <button
            type="button"
            className="wb-status-item"
            onClick={() => setActiveTab('exporter')}
          >
            <Icon name="star-full" slot="status" />
            <span>Subset Bag: {subsetBagIds.length}</span>
          </button>
          <button
            type="button"
            className="wb-status-item"
            onClick={() => {
              setQuickQuery('>');
              setQuickOpen(true);
            }}
          >
            <Icon name="symbol-color" slot="status" />
            <span>{activeTheme.label}</span>
          </button>
          <button
            type="button"
            className="wb-status-item"
            aria-label="Notifications"
            onClick={() =>
              showToast('GUI3 Icons Atlas v0.13.0: 1,300 glyphs, 75 collections, 10 fixtures & Ctrl+K ready')
            }
          >
            <Icon name={chromeSlotIcons['status-bell'] ?? 'bell'} slot="status" />
          </button>
        </div>
      </footer>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            right: 16,
            bottom: 32,
            zIndex: 110,
            padding: '8px 12px',
            borderRadius: 6,
            border: '1px solid var(--gui3-wb-notificationToast-border, rgba(128,128,128,0.35))',
            background: 'var(--gui3-wb-notifications-background, var(--gui3-wb-editorWidget-background))',
            color: 'var(--gui3-wb-notifications-foreground, var(--gui3-wb-foreground))',
            boxShadow: '0 8px 24px rgba(0,0,0,0.32)',
            fontSize: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Icon name="info" tone="accent" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Capture-Phase Ctrl+K / Cmd+K / Ctrl+P / F1 / / Frosted-Glass Quick Open */}
      <QuickOpenPalette
        open={quickOpen}
        query={quickQuery}
        onQueryChange={setQuickQuery}
        onClose={() => setQuickOpen(false)}
        onSelectGlyph={(g) => {
          setSelectedGlyphId(g.id);
          setSelectedCollectionId(ALL_COLLECTION_ID);
          setTierFilter('all');
          setFamilyFilter('all');
          setGlyphQuery(g.n);
          setPageIndex(1);
          if (activeTab !== 'catalog' && activeTab !== 'scales') {
            setActiveTab('catalog');
          }
        }}
        onSelectCollection={(colId) => {
          selectCollection(colId);
          setGlyphQuery('');
        }}
        onSelectFixture={(slug) => {
          setFocusedFixtureSlug(slug);
          setActiveTab('fixtures');
        }}
        onSwitchTab={(tab) => setActiveTab(tab)}
        onChangeTheme={(tid) => {
          setThemeId(tid);
          showToast(`Switched theme to ${VSCODE_THEMES[tid].label}`);
        }}
        onToggleBottomPanel={() => setBottomPanelVisible((v) => !v)}
        onToggleUiStyle={() =>
          setUiStyle((m) => (m === '2026-floating' ? 'compact-classic' : '2026-floating'))
        }
      />
    </div>
  );
}
