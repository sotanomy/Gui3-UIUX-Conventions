import React, { useMemo, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { GUI3_V0130_ATLAS_ROUTES, readBootParams, resolveAtlasHref } from '../../../../packages/gui3-atlas-framework/core/atlasNavigation';
import { copyTextSafe, Icon } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

export default function App() {
  const boot = useMemo(() => readBootParams('dark-2026'), []);
  const childAtlases = useMemo(() => GUI3_V0130_ATLAS_ROUTES.filter((r) => r.id !== 'atlas-00'), []);
  const [selectedId, setSelectedId] = useState<string>('atlas-01');
  const [activeTab, setActiveTab] = useState<'directory' | 'layout10'>('directory');
  const [filter, setFilter] = useState('');

  const selected = childAtlases.find((a) => a.id === selectedId) ?? childAtlases[0];
  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return childAtlases;
    return childAtlases.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.shortLabel.toLowerCase().includes(q) ||
        a.pagesRoute.toLowerCase().includes(q) ||
        a.code.toLowerCase().includes(q)
    );
  }, [childAtlases, filter]);

  const treeGroups: AtlasTreeGroup[] = [
    {
      id: 'separated-14',
      label: '14 Separated Domain & Shell Atlases',
      badge: String(childAtlases.length),
      items: childAtlases.map((a) => ({
        id: a.id,
        label: `${a.code} · ${a.shortLabel.replace(/^[0-9b]+\\s+/, '')}`,
        icon: a.icon,
        badge: a.badge,
      })),
    },
  ];

  const quickOpenItems: AtlasQuickOpenItem[] = childAtlases.map((a) => ({
    id: a.id,
    label: `Inspect Card: ${a.code} — ${a.title}`,
    detail: a.pagesRoute,
    icon: a.icon,
    onSelect: () => {
      setSelectedId(a.id);
      setActiveTab('directory');
    },
  }));

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-00"
      atlasTitle="GUI3 v0.15.0 — Separated Multi-Atlas Suite Directory (15 Standalone 1.150.0 Demos)"
      atlasIcon="layers-active"
      packageBadge="15 Separated Atlases · 23 Pkgs"
      commandCenterPlaceholder="GUI3 v0.15.0 Suite Directory — Search 15 separated Atlases across all 23 @gui3/* packages"
      activityItems={[
        { id: 'directory', label: '15 Separated Atlases Directory', icon: 'layers-active', badge: '15' },
        { id: 'layout10', label: '10-Directory Monorepo Layout', icon: 'folder-library', badge: '10' },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as 'directory' | 'layout10')}
      sidebarTitle="15 SEPARATED ATLAS DEMOS"
      treeFilterPlaceholder="Filter 14 domain & shell Atlases..."
      treeGroups={treeGroups}
      selectedTreeItemId={selected.id}
      onSelectTreeItem={(id) => {
        setSelectedId(id);
        setActiveTab('directory');
      }}
      editorTabs={[
        { id: 'directory', label: '15 Separated Atlas Demos', icon: 'layers-active', badge: String(filtered.length) },
        { id: 'layout10', label: 'v0.14.0 10-Dir Repo Restructure', icon: 'folder-library', badge: '10' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as 'directory' | 'layout10')}
      breadcrumbs={['Gui3-UIUX-Conventions', 'v0.15.0', selected.code, selected.pagesRoute]}
      renderTabContent={(tabId) => {
        if (tabId === 'layout10') {
          const domains = [
            ['./atlases/', '15 separated Vite/React apps (./atlases/apps/*) & zero-CDN bundles (./atlases/dist/*.html)'],
            ['./packages/', '23 sovereign @gui3/* packages + Track 02 @gui3/atlas-framework/workbench-1150'],
            ['./catalogs/', 'Lowercase ./catalogs/uiux-containers/ (727 adopted UIC-* containers & 29/29 N07 shells)'],
            ['./tools/', 'Unified build, repository/restructure-v0140.mjs, pages, governance, rag & workflows'],
            ['./tests/', 'Functional (repository-layout.test.mjs), Playwright QA, multiagent & Python tooling suites'],
            ['./docs/', './docs/repository-layout.md, ./docs/specs/ & Retina screenshots'],
            ['./config/', 'Declarative ./config/package-catalog.json & ./config/release-manifest.json'],
            ['./plans/', 'Depth-1 github-multiagent-plugin execution plans'],
            ['./receipts/', 'Immutable two-engine QA & reproducible release receipts'],
            ['./archive/', 'Quarantined r1..r5 heritage & frozen alpha.3 compatibility tree'],
          ];
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>Clean 10-Directory Sovereign Monorepo Layout (`24` Legacy Dirs → `10` Domains)</div>
              {domains.map(([d, desc]) => (
                <div key={d} style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid var(--gui3-wb-surface-border)', display: 'flex', gap: 12 }}>
                  <code className="monaco-monospace" style={{ fontWeight: 700, minWidth: 120 }}>{d}</code>
                  <span style={{ fontSize: 12 }}>{desc}</span>
                </div>
              ))}
            </div>
          );
        }

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ padding: 12, borderRadius: 6, border: '1px solid var(--gui3-wb-surface-border)', background: 'var(--gui3-wb-sideBar-background)', display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>15 Separated Standalone Zero-CDN Atlases on VS Code 1.150.0 Workbench Base (Track 02)</div>
                <div style={{ fontSize: 12, opacity: 0.85, marginTop: 2 }}>
                  Every domain is an independent Vite + React + TypeScript app with a single <code>#gui3-workbench</code> root (zero merged monolith, zero top <code>&lt;nav&gt;</code> wrapper).
                </div>
              </div>
              <input
                type="search"
                aria-label="Filter 15 separated Atlases"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Filter 15 separated Atlases..."
                style={{ width: 240, height: 28, padding: '0 10px', borderRadius: 4, border: '1px solid var(--gui3-wb-surface-border)', background: 'var(--gui3-wb-input-background)', color: 'var(--gui3-wb-input-foreground)', fontSize: 12 }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 10 }}>
              {filtered.map((a) => {
                const active = a.id === selected.id;
                const href = resolveAtlasHref(a.id, boot.themeId);
                return (
                  <div
                    key={a.id}
                    onClick={() => setSelectedId(a.id)}
                    style={{
                      padding: 12,
                      borderRadius: 6,
                      cursor: 'pointer',
                      border: active ? '1px solid var(--gui3-wb-focusBorder)' : '1px solid var(--gui3-wb-surface-border)',
                      background: 'var(--gui3-wb-sideBar-background)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <strong style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Icon name={a.icon} size={15} />
                          <span>{a.code} · {a.shortLabel.replace(/^[0-9b]+\\s+/, '')}</span>
                        </strong>
                        <code className="monaco-monospace" style={{ fontSize: 10.5, opacity: 0.78 }}>{a.pagesRoute}</code>
                      </div>
                      <div style={{ fontSize: 12, opacity: 0.86, marginTop: 6 }}>{a.title}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <span className="monaco-monospace" style={{ fontSize: 10.5, padding: '2px 7px', borderRadius: 999, background: 'var(--gui3-wb-badge-background)', color: 'var(--gui3-wb-badge-foreground)' }}>
                        {a.badge}
                      </span>
                      <a
                        href={href}
                        style={{
                          height: 26,
                          padding: '0 10px',
                          borderRadius: 4,
                          background: '#0078d4',
                          color: '#ffffff',
                          textDecoration: 'none',
                          fontSize: 11.5,
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                        }}
                      >
                        <span>Launch {a.code}</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }}
      inspectorTitle="SEPARATED ATLAS INSPECTOR"
      renderInspector={(notify) => {
        const href = resolveAtlasHref(selected.id, boot.themeId);
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 13 }}>{selected.code} — {selected.shortLabel}</div>
            <div style={{ fontSize: 11.5 }}>{selected.title}</div>
            <div className="monaco-monospace" style={{ fontSize: 11, padding: 8, borderRadius: 4, background: 'var(--gui3-wb-input-background)' }}>
              <div>Route: {selected.pagesRoute}</div>
              <div>Bundle: ./atlases/dist/{selected.flatFile}</div>
              <div>Base: @gui3/atlas-framework/workbench-1150</div>
            </div>
            <a
              href={href}
              style={{ height: 28, borderRadius: 4, background: '#0078d4', color: '#fff', textDecoration: 'none', fontSize: 12, fontWeight: 600, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
            >
              Open {selected.code}
            </a>
            <button
              type="button"
              onClick={() => {
                copyTextSafe(selected.pagesRoute);
                notify(`Copied ${selected.pagesRoute}`);
              }}
              style={{ height: 28, borderRadius: 4, border: '1px solid var(--gui3-wb-surface-border)', background: 'transparent', color: 'inherit', fontSize: 12, cursor: 'pointer' }}
            >
              Copy Pages Route
            </button>
          </div>
        );
      }}
      law009Summary={[
        '[15 Separated Atlases] 1 Directory + 1 Pure Track 02 1.150.0 Base + 13 Dedicated Single-Domain Atlases covering all 23 @gui3/* packages.',
      ]}
      bottomTabs={[
        {
          id: 'routes-15',
          label: '15 SEPARATED GITHUB PAGES ROUTES',
          render: () => (
            <div className="monaco-monospace" style={{ fontSize: 11 }}>
              {GUI3_V0130_ATLAS_ROUTES.map((r) => r.pagesRoute).join(' · ')}
            </div>
          ),
        },
      ]}
      quickOpenItems={quickOpenItems}
    />
  );
}
