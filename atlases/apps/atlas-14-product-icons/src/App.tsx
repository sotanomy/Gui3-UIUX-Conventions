import React, { useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe, Icon } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

interface ChromeSlotSpec {
  readonly slotId: string;
  readonly region: 'Activity Bar' | 'Titlebar & Command Center' | 'Explorer & Tree' | 'Editor & Status Bar';
  readonly defaultGlyph: string;
  readonly altGlyphs: readonly string[];
  readonly sizePx: number;
}

const SLOTS: readonly ChromeSlotSpec[] = [
  { slotId: 'workbench-view-explorer', region: 'Activity Bar', defaultGlyph: 'files', altGlyphs: ['files', 'folder-library', 'layers'], sizePx: 24 },
  { slotId: 'workbench-view-search', region: 'Activity Bar', defaultGlyph: 'search', altGlyphs: ['search', 'filter', 'compass'], sizePx: 24 },
  { slotId: 'workbench-view-scm', region: 'Activity Bar', defaultGlyph: 'source-control', altGlyphs: ['source-control', 'git-merge', 'git-pull-request'], sizePx: 24 },
  { slotId: 'workbench-view-debug', region: 'Activity Bar', defaultGlyph: 'debug-alt', altGlyphs: ['debug-alt', 'bug', 'pulse'], sizePx: 24 },
  { slotId: 'workbench-view-extensions', region: 'Activity Bar', defaultGlyph: 'extensions', altGlyphs: ['extensions', 'package', 'tools'], sizePx: 24 },
  { slotId: 'titlebar-command-search', region: 'Titlebar & Command Center', defaultGlyph: 'search', altGlyphs: ['search', 'sparkle', 'terminal'], sizePx: 14 },
  { slotId: 'titlebar-layout-sidebar-left', region: 'Titlebar & Command Center', defaultGlyph: 'layout-sidebar-left', altGlyphs: ['layout-sidebar-left', 'split-horizontal', 'window'], sizePx: 16 },
  { slotId: 'titlebar-layout-panel', region: 'Titlebar & Command Center', defaultGlyph: 'layout-panel', altGlyphs: ['layout-panel', 'terminal', 'output'], sizePx: 16 },
  { slotId: 'tree-item-expanded', region: 'Explorer & Tree', defaultGlyph: 'chevron-down', altGlyphs: ['chevron-down', 'triangle-down', 'arrow-small-down'], sizePx: 12 },
  { slotId: 'tree-folder-open', region: 'Explorer & Tree', defaultGlyph: 'folder-opened', altGlyphs: ['folder-opened', 'folder', 'file-submodule'], sizePx: 16 },
  { slotId: 'editor-split-horizontal', region: 'Editor & Status Bar', defaultGlyph: 'split-horizontal', altGlyphs: ['split-horizontal', 'open-preview', 'multiple-windows'], sizePx: 16 },
  { slotId: 'statusbar-remote-host', region: 'Editor & Status Bar', defaultGlyph: 'remote', altGlyphs: ['remote', 'vm-connect', 'plug'], sizePx: 14 },
];

