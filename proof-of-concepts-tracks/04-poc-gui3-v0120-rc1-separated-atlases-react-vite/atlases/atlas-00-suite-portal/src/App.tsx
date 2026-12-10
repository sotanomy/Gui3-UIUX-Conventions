import React, { useMemo, useState } from 'react';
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
  readonly packagesCovered: readonly string[];
  readonly headlineMetrics: string;
  readonly highlights: readonly string[];
}

export const SEPARATED_ATLASES_6: readonly SeparatedAtlasDescriptor[] = [
  {
    id: 'atlas-01',
    code: 'Atlas-01',
    title: 'Icons & Product-Icons Atlas v0.12.0',
    htmlFile: 'Atlas-01-Icons-and-Product-Icons.html',
    pagesRoute: '/atlases/icons/',
    repoSourceDir: 'atlases/atlas-01-icons-and-product-icons/',
    icon: 'register-database',
    packagesCovered: ['@gui3/icons@6.5.2', '@gui3/product-icons@6.5.2'],
    headlineMetrics: '1,300 vector glyphs · 75 collections · 10 silicon/UI fixtures (40 states) · 2,311 CSS rules',
    highlights: [
      '100% embedded custom-icons.woff2 (1200 UPM, 1px = 75 UPM) covering 1,228 OSS + 64 Chip MIT + 72 Marvell glyphs',
      'Interactive 16×16 UPM Pixel-Grid Loupe, 12–36px optical matrix, live 1.150.0 chrome slot mapper & TS/Rust u32 exporter',
    ],
  },
  {
    id: 'atlas-02',
    code: 'Atlas-02',
    title: 'Table, Data Grid & CSR Register Map Atlas v0.12.0',
    htmlFile: 'Atlas-02-Table-and-CSR-RegMap.html',
    pagesRoute: '/atlases/table/',
    repoSourceDir: 'atlases/atlas-02-table-and-csr-regmap/',
    icon: 'address-map-table',
    packagesCovered: ['@gui3/table@0.12.0 (N10)'],
    headlineMetrics: '1,024 virtualized CSR rows · 8 Silicon IP Banks · 40px 0px-reflow toolbar · [31:0] bitfield toggles',
    highlights: [
      'Local 60fps windowed virtual scroll & Server cursor pagination, Browse vs Inline Hex Edit, Single vs Bulk checkbox mask/reset',
      'Interactive 32-bit [31:0] bit-toggle matrix synced live with table rows, UVM RAL bus log & SystemRDL 2.0 / CSV exporter',
    ],
  },
  {
    id: 'atlas-03',
    code: 'Atlas-03',
    title: '727 Adopted UI-Containers & 29 N07 Shells Atlas v0.12.0',
    htmlFile: 'Atlas-03-UI-Containers-727-and-Workbench.html',
    pagesRoute: '/atlases/ui-containers/',
    repoSourceDir: 'atlases/atlas-03-ui-containers-727-and-workbench/',
    icon: 'layout',
    packagesCovered: [
      '@gui3/containers@0.12.0 (N07)',
      '@gui3/workbench@0.12.0',
      '@gui3/host-bridge@0.12.0',
      '@gui3/workbench-reviewer@0.12.0',
    ],
    headlineMetrics: '727 UIC-* containers (4+9+204+129+230+133+18) · 32 domains · 29 N07 shells (21 + 8 promoted)',
    highlights: [
      '4 tree modes (7 Tiers, Recursive Inside Ownership Tree, 32 Domains, 29 N07 Dual-Host Shells) with 0 orphan parents',
      'Interactive live structural workbench specimen per container + detachable Auxiliary Window (UIC-SHL-014) & GOV-COV-001 gate',
    ],
  },
  {
    id: 'atlas-04',
    code: 'Atlas-04',
    title: 'Primitives, Silicon Forms & UX-Core Atlas v0.12.0',
    htmlFile: 'Atlas-04-Primitives-and-Forms.html',
    pagesRoute: '/atlases/primitives-forms/',
    repoSourceDir: 'atlases/atlas-04-primitives-and-forms/',
    icon: 'segmented-control',
    packagesCovered: [
      '@gui3/primitives@0.12.0 (N06)',
      '@gui3/forms@0.12.0 (N09)',
      '@gui3/ux-core@0.12.0 (N05)',
    ],
    headlineMetrics: '18 primitive families (37 exports) · 14 N09 form exports · 4 silicon scenarios · IME 229 & roving tabindex',
    highlights: [
      'Live Variant/Density/ARIA playground for all 18 N06 primitive families + copyable subpath imports',
      'Validated Clock PLL Divider, SERDES Receiver Threshold, 4-Byte Aligned HexAddressField, ArrayField & Draft/Commit/Revert',
    ],
  },
  {
    id: 'atlas-05',
    code: 'Atlas-05',
    title: 'Charts, 50k Telemetry & ECharts Bridge Atlas v0.12.0',
    htmlFile: 'Atlas-05-Charts-and-Telemetry.html',
    pagesRoute: '/atlases/charts/',
    repoSourceDir: 'atlases/atlas-05-charts-and-telemetry/',
    icon: 'shmoo-plot-vdd-freq',
    packagesCovered: ['@gui3/charts@0.12.0 (N11)', '@gui3/echarts-offline-bridge@5.6.1'],
    headlineMetrics: '6 canonical chart families · 50,000-point LTTB <canvas> zoom/brush · VDD/Freq Shmoo · 0-CDN ECharts JSON',
    highlights: [
      'LineChart VRM transients, BarChart IRQ p50/p99, AreaChart DMA rings, ScatterChart DVFS regimes, Shmoo Heatmap & Sparklines',
      'Interactive 50,000-sample drag-brush zoom, +/-/0 zoom, sparse null-gap mode & accessible keyboard Data Table (T)',
    ],
  },
  {
    id: 'atlas-06',
    code: 'Atlas-06',
    title: '10k Tree, N12 Patterns, 23-Pkg Graph & Governance Atlas v0.12.0',
    htmlFile: 'Atlas-06-Tree-Patterns-Graph-and-Governance.html',
    pagesRoute: '/atlases/tree-patterns-graph/',
    repoSourceDir: 'atlases/atlas-06-tree-patterns-graph-governance/',
    icon: 'noc-mesh-router',
    packagesCovered: [
      '@gui3/tree (N08)',
      '@gui3/patterns (N12)',
      '@gui3/graph (N00)',
      '@gui3/tokens (N03)',
      '@gui3/standards (N01)',
      '@gui3/lint (N04)',
      '@gui3/qa',
      '@gui3/conventions-coverage',
      '@gui3/design-governance',
      '@gui3/gallery',
      '@gui3/atlas-framework',
    ],
    headlineMetrics: '10,000-node virtual tree · 8 N12 pattern shells · 23-package Wave 0..5 DAG · 8 WCAG 2.2 AA themes',
    highlights: [
      '60fps windowed 10,000-node SoC/RTL tree + live DiffViewerShell, LogStreamViewer & ErrorBoundary recovery',
      'Interactive 23-package topological DAG & CI blast-radius simulator + 8-theme VS Code 1.150.0 token sovereignty matrix',
    ],
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'suite' | 'layout' | 'coverage'>('suite');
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
          label: `${a.code} · ${a.title.replace(' Atlas v0.12.0', '')}`,
          icon: a.icon,
          tone: 'accent',
          badge: `${a.packagesCovered.length} pkg`,
        })),
      },
      {
        id: 'rc1-bundle',
        title: 'v0.12.0-rc1 Release Candidate Pack',
        badge: 3,
        items: [
          { id: 'tab:suite', label: '6 Separated Atlases Catalog', icon: 'layers-active' },
          { id: 'tab:layout', label: 'Release Candidate Directory Tree', icon: 'folder-library' },
          { id: 'tab:coverage', label: '23-Package & 727-Container Matrix', icon: 'verified-filled' },
        ],
      },
    ],
    []
  );

  const quickOpenItems = useMemo<AtlasQuickOpenItem[]>(
    () =>
      SEPARATED_ATLASES_6.map((a) => ({
        id: `qo:${a.id}`,
        label: `${a.code} — ${a.title} (${a.htmlFile})`,
        detail: `${a.packagesCovered.join(', ')} · ${a.headlineMetrics}`,
        meta: a.pagesRoute,
        icon: a.icon,
        tone: 'accent',
        category: 'Separated Atlas',
        onSelect: () => {
          setSelectedId(a.id);
          setActiveTab('suite');
        },
      })),
    []
  );

  return (
    <AtlasWorkbenchShell
      atlasId="v0.12.0-rc1 · Suite Hub"
      atlasTitle="GUI3 v0.12.0-rc1 — Separated Multi-Atlas Release Candidate Hub (1.150.0 Core)"
      atlasIcon="layers-active"
      packageBadge="6 Separated Atlases · 23 @gui3/* Packages · 727 Containers"
      commandCenterPlaceholder="Search 6 separated Atlas-01..06 builds, 23 @gui3/* packages, Pages routes, themes (Ctrl+K)…"
      activityItems={[
        { id: 'suite', icon: 'layers-active', title: '6 Separated Domain Atlases', badge: 6 },
        { id: 'layout', icon: 'folder-library', title: 'v0.12.0-rc1 Release Directory Layout' },
        { id: 'coverage', icon: 'verified-filled', title: '23-Package & 727-Container Audit', badge: 23 },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as typeof activeTab)}
      sidebarTitle="V0.12.0-RC1 ATLAS SUITE"
      treeFilterPlaceholder="Filter 6 separated Atlases…"
      treeGroups={treeGroups}
      selectedTreeItemId={selectedId}
      onSelectTreeItem={(id) => {
        if (id.startsWith('tab:')) {
          setActiveTab(id.slice(4) as typeof activeTab);
        } else {
          setSelectedId(id);
          setActiveTab('suite');
        }
      }}
      editorTabs={[
        { id: 'suite', label: '6 Separated Domain Atlases', icon: 'layers-active', badge: 6 },
        { id: 'layout', label: 'v0.12.0-rc1 Directory & Build Map', icon: 'folder-library' },
        { id: 'coverage', label: '23/23 Packages Coverage Ledger', icon: 'verified-filled', badge: '100%' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as typeof activeTab)}
      breadcrumbs={[
        'proof-of-concepts-tracks',
        '04-v0.12.0-rc1-modular-atlas-suite',
        activeAtlas.code,
        activeAtlas.htmlFile,
      ]}
      quickOpenItems={quickOpenItems}
      quickOpenPills={[
        { label: 'Atlas-01 Icons', prefix: 'Atlas-01' },
        { label: 'Atlas-02 Table', prefix: 'Atlas-02' },
        { label: 'Atlas-03 727 UIC', prefix: 'Atlas-03' },
        { label: 'Atlas-04/05/06', prefix: 'Atlas-0' },
      ]}
      statusLeftItems={[
        {
          icon: 'verified-filled',
          text: '6 Separated Sub-1MiB Zero-CDN Atlases Built & Verified',
          onClick: () => setActiveTab('suite'),
        },
      ]}
      law009Summary={[
        'Federated Multi-Atlas Architecture: 6 separated Domain Atlases (Atlas-01..Atlas-06) + Suite Index.',
        'Shared @gui3/atlas-framework v0.12.0 (VS Code 1.150.0 Core): 8 official themes, capture-phase Ctrl+K, 8px/10px scrollbars, collapsible tree.',
        'Covers 23/23 @gui3/* packages, 727/727 UIC-* containers, 1,300/1,300 custom-icons.woff2 glyphs, and 0 external CDN calls.',
      ]}
      bottomTabs={[
        {
          id: 'rc1-routes',
          label: 'GITHUB PAGES & RELEASE CANDIDATE DEPLOYMENT ROUTES (7 ARTIFACTS)',
          render: () => (
            <div className="monaco-monospace" style={{ fontSize: 11, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              {SEPARATED_ATLASES_6.map((a) => (
                <span key={a.id}>
                  <Icon name="pass-filled" size={12} tone="success" /> <strong>{a.code}</strong> → <code>dist/{a.htmlFile}</code> (<code>{a.pagesRoute}</code>)
                </span>
              ))}
            </div>
          ),
        },
      ]}
      inspectorTitle="ATLAS MANIFEST"
      renderInspector={(notify) => (
        <>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Icon name={activeAtlas.icon} tone="accent" />
              <strong>{activeAtlas.code} · {activeAtlas.title}</strong>
            </div>
            <div style={{ fontSize: 11.5, opacity: 0.8, marginTop: 4 }}>
              {activeAtlas.headlineMetrics}
            </div>
          </div>
          <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: '78px 1fr', rowGap: 5, fontSize: 11.5 }}>
            <dt style={{ opacity: 0.7 }}>Standalone</dt>
            <dd className="monaco-monospace" style={{ margin: 0, wordBreak: 'break-all' }}>
              dist/{activeAtlas.htmlFile}
            </dd>
            <dt style={{ opacity: 0.7 }}>Pages URL</dt>
            <dd className="monaco-monospace" style={{ margin: 0 }}>{activeAtlas.pagesRoute}</dd>
            <dt style={{ opacity: 0.7 }}>Source Dir</dt>
            <dd className="monaco-monospace" style={{ margin: 0, wordBreak: 'break-all' }}>
              {activeAtlas.repoSourceDir}
            </dd>
          </dl>
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, marginBottom: 4 }}>
              Packages Integrated ({activeAtlas.packagesCovered.length})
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
            style={{ border: '1px solid rgba(128,128,128,0.3)', padding: '5px 8px', fontSize: 11.5 }}
            onClick={() => {
              copyTextSafe(`dist/${activeAtlas.htmlFile}`);
              notify(`Copied dist/${activeAtlas.htmlFile}`);
            }}
          >
            <Icon name="copy" size={13} />
            <span>Copy Artifact Path</span>
          </button>
        </>
      )}
      renderTabContent={(tabId) => {
        if (tabId === 'layout') {
          const treeAscii = `proof-of-concepts-tracks/04-v0.12.0-rc1-modular-atlas-suite/\n├── README.md\n├── SHA256SUMS.txt\n├── v0.12.0-rc1-modular-atlases.plan.json\n├── v0.12.0-solo-prompt.md\n├── packages/\n│   └── gui3-atlas-framework-core/              # Shared VS Code 1.150.0 Shell, 8 Themes, 36 Sizes, Ctrl+K, WOFF2\n├── atlases/\n│   ├── atlas-01-icons-and-product-icons/       # @gui3/icons (1,300) + @gui3/product-icons (75 cols, 10 fixtures)\n│   ├── atlas-02-table-and-csr-regmap/          # @gui3/table (1,024 CSR rows, [31:0] bitfields, 40px 0px-reflow)\n│   ├── atlas-03-ui-containers-727-and-workbench/ # @gui3/containers (727 UIC-*) + @gui3/workbench (29 N07 shells)\n│   ├── atlas-04-primitives-and-forms/          # @gui3/primitives (37 exp) + @gui3/forms (N09) + @gui3/ux-core\n│   ├── atlas-05-charts-and-telemetry/          # @gui3/charts (6 families, 50k LTTB) + @gui3/echarts-offline-bridge\n│   └── atlas-06-tree-patterns-graph-governance/# @gui3/tree (10k) + @gui3/patterns (8) + @gui3/graph (23 DAG) + Gov\n└── dist/\n    ├── index.html                              # Suite Hub Portal\n    ├── Atlas-01-Icons-and-Product-Icons.html\n    ├── Atlas-02-Table-and-CSR-RegMap.html\n    ├── Atlas-03-UI-Containers-727-and-Workbench.html\n    ├── Atlas-04-Primitives-and-Forms.html\n    ├── Atlas-05-Charts-and-Telemetry.html\n    └── Atlas-06-Tree-Patterns-Graph-and-Governance.html`;
          return (
            <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>
                <Icon name="folder-library" tone="accent" /> Release Candidate Directory Packing (`04-v0.12.0-rc1-modular-atlas-suite`)
              </div>
              <pre
                className="monaco-monospace"
                style={{
                  margin: 0,
                  padding: 12,
                  borderRadius: 6,
                  border: '1px solid rgba(128,128,128,0.25)',
                  fontSize: 11.5,
                  lineHeight: 1.5,
                  overflowX: 'auto',
                }}
              >
                {treeAscii}
              </pre>
            </div>
          );
        }

        if (tabId === 'coverage') {
          return (
            <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>
                <Icon name="verified-filled" tone="success" /> 100% Partition of All 23 `@gui3/*` Packages Across Separated Atlases
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(128,128,128,0.28)', textAlign: 'left' }}>
                    <th style={{ padding: '7px 8px' }}>Atlas Build</th>
                    <th style={{ padding: '7px 8px' }}>Pages Route</th>
                    <th style={{ padding: '7px 8px' }}>Owned @gui3/* Packages</th>
                    <th style={{ padding: '7px 8px' }}>Integrated Elements</th>
                  </tr>
                </thead>
                <tbody>
                  {SEPARATED_ATLASES_6.map((a) => (
                    <tr key={a.id} style={{ borderBottom: '1px solid rgba(128,128,128,0.14)' }}>
                      <td className="monaco-monospace" style={{ padding: '7px 8px', fontWeight: 700 }}>
                        {a.htmlFile}
                      </td>
                      <td className="monaco-monospace" style={{ padding: '7px 8px' }}>{a.pagesRoute}</td>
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
                background: 'color-mix(in srgb, var(--vscode-sideBar-background) 70%, var(--vscode-editor-background))',
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 14 }}>
                <Icon name="layers-active" tone="accent" /> GUI3 v0.12.0-rc1 Separated Multi-Atlas Suite — 6 Independent Domain Showcases on VS Code 1.150.0 Core
              </div>
              <div style={{ fontSize: 12, opacity: 0.8, marginTop: 3 }}>
                Instead of crowding 23 packages into one file, each domain below compiles to its own self-contained, sub-1 MiB, zero-CDN HTML &amp; React+Vite app inside <code>dist/Atlas-01..06.html</code> sharing the identical 1.150.0 frame, scrollbars, collapsible tree, and capture-phase <code>Ctrl+K</code> Quick Open.
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 12 }}>
              {SEPARATED_ATLASES_6.map((a) => {
                const selected = a.id === activeAtlas.id;
                return (
                  <section
                    key={a.id}
                    onClick={() => setSelectedId(a.id)}
                    style={{
                      padding: 12,
                      borderRadius: 8,
                      border: selected
                        ? '1px solid var(--vscode-focusBorder, #0078d4)'
                        : '1px solid rgba(128,128,128,0.24)',
                      background: selected ? 'rgba(0,120,212,0.1)' : 'transparent',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 7,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 13 }}>
                        <Icon name={a.icon} size={16} tone="accent" />
                        <span>{a.code} · {a.title}</span>
                      </div>
                      <code className="monaco-monospace" style={{ fontSize: 10.5, opacity: 0.78 }}>
                        {a.pagesRoute}
                      </code>
                    </div>
                    <div className="monaco-monospace" style={{ fontSize: 11, color: 'var(--gui3-link-fg)' }}>
                      dist/{a.htmlFile}
                    </div>
                    <div style={{ fontSize: 11.5, fontWeight: 600 }}>{a.headlineMetrics}</div>
                    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 11.5, opacity: 0.82, display: 'flex', flexDirection: 'column', gap: 3 }}>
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
                  </section>
                );
              })}
            </div>
          </div>
        );
      }}
    />
  );
}
