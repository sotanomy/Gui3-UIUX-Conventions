import React, { useMemo, useState } from 'react';
import {
  GUI3_V0130_ATLAS_ROUTES,
  isSingleFileSandboxPreview,
  readBootParams,
  resolveAtlasHref,
} from '../../../packages/gui3-atlas-framework-core/atlasNavigation';
import { AtlasWorkbenchShell } from '../../../packages/gui3-atlas-framework-core/AtlasWorkbenchShell';
import {
  copyTextSafe,
  Icon,
} from '../../../packages/gui3-atlas-framework-core/CoreIcon';
import type {
  AtlasQuickOpenItem,
  AtlasTreeGroup,
} from '../../../packages/gui3-atlas-framework-core/types';

interface SeparatedAtlasDescriptor {
  readonly id: string;
  readonly code: string;
  readonly title: string;
  readonly htmlFile: string;
  readonly pagesRoute: string;
  readonly repoSourceDir: string;
  readonly icon: string;
  readonly screenshotFile: string;
  readonly packagesCovered: readonly string[];
  readonly headlineMetrics: string;
  readonly highlights: readonly string[];
}

export const SEPARATED_ATLASES_6: readonly SeparatedAtlasDescriptor[] = [
  {
    id: 'atlas-01',
    code: 'Atlas-01',
    title: 'Icons & Product-Icons Atlas v0.13.0',
    htmlFile: 'Atlas-01-Icons-and-Product-Icons.html',
    pagesRoute: '/atlases/icons/',
    repoSourceDir: 'atlases/atlas-01-icons-and-product-icons/',
    icon: 'register-database',
    screenshotFile: 'docs/assets/screenshots/v0130-atlas-01-icons-1300-dark-2026.png',
    packagesCovered: ['@gui3/icons@6.6.0 (N04)', '@gui3/product-icons@6.6.0'],
    headlineMetrics:
      '1,300 vector glyphs · 75 collections · 10 silicon/UI fixtures (40 states) · 2,311 CSS rules',
    highlights: [
      '100% embedded custom-icons.woff2 (1200 UPM, 1px = 75 UPM) covering 1,228 OSS + 64 Chip MIT + 72 Marvell glyphs',
      'Interactive 16×16 UPM Pixel-Grid Loupe, 12–36px optical matrix, live 1.150.0 chrome slot mapper & TS/Rust u32 exporter',
    ],
  },
  {
    id: 'atlas-02',
    code: 'Atlas-02',
    title: 'Table, Data Grid & CSR Register Map Atlas v0.13.0',
    htmlFile: 'Atlas-02-Table-and-CSR-RegMap.html',
    pagesRoute: '/atlases/table/',
    repoSourceDir: 'atlases/atlas-02-table-and-csr-regmap/',
    icon: 'address-map-table',
    screenshotFile: 'docs/assets/screenshots/v0130-atlas-02-table-csr-1024-dark-2026.png',
    packagesCovered: ['@gui3/table@0.13.0 (N10)'],
    headlineMetrics:
      '1,024 virtualized CSR rows · 8 Silicon IP Banks · 40px 0px-reflow toolbar · [31:0] bitfield toggles',
    highlights: [
      'Local 60fps windowed virtual scroll & Server cursor pagination, Browse vs Inline Hex Edit, Single vs Bulk checkbox mask/reset',
      'Interactive 32-bit [31:0] bit-toggle matrix synced live with table rows, UVM RAL bus log & SystemRDL 2.0 / CSV exporter',
    ],
  },
  {
    id: 'atlas-03',
    code: 'Atlas-03',
    title: '727 Adopted UI-Containers & 29 N07 Shells Atlas v0.13.0',
    htmlFile: 'Atlas-03-UI-Containers-727-and-Workbench.html',
    pagesRoute: '/atlases/ui-containers/',
    repoSourceDir: 'atlases/atlas-03-ui-containers-727-and-workbench/',
    icon: 'layout',
    screenshotFile: 'docs/assets/screenshots/v0130-atlas-03-containers-727-dark-2026.png',
    packagesCovered: [
      '@gui3/containers@0.13.0 (N07)',
      '@gui3/workbench@0.13.0',
      '@gui3/host-bridge@0.13.0',
      '@gui3/workbench-reviewer@0.5.0',
    ],
    headlineMetrics:
      '727 UIC-* containers (4+9+204+129+230+133+18) · 32 domains · 29/29 implemented N07 shells (0 pending)',
    highlights: [
      '4 tree modes (7 Tiers, Recursive Inside Ownership Tree, 32 Domains, 29 N07 Dual-Host Shells) with 0 orphan parents',
      'Interactive live structural workbench specimen per container + detachable Auxiliary Window (UIC-SHL-014) & GOV-COV-001 gate',
    ],
  },
  {
    id: 'atlas-04',
    code: 'Atlas-04',
    title: 'Primitives, Silicon Forms & UX-Core Atlas v0.13.0',
    htmlFile: 'Atlas-04-Primitives-and-Forms.html',
    pagesRoute: '/atlases/primitives-forms/',
    repoSourceDir: 'atlases/atlas-04-primitives-and-forms/',
    icon: 'segmented-control',
    screenshotFile: 'docs/assets/screenshots/v0130-atlas-04-primitives-forms-dark-2026.png',
    packagesCovered: [
      '@gui3/primitives@0.13.0 (N06)',
      '@gui3/forms@0.13.0 (N09)',
      '@gui3/ux-core@0.13.0 (N05)',
    ],
    headlineMetrics:
      '18 primitive families (37 exports) · 14 N09 form exports · 4 silicon scenarios · IME 229 & roving tabindex',
    highlights: [
      'Live Variant/Density/ARIA playground for all 18 N06 primitive families + copyable subpath imports',
      'Validated Clock PLL Divider, SERDES Receiver Threshold, 4-Byte Aligned HexAddressField, ArrayField & Draft/Commit/Revert',
    ],
  },
  {
    id: 'atlas-05',
    code: 'Atlas-05',
    title: 'Charts, 50k Telemetry & ECharts Bridge Atlas v0.13.0',
    htmlFile: 'Atlas-05-Charts-and-Telemetry.html',
    pagesRoute: '/atlases/charts/',
    repoSourceDir: 'atlases/atlas-05-charts-and-telemetry/',
    icon: 'shmoo-plot-vdd-freq',
    screenshotFile: 'docs/assets/screenshots/v0130-atlas-05-charts-50k-lttb-dark-2026.png',
    packagesCovered: ['@gui3/charts@0.13.0 (N11)', '@gui3/echarts-offline-bridge@5.6.2'],
    headlineMetrics:
      '6 canonical chart families · 50,000-point LTTB <canvas> zoom/brush · VDD/Freq Shmoo · 0-CDN ECharts JSON',
    highlights: [
      'LineChart VRM transients, BarChart IRQ p50/p99, AreaChart DMA rings, ScatterChart DVFS regimes, Shmoo Heatmap & Sparklines',
      'Interactive 50,000-sample drag-brush zoom, +/-/0 zoom, sparse null-gap mode & accessible keyboard Data Table (T)',
    ],
  },
  {
    id: 'atlas-06',
    code: 'Atlas-06',
    title: '10k Tree, N12 Patterns, 23-Pkg Graph & Governance Atlas v0.13.0',
    htmlFile: 'Atlas-06-Tree-Patterns-Graph-and-Governance.html',
    pagesRoute: '/atlases/tree-patterns-graph/',
    repoSourceDir: 'atlases/atlas-06-tree-patterns-graph-governance/',
    icon: 'noc-mesh-router',
    screenshotFile: 'docs/assets/screenshots/v0130-atlas-06-tree-10k-dag-dark-2026.png',
    packagesCovered: [
      '@gui3/tree@0.13.0 (N08)',
      '@gui3/patterns@0.13.0 (N12)',
      '@gui3/graph@1.1.0 (N00)',
      '@gui3/tokens@0.13.0 (N02)',
      '@gui3/standards@0.5.0 (N01)',
      '@gui3/lint@0.13.0 (N03)',
      '@gui3/qa@0.13.0 (N13)',
      '@gui3/conventions-coverage@0.13.0',
      '@gui3/design-governance@0.13.0',
      '@gui3/gallery@0.13.0 (N14)',
      '@gui3/atlas-framework@0.13.0',
    ],
    headlineMetrics:
      '10,000-node virtual tree · 8 N12 pattern shells · 23-package Wave 0..5 DAG · 8 WCAG 2.2 AA themes',
    highlights: [
      '60fps windowed 10,000-node SoC/RTL tree + live DiffViewerShell, LogStreamViewer & ErrorBoundary recovery',
      'Interactive 23-package topological DAG & CI blast-radius simulator + 8-theme VS Code 1.150.0 token sovereignty matrix',
    ],
  },
];

