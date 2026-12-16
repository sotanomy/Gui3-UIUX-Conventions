import React, { useMemo, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import {
  GUI3_ATLAS_CATALOG,
  GUI3_SUITE_VERSION,
  GUI3_V0130_ATLAS_ROUTES,
  readBootParams,
  resolveAtlasHref,
} from '../../../../packages/gui3-atlas-framework/core/atlasNavigation';
import { copyTextSafe } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import { Button, Fact, IconButton, Page, Readout, Search, Sep, Toolbar } from '../../../../packages/gui3-atlas-framework/core/inside-page';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

type Tab = 'directory' | 'layout';

// The directory lists every other atlas; it does not list itself.
const ATLASES = GUI3_ATLAS_CATALOG.filter((a) => a.id !== 'atlas-00');
const PACKAGE_COUNT = new Set(ATLASES.map((a) => a.package)).size;
const routeOf = (id: string) => GUI3_V0130_ATLAS_ROUTES.find((r) => r.id === id);

const REPO_LAYOUT: readonly [string, string][] = [
  ['atlases/', 'Atlas apps (atlases/apps) and their built single-file bundles (atlases/dist)'],
  ['packages/', 'The @gui3/* packages, including the atlas framework'],
  ['catalogs/', 'UI container catalogs'],
  ['tools/', 'Build, Pages, governance and workflow scripts'],
  ['tests/', 'Functional, browser QA and tooling tests'],
  ['docs/', 'Standards, specs and screenshots'],
  ['config/', 'Package catalog and release manifest'],
  ['plans/', 'Execution plans'],
  ['receipts/', 'QA and release receipts'],
  ['archive/', 'Retired material kept for reference'],
];

export default function App() {
  const boot = useMemo(() => readBootParams('dark-2026'), []);
  const [activeTab, setActiveTab] = useState<Tab>('directory');
  const [selectedId, setSelectedId] = useState<string>(ATLASES[0].id);
  const [filter, setFilter] = useState('');

  const selected = ATLASES.find((a) => a.id === selectedId) ?? ATLASES[0];
  const selectedRoute = routeOf(selected.id);
  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return ATLASES;
    return ATLASES.filter((a) =>
      [a.number, a.name, a.package, a.version, a.file, a.slug, a.summary].some((v) => v.toLowerCase().includes(q))
    );
  }, [filter]);

  const select = (id: string) => {
    setSelectedId(id);
    setActiveTab('directory');
  };

  const treeGroups: AtlasTreeGroup[] = [
    {
      id: 'atlases',
      label: 'Atlases',
      badge: ATLASES.length,
      items: ATLASES.map((a) => ({ id: a.id, label: `${a.number} ${a.name}`, icon: a.icon, badge: a.version })),
    },
  ];

  const quickOpenItems: AtlasQuickOpenItem[] = ATLASES.map((a) => ({
    id: a.id,
    label: `${a.number} ${a.name}`,
    detail: `${a.package} ${a.version}`,
    icon: a.icon,
    onSelect: () => select(a.id),
  }));

  const directoryPage = (
    <Page label="Atlases">
      <Toolbar
        label="Atlas list actions"
        trailing={<span className="ip-small ip-muted">Suite {GUI3_SUITE_VERSION}</span>}
      >
        <Search label="Search atlases" value={filter} onChange={setFilter} />
        <Sep />
        <IconButton
          icon="copy"
          label="Copy the selected route"
          onClick={() => copyTextSafe(selectedRoute?.pagesRoute ?? selected.file)}
        />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label="Atlases">
          <colgroup>
            <col style={{ width: '6ch' }} />
            <col style={{ width: '24%' }} />
            <col style={{ width: '24%' }} />
            <col style={{ width: '10ch' }} />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className="ip-num">No.</th>
              <th scope="col">Name</th>
              <th scope="col">Package</th>
              <th scope="col" className="ip-num">Version</th>
              <th scope="col">File</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((a) => (
              <tr key={a.id} aria-selected={a.id === selected.id} onClick={() => setSelectedId(a.id)} title={a.summary}>
                <td className="ip-num">{a.number}</td>
                <td>{a.name}</td>
                <td className="ip-mono">{a.package}</td>
                <td className="ip-num">{a.version}</td>
                <td className="ip-mono">
                  <a href={resolveAtlasHref(a.id, boot.themeId)}>{a.file}</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="ip-empty">No atlas matches. Clear the search to see all {ATLASES.length}.</div>}
      </div>
      <Readout
        label="Atlas list readout"
        items={[
          ['Shown', filtered.length],
          ['Atlases', ATLASES.length],
          ['Packages', PACKAGE_COUNT],
          ['Selected', `${selected.number} ${selected.name}`],
        ]}
      />
    </Page>
  );

  const layoutPage = (
    <Page label="Repository layout">
      <Toolbar label="Repository layout actions">
        <IconButton icon="copy" label="Copy the folder list" onClick={() => copyTextSafe(REPO_LAYOUT.map(([d]) => d).join('\n'))} />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label="Repository layout">
          <colgroup>
            <col style={{ width: '14ch' }} />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Folder</th>
              <th scope="col">Holds</th>
            </tr>
          </thead>
          <tbody>
            {REPO_LAYOUT.map(([d, desc]) => (
              <tr key={d}>
                <td className="ip-mono">{d}</td>
                <td title={desc}>{desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout label="Repository layout readout" items={[['Folders', REPO_LAYOUT.length]]} />
    </Page>
  );

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-00"
      atlasIcon="layers-active"
      commandCenterPlaceholder="Search atlases"
      activityItems={[
        { id: 'directory', title: 'Atlases', icon: 'layers-active', badge: ATLASES.length },
        { id: 'layout', title: 'Repository layout', railLabel: 'Layout', icon: 'folder-library' },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as Tab)}
      sidebarTitle="Atlases"
      treeFilterPlaceholder="Filter atlases"
      treeGroups={treeGroups}
      selectedTreeItemId={selected.id}
      onSelectTreeItem={select}
      editorTabs={[
        { id: 'directory', label: 'Atlases', icon: 'layers-active', badge: filtered.length },
        { id: 'layout', label: 'Repository layout', icon: 'folder-library' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as Tab)}
      breadcrumbs={['atlases', `${selected.number} ${selected.name}`]}
      fillEditor
      renderTabContent={(tabId) => (tabId === 'layout' ? layoutPage : directoryPage)}
      inspectorTitle="Atlas"
      renderInspector={(notify) => (
        <>
          <Fact label="Name" value={`${selected.number} ${selected.name}`} />
          <Fact label="Package" value={selected.package} />
          <Fact label="Version" value={selected.version} />
          <Fact label="File" value={selected.file} />
          <Fact label="Route" value={selectedRoute?.pagesRoute ?? '/'} />
          <span className="ip-small ip-muted">{selected.summary}</span>
          <span className="ip-row">
            <a href={resolveAtlasHref(selected.id, boot.themeId)}>Open</a>
            {selectedRoute && <a href={selectedRoute.liveUrl}>Open live page</a>}
          </span>
          <span className="ip-row">
            <Button
              onClick={() => {
                const route = selectedRoute?.pagesRoute ?? selected.file;
                copyTextSafe(route);
                notify(`Copied ${route}`);
              }}
            >
              Copy route
            </Button>
          </span>
        </>
      )}
      law009Summary={[`Suite directory: ${ATLASES.length} atlases over ${PACKAGE_COUNT} packages, read from the atlas catalog.`]}
      bottomTabs={[
        {
          id: 'routes',
          label: 'Routes',
          render: () => (
            <ul className="ip-list ip-mono" aria-label="Pages routes">
              {GUI3_V0130_ATLAS_ROUTES.map((r) => (
                <li key={r.id}>
                  <span className="ip-num">{r.code}</span>
                  <span className="ip-ellipsis">{r.pagesRoute}</span>
                </li>
              ))}
            </ul>
          ),
        },
      ]}
      quickOpenItems={quickOpenItems}
    />
  );
}
