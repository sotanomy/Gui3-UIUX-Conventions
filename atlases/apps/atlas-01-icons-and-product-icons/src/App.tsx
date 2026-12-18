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
import type {
  AtlasActivityItem,
  AtlasEditorTab,
  AtlasQuickOpenItem,
  AtlasTreeGroup,
  AtlasTreeLeaf,
} from '../../../../packages/gui3-atlas-framework/core/types';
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
  type IconContainerRecord,
} from './data/icons1300Data';
import { PRODUCT_ICON_CHROME_SLOTS } from './data/iconTemplates10Data';
import type { AtlasEditorTabId, IconExplorerViewId, TierFilterMode } from './types';

const ALL_COLLECTION_ID = 'ecosystem.all-glyphs';
const DEFAULT_OPEN_FOLDER_ID =
  ICON_CONTAINERS_75.find((c) => c.glyphIds.includes(GLYPH_BY_SLUG.get('register-database')?.id ?? -1) && c.id !== ALL_COLLECTION_ID)?.id ??
  ICON_CONTAINERS_75[1]?.id ??
  ALL_COLLECTION_ID;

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

type SnippetLang = 'react-tsx' | 'vscode-dom-ts' | 'css-codicon' | 'rust-u32';
const SNIPPET_FORMATS: readonly { value: SnippetLang; label: string }[] = [
  { value: 'react-tsx', label: 'React 19 (<Gui3Icon />)' },
  { value: 'vscode-dom-ts', label: 'VS Code Native TS (dom.ts)' },
  { value: 'css-codicon', label: 'CSS (.codicon-*)' },
  { value: 'rust-u32', label: 'Rust IconId (u32)' },
];

const DEFAULT_CHROME = () => Object.fromEntries(PRODUCT_ICON_CHROME_SLOTS.map((s) => [s.slotId, s.defaultIcon]));