const V0120_TO_V0130_GAPS = [
  {
    subsystem: 'Primary GitHub Pages Root (/)',
    v0120Shipped: 'Mounted legacy v0.10.0 1.140.0 shell (15,362 B, 0 /atlases/* links); Atlas-00 parked at /atlases/index.html',
    v0130Fixed: 'Promotes VS Code 1.150.0 Suite Hub (Atlas-00) to primary / (#gui3-workbench.gui3-root.g3af-frame, GUI3-LAW-001 compliant) + moves 66 legacy docs to /legacy-workbench/',
  },
  {
    subsystem: 'Cross-Atlas Navigation & Links',
    v0120Shipped: 'Cards on /atlases/index.html only selected Inspector state; no clickable <a href> launch buttons or back-to-hub bar',
    v0130Fixed: 'Multi-topology resolveAtlasHref() + 26px CrossAtlasBar on all 7 routes + Ctrl+K "> Switch Atlas" commands across /, /atlases/<slug>/, and flat dist/',
  },
  {
    subsystem: 'Repository README.md & Screenshots',
    v0120Shipped: 'Frozen on legacy v0.8.0/v0.11.0 1.140.0 screenshots; zero 1.150.0 dark-2026/light-2026 or separated Atlas images',
    v0130Fixed: '9 fresh Retina 1440×900 PNG screenshots (v0130-*.png) + rewritten visual README.md + Playwright two-engine update-readme-screenshots.mjs',
  },
  {
    subsystem: '23 @gui3/* Package Tarballs & Catalog',
    v0120Shipped: '0/23 package versions changed vs v0.11.0; package-catalog-index still listed catalogTotal: 213 & tier2PlannedV0120: 8',
    v0130Fixed: 'Bumps all 23 @gui3/* packages to v0.13.0 wave versions (2x bit-identical .tgz) + updates catalog index to 727 UIC-* containers & 29/29 implemented N07 shells',
  },
  {
    subsystem: 'Two-Engine QA & Google Drive Wave Ledger',
    v0120Shipped: 'Receipt audited only /uiux-containers/ across 4 themes; 00b Live Wave Ledger header still linked to v0.10.0',
    v0130Fixed: 'Chromium + Firefox axe-core WCAG 2.2 AA suite across all 7 1.150.0 routes & 8 themes + in-place PATCH of Drive releases/latest & 00b Wave Ledger',
  },
] as const;

