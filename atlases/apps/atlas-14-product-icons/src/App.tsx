import React, { useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import {
  Button,
  Fact,
  Field,
  Icon,
  IconButton,
  Page,
  Readout,
  Search,
  Section,
  Segmented,
  Sep,
  Toolbar,
} from '../../../../packages/gui3-atlas-framework/core/inside-page';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

type Region = 'Activity Bar' | 'Title bar and Command Center' | 'Explorer and tree' | 'Editor and Status Bar';

interface ChromeSlotSpec {
  readonly slotId: string;
  readonly region: Region;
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
  { slotId: 'titlebar-command-search', region: 'Title bar and Command Center', defaultGlyph: 'search', altGlyphs: ['search', 'sparkle', 'terminal'], sizePx: 14 },
  { slotId: 'titlebar-layout-sidebar-left', region: 'Title bar and Command Center', defaultGlyph: 'layout-sidebar-left', altGlyphs: ['layout-sidebar-left', 'split-horizontal', 'window'], sizePx: 16 },
  { slotId: 'titlebar-layout-panel', region: 'Title bar and Command Center', defaultGlyph: 'layout-panel', altGlyphs: ['layout-panel', 'terminal', 'output'], sizePx: 16 },
  { slotId: 'tree-item-expanded', region: 'Explorer and tree', defaultGlyph: 'chevron-down', altGlyphs: ['chevron-down', 'triangle-down', 'arrow-small-down'], sizePx: 12 },
  { slotId: 'tree-folder-open', region: 'Explorer and tree', defaultGlyph: 'folder-opened', altGlyphs: ['folder-opened', 'folder', 'file-submodule'], sizePx: 16 },
  { slotId: 'editor-split-horizontal', region: 'Editor and Status Bar', defaultGlyph: 'split-horizontal', altGlyphs: ['split-horizontal', 'open-preview', 'multiple-windows'], sizePx: 16 },
  { slotId: 'statusbar-remote-host', region: 'Editor and Status Bar', defaultGlyph: 'remote', altGlyphs: ['remote', 'vm-connect', 'plug'], sizePx: 14 },
];

const REGIONS: readonly Region[] = ['Activity Bar', 'Title bar and Command Center', 'Explorer and tree', 'Editor and Status Bar'];

type Tab = 'mapper' | 'json';

export default function App() {
  const [selectedSlotId, setSelectedSlotId] = useState<string>(SLOTS[0].slotId);
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<Tab>('mapper');
  const [filter, setFilter] = useState('');

  const selected = SLOTS.find((s) => s.slotId === selectedSlotId) ?? SLOTS[0];
  const glyphOf = (s: ChromeSlotSpec) => overrides[s.slotId] ?? s.defaultGlyph;
  const setGlyph = (s: ChromeSlotSpec, g: string) =>
    setOverrides((p) => {
      const next = { ...p };
      if (g === s.defaultGlyph) delete next[s.slotId];
      else next[s.slotId] = g;
      return next;
    });
  const overrideCount = Object.keys(overrides).length;

  const treeGroups: AtlasTreeGroup[] = REGIONS.map((reg) => {
    const items = SLOTS.filter((s) => s.region === reg);
    return {
      id: reg,
      label: reg,
      badge: items.length,
      items: items.map((s) => ({ id: s.slotId, label: s.slotId, icon: glyphOf(s), badge: s.sizePx })),
    };
  });

  const themeManifest = {
    schema: 'gui3/product-icon-theme',
    fontAuthority: '@gui3/icons/fonts/custom-icons.woff2',
    iconDefinitions: Object.fromEntries(SLOTS.map((s) => [s.slotId, { glyph: glyphOf(s), opticalSizePx: s.sizePx }])),
  };
  const themeJson = JSON.stringify(themeManifest, null, 2);

  const openSlot = (id: string) => {
    setSelectedSlotId(id);
    setActiveTab('mapper');
  };

  const quickOpenItems: AtlasQuickOpenItem[] = SLOTS.map((s) => ({
    id: s.slotId,
    label: s.slotId,
    detail: `${s.region}, ${s.sizePx} px`,
    icon: glyphOf(s),
    onSelect: () => openSlot(s.slotId),
  }));

  const q = filter.trim().toLowerCase();
  const shown = SLOTS.filter((s) => !q || s.slotId.includes(q) || s.region.toLowerCase().includes(q) || glyphOf(s).includes(q));

  const glyphChoice = (s: ChromeSlotSpec) => (
    <Segmented
      label={`Glyph for ${s.slotId}`}
      value={glyphOf(s)}
      options={s.altGlyphs.map((g) => ({ value: g, label: g, icon: g }))}
      onChange={(g) => {
        setSelectedSlotId(s.slotId);
        setGlyph(s, g);
      }}
      iconOnly
    />
  );

  const mapperPage = (
    <Page label="Chrome slots">
      <Toolbar label="Slot actions" trailing={<span className="ip-small ip-muted">{overrideCount ? `${overrideCount} remapped` : 'Defaults'}</span>}>
        <Search label="Filter slots" value={filter} onChange={setFilter} />
        <Sep />
        <IconButton icon="discard" label="Restore all default glyphs" disabled={!overrideCount} onClick={() => setOverrides({})} />
        <IconButton icon="copy" label="Copy theme JSON" onClick={() => copyTextSafe(themeJson)} />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label="Chrome slots">
          <colgroup>
            <col style={{ width: '6%' }} />
            <col style={{ width: '32%' }} />
            <col style={{ width: '26%' }} />
            <col style={{ width: '10%' }} />
            <col style={{ width: '26%' }} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">
                <span className="ip-sr">Preview</span>
              </th>
              <th scope="col">Slot</th>
              <th scope="col">Region</th>
              <th scope="col" className="ip-num">
                Size
              </th>
              <th scope="col">Glyph</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((s) => (
              <tr key={s.slotId} aria-selected={s.slotId === selected.slotId} onClick={() => setSelectedSlotId(s.slotId)}>
                <td>
                  {/* The preview draws each glyph at the slot's own optical size. */}
                  <Icon name={glyphOf(s)} size={s.sizePx} />
                </td>
                <td className="ip-mono">
                  {s.slotId}
                  {overrides[s.slotId] && <span className="ip-unit">remapped</span>}
                </td>
                <td>{s.region}</td>
                <td className="ip-num">
                  {s.sizePx}
                  <span className="ip-unit">px</span>
                </td>
                <td>{glyphChoice(s)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!shown.length && <div className="ip-empty">No slot matches the filter.</div>}
      </div>
      <Readout
        label="Slot readout"
        items={[
          ['Slots', `${shown.length} of ${SLOTS.length}`],
          ['Remapped', overrideCount],
          ['Selected', selected.slotId],
          ['Glyph', glyphOf(selected)],
        ]}
      />
    </Page>
  );

  const jsonPage = (
    <Page label="Product icon theme JSON">
      <Toolbar label="Theme JSON actions">
        <IconButton icon="copy" label="Copy theme JSON" onClick={() => copyTextSafe(themeJson)} />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <pre className="ip-code ip-pad" style={{ margin: 0, userSelect: 'text' }}>
          {themeJson}
        </pre>
      </div>
      <Readout label="Theme JSON readout" items={[['Definitions', SLOTS.length], ['Remapped', overrideCount], ['Lines', themeJson.split('\n').length]]} />
    </Page>
  );

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-14"
      atlasIcon="paintcan"
      commandCenterPlaceholder="Search chrome icon slots"
      activityItems={[
        { id: 'mapper', title: 'Chrome slots', railLabel: 'Slots', icon: 'paintcan', badge: SLOTS.length },
        { id: 'json', title: 'Theme JSON', railLabel: 'JSON', icon: 'json' },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as Tab)}
      sidebarTitle="Product icon slots"
      treeFilterPlaceholder="Filter slots"
      treeGroups={treeGroups}
      selectedTreeItemId={selected.slotId}
      onSelectTreeItem={openSlot}
      editorTabs={[
        { id: 'mapper', label: 'Chrome slots', icon: 'paintcan', badge: overrideCount || undefined },
        { id: 'json', label: 'product-icon-theme.json', icon: 'json' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as Tab)}
      breadcrumbs={['product-icons', selected.region, selected.slotId]}
      fillEditor
      renderTabContent={(tabId) => (tabId === 'json' ? jsonPage : mapperPage)}
      inspectorTitle="Slot"
      renderInspector={(notify) => (
        <>
          <Section title={selected.slotId}>
            <Fact label="Region" value={selected.region} />
            <Fact label="Optical size" value={selected.sizePx} unit="px" />
            <Fact label="Default" value={selected.defaultGlyph} />
            <Field label="Glyph">{() => glyphChoice(selected)}</Field>
            <Fact label="Preview" value={<Icon name={glyphOf(selected)} size={selected.sizePx} />} />
          </Section>
          <span className="ip-row">
            <Button disabled={!overrides[selected.slotId]} onClick={() => setGlyph(selected, selected.defaultGlyph)}>
              Restore default
            </Button>
            <Button
              onClick={() => {
                copyTextSafe(themeJson);
                notify('Copied the product icon theme JSON');
              }}
            >
              Copy JSON
            </Button>
          </span>
        </>
      )}
      law009Summary={['Product icons map workbench chrome slots to glyphs of the single @gui3/icons font, without copying font files.']}
      bottomTabs={[
        {
          id: 'pi-info',
          label: 'Slot summary',
          render: () => (
            <ul className="ip-list ip-mono" aria-label="Remapped slots">
              {overrideCount ? (
                Object.entries(overrides).map(([slot, glyph]) => (
                  <li key={slot}>
                    {slot} = {glyph}
                  </li>
                ))
              ) : (
                <li className="ip-muted">All {SLOTS.length} slots use their default glyph.</li>
              )}
            </ul>
          ),
        },
      ]}
      quickOpenItems={quickOpenItems}
    />
  );
}