function folderSlugOf(col: IconContainerRecord): string {
  return col.slug || col.shortName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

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
  g.isChip64 ? (
    <span className="a01-mark ip-small ip-mono gui3-tone-success">CHIP</span>
  ) : g.tier === 'internal-marvell' ? (
    <span className="a01-mark ip-small ip-mono gui3-tone-marvell">MRVL</span>
  ) : null;

export default function App() {
  // vscode-rich Icon Explorer:
  // - Activity Bar uses `symbol-color` (official Atlas 01 Icons palette glyph, NEVER `files` File Explorer icon!)
  //   plus `search`, `inspect`, and `icon-subset-bag` view containers, and can be hidden completely (`?activitybar=0`).
  // - Side Bar (`ICON EXPLORER`) renders an expandable collection-folder -> `<slug>.icon` leaf tree where clicking
  //   any `<slug>.icon` node opens its React 19 Icon Info editor page showing a 16x16 1200-UPM interactive vector loupe
  //   paired with 6 real VS Code UI host slot previews across 12px, 14px, 16px, 20px, 24px, 28px, and 36px.
  const [activeView, setActiveView] = useState<IconExplorerViewId>('explorer');
  const [activeTab, setActiveTab] = useState<AtlasEditorTabId>('icon-info');
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>(DEFAULT_OPEN_FOLDER_ID);
  const [glyphQuery, setGlyphQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<TierFilterMode>('all');
  const [familyFilter, setFamilyFilter] = useState<string>('all');
  const [catalogMode, setCatalogMode] = useState<'grid' | 'list'>('grid');
  const [glyphPx, setGlyphPx] = useState<number>(24);
  const [pixelGrid, setPixelGrid] = useState(true);
  const [loupeHover, setLoupeHover] = useState<{ x: number; y: number } | null>(null);
  const [pageSize, setPageSize] = useState<number>(120);
  const [pageIndex, setPageIndex] = useState<number>(1);
  const [scalesTone, setScalesTone] = useState<Gui3IconTone>('inherit');
  const [scalesSpin, setScalesSpin] = useState(false);
  const [snippetLang, setSnippetLang] = useState<SnippetLang>('react-tsx');
  const [selectedGlyphId, setSelectedGlyphId] = useState<number>(() => GLYPH_BY_SLUG.get('register-database')?.id ?? 0);
  const [pinnedGlyphId, setPinnedGlyphId] = useState<number | null>(null);
  const [subsetBagIds, setSubsetBagIds] = useState<number[]>(() =>
    INITIAL_SUBSET_SLUGS.map((s) => GLYPH_BY_SLUG.get(s)?.id).filter((id): id is number => id !== undefined)
  );
  const [chromeSlotIcons, setChromeSlotIcons] = useState<Record<string, string>>(DEFAULT_CHROME);
  const [exportLang, setExportLang] = useState<ExportLang>('tsx');

  const activeCollection = ICON_CONTAINERS_75.find((c) => c.id === selectedCollectionId) ?? ICON_CONTAINERS_75[0];
  const activeFolderSlug = folderSlugOf(activeCollection);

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

  const openGlyphInEditor = (glyphId: number, collectionId?: string) => {
    setSelectedGlyphId(glyphId);
    if (collectionId) setSelectedCollectionId(collectionId);
    setActiveTab('icon-info');
  };

  const selectBySlug = (slug: string) => {
    const g = GLYPH_BY_SLUG.get(slug);
    if (g) openGlyphInEditor(g.id);
  };

  const stepSiblingIcon = (delta: number) => {
    const ids = activeCollection.glyphIds;
    if (!ids.length) return;
    const curIdx = Math.max(0, ids.indexOf(inspectedGlyph.id));
    const nextId = ids[(curIdx + delta + ids.length) % ids.length];
    openGlyphInEditor(nextId);
  };

  const toggleSubsetBag = (id: number) => setSubsetBagIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const selectCollection = (id: string) => {
    setSelectedCollectionId(id);
    setPageIndex(1);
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

  const singleIconSnippet = useMemo(() => {
    const g = inspectedGlyph;
    if (snippetLang === 'react-tsx') {
      return `import { Gui3Icon, ICON_ID } from '@gui3/icons';

// React 19 inside-page / view component (12px..36px optical slots + --vscode-* tokens)
export function ${g.ci.split('_').map((p) => p[0] + p.slice(1).toLowerCase()).join('')}Button() {
  return (
    <button type="button" className="ip-btn" aria-label="${g.d}">
      <Gui3Icon iconId={ICON_ID.${g.ci}} slot="standard" sizePx={16} tone="${scalesTone}" />
      <span>${g.n}</span>
    </button>
  );
}`;
    }
    if (snippetLang === 'vscode-dom-ts') {
      return `// Original VS Code TypeScript DOM surface in vscode-rich (1.152.0)
import { DisposableStore, type IVscodeRichHostBridge } from '@gui3/atlas-framework/core/richNativeShell';

export function mountIconAction(container: HTMLElement, bridge: IVscodeRichHostBridge) {
  const store = new DisposableStore();
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'ip-btn';
  const glyph = document.createElement('span');
  glyph.className = 'codicon codicon-${g.n} gui3-icon';
  glyph.style.setProperty('--gui3-icon-px', '16px');
  glyph.setAttribute('aria-hidden', 'true');
  btn.append(glyph, document.createTextNode(' ${g.n} (${g.h})'));
  const onClick = () => bridge.notify('Activated ICON_ID.${g.ci} (${g.id})');
  btn.addEventListener('click', onClick);
  store.addFn(() => btn.removeEventListener('click', onClick));
  container.appendChild(btn);
  return store;
}`;
    }
    if (snippetLang === 'css-codicon') {
      return `/* Official VS Code Codicon & @gui3/icons 1200-UPM selector (${g.h}) */
<i class="codicon codicon-${g.n} gui3-icon" data-gui3-icon-slot="standard" aria-hidden="true"></i>
/* Aliases: ${g.a.map((al) => `.codicon-${al}`).join(', ')} */`;
    }
    return `// Rust branded u32 IconId (@gui3/icons 6.6.0 · 1200 UPM)
use gui3_icons::IconId;

pub const ACTIVE_ICON: IconId = IconId::${g.ci}; // u32 = ${g.id}, codepoint = ${g.h} (.codicon-${g.n})`;
  }, [inspectedGlyph, snippetLang, scalesTone]);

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

  // Primary Icon Explorer Editor Tab: `<slug>.icon` React 19 Optical & Host-Context Workbench
  const inSubset = subsetBagIds.includes(inspectedGlyph.id);
  const siblingPos = activeCollection.glyphIds.indexOf(inspectedGlyph.id);
  const shortRailWord = inspectedGlyph.n.split('-')[0].slice(0, 8);

  const iconInfoPage = (
    <Page label={`Icon Info — ${inspectedGlyph.n}.icon`}>
      <Toolbar
        label="Icon file actions"
        trailing={
          siblingPos >= 0 ? (
            <span className="ip-small ip-mono ip-muted">
              {siblingPos + 1} / {activeCollection.glyphIds.length}
            </span>
          ) : undefined
        }
      >
        <IconButton icon="arrow-up" label="Previous .icon in folder" onClick={() => stepSiblingIcon(-1)} />
        <IconButton icon="arrow-down" label="Next .icon in folder" onClick={() => stepSiblingIcon(1)} />
        <Sep />
        <IconButton icon="symbol-ruler" label="Toggle 16x16 safe-area guides" pressed={pixelGrid} onClick={() => setPixelGrid((v) => !v)} />
        <select className="ip-select" aria-label="Tone preview" value={scalesTone} onChange={(e) => setScalesTone(e.target.value as Gui3IconTone)}>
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
        <Button onClick={() => toggleSubsetBag(inspectedGlyph.id)}>
          {inSubset ? 'Remove from subset' : 'Add to subset'}
        </Button>
        <Button primary onClick={() => copyTextSafe(`ICON_ID.${inspectedGlyph.ci}`)}>
          Copy ICON_ID
        </Button>
      </Toolbar>

      <div className="ip-scroll ip-grow ip-pad">
        <div className="ip-col" style={{ gap: 'var(--ip-layout-space-4)' }}>
          {/* Top Split: Left = Interactive 16x16 (1200 UPM) Vector Grid Loupe | Right = 6 Real VS Code UI Host Slots (12px -> 36px) */}
          <div className="a01-workbench-split">
            <div className="ip-col" style={{ gap: 'var(--ip-layout-space-2)' }}>
              <div
                className="a01-loupe" role="img"
                aria-label="16x16 1200 UPM vector pixel grid stage"
                onMouseMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  const cell = (v: number) => Math.min(15, Math.max(0, Math.floor(v * 16)));
                  setLoupeHover({ x: cell((e.clientX - r.left) / r.width), y: cell((e.clientY - r.top) / r.height) });
                }}
                onMouseLeave={() => setLoupeHover(null)}
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  {Array.from({ length: 17 }, (_, i) => (
                    <React.Fragment key={i}>
                      <line x1={i} y1={0} x2={i} y2={16} stroke="currentColor" strokeOpacity={i === 8 ? 0.34 : 0.12} strokeWidth={0.06} />
                      <line x1={0} y1={i} x2={16} y2={i} stroke="currentColor" strokeOpacity={i === 8 ? 0.34 : 0.12} strokeWidth={0.06} />
                    </React.Fragment>
                  ))}
                  {pixelGrid && (
                    <rect className="a01-guide" x={1} y={1} width={14} height={14} fill="none" strokeOpacity={0.6} strokeWidth={0.1} strokeDasharray="0.4 0.25" />
                  )}
                  {loupeHover && <rect className="a01-hover" x={loupeHover.x} y={loupeHover.y} width={1} height={1} fillOpacity={0.26} strokeWidth={0.09} />}
                </svg>
                <Gui3Icon iconId={inspectedGlyph.id} tone={scalesTone} spin={scalesSpin} />
              </div>
              <div className="ip-col" style={{ gap: 'var(--ip-layout-space-1)' }}>
                <span className="ip-mono">{inspectedGlyph.n}.icon</span>
                <span className="ip-small ip-muted">{inspectedGlyph.d}</span>
                <span className="ip-small ip-mono ip-muted">
                  {loupeHover
                    ? `px (${loupeHover.x}, ${loupeHover.y}) · UPM ${loupeHover.x * 75}..${(loupeHover.x + 1) * 75}`
                    : `${inspectedGlyph.h} · u32(${inspectedGlyph.id}) · ${(inspectedGlyph.k * 100).toFixed(1)}% ink`}
                </span>
              </div>
            </div>

            {/* 6 Authentic VS Code Host Context Cards across 12px, 14px, 16px, 20px, 24px, 28px & 36px */}
            <div className="a01-slot-grid" role="group" aria-label="Optical sizes in real VS Code host slots">
              <div className="a01-slot-card" data-optical-slot="12">
                <div className="ip-row" style={{ justifyContent: 'space-between' }}>
                  <strong>12 px · Compact Badge</strong>
                  <span className="ip-small ip-mono ip-muted">slot=&quot;compact&quot;</span>
                </div>
                <div className="a01-slot-preview">
                  <span className="a01-mock-badge ip-small ip-mono">
                    <Gui3Icon iconId={inspectedGlyph.id} slot="compact" sizePx={12} tone={scalesTone} spin={scalesSpin} />
                    <span>CSR · 64</span>
                  </span>
                  <span className="ip-row ip-small ip-muted" style={{ gap: 'var(--ip-layout-space-1)' }}>
                    <Gui3Icon iconId={inspectedGlyph.id} slot="compact" sizePx={12} tone={scalesTone} spin={scalesSpin} />
                    <span className="ip-mono">inline</span>
                  </span>
                </div>
                <span className="ip-small ip-muted">Tree badges, pills &amp; dense table markers (--vscode-badge-*)</span>
              </div>

              <div className="a01-slot-card" data-optical-slot="14">
                <div className="ip-row" style={{ justifyContent: 'space-between' }}>
                  <strong>14 px · Status Bar</strong>
                  <span className="ip-small ip-mono ip-muted">slot=&quot;status&quot;</span>
                </div>
                <div className="a01-slot-preview">
                  <span className="a01-mock-statusbar ip-small">
                    <Gui3Icon iconId={inspectedGlyph.id} slot="status" sizePx={14} tone={scalesTone} spin={scalesSpin} />
                    <span className="ip-ellipsis">{inspectedGlyph.n} · Ready</span>
                  </span>
                </div>
                <span className="ip-small ip-muted">22 px VS Code Status Bar items (--vscode-statusBar-*)</span>
              </div>

              <div className="a01-slot-card" data-optical-slot="16">
                <div className="ip-row" style={{ justifyContent: 'space-between' }}>
                  <strong>16 px · Explorer &amp; Action</strong>
                  <span className="ip-small ip-mono ip-muted">1:1 · 1200 UPM</span>
                </div>
                <div className="a01-slot-preview">
                  <span className="a01-mock-treerow ip-small ip-mono">
                    <Gui3Icon iconId={inspectedGlyph.id} slot="standard" sizePx={16} tone={scalesTone} spin={scalesSpin} />
                    <span className="ip-ellipsis">{inspectedGlyph.n}.icon</span>
                  </span>
                  <span className="ip-ibtn" aria-hidden="true">
                    <Gui3Icon iconId={inspectedGlyph.id} slot="standard" sizePx={16} tone={scalesTone} spin={scalesSpin} />
                  </span>
                </div>
                <span className="ip-small ip-muted">Native 16×16 grid for Explorer rows, Editor tabs &amp; Toolbars</span>
              </div>

              <div className="a01-slot-card" data-optical-slot="20">
                <div className="ip-row" style={{ justifyContent: 'space-between' }}>
                  <strong>20 px · Labeled Rail</strong>
                  <span className="ip-small ip-mono ip-muted">64 px rail chip</span>
                </div>
                <div className="a01-slot-preview">
                  <span className="a01-mock-rail-labeled">
                    <Gui3Icon iconId={inspectedGlyph.id} sizePx={20} tone={scalesTone} spin={scalesSpin} />
                    <span className="ip-small">{shortRailWord}</span>
                  </span>
                </div>
                <span className="ip-small ip-muted">Labeled Activity Bar pill + 1-word caption (showLabels)</span>
              </div>

              <div className="a01-slot-card" data-optical-slot="24">
                <div className="ip-row" style={{ justifyContent: 'space-between' }}>
                  <strong>24 px · Activity Bar</strong>
                  <span className="ip-small ip-mono ip-muted">slot=&quot;activity&quot;</span>
                </div>
                <div className="a01-slot-preview">
                  <span className="a01-mock-rail-stock">
                    <Gui3Icon iconId={inspectedGlyph.id} slot="activity" sizePx={24} tone={scalesTone} spin={scalesSpin} />
                  </span>
                </div>
                <span className="ip-small ip-muted">48 px stock VS Code Activity Bar container icon</span>
              </div>

              <div className="a01-slot-card" data-optical-slot="28-36">
                <div className="ip-row" style={{ justifyContent: 'space-between' }}>
                  <strong>28 &amp; 36 px · Hero / Empty</strong>
                  <span className="ip-small ip-mono ip-muted">Hi-DPI display</span>
                </div>
                <div className={`a01-slot-preview${pixelGrid ? ' a01-pixel-bg' : ''}`}>
                  <span className="a01-mock-hero-box">
                    <Gui3Icon iconId={inspectedGlyph.id} sizePx={28} tone={scalesTone} spin={scalesSpin} />
                    <span className="ip-small ip-mono ip-muted">28px</span>
                  </span>
                  <span className="a01-mock-hero-box">
                    <Gui3Icon iconId={inspectedGlyph.id} sizePx={36} tone={scalesTone} spin={scalesSpin} />
                    <span className="ip-small ip-mono ip-muted">36px</span>
                  </span>
                </div>
                <span className="ip-small ip-muted">Dialog callouts (28 px) &amp; Welcome / Empty states (36 px)</span>
              </div>
            </div>
          </div>

          {/* Specification Table */}
          <table className="ip-table" aria-label="Icon file specification">
            <thead>
              <tr>
                <th scope="col" style={{ width: '22ch' }}>
                  Property
                </th>
                <th scope="col">Value</th>
                <th scope="col" style={{ width: '24ch' }}>
                  VS Code / GUI3 Contract
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Icon Explorer Node</td>
                <td className="ip-mono">
                  {activeFolderSlug}/{inspectedGlyph.n}.icon
                </td>
                <td className="ip-muted">vscode-rich ObjectTree leaf</td>
              </tr>
              <tr>
                <td>Branded Constant</td>
                <td className="ip-mono">
                  ICON_ID.{inspectedGlyph.ci} = {inspectedGlyph.id}
                </td>
                <td className="ip-muted">Zero-lookup u32 ID</td>
              </tr>
              <tr>
                <td>Codicon Selector &amp; Hex</td>
                <td className="ip-mono">
                  .codicon-{inspectedGlyph.n} ({inspectedGlyph.h})
                </td>
                <td className="ip-muted">1200 UPM woff2 ({inspectedGlyph.l})</td>
              </tr>
              <tr>
                <td>Family &amp; Keywords</td>
                <td className="ip-mono">
                  {inspectedGlyph.f} · {inspectedGlyph.kw || (inspectedGlyph.a.length ? inspectedGlyph.a.join(', ') : inspectedGlyph.n)}
                </td>
                <td className="ip-muted">Indexed in Filter &amp; Ctrl+P</td>
              </tr>
            </tbody>
          </table>

          {/* Dual-Mode Usage Snippets: React 19 + Original VS Code Native TS (dom.ts) + CSS Codicon + Rust u32 */}
          <div className="ip-col" style={{ gap: 'var(--ip-layout-space-2)' }}>
            <div className="ip-row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <Segmented label="Code convention" value={snippetLang} options={SNIPPET_FORMATS} onChange={setSnippetLang} />
              <span className="ip-row">
                <Button onClick={() => setActiveTab('catalog')}>Browse {activeFolderSlug}/ grid ({activeCollection.glyphIds.length})</Button>
                <IconButton icon="copy" label="Copy snippet" onClick={() => copyTextSafe(singleIconSnippet)} />
              </span>
            </div>
            <pre className="ip-code ip-pad" style={{ margin: 0, userSelect: 'text' }} aria-label="Icon usage code">
              {singleIconSnippet}
            </pre>
          </div>
        </div>
      </div>

      <Readout
        label="Icon file readout"
        items={[
          ['Icon', `${inspectedGlyph.n}.icon`],
          ['ICON_ID', `${inspectedGlyph.ci} (${inspectedGlyph.id})`],
          ['Codepoint', inspectedGlyph.h],
          ['Collection', `${activeFolderSlug}/ (${activeCollection.glyphIds.length})`],
        ]}
      />
    </Page>
  );

  const pager = (
    <span className="ip-row" style={{ gap: 'var(--ip-layout-space-1)' }}>
      <IconButton icon="arrow-left" label="Previous page" disabled={safePage <= 1} onClick={() => setPageIndex(safePage - 1)} />
      <span className="ip-small ip-mono">
        {safePage}/{totalPages}
      </span>
      <IconButton icon="arrow-right" label="Next page" disabled={safePage >= totalPages} onClick={() => setPageIndex(safePage + 1)} />
      <select className="ip-select" style={{ maxWidth: '10ch' }} aria-label="Icons per page" value={pageSize} onChange={(e) => filterChanged(setPageSize)(Number(e.target.value))}>
        <option value={60}>60 / pg</option>
        <option value={120}>120 / pg</option>
        <option value={240}>240 / pg</option>
        <option value={0}>All</option>
      </select>
    </span>
  );
  const emptyState = (
    <div className="ip-empty ip-grow">
      <Icon name="search" size={28} />
      <p>No icons in {activeCollection.shortName} match the filter.</p>
      <Button onClick={clearFilters}>Clear filters</Button>
    </div>
  );
  const listReadout = (label: string) => (
    <Readout
      label={label}
      items={[
        ['Folder', `${activeFolderSlug}/`],
        ['Shown', `${filteredGlyphs.length.toLocaleString()} of ${activeCollection.glyphIds.length.toLocaleString()}`],
        ['License', activeCollection.license],
        ['Selected', `${inspectedGlyph.n}.icon`],
      ]}
    />
  );

  const catalogPage = (
    <Page label="Collection Grid">
      <Toolbar label="Icon filters" trailing={pager}>
        <IconButton icon="chevron-left" label="Previous collection folder" onClick={() => cycleCollection(-1)} />
        <IconButton icon="chevron-right" label="Next collection folder" onClick={() => cycleCollection(1)} />
        <Search label="Filter by slug, ICON_ID, codepoint or keyword" placeholder="Filter icons…" value={glyphQuery} onChange={filterChanged(setGlyphQuery)} width="15ch" />
        <select className="ip-select" style={{ maxWidth: '14ch' }} aria-label="Family" value={familyFilter} onChange={(e) => filterChanged(setFamilyFilter)(e.target.value)}>
          <option value="all">All families</option>
          {ICON_FAMILIES.map((fam) => (
            <option key={fam} value={fam}>
              {fam}
            </option>
          ))}
        </select>
        <select className="ip-select" style={{ maxWidth: '13ch' }} aria-label="Tier" value={tierFilter} onChange={(e) => filterChanged(setTierFilter)(e.target.value as TierFilterMode)}>
          {TIERS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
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
                  title={`${g.n}.icon: ${g.d} (${g.h}, ${g.f}). Click to select, double-click to open ${g.n}.icon info tab.`}
                  onClick={() => setSelectedGlyphId(g.id)}
                  onDoubleClick={() => openGlyphInEditor(g.id)}
                >
                  {glyphMark(g)}
                  {starred && (
                    <span className="a01-star">
                      <Icon name="star-full" slot="compact" size={12} tone="warning" />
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
                <th scope="col">Icon Node</th>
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
                  <tr key={g.id} aria-selected={g.id === inspectedGlyph.id} onClick={() => openGlyphInEditor(g.id)} title={g.d}>
                    <td>
                      <IconButton icon={starred ? 'star-full' : 'star-empty'} label={`Subset: ${g.n}`} pressed={starred} onClick={() => toggleSubsetBag(g.id)} />
                    </td>
                    <td>
                      <Gui3Icon iconId={g.id} sizePx={16} />
                    </td>
                    <td className="ip-mono">{g.n}.icon</td>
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
      {listReadout('Collection grid readout')}
    </Page>
  );

  const scalesPage = (
    <Page label="Optical Scale (12–36px)">
      <Toolbar label="Optical size filters" trailing={pager}>
        <IconButton icon="chevron-left" label="Previous collection folder" onClick={() => cycleCollection(-1)} />
        <IconButton icon="chevron-right" label="Next collection folder" onClick={() => cycleCollection(1)} />
        <Search label="Filter by slug, ICON_ID, codepoint or keyword" placeholder="Filter icons…" value={glyphQuery} onChange={filterChanged(setGlyphQuery)} width="15ch" />
        <select className="ip-select" style={{ maxWidth: '14ch' }} aria-label="Family" value={familyFilter} onChange={(e) => filterChanged(setFamilyFilter)(e.target.value)}>
          <option value="all">All families</option>
          {ICON_FAMILIES.map((fam) => (
            <option key={fam} value={fam}>
              {fam}
            </option>
          ))}
        </select>
        <select className="ip-select" style={{ maxWidth: '13ch' }} aria-label="Tier" value={tierFilter} onChange={(e) => filterChanged(setTierFilter)(e.target.value as TierFilterMode)}>
          {TIERS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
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
          <table className="ip-table a01-scale-table" aria-label="Glyphs at each optical size from 12px to 36px">
            <thead>
              <tr>
                <th scope="col" style={{ width: '26ch' }}>
                  Icon Node
                </th>
                {(
                  [
                    [12, 'Badge'],
                    [14, 'Status'],
                    [16, 'Tree'],
                    [20, 'Rail 68'],
                    [24, 'Rail 48'],
                    [28, 'Dialog'],
                    [36, 'Hero'],
                  ] as const
                ).map(([sz, slotName]) => (
                  <th key={sz} scope="col" className="a01-scale-col ip-mono" style={{ width: '8.5ch' }}>
                    <span>{sz}px</span>
                    <span className="a01-scale-sub ip-muted">{slotName}</span>
                  </th>
                ))}
                <th scope="col" className="ip-num" style={{ width: '10ch' }}>
                  Codepoint
                </th>
                <th scope="col" style={{ width: '14ch' }}>
                  License
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleGlyphs.map((g) => (
                <tr
                  key={g.id}
                  aria-selected={g.id === inspectedGlyph.id}
                  onClick={() => setSelectedGlyphId(g.id)}
                  onDoubleClick={() => openGlyphInEditor(g.id)}
                >
                  <td className="ip-mono" style={{ textAlign: 'left' }} title={`Double-click to open ${g.n}.icon (ICON_ID.${g.ci})`}>
                    {g.n}.icon
                  </td>
                  {SCALE_SIZES.map((sz) => (
                    <td key={sz} data-scale-px={sz}>
                      <Gui3Icon iconId={g.id} sizePx={sz} tone={scalesTone} spin={scalesSpin} />
                    </td>
                  ))}
                  <td className="ip-num">{g.h}</td>
                  <td style={{ textAlign: 'left' }}>{g.l}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {listReadout('Optical scale readout')}
    </Page>
  );

  const changedSlots = PRODUCT_ICON_CHROME_SLOTS.filter((s) => (chromeSlotIcons[s.slotId] ?? s.defaultIcon) !== s.defaultIcon).length;
  const productIconsPage = (
    <Page label="Product Icon Theme">
      <Toolbar
        label="Product icon actions"
        trailing={
          <span className="ip-row ip-small">
            <span className="ip-muted">Use applies</span>
            <Gui3Icon iconId={inspectedGlyph.id} sizePx={16} />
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
        <table className="ip-table a01-scale-table" aria-label="Workbench chrome slots">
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
              <th scope="col" style={{ width: '18ch' }}>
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
                  <td style={{ textAlign: 'left' }}>{slot.region}</td>
                  <td className="ip-mono" style={{ textAlign: 'left' }}>{slot.vscodeId}</td>
                  <td style={{ textAlign: 'left' }}>
                    <span className="ip-row" style={{ gap: 'var(--ip-layout-space-2)' }}>
                      <Icon name={cur} size={slot.sizePx} tone={modified ? 'accent' : 'inherit'} />
                      <span className="ip-mono ip-ellipsis">.{cur}</span>
                      {modified && <span className="ip-unit">changed</span>}
                    </span>
                  </td>
                  <td className="ip-num">{slot.sizePx}</td>
                  <td className="ip-mono ip-muted" style={{ textAlign: 'left' }}>{slot.token}</td>
                  <td style={{ textAlign: 'left' }}>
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
    <Page label="Subset Export">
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
              <p>The subset is empty. Add icons from any .icon page or star them in the grid.</p>
            </div>
          ) : (
            <ul className="ip-list ip-scroll ip-grow" aria-label="Subset">
              {subsetGlyphs.map((g) => (
                <li key={g.id} aria-selected={g.id === inspectedGlyph.id} onClick={() => openGlyphInEditor(g.id)}>
                  <Gui3Icon iconId={g.id} sizePx={16} />
                  <span className="ip-mono ip-grow ip-ellipsis">{g.n}.icon</span>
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
    tabId === 'icon-info' ? (
      iconInfoPage
    ) : tabId === 'fixtures' ? (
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

  // Build genuine vscode-rich Icon Explorer Tree:
  // 1) OPEN ICON VIEWS pane
  // 2) Collection category panes -> expandable collection folders (with each collection's real domain icon!) -> every icon as `<slug>.icon` leaf node!
  const explorerTreeGroups = useMemo<AtlasTreeGroup[]>(() => {
    const openEditorsGroup: AtlasTreeGroup = {
      id: 'open-editors',
      label: 'OPEN ICON VIEWS',
      badge: 6,
      items: [
        {
          id: 'editor:icon-info',
          label: `${inspectedGlyph.n}.icon`,
          icon: inspectedGlyph.n,
          glyphChar: inspectedGlyph.c,
          detail: inspectedGlyph.h,
          title: `Active Icon Info Editor — ${inspectedGlyph.d}`,
        },
        { id: 'editor:catalog', label: 'Collection Grid', icon: 'symbol-array', detail: `${activeCollection.glyphIds.length} icons` },
        { id: 'editor:scales', label: 'Optical Scale (12–36px)', icon: 'symbol-ruler', detail: '7 sizes' },
        { id: 'editor:fixtures', label: 'UI Fixtures', icon: 'inspect', detail: '10 templates' },
        { id: 'editor:product-icons', label: 'Product Icon Theme', icon: 'paintcan', detail: `${PRODUCT_ICON_CHROME_SLOTS.length} slots` },
        { id: 'editor:exporter', label: 'Subset Export', icon: 'icon-subset-bag', detail: `${subsetBagIds.length} starred` },
      ],
    };

    const groupTitles = Array.from(new Set(ICON_CONTAINERS_75.map((c) => c.groupTitle)));
    const folderGroups: AtlasTreeGroup[] = groupTitles.map((gt) => {
      const cols = ICON_CONTAINERS_75.filter((c) => c.groupTitle === gt);
      const totalIconsInSection = cols.reduce((acc, c) => acc + c.glyphIds.length, 0);
      const folderNodes: AtlasTreeLeaf[] = cols.map((col) => {
        const fSlug = folderSlugOf(col);
        const children: AtlasTreeLeaf[] = col.glyphIds
          .map((gid) => GLYPH_BY_ID.get(gid))
          .filter((g): g is GlyphRecord => Boolean(g))
          .map((g) => ({
            id: `icon:${col.id}:${g.id}`,
            label: `${g.n}.icon`,
            icon: g.n,
            glyphChar: g.c,
            detail: g.h,
            title: `${g.n}.icon — ${g.d} (ICON_ID.${g.ci} = ${g.id}, ${g.h}, ${g.l})`,
            searchText: `${g.ci} ${g.f} ${g.l} ${g.kw} ${g.a.join(' ')}`,
          }));
        return {
          id: `folder:${col.id}`,
          label: `${fSlug}/`,
          icon: col.icon || 'symbol-color',
          badge: children.length,
          title: `${col.title} (${children.length} icons · ${col.license})`,
          defaultExpanded: col.id === DEFAULT_OPEN_FOLDER_ID,
          children,
        };
      });
      return {
        id: `section:${gt}`,
        label: gt,
        badge: totalIconsInSection,
        items: folderNodes,
      };
    });

    return [openEditorsGroup, ...folderGroups];
  }, [inspectedGlyph, activeCollection.glyphIds.length, subsetBagIds.length]);

  const searchTreeGroups = useMemo<AtlasTreeGroup[]>(
    () => [
      {
        id: 'tier-presets',
        label: 'FILTER BY GOVERNANCE TIER',
        badge: TIERS.length,
        items: TIERS.map((t) => ({
          id: `tier:${t.id}`,
          label: t.label,
          icon: 'filter',
          detail: tierFilter === t.id ? 'active' : undefined,
        })),
      },
      {
        id: 'family-presets',
        label: 'ICON FAMILIES',
        badge: ICON_FAMILIES.length,
        items: ICON_FAMILIES.map((fam) => ({
          id: `family:${fam}`,
          label: fam,
          icon: 'symbol-namespace',
          detail: familyFilter === fam ? 'active' : undefined,
        })),
      },
    ],
    [tierFilter, familyFilter],
  );

  const subsetTreeGroups = useMemo<AtlasTreeGroup[]>(
    () => [
      {
        id: 'subset-files',
        label: 'STARRED SUBSET (.ICON)',
        badge: subsetGlyphs.length,
        items: subsetGlyphs.map((g) => ({
          id: `subset-icon:${g.id}`,
          label: `${g.n}.icon`,
          icon: g.n,
          glyphChar: g.c,
          detail: g.h,
          title: `${g.d} (ICON_ID.${g.ci})`,
        })),
      },
      {
        id: 'export-targets',
        label: 'EXPORT TARGETS',
        badge: EXPORT_FORMATS.length,
        items: EXPORT_FORMATS.map((ef) => ({
          id: `export:${ef.value}`,
          label: ef.file,
          icon: 'icon-json-schema',
          detail: ef.label,
        })),
      },
    ],
    [subsetGlyphs],
  );

  // Activity Bar uses `symbol-color` (official Atlas 01 Icons palette icon — NEVER `files` File Explorer icon!),
  // `search`, and `icon-subset-bag` view containers, and can be hidden completely for pure Explorer mode.
  const activityItems: AtlasActivityItem[] = [
    {
      id: 'explorer',
      title: 'Icon Explorer',
      railLabel: 'Icons',
      icon: 'symbol-color',
      treeGroups: explorerTreeGroups,
    },
    {
      id: 'search',
      title: 'Filter & Optical Scale',
      railLabel: 'Search',
      icon: 'search',
      treeGroups: searchTreeGroups,
    },
    {
      id: 'subset',
      title: 'Icon Subset & Theme Export',
      railLabel: 'Subset',
      icon: 'icon-subset-bag',
      badge: subsetBagIds.length,
      treeGroups: subsetTreeGroups,
    },
  ];

  const selectedTreeNodeId =
    activeTab === 'icon-info'
      ? `icon:${activeCollection.id}:${inspectedGlyph.id}`
      : `editor:${activeTab}`;

  const handleSelectTreeNode = (nodeId: string) => {
    if (nodeId.startsWith('icon:')) {
      const [, colId, rawGid] = nodeId.split(':');
      const gid = Number(rawGid);
      if (Number.isFinite(gid)) {
        openGlyphInEditor(gid, colId);
      }
      return;
    }
    if (nodeId.startsWith('subset-icon:')) {
      const gid = Number(nodeId.slice('subset-icon:'.length));
      if (Number.isFinite(gid)) openGlyphInEditor(gid);
      return;
    }
    if (nodeId.startsWith('folder:')) {
      const colId = nodeId.slice('folder:'.length);
      selectCollection(colId);
      return;
    }
    if (nodeId.startsWith('editor:')) {
      const tab = nodeId.slice('editor:'.length) as AtlasEditorTabId;
      setActiveTab(tab);
      return;
    }
    if (nodeId.startsWith('tier:')) {
      const nextTier = nodeId.slice('tier:'.length) as TierFilterMode;
      setTierFilter(nextTier);
      setPageIndex(1);
      setActiveTab('catalog');
      return;
    }
    if (nodeId.startsWith('family:')) {
      const fam = nodeId.slice('family:'.length);
      setFamilyFilter((prev) => (prev === fam ? 'all' : fam));
      setPageIndex(1);
      setActiveTab('catalog');
      return;
    }
    if (nodeId.startsWith('export:')) {
      const fmt = nodeId.slice('export:'.length) as ExportLang;
      setExportLang(fmt);
      setActiveTab('exporter');
    }
  };

  const editorTabs: AtlasEditorTab[] = [
    { id: 'icon-info', label: `${inspectedGlyph.n}.icon`, icon: inspectedGlyph.n },
    { id: 'catalog', label: 'Collection Grid', icon: 'symbol-array' },
    { id: 'scales', label: 'Optical Scale (12–36px)', icon: 'symbol-ruler' },
    { id: 'fixtures', label: 'UI Fixtures', icon: 'inspect' },
    { id: 'product-icons', label: 'Product Icon Theme', icon: 'paintcan' },
    { id: 'exporter', label: 'Subset Export', icon: 'icon-subset-bag', badge: subsetBagIds.length },
  ];

  const quickOpenItems: AtlasQuickOpenItem[] = [
    ...ICONS_1300.map((g) => ({
      id: `glyph-${g.id}`,
      label: `${g.n}.icon (ICON_ID.${g.ci})`,
      detail: `${g.h} · ${g.f}`,
      icon: g.n,
      onSelect: () => openGlyphInEditor(g.id),
    })),
    ...ICON_CONTAINERS_75.map((col) => ({
      id: `col-${col.id}`,
      label: `Collection: ${folderSlugOf(col)}/`,
      detail: `${col.glyphIds.length} .icon nodes · ${col.license}`,
      icon: col.icon || 'symbol-color',
      onSelect: () => {
        selectCollection(col.id);
        setGlyphQuery('');
        setActiveTab('catalog');
      },
    })),
  ];

  return (
    <>
      <Gui3IconFontStylesheet />
      <AtlasWorkbenchShell
        atlasId="atlas-01"
        atlasIcon="symbol-color"
        commandCenterPlaceholder="Search 1,300 .icon nodes or collections in Icon Explorer (Ctrl+P)"
        activityItems={activityItems}
        activeActivityId={activeView}
        onSelectActivity={(id) => setActiveView(id as IconExplorerViewId)}
        sidebarTitle="ICON EXPLORER"
        treeFilterPlaceholder="Filter collections and .icon nodes…"
        treeGroups={explorerTreeGroups}
        selectedTreeItemId={selectedTreeNodeId}
        onSelectTreeItem={handleSelectTreeNode}
        editorTabs={editorTabs}
        activeTabId={activeTab}
        onSelectTab={(id) => setActiveTab(id as AtlasEditorTabId)}
        breadcrumbs={activeTab === 'icon-info' ? ['icon-explorer', `${activeFolderSlug}`, `${inspectedGlyph.n}.icon`] : ['icon-explorer', `${activeFolderSlug}`]}
        fillEditor
        renderTabContent={renderTab}
        inspectorTitle="Icon Properties"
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
        law009Summary={['vscode-rich Icon Explorer: symbol-color rail, collection-folder -> .icon leaf tree, React 19 12px..36px host-slot Icon Info editor.']}
        bottomTabs={[
          {
            id: 'slot-tester',
            label: 'Slots and tones',
            render: () => (
              <table className="ip-table a01-scale-table" aria-label={`Slots and tones of .${inspectedGlyph.n}`}>
                <tbody>
                  <tr>
                    <th scope="row" style={{ textAlign: 'left' }}>Slot</th>
                    {(
                      [
                        ['Activity', 'activity', 24],
                        ['Standard', 'standard', 16],
                        ['Status', 'status', 14],
                        ['Compact', 'compact', 12],
                      ] as const
                    ).map(([label, slot, sz]) => (
                      <td key={slot} style={{ textAlign: 'left' }}>
                        <span className="ip-row" style={{ gap: 'var(--ip-layout-space-2)' }}>
                          <Gui3Icon iconId={inspectedGlyph.id} slot={slot} sizePx={sz} />
                          <span className="ip-small">
                            {label} <span className="ip-mono">{sz}px</span>
                          </span>
                        </span>
                      </td>
                    ))}
                    <td />
                    <td />
                  </tr>
                  <tr>
                    <th scope="row" style={{ textAlign: 'left' }}>Tone</th>
                    {TONES.map((tn) => (
                      <td key={tn} style={{ textAlign: 'left' }}>
                        <span className="ip-row" style={{ gap: 'var(--ip-layout-space-2)' }}>
                          <Gui3Icon iconId={inspectedGlyph.id} sizePx={16} tone={tn} />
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