type HubTabId = 'suite' | 'upgrade' | 'coverage' | 'layout';

export default function App() {
  const boot = useMemo(() => readBootParams('dark-2026'), []);
  const initialTab: HubTabId =
    boot.tab === 'upgrade' || boot.tab === 'coverage' || boot.tab === 'layout' ? boot.tab : 'suite';

  const [activeTab, setActiveTab] = useState<HubTabId>(initialTab);
  const [selectedId, setSelectedId] = useState<string>('atlas-01');

  const activeAtlas =
    SEPARATED_ATLASES_6.find((a) => a.id === selectedId) ?? SEPARATED_ATLASES_6[0];

  const treeGroups = useMemo<AtlasTreeGroup[]>(
    () => [
      {
        id: 'separated-6',
        title: 'Separated Domain Atlases (6)',
        badge: 6,
        items: SEPARATED_ATLASES_6.map((a) => ({
          id: a.id,
          label: `${a.code} · ${a.title.replace(' Atlas v0.13.0', '')}`,
          icon: a.icon,
          tone: 'accent',
          badge: `${a.packagesCovered.length} pkg`,
        })),
      },
      {
        id: 'v0130-repo',
        title: 'v0.13.0 Whole-Repo Upgrade',
        badge: 4,
        items: [
          { id: 'tab:suite', label: 'Primary / Suite Hub & Launcher', icon: 'layers-active' },
          { id: 'tab:upgrade', label: 'v0.12 -> v0.13 Whole-Repo Fixes (5)', icon: 'diff' },
          { id: 'tab:coverage', label: '23-Package & 727-Container Ledger', icon: 'verified-filled' },
          { id: 'tab:layout', label: 'Pages _site/ & Repo Overlay Tree', icon: 'folder-library' },
        ],
      },
    ],
    []
  );

  const quickOpenItems = useMemo<AtlasQuickOpenItem[]>(
    () => [
      ...SEPARATED_ATLASES_6.map((a) => ({
        id: `qo:${a.id}`,
        label: `${a.code} — ${a.title} (${a.pagesRoute})`,
        detail: `${a.packagesCovered.join(', ')} · ${a.headlineMetrics}`,
        meta: a.pagesRoute,
        icon: a.icon,
        tone: 'accent' as const,
        category: 'Separated Atlas',
        onSelect: () => {
          setSelectedId(a.id);
          setActiveTab('suite');
        },
      })),
      {
        id: 'qo:v0130-audit',
        label: 'Audit: View v0.12.0 -> v0.13.0 Whole-Repo Gap Remediation Matrix',
        detail: '5 root-cause fixes across Pages /, README screenshots, 23 packages, and QA receipts',
        meta: 'v0.13.0',
        icon: 'diff',
        tone: 'accent',
        category: 'Audit',
        onSelect: () => setActiveTab('upgrade'),
      },
    ],
    []
  );

  const handleAtlasAnchorClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    routeId: string,
    notify?: (m: string) => void
  ) => {
    e.stopPropagation();
    if (isSingleFileSandboxPreview()) {
      e.preventDefault();
      const rt =
        GUI3_V0130_ATLAS_ROUTES.find((r) => r.id === routeId) ?? GUI3_V0130_ATLAS_ROUTES[0];
      copyTextSafe(rt.liveUrl);
      notify?.(`Single-file preview: copied live Pages URL ${rt.liveUrl}`);
    }
  };

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-00"
      atlasTitle="GUI3 v0.13.0 — Sovereign Multi-Atlas Suite Hub (VS Code 1.150.0 Core)"
      atlasIcon="layers-active"
      packageBadge="v0.13.0 Primary Pages / · 6 Separated Atlases · 23 @gui3/* Pkgs · 727 Containers"
      commandCenterPlaceholder="Search 6 separated v0.13.0 Atlases, 23 @gui3/* packages, Pages routes, 8 themes (Ctrl+K)…"
      activityItems={[
        { id: 'suite', icon: 'layers-active', title: 'Primary / Suite Hub & 6 Separated Atlases', badge: 6 },
        { id: 'upgrade', icon: 'diff', title: 'v0.12.0 -> v0.13.0 Whole-Repo Remediation', badge: 5 },
        { id: 'coverage', icon: 'verified-filled', title: '23-Package & 727-Container Audit', badge: 23 },
        { id: 'layout', icon: 'folder-library', title: 'Whole-Repo v0.13.0 & _site/ Topology' },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as HubTabId)}
      sidebarTitle="GUI3 V0.13.0 SUITE HUB"
      treeFilterPlaceholder="Filter 6 separated Atlases & repo views…"
      treeGroups={treeGroups}
      selectedTreeItemId={selectedId}
      onSelectTreeItem={(id) => {
        if (id.startsWith('tab:')) {
          setActiveTab(id.slice(4) as HubTabId);
        } else {
          setSelectedId(id);
          setActiveTab('suite');
        }
      }}
      editorTabs={[
        { id: 'suite', label: '6 Separated Atlases (Primary /)', icon: 'layers-active', badge: 6 },
        { id: 'upgrade', label: 'v0.12 → v0.13 Repo Fixes', icon: 'diff', badge: 5 },
        { id: 'coverage', label: '23 Packages & 727 UIC Ledger', icon: 'verified-filled', badge: '100%' },
        { id: 'layout', label: 'Pages _site/ & Repo Overlay', icon: 'folder-library' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as HubTabId)}
      breadcrumbs={[
        'Gui3-UIUX-Conventions',
        'v0.13.0',
        activeAtlas.code,
        activeAtlas.pagesRoute,
      ]}
      quickOpenItems={quickOpenItems}
      quickOpenPills={[
        { label: 'Atlas-01 Icons', prefix: 'Atlas-01' },
        { label: 'Atlas-02 Table', prefix: 'Atlas-02' },
        { label: 'Atlas-03 727 UIC', prefix: 'Atlas-03' },
        { label: 'v0.13 Audit', prefix: 'Audit' },
      ]}
      statusLeftItems={[
        {
          icon: 'verified-filled',
          text: 'v0.13.0 Primary / Suite Hub · GUI3-LAW-001..009 PASS · 0 CDN',
          onClick: () => setActiveTab('upgrade'),
        },
      ]}
      law009Summary={[
        'GUI3-LAW-001 Fixed on Root /: mounts #gui3-workbench.gui3-root.g3af-frame + #gui3-content-index while preserving 66 legacy docs at /legacy-workbench/.',
        'Shared @gui3/atlas-framework@0.13.0 (VS Code 1.150.0 Core): 8 official themes, capture-phase Ctrl+K, 8px/10px scrollbars, CrossAtlasBar & URL boot params.',
        'Covers 23/23 version-bumped @gui3/* packages, 727/727 UIC-* containers (29/29 implemented N07 shells), 1,300 glyphs, and 9 fresh README screenshots.',
      ]}
      bottomTabs={[
        {
          id: 'v0130-routes',
          label: 'LIVE GITHUB PAGES V0.13.0 ROUTES (PRIMARY / + 6 SEPARATED ATLASES + LEGACY BRIDGE)',
          render: () => (
            <div className="monaco-monospace" style={{ fontSize: 11, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <span>
                <Icon name="pass-filled" size={12} tone="success" /> <strong>Root /</strong> → <code>site/index.html</code>
              </span>
              {SEPARATED_ATLASES_6.map((a) => (
                <span key={a.id}>
                  <Icon name="pass-filled" size={12} tone="success" /> <strong>{a.code}</strong> → <code>{a.pagesRoute}</code>
                </span>
              ))}
              <span>
                <Icon name="book" size={12} tone="accent" /> <strong>Legacy 66</strong> → <code>/legacy-workbench/</code>
              </span>
            </div>
          ),
        },
      ]}
      inspectorTitle="V0.13.0 ATLAS & SCREENSHOT"
      renderInspector={(notify) => {
        const launchHref = resolveAtlasHref(activeAtlas.id);
        const lightHref = resolveAtlasHref(activeAtlas.id, 'light-2026');
        return (
          <>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Icon name={activeAtlas.icon} tone="accent" />
                <strong>
                  {activeAtlas.code} · {activeAtlas.title}
                </strong>
              </div>
              <div style={{ fontSize: 11.5, opacity: 0.82, marginTop: 4 }}>
                {activeAtlas.headlineMetrics}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <a
                href={launchHref}
                onClick={(e) => handleAtlasAnchorClick(e, activeAtlas.id, notify)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '5px 9px',
                  borderRadius: 5,
                  fontSize: 11.5,
                  fontWeight: 600,
                  textDecoration: 'none',
                  background: 'var(--gui3-wb-button-background, #005fb8)',
                  color: 'var(--gui3-wb-button-foreground, #ffffff)',
                }}
              >
                <Icon name="link-external" size={12} />
                <span>Open {activeAtlas.code}</span>
              </a>
              <a
                href={lightHref}
                onClick={(e) => handleAtlasAnchorClick(e, activeAtlas.id, notify)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '5px 8px',
                  borderRadius: 5,
                  fontSize: 11.5,
                  textDecoration: 'none',
                  color: 'inherit',
                  border: '1px solid rgba(128,128,128,0.32)',
                }}
              >
                <Icon name="color-mode" size={12} />
                <span>Light 2026</span>
              </a>
            </div>

            <dl
              style={{
                margin: 0,
                display: 'grid',
                gridTemplateColumns: '78px 1fr',
                rowGap: 5,
                fontSize: 11.5,
              }}
            >
              <dt style={{ opacity: 0.7 }}>Pages Route</dt>
              <dd className="monaco-monospace" style={{ margin: 0 }}>
                {activeAtlas.pagesRoute}
              </dd>
              <dt style={{ opacity: 0.7 }}>README PNG</dt>
              <dd className="monaco-monospace" style={{ margin: 0, wordBreak: 'break-all' }}>
                {activeAtlas.screenshotFile}
              </dd>
              <dt style={{ opacity: 0.7 }}>Source Dir</dt>
              <dd className="monaco-monospace" style={{ margin: 0, wordBreak: 'break-all' }}>
                {activeAtlas.repoSourceDir}
              </dd>
            </dl>

            <div>
              <div style={{ fontSize: 11, fontWeight: 600, marginBottom: 4 }}>
                v0.13.0 Packages Integrated ({activeAtlas.packagesCovered.length})
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {activeAtlas.packagesCovered.map((pk) => (
                  <code
                    key={pk}
                    className="monaco-monospace"
                    style={{
                      fontSize: 10.5,
                      padding: '2px 6px',
                      borderRadius: 4,
                      border: '1px solid rgba(128,128,128,0.28)',
                    }}
                  >
                    {pk}
                  </code>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="gui3-icon-btn"
              style={{
                border: '1px solid rgba(128,128,128,0.3)',
                padding: '5px 8px',
                fontSize: 11.5,
              }}
              onClick={() => {
                copyTextSafe(activeAtlas.pagesRoute);
                notify(`Copied route ${activeAtlas.pagesRoute}`);
              }}
            >
              <Icon name="copy" size={13} />
              <span>Copy Pages Route</span>
            </button>
          </>
        );
      }}
      renderTabContent={(tabId) => {
        if (tabId === 'upgrade') {
          return (
            <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>
                <Icon name="diff" tone="accent" /> Forensic Remediation Matrix: Shipped `v0.12.0` (`6e6f761a`) → Whole-Repo `v0.13.0`
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(128,128,128,0.28)', textAlign: 'left' }}>
                    <th style={{ padding: '7px 8px', width: '22%' }}>Repo Subsystem</th>
                    <th style={{ padding: '7px 8px', width: '39%' }}>v0.12.0 Gap Found on GitHub &amp; Pages</th>
                    <th style={{ padding: '7px 8px', width: '39%' }}>v0.13.0 Whole-Repo Fix (Verified on Carbon)</th>
                  </tr>
                </thead>
                <tbody>
                  {V0120_TO_V0130_GAPS.map((row) => (
                    <tr key={row.subsystem} style={{ borderBottom: '1px solid rgba(128,128,128,0.14)' }}>
                      <td style={{ padding: '8px', fontWeight: 700 }}>{row.subsystem}</td>
                      <td style={{ padding: '8px', opacity: 0.85 }}>{row.v0120Shipped}</td>
                      <td style={{ padding: '8px' }}>
                        <Icon name="pass-filled" size={12} tone="success" /> {row.v0130Fixed}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (tabId === 'layout') {
          const treeText = [
            'Gui3-UIUX-Conventions/ (v0.13.0 Whole-Repo Enhancement)',
            '├── README.md                                        # Visual v0.13.0 README with 9 fresh 1440x900 PNGs & live /atlases/* links',
            '├── docs/assets/screenshots/v0130-*.png              # 9 real Retina screenshots (Dark 2026, Light 2026, Ctrl+K Quick Open, Atlases 00..06)',
            '├── site/',
            '│   ├── index.html                                   # Primary Pages / -> Atlas-00 v0.13.0 Suite Hub (#gui3-workbench, GUI3-LAW-001)',
            '│   ├── atlases/icons/index.html                     # Atlas-01 -> @gui3/icons@6.6.0 (1,300 glyphs, 75 cols, 10 silicon fixtures)',
            '│   ├── atlases/table/index.html                     # Atlas-02 -> @gui3/table@0.13.0 (1,024 CSR rows, [31:0] bitfields)',
            '│   ├── atlases/ui-containers/index.html             # Atlas-03 -> @gui3/containers@0.13.0 (727 UIC-* & 29/29 implemented N07 shells)',
            '│   ├── atlases/primitives-forms/index.html          # Atlas-04 -> @gui3/primitives@0.13.0 (37) & @gui3/forms@0.13.0 (N09)',
            '│   ├── atlases/charts/index.html                    # Atlas-05 -> @gui3/charts@0.13.0 (6 families, 50k LTTB, ECharts 5.6.2)',
            '│   ├── atlases/tree-patterns-graph/index.html       # Atlas-06 -> @gui3/tree@0.13.0 (10k), @gui3/patterns@0.13.0 & 23-Pkg DAG',
            '│   └── legacy-workbench/index.html                  # Preserved 66 v0.8..v0.12 reviewer guides & conformance receipts',
            '├── tools/pages/build-pages-bundle.mjs               # Builds unified _site/ with / = Atlas-00 + /atlases/* + /legacy-workbench/',
            '├── tools/docs/update-readme-screenshots.mjs         # Two-engine Chromium + Firefox screenshot & README SHA-256 updater',
            '├── tools/repository/bump-packages-v0130.mjs         # Advances all 23 @gui3/* package.json & 727-container catalog index',
            '└── tests/functional/github-pages-v0130-suite.test.mjs # 7-route x 8-theme Playwright + axe-core WCAG 2.2 AA + Ctrl+K gate',
          ].join('\n');
          return (
            <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>
                <Icon name="folder-library" tone="accent" /> Whole-Repo `v0.13.0` Overlay &amp; GitHub Pages `_site/` Topology
              </div>
              <pre
                className="monaco-monospace"
                style={{
                  margin: 0,
                  padding: 12,
                  borderRadius: 6,
                  border: '1px solid rgba(128,128,128,0.25)',
                  fontSize: 11.5,
                  lineHeight: 1.55,
                  overflowX: 'auto',
                }}
              >
                {treeText}
              </pre>
            </div>
          );
        }

        if (tabId === 'coverage') {
          return (
            <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>
                <Icon name="verified-filled" tone="success" /> 100% Partition of All 23 `@gui3/*` Packages (`v0.13.0`) &amp; 727 `UIC-*` Containers
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(128,128,128,0.28)', textAlign: 'left' }}>
                    <th style={{ padding: '7px 8px' }}>Atlas Route</th>
                    <th style={{ padding: '7px 8px' }}>README Screenshot</th>
                    <th style={{ padding: '7px 8px' }}>Owned @gui3/* Packages (v0.13.0)</th>
                    <th style={{ padding: '7px 8px' }}>Integrated Elements</th>
                  </tr>
                </thead>
                <tbody>
                  {SEPARATED_ATLASES_6.map((a) => (
                    <tr key={a.id} style={{ borderBottom: '1px solid rgba(128,128,128,0.14)' }}>
                      <td className="monaco-monospace" style={{ padding: '7px 8px', fontWeight: 700 }}>
                        {a.pagesRoute}
                      </td>
                      <td className="monaco-monospace" style={{ padding: '7px 8px', fontSize: 11 }}>
                        {a.screenshotFile.replace('docs/assets/screenshots/', '')}
                      </td>
                      <td style={{ padding: '7px 8px' }}>{a.packagesCovered.join(', ')}</td>
                      <td style={{ padding: '7px 8px', opacity: 0.85 }}>{a.headlineMetrics}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        return (
          <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 6,
                border: '1px solid rgba(128,128,128,0.24)',
                background:
                  'color-mix(in srgb, var(--gui3-wb-sideBar-background) 70%, var(--gui3-wb-editor-background))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ flex: 1, minWidth: 280 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>
                  <Icon name="layers-active" tone="accent" /> GUI3 v0.13.0 Primary GitHub Pages Hub (`/`) — 6 Separated Domain Atlases on VS Code 1.150.0 Core
                </div>
                <div style={{ fontSize: 12, opacity: 0.82, marginTop: 3 }}>
                  Promoted directly to <code>site/index.html</code> (<code>/</code>) with sovereign{' '}
                  <code>#gui3-workbench.gui3-root.g3af-frame</code> (<code>GUI3-LAW-001</code>), top{' '}
                  <code>v0.13.0 SUITE</code> Cross-Atlas Switcher Bar, capture-phase <code>Ctrl+K</code> Quick Open, 8 official{' '}
                  <code>1.150.0</code> themes, and 9 fresh Retina <code>README.md</code> screenshots.
                </div>
              </div>
              <button
                type="button"
                className="gui3-icon-btn"
                onClick={() => setActiveTab('upgrade')}
                style={{
                  padding: '6px 10px',
                  borderRadius: 6,
                  border: '1px solid var(--gui3-wb-focusBorder, #005fb8)',
                  fontSize: 11.5,
                  fontWeight: 600,
                }}
              >
                <Icon name="diff" size={13} tone="accent" />
                <span>Inspect 5 v0.12 → v0.13 Fixes</span>
              </button>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(335px, 1fr))',
                gap: 12,
              }}
            >
              {SEPARATED_ATLASES_6.map((a) => {
                const selected = a.id === activeAtlas.id;
                const openHref = resolveAtlasHref(a.id);
                const lightHref = resolveAtlasHref(a.id, 'light-2026');
                const ctrlKHref = resolveAtlasHref(a.id, undefined, { quickopen: '1' });
                return (
                  <section
                    key={a.id}
                    onClick={() => setSelectedId(a.id)}
                    style={{
                      padding: 12,
                      borderRadius: 8,
                      border: selected
                        ? '1px solid var(--gui3-wb-focusBorder, #005fb8)'
                        : '1px solid rgba(128,128,128,0.24)',
                      background: selected ? 'rgba(0,120,212,0.1)' : 'transparent',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 7,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 7,
                          fontWeight: 700,
                          fontSize: 13,
                        }}
                      >
                        <Icon name={a.icon} size={16} tone="accent" />
                        <span>
                          {a.code} · {a.title}
                        </span>
                      </div>
                      <code className="monaco-monospace" style={{ fontSize: 10.5, opacity: 0.78 }}>
                        {a.pagesRoute}
                      </code>
                    </div>

                    <div style={{ fontSize: 11.5, fontWeight: 600 }}>{a.headlineMetrics}</div>

                    <ul
                      style={{
                        margin: 0,
                        paddingLeft: 18,
                        fontSize: 11.5,
                        opacity: 0.82,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 3,
                      }}
                    >
                      {a.highlights.map((hl, i) => (
                        <li key={i}>{hl}</li>
                      ))}
                    </ul>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 2 }}>
                      {a.packagesCovered.map((pk) => (
                        <span
                          key={pk}
                          className="monaco-monospace"
                          style={{
                            fontSize: 10,
                            padding: '1px 6px',
                            borderRadius: 999,
                            background: 'rgba(128,128,128,0.16)',
                          }}
                        >
                          {pk}
                        </span>
                      ))}
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        marginTop: 'auto',
                        paddingTop: 6,
                        borderTop: '1px solid rgba(128,128,128,0.16)',
                        flexWrap: 'wrap',
                      }}
                    >
                      <a
                        href={openHref}
                        data-launch-atlas={a.id}
                        onClick={(e) => handleAtlasAnchorClick(e, a.id)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          padding: '4px 9px',
                          borderRadius: 5,
                          fontSize: 11,
                          fontWeight: 700,
                          textDecoration: 'none',
                          background: 'var(--gui3-wb-button-background, #005fb8)',
                          color: 'var(--gui3-wb-button-foreground, #ffffff)',
                        }}
                      >
                        <Icon name="play" size={11} />
                        <span>Launch Live Atlas →</span>
                      </a>
                      <a
                        href={lightHref}
                        onClick={(e) => handleAtlasAnchorClick(e, a.id)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '3px 7px',
                          borderRadius: 5,
                          fontSize: 10.5,
                          textDecoration: 'none',
                          color: 'inherit',
                          border: '1px solid rgba(128,128,128,0.28)',
                        }}
                      >
                        <Icon name="color-mode" size={11} />
                        <span>Light 2026</span>
                      </a>
                      <a
                        href={ctrlKHref}
                        onClick={(e) => handleAtlasAnchorClick(e, a.id)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '3px 7px',
                          borderRadius: 5,
                          fontSize: 10.5,
                          textDecoration: 'none',
                          color: 'inherit',
                          border: '1px solid rgba(128,128,128,0.28)',
                        }}
                      >
                        <Icon name="search" size={11} />
                        <span>Ctrl+K</span>
                      </a>
                    </div>
                  </section>
                );
              })}
            </div>

            <div
              style={{
                padding: '9px 12px',
                borderRadius: 6,
                border: '1px solid rgba(128,128,128,0.22)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                flexWrap: 'wrap',
                fontSize: 11.5,
              }}
            >
              <div>
                <Icon name="book" tone="accent" /> <strong>Backward-Compatible Reviewer &amp; Conformance Archive</strong> — All 66 historical reviewer guides, legacy specimens, and conformance JSON receipts remain mounted at{' '}
                <code>/legacy-workbench/</code>.
              </div>
              <a
                href={resolveAtlasHref('legacy-workbench')}
                onClick={(e) => handleAtlasAnchorClick(e, 'legacy-workbench')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '4px 9px',
                  borderRadius: 5,
                  fontSize: 11,
                  fontWeight: 600,
                  textDecoration: 'none',
                  color: 'inherit',
                  border: '1px solid rgba(128,128,128,0.32)',
                }}
              >
                <Icon name="link-external" size={11} />
                <span>Open /legacy-workbench/ (66 Docs)</span>
              </a>
            </div>
          </div>
        );
      }}
    />
  );
}
