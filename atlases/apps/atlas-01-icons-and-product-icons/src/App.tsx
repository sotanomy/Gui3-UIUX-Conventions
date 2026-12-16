import React, { useMemo, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import {
  Button,
  IconButton,
  Page,
  Readout,
  Search,
  Segmented,
  Sep,
  Toolbar,
} from '../../../../packages/gui3-atlas-framework/core/inside-page';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';
import { ElementInspectorPane, TONES } from './components/ElementInspectorPane';
import { FixturesLabView } from './components/FixturesLabView';
import { Gui3Icon, Gui3IconFontStylesheet, Icon, type Gui3IconTone } from './components/Gui3Icon';
import {
  GLYPH_BY_ID,
  GLYPH_BY_SLUG,
  ICONS_1300,
  ICON_CONTAINERS_75,
  ICON_FAMILIES,
  matchesGlyphQuery,
  type GlyphRecord,
} from './data/icons1300Data';
import { PRODUCT_ICON_CHROME_SLOTS } from './data/iconTemplates10Data';
import type { AtlasEditorTabId, TierFilterMode } from './types';

const ALL_COLLECTION_ID = 'ecosystem.all-glyphs';
const SCALE_SIZES = [12, 14, 16, 20, 24, 28, 36];
const PREVIEW_SIZES = [12, 16, 20, 24, 32, 40];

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

const TIERS: readonly { id: TierFilterMode; label: string }[] = [
  { id: 'all', label: 'All tiers' },
  { id: 'commercial-oss', label: 'Commercial OSS' },
  { id: 'chip-64', label: 'Chip engineering (MIT)' },
  { id: 'internal-marvell', label: 'Internal Marvell' },
  { id: 'line-fill', label: 'Line and fill pairs' },
  { id: 'compact-12', label: 'Compact (12 px)' },
];

type ExportLang = 'tsx' | 'ts-u32' | 'rust-u32' | 'product-json';
const EXPORT_FORMATS: readonly { value: ExportLang; label: string; file: string }[] = [
  { value: 'tsx', label: 'React JSX', file: 'SiliconToolbarIcons.tsx' },
  { value: 'ts-u32', label: 'TypeScript', file: 'subset-icon-ids.ts' },
  { value: 'rust-u32', label: 'Rust', file: 'gui3_icon_ids.rs' },
  { value: 'product-json', label: 'Product icon theme', file: 'vscode-product-icon-theme.json' },
];

const EDITOR_TABS: readonly { id: AtlasEditorTabId; label: string; railLabel?: string; icon: string }[] = [
  { id: 'catalog', label: 'Icons', icon: 'files' },
  { id: 'scales', label: 'Optical sizes', railLabel: 'Sizes', icon: 'symbol-ruler' },
  { id: 'fixtures', label: 'Fixtures', icon: 'inspect' },
  { id: 'product-icons', label: 'Product icons', railLabel: 'Product', icon: 'paintcan' },
  { id: 'exporter', label: 'Subset export', railLabel: 'Export', icon: 'package' },
];

const DEFAULT_CHROME = () => Object.fromEntries(PRODUCT_ICON_CHROME_SLOTS.map((s) => [s.slotId, s.defaultIcon]));

function downloadTextFile(filename: string, content: string) {
  if (typeof document === 'undefined') return;
  const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const glyphMark = (g: GlyphRecord) =>
  g.isChip64 ? <span className="a01-mark ip-small ip-mono gui3-tone-success">CHIP</span> : g.tier === 'internal-marvell' ? <span className="a01-mark ip-small ip-mono gui3-tone-marvell">MRVL</span> : null;

export default function App() {
  const [activeTab, setActiveTab] = useState<AtlasEditorTabId>('catalog');
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>(ALL_COLLECTION_ID);
  const [glyphQuery, setGlyphQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<TierFilterMode>('all');
  const [familyFilter, setFamilyFilter] = useState<string>('all');
  const [catalogMode, setCatalogMode] = useState<'grid' | 'list'>('grid');
  const [glyphPx, setGlyphPx] = useState<number>(20);
  const [pixelGrid, setPixelGrid] = useState(false);
  const [pageSize, setPageSize] = useState<number>(120);
  const [pageIndex, setPageIndex] = useState<number>(1);
  const [scalesTone, setScalesTone] = useState<Gui3IconTone>('inherit');
  const [scalesSpin, setScalesSpin] = useState(false);
  const [selectedGlyphId, setSelectedGlyphId] = useState<number>(() => GLYPH_BY_SLUG.get('register-database')?.id ?? 0);
  const [pinnedGlyphId, setPinnedGlyphId] = useState<number | null>(null);
  const [subsetBagIds, setSubsetBagIds] = useState<number[]>(() =>
    INITIAL_SUBSET_SLUGS.map((s) => GLYPH_BY_SLUG.get(s)?.id).filter((id): id is number => id !== undefined)
  );
  const [chromeSlotIcons, setChromeSlotIcons] = useState<Record<string, string>>(DEFAULT_CHROME);
  const [exportLang, setExportLang] = useState<ExportLang>('tsx');

  const activeCollection = ICON_CONTAINERS_75.find((c) => c.id === selectedCollectionId) ?? ICON_CONTAINERS_75[0];

  const filteredGlyphs = useMemo<GlyphRecord[]>(
    () =>
      activeCollection.glyphIds
        .map((id) => GLYPH_BY_ID.get(id))
        .filter((g): g is GlyphRecord => {
          if (!g) return false;
          if (tierFilter === 'commercial-oss' && g.tier !== 'commercial-oss') return false;
          if (tierFilter === 'chip-64' && !g.isChip64) return false;
          if (tierFilter === 'internal-marvell' && g.tier !== 'internal-marvell') return false;
          if (tierFilter === 'line-fill' && !/-(line|fill)$/.test(g.n)) return false;
          if (tierFilter === 'compact-12' && !g.n.endsWith('-compact')) return false;
          if (familyFilter !== 'all' && g.f !== familyFilter) return false;
          return matchesGlyphQuery(g, glyphQuery);
        }),
    [activeCollection, tierFilter, familyFilter, glyphQuery]
  );

  const totalPages = pageSize === 0 ? 1 : Math.max(1, Math.ceil(filteredGlyphs.length / pageSize));
  const safePage = Math.min(pageIndex, totalPages);
  const visibleGlyphs = pageSize === 0 ? filteredGlyphs : filteredGlyphs.slice((safePage - 1) * pageSize, safePage * pageSize);

  const selectedGlyph = GLYPH_BY_ID.get(selectedGlyphId) ?? ICONS_1300[0];
  const inspectedGlyph = (pinnedGlyphId !== null ? GLYPH_BY_ID.get(pinnedGlyphId) : undefined) ?? selectedGlyph;
  const selectBySlug = (slug: string) => {
    const g = GLYPH_BY_SLUG.get(slug);
    if (g) setSelectedGlyphId(g.id);
  };

  const toggleSubsetBag = (id: number) => setSubsetBagIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const selectCollection = (id: string) => {
    setSelectedCollectionId(id);
    setPageIndex(1);
    if (activeTab !== 'catalog' && activeTab !== 'scales') setActiveTab('catalog');
  };
  const cycleCollection = (delta: number) => {
    const idx = ICON_CONTAINERS_75.findIndex((c) => c.id === activeCollection.id);
    selectCollection(ICON_CONTAINERS_75[(idx + delta + ICON_CONTAINERS_75.length) % ICON_CONTAINERS_75.length].id);
  };
  const filterChanged = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setPageIndex(1);
  };
  const clearFilters = () => {
    setGlyphQuery('');
    setTierFilter('all');
    setFamilyFilter('all');
    setPageIndex(1);
  };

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
      const entries = subsetGlyphs.map((g) => `  /** ${g.d} (${g.h} · ${g.f} · ${g.l}) */\n  ${g.ci}: ${g.id} as IconId,`).join('\n');
      return `export type IconId = number & { readonly __brand: 'Gui3IconId' };\n\nexport const SUBSET_ICON_ID = {\n${entries}\n} as const;`;
    }
    if (exportLang === 'rust-u32') {
      const consts = subsetGlyphs.map((g) => `    /// ${g.d} (${g.h} · .codicon-${g.n})\n    pub const ${g.ci}: Self = Self(${g.id});`).join('\n');
      return `#[repr(transparent)]\n#[derive(Copy, Clone, Debug, Eq, PartialEq, Hash)]\npub struct IconId(pub u32);\n\nimpl IconId {\n${consts}\n}`;
    }
    const iconDefinitions: Record<string, { fontCharacter: string }> = {};
    for (const sl of PRODUCT_ICON_CHROME_SLOTS) {
      const g = GLYPH_BY_SLUG.get(chromeSlotIcons[sl.slotId] ?? sl.defaultIcon) ?? ICONS_1300[0];
      iconDefinitions[sl.vscodeId] = { fontCharacter: g.u };
    }
    return JSON.stringify(
      {
        $schema: 'vscode://schemas/product-icon-theme',
        name: 'GUI3 product icons (1200 UPM)',
        fonts: [{ id: 'gui3-custom-icons', src: [{ path: './custom-icons.woff2', format: 'woff2' }], weight: 'normal', style: 'normal' }],
        iconDefinitions,
      },
      null,
      2
    );
  }, [exportLang, subsetGlyphs, chromeSlotIcons]);
  const exportFormat = EXPORT_FORMATS.find((f) => f.value === exportLang) ?? EXPORT_FORMATS[0];

  // Filter controls shared by the Icons and Optical sizes pages.
  const filterControls = (
    <>
      <IconButton icon="chevron-left" label="Previous collection" onClick={() => cycleCollection(-1)} />
      <IconButton icon="chevron-right" label="Next collection" onClick={() => cycleCollection(1)} />
      <Sep />
      <Search label="Filter by slug, ICON_ID, codepoint or keyword" placeholder="Filter icons" value={glyphQuery} onChange={filterChanged(setGlyphQuery)} width="24ch" />
      <select className="ip-select" aria-label="Family" value={familyFilter} onChange={(e) => filterChanged(setFamilyFilter)(e.target.value)}>
        <option value="all">All families</option>
        {ICON_FAMILIES.map((fam) => (
          <option key={fam} value={fam}>
            {fam}
          </option>
        ))}
      </select>
      <select className="ip-select" aria-label="Tier" value={tierFilter} onChange={(e) => filterChanged(setTierFilter)(e.target.value as TierFilterMode)}>
        {TIERS.map((t) => (
          <option key={t.id} value={t.id}>
            {t.label}
          </option>
        ))}
      </select>
    </>
  );
  const pager = (
    <span className="ip-row" style={{ gap: 'var(--ip-layout-space-2)' }}>
      <IconButton icon="arrow-left" label="Previous page" disabled={safePage <= 1} onClick={() => setPageIndex(safePage - 1)} />
      <span className="ip-small ip-mono">
        {safePage} / {totalPages}
      </span>
      <IconButton icon="arrow-right" label="Next page" disabled={safePage >= totalPages} onClick={() => setPageIndex(safePage + 1)} />
      <select className="ip-select" aria-label="Icons per page" value={pageSize} onChange={(e) => filterChanged(setPageSize)(Number(e.target.value))}>
        <option value={60}>60 per page</option>
        <option value={120}>120 per page</option>
        <option value={240}>240 per page</option>
        <option value={0}>All</option>
      </select>
    </span>
  );
  const emptyState = (
    <div className="ip-empty ip-grow">
      <Icon name="search" />
      <p>No icons in {activeCollection.shortName} match the filter.</p>
      <Button onClick={clearFilters}>Clear filters</Button>
    </div>
  );
  const listReadout = (label: string) => (
    <Readout
      label={label}
      items={[
        ['Collection', activeCollection.shortName],
        ['Shown', `${filteredGlyphs.length.toLocaleString()} of ${activeCollection.glyphIds.length.toLocaleString()}`],
        ['License', activeCollection.license],
        ['Selected', `.${inspectedGlyph.n}`],
      ]}
    />
  );

  const catalogPage = (
    <Page label="Icons">
      <Toolbar label="Icon filters" trailing={pager}>
        {filterControls}
        <Sep />
        <Segmented
          label="View"
          iconOnly
          value={catalogMode}
          options={[
            { value: 'grid', label: 'Grid', icon: 'symbol-array' },
            { value: 'list', label: 'List', icon: 'list-flat' },
          ]}
          onChange={setCatalogMode}
        />
        <select className="ip-select" aria-label="Preview size in pixels" value={glyphPx} onChange={(e) => setGlyphPx(Number(e.target.value))}>
          {PREVIEW_SIZES.map((sz) => (
            <option key={sz} value={sz}>
              {sz} px
            </option>
          ))}
        </select>
        <IconButton icon="symbol-ruler" label="Pixel grid behind glyphs" pressed={pixelGrid} onClick={() => setPixelGrid((v) => !v)} />
        <IconButton
          icon={subsetBagIds.includes(inspectedGlyph.id) ? 'star-full' : 'star-empty'}
          label="Add selected glyph to subset"
          pressed={subsetBagIds.includes(inspectedGlyph.id)}
          onClick={() => toggleSubsetBag(inspectedGlyph.id)}
        />
      </Toolbar>
      {visibleGlyphs.length === 0 ? (
        emptyState
      ) : catalogMode === 'grid' ? (
        <div className="ip-scroll ip-grow">
          <div className={`a01-grid${pixelGrid ? ' a01-pixels' : ''}`} role="group" aria-label="Glyphs">
            {visibleGlyphs.map((g) => {
              const starred = subsetBagIds.includes(g.id);
              return (
                <button
                  key={g.id}
                  type="button"
                  className="a01-tile"
                  aria-pressed={g.id === inspectedGlyph.id}
                  aria-label={`${g.n}${starred ? ', in subset' : ''}`}
                  title={`${g.n}: ${g.d} (${g.h}, ${g.f}). Double-click to add to or remove from the subset.`}
                  onClick={() => setSelectedGlyphId(g.id)}
                  onDoubleClick={() => toggleSubsetBag(g.id)}
                >
                  {glyphMark(g)}
                  {starred && (
                    <span className="a01-star">
                      <Icon name="star-full" slot="compact" tone="warning" />
                    </span>
                  )}
                  <Gui3Icon iconId={g.id} sizePx={glyphPx} />
                  <span className="ip-small ip-mono ip-ellipsis">{g.n}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="ip-scroll ip-grow">
          <table className="ip-table" aria-label="Glyphs">
            <thead>
              <tr>
                <th scope="col" style={{ width: '5ch' }}>
                  <span className="ip-sr">Subset</span>
                </th>
                <th scope="col" style={{ width: '5ch' }}>
                  <span className="ip-sr">Glyph</span>
                </th>
                <th scope="col">Name</th>
                <th scope="col">ICON_ID</th>
                <th scope="col" className="ip-num" style={{ width: '10ch' }}>
                  Codepoint
                </th>
                <th scope="col">Family</th>
                <th scope="col" style={{ width: '14ch' }}>
                  License
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleGlyphs.map((g) => {
                const starred = subsetBagIds.includes(g.id);
                return (
                  <tr key={g.id} aria-selected={g.id === inspectedGlyph.id} onClick={() => setSelectedGlyphId(g.id)} title={g.d}>
                    <td>
                      <IconButton icon={starred ? 'star-full' : 'star-empty'} label={`Subset: ${g.n}`} pressed={starred} onClick={() => toggleSubsetBag(g.id)} />
                    </td>
                    <td>
                      <Gui3Icon iconId={g.id} />
                    </td>
                    <td className="ip-mono">{g.n}</td>
                    <td className="ip-mono ip-muted">{g.ci}</td>
                    <td className="ip-num">{g.h}</td>
                    <td>{g.f}</td>
                    <td>{g.l}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {listReadout('Icons readout')}
    </Page>
  );

  const scalesPage = (
    <Page label="Optical sizes">
      <Toolbar label="Optical size filters" trailing={pager}>
        {filterControls}
        <Sep />
        <select className="ip-select" aria-label="Tone" value={scalesTone} onChange={(e) => setScalesTone(e.target.value as Gui3IconTone)}>
          {TONES.map((t) => (
            <option key={t} value={t}>
              Tone: {t}
            </option>
          ))}
        </select>
        <label className="ip-check">
          <input type="checkbox" checked={scalesSpin} onChange={(e) => setScalesSpin(e.target.checked)} />
          Spin
        </label>
      </Toolbar>
      {visibleGlyphs.length === 0 ? (
        emptyState
      ) : (
        <div className="ip-scroll ip-grow">
          <table className="ip-table" aria-label="Glyphs at each optical size">
            <thead>
              <tr>
                <th scope="col" style={{ width: '28ch' }}>
                  Name
                </th>
                {SCALE_SIZES.map((sz) => (
                  <th key={sz} scope="col" className="ip-num">
                    {sz}
                  </th>
                ))}
                <th scope="col" className="ip-num">
                  Codepoint
                </th>
                <th scope="col">License</th>
              </tr>
            </thead>
            <tbody>
              {visibleGlyphs.map((g) => (
                <tr key={g.id} aria-selected={g.id === inspectedGlyph.id} onClick={() => setSelectedGlyphId(g.id)} style={{ height: 'calc(var(--ip-density-table-row-height) * 2)' }}>
                  <td className="ip-mono" title={`ICON_ID.${g.ci}`}>
                    {g.n}
                  </td>
                  {SCALE_SIZES.map((sz) => (
                    <td key={sz} className="ip-num">
                      <Gui3Icon iconId={g.id} sizePx={sz} tone={scalesTone} spin={scalesSpin} />
                    </td>
                  ))}
                  <td className="ip-num">{g.h}</td>
                  <td>{g.l}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {listReadout('Optical sizes readout')}
    </Page>
  );

  const changedSlots = PRODUCT_ICON_CHROME_SLOTS.filter((s) => (chromeSlotIcons[s.slotId] ?? s.defaultIcon) !== s.defaultIcon).length;
  const productIconsPage = (
    <Page label="Product icons">
      <Toolbar
        label="Product icon actions"
        trailing={
          <span className="ip-row ip-small">
            <span className="ip-muted">Use applies</span>
            <Gui3Icon iconId={inspectedGlyph.id} />
            <span className="ip-mono">.{inspectedGlyph.n}</span>
          </span>
        }
      >
        <Button disabled={changedSlots === 0} onClick={() => setChromeSlotIcons(DEFAULT_CHROME())}>
          Reset all
        </Button>
        <Button
          onClick={() => {
            setExportLang('product-json');
            setActiveTab('exporter');
          }}
        >
          Show theme JSON…
        </Button>
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label="Workbench chrome slots">
          <thead>
            <tr>
              <th scope="col" style={{ width: '16ch' }}>
                Region
              </th>
              <th scope="col">Product icon ID</th>
              <th scope="col">Glyph</th>
              <th scope="col" className="ip-num" style={{ width: '6ch' }}>
                Size
              </th>
              <th scope="col">Token</th>
              <th scope="col" style={{ width: '24ch' }}>
                <span className="ip-sr">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {PRODUCT_ICON_CHROME_SLOTS.map((slot) => {
              const cur = chromeSlotIcons[slot.slotId] ?? slot.defaultIcon;
              const modified = cur !== slot.defaultIcon;
              return (
                <tr key={slot.slotId} title={slot.description}>
                  <td>{slot.region}</td>
                  <td className="ip-mono">{slot.vscodeId}</td>
                  <td>
                    <span className="ip-row">
                      <Icon name={cur} size={slot.sizePx} tone={modified ? 'accent' : 'inherit'} />
                      <span className="ip-mono ip-ellipsis">.{cur}</span>
                      {modified && <span className="ip-unit">changed</span>}
                    </span>
                  </td>
                  <td className="ip-num">{slot.sizePx}</td>
                  <td className="ip-mono ip-muted">{slot.token}</td>
                  <td>
                    <span className="ip-row" style={{ gap: 'var(--ip-layout-space-2)' }}>
                      <Button onClick={() => setChromeSlotIcons((p) => ({ ...p, [slot.slotId]: inspectedGlyph.n }))}>Use</Button>
                      <IconButton
                        icon="discard"
                        label={`Restore ${slot.vscodeId}`}
                        disabled={!modified}
                        onClick={() => setChromeSlotIcons((p) => ({ ...p, [slot.slotId]: slot.defaultIcon }))}
                      />
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Readout label="Product icons readout" items={[['Slots', PRODUCT_ICON_CHROME_SLOTS.length], ['Changed', changedSlots]]} />
    </Page>
  );

  const exporterPage = (
    <Page label="Subset export">
      <Toolbar label="Export actions">
        <Segmented label="Format" value={exportLang} options={EXPORT_FORMATS} onChange={setExportLang} />
        <Sep />
        <Button primary disabled={exportLang !== 'product-json' && subsetGlyphs.length === 0} onClick={() => downloadTextFile(exportFormat.file, generatedExportCode)}>
          Download…
        </Button>
        <IconButton icon="copy" label="Copy code" onClick={() => copyTextSafe(generatedExportCode)} />
      </Toolbar>
      <div className="ip-row ip-grow" style={{ alignItems: 'stretch', gap: 0 }}>
        <div className="ip-col" style={{ flex: '0 0 32ch', borderRight: 'var(--ip-layout-border-width) solid var(--ip-border)' }}>
          <div className="ip-pane-head">Subset ({subsetGlyphs.length})</div>
          {subsetGlyphs.length === 0 ? (
            <div className="ip-empty">
              <p>The subset is empty. Star icons on the Icons page to add them.</p>
            </div>
          ) : (
            <ul className="ip-list ip-scroll ip-grow" aria-label="Subset">
              {subsetGlyphs.map((g) => (
                <li key={g.id} aria-selected={g.id === inspectedGlyph.id} onClick={() => setSelectedGlyphId(g.id)}>
                  <Gui3Icon iconId={g.id} />
                  <span className="ip-mono ip-grow ip-ellipsis">{g.n}</span>
                  <IconButton icon="close" label={`Remove ${g.n} from the subset`} onClick={() => toggleSubsetBag(g.id)} />
                </li>
              ))}
            </ul>
          )}
        </div>
        <pre className="ip-code ip-scroll ip-grow ip-pad" style={{ margin: 0, userSelect: 'text' }} aria-label={`${exportFormat.label} code`}>
          {generatedExportCode}
        </pre>
      </div>
      <Readout
        label="Export readout"
        items={[
          ['Icons', subsetGlyphs.length],
          ['File', exportFormat.file],
          ['Lines', generatedExportCode.split('\n').length],
        ]}
      />
    </Page>
  );

  const renderTab = (tabId: string) =>
    tabId === 'fixtures' ? (
      <FixturesLabView activeGlyph={inspectedGlyph} onSelectGlyphBySlug={selectBySlug} />
    ) : tabId === 'product-icons' ? (
      productIconsPage
    ) : tabId === 'exporter' ? (
      exporterPage
    ) : tabId === 'scales' ? (
      scalesPage
    ) : (
      catalogPage
    );

  const groupTitles = Array.from(new Set(ICON_CONTAINERS_75.map((c) => c.groupTitle)));
  const treeGroups: AtlasTreeGroup[] = groupTitles.map((gt) => {
    const items = ICON_CONTAINERS_75.filter((c) => c.groupTitle === gt);
    return {
      id: gt,
      label: gt,
      badge: items.length,
      items: items.map((col) => ({ id: col.id, label: col.shortName, icon: col.icon, badge: col.glyphIds.length })),
    };
  });

  const editorTabs = EDITOR_TABS.map((t) => (t.id === 'exporter' ? { ...t, badge: subsetBagIds.length } : t));

  const quickOpenItems: AtlasQuickOpenItem[] = [
    ...ICONS_1300.map((g) => ({
      id: `glyph-${g.id}`,
      label: `.codicon-${g.n} (ICON_ID.${g.ci})`,
      detail: `${g.h} · ${g.f}`,
      icon: g.n,
      onSelect: () => {
        setSelectedGlyphId(g.id);
        setSelectedCollectionId(ALL_COLLECTION_ID);
        setTierFilter('all');
        setFamilyFilter('all');
        setGlyphQuery(g.n);
        setPageIndex(1);
        setActiveTab('catalog');
      },
    })),
    ...ICON_CONTAINERS_75.map((col) => ({
      id: `col-${col.id}`,
      label: `Collection: ${col.title}`,
      detail: `${col.glyphIds.length} icons · ${col.groupKind}`,
      icon: col.icon,
      onSelect: () => {
        selectCollection(col.id);
        setGlyphQuery('');
      },
    })),
    ...EDITOR_TABS.map((tb) => ({
      id: `tab-${tb.id}`,
      label: `View: ${tb.label}`,
      icon: tb.icon,
      onSelect: () => setActiveTab(tb.id),
    })),
  ];

  return (
    <>
      <Gui3IconFontStylesheet />
      <AtlasWorkbenchShell
        atlasId="atlas-01"
        atlasIcon="register-database"
        commandCenterPlaceholder="Search icons, collections and pages"
        activityItems={EDITOR_TABS.map((t) => ({ id: t.id, title: t.label, railLabel: t.railLabel, icon: t.icon }))}
        activeActivityId={activeTab}
        onSelectActivity={(id) => setActiveTab(id as AtlasEditorTabId)}
        sidebarTitle="Collections"
        treeFilterPlaceholder="Filter collections"
        treeGroups={treeGroups}
        selectedTreeItemId={activeCollection.id}
        onSelectTreeItem={selectCollection}
        editorTabs={editorTabs}
        activeTabId={activeTab}
        onSelectTab={(id) => setActiveTab(id as AtlasEditorTabId)}
        breadcrumbs={['icons', activeCollection.shortName, `.codicon-${inspectedGlyph.n}`]}
        fillEditor
        renderTabContent={renderTab}
        inspectorTitle="Glyph"
        renderInspector={(notify) => (
          <ElementInspectorPane
            glyph={inspectedGlyph}
            pinned={pinnedGlyphId !== null}
            onTogglePin={() => setPinnedGlyphId((prev) => (prev !== null ? null : selectedGlyph.id))}
            inSubsetBag={subsetBagIds.includes(inspectedGlyph.id)}
            onToggleSubsetBag={toggleSubsetBag}
            onSelectAliasSlug={selectBySlug}
            notify={notify}
          />
        )}
        law009Summary={['Icons atlas: one icon font (1200 UPM), 1,300 branded u32 icon IDs, no external icon requests.']}
        bottomTabs={[
          {
            id: 'slot-tester',
            label: 'Slots and tones',
            render: () => (
              <table className="ip-table" aria-label={`Slots and tones of .${inspectedGlyph.n}`}>
                <tbody>
                  <tr>
                    <th scope="row">Slot</th>
                    {(
                      [
                        ['Activity', 'activity', 24],
                        ['Standard', 'standard', 16],
                        ['Status', 'status', 14],
                        ['Compact', 'compact', 12],
                      ] as const
                    ).map(([label, slot, sz]) => (
                      <td key={slot}>
                        <span className="ip-row">
                          <Gui3Icon iconId={inspectedGlyph.id} slot={slot} sizePx={sz} />
                          <span className="ip-small">
                            {label} <span className="ip-mono">{sz}</span>
                          </span>
                        </span>
                      </td>
                    ))}
                    <td />
                    <td />
                  </tr>
                  <tr>
                    <th scope="row">Tone</th>
                    {TONES.map((tn) => (
                      <td key={tn}>
                        <span className="ip-row">
                          <Gui3Icon iconId={inspectedGlyph.id} tone={tn} />
                          <span className="ip-small ip-mono">{tn}</span>
                        </span>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            ),
          },
        ]}
        quickOpenItems={quickOpenItems}
      />
    </>
  );
}