export default function App() {
  const [selectedSlotId, setSelectedSlotId] = useState<string>(SLOTS[0].slotId);
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<'mapper' | 'json'>('mapper');

  const selected = SLOTS.find((s) => s.slotId === selectedSlotId) ?? SLOTS[0];
  const regions = ['Activity Bar', 'Titlebar & Command Center', 'Explorer & Tree', 'Editor & Status Bar'] as const;

  const treeGroups: AtlasTreeGroup[] = regions.map((reg) => {
    const items = SLOTS.filter((s) => s.region === reg);
    return {
      id: reg,
      label: reg,
      badge: String(items.length),
      items: items.map((s) => ({
        id: s.slotId,
        label: s.slotId,
        icon: overrides[s.slotId] ?? s.defaultGlyph,
        badge: `${s.sizePx}px`,
      })),
    };
  });

  const themeManifest = {
    schema: 'gui3/product-icon-theme/v6.6.0',
    fontAuthority: '@gui3/icons/fonts/custom-icons.woff2',
    iconDefinitions: Object.fromEntries(
      SLOTS.map((s) => [s.slotId, { glyph: overrides[s.slotId] ?? s.defaultGlyph, opticalSizePx: s.sizePx }])
    ),
  };

  const quickOpenItems: AtlasQuickOpenItem[] = SLOTS.map((s) => ({
    id: s.slotId,
    label: `Product Icon Slot: ${s.slotId}`,
    detail: `${s.region} · ${s.sizePx}px`,
    icon: overrides[s.slotId] ?? s.defaultGlyph,
    onSelect: () => {
      setSelectedSlotId(s.slotId);
      setActiveTab('mapper');
    },
  }));

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-14"
      atlasTitle="Atlas-Gui3-Product-Icons · @gui3/product-icons@6.6.0 Chrome Slot Mapper"
      atlasIcon="paintcan"
      packageBadge="@gui3/product-icons@6.6.0"
      commandCenterPlaceholder="Atlas-Gui3-Product-Icons — @gui3/product-icons@6.6.0 (1.150.0 Chrome Slots)"
      activityItems={[
        { id: 'mapper', label: '1.150.0 Chrome Slot Mapper', icon: 'paintcan', badge: String(SLOTS.length) },
        { id: 'json', label: 'Product Icon Theme JSON', icon: 'json' },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as 'mapper' | 'json')}
      sidebarTitle="PRODUCT ICON SLOTS"
      treeFilterPlaceholder="Filter chrome icon slots..."
      treeGroups={treeGroups}
      selectedTreeItemId={selected.slotId}
      onSelectTreeItem={setSelectedSlotId}
      editorTabs={[
        { id: 'mapper', label: 'Chrome Slot Remapper', icon: 'paintcan', badge: String(SLOTS.length) },
        { id: 'json', label: 'product-icon-theme.json', icon: 'json' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as 'mapper' | 'json')}
      breadcrumbs={['packages', 'gui3-product-icons', selected.region, selected.slotId]}
      renderTabContent={(tabId) => {
        if (tabId === 'json') {
          return (
            <pre className="monaco-monospace" style={{ fontSize: 11.5, padding: 12, borderRadius: 6, background: 'var(--gui3-wb-sideBar-background)', overflow: 'auto' }}>
              {JSON.stringify(themeManifest, null, 2)}
            </pre>
          );
        }
        return (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
            {SLOTS.map((s) => {
              const cur = overrides[s.slotId] ?? s.defaultGlyph;
              const isSel = s.slotId === selected.slotId;
              return (
                <div
                  key={s.slotId}
                  onClick={() => setSelectedSlotId(s.slotId)}
                  style={{
                    padding: 12,
                    borderRadius: 6,
                    cursor: 'pointer',
                    border: isSel ? '1px solid var(--gui3-wb-focusBorder)' : '1px solid var(--gui3-wb-surface-border)',
                    background: 'var(--gui3-wb-sideBar-background)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 12 }}>
                      <Icon name={cur} size={s.sizePx} />
                      <span>{s.slotId}</span>
                    </span>
                    <span className="monaco-monospace" style={{ fontSize: 10.5, opacity: 0.75 }}>{s.sizePx}px</span>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {s.altGlyphs.map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOverrides((p) => ({ ...p, [s.slotId]: g }));
                        }}
                        style={{
                          height: 26,
                          padding: '0 8px',
                          borderRadius: 4,
                          border: '1px solid var(--gui3-wb-surface-border)',
                          background: cur === g ? '#0078d4' : 'transparent',
                          color: cur === g ? '#fff' : 'inherit',
                          fontSize: 11,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          cursor: 'pointer',
                        }}
                      >
                        <Icon name={g} size={13} />
                        <span>{g}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        );
      }}
      inspectorTitle="Product Icon Slot"
      renderInspector={(notify) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontWeight: 700 }}>{selected.slotId}</div>
          <div className="monaco-monospace" style={{ fontSize: 11, padding: 8, borderRadius: 4, background: 'var(--gui3-wb-input-background)' }}>
            <div>Region: {selected.region}</div>
            <div>Active Glyph: {overrides[selected.slotId] ?? selected.defaultGlyph}</div>
            <div>Optical Slot: {selected.sizePx}px (1200 UPM)</div>
          </div>
          <button
            type="button"
            onClick={() => {
              copyTextSafe(JSON.stringify(themeManifest, null, 2));
              notify('Copied Product Icon Theme JSON');
            }}
            style={{ height: 28, borderRadius: 4, border: 0, background: '#0078d4', color: '#fff', fontSize: 12, cursor: 'pointer' }}
          >
            Copy Product Icon Theme JSON
          </button>
        </div>
      )}
      law009Summary={['[GUI3-LAW-003] @gui3/product-icons maps workbench chrome slots exclusively to @gui3/icons custom-icons.woff2 without duplicating font binaries.']}
      bottomTabs={[{ id: 'pi-info', label: 'CHROME SLOT SUMMARY', render: () => <div className="monaco-monospace" style={{ fontSize: 11.5 }}>{SLOTS.length} Chrome Slots · Active Overrides: {Object.keys(overrides).length}</div> }]}
      quickOpenItems={quickOpenItems}
    />
  );
}
