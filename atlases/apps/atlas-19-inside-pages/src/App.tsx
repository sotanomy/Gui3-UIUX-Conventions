import React, { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import type { AtlasEditorTab, AtlasQuickOpenItem } from '../../../../packages/gui3-atlas-framework/core/types';
import { ALL_PAGES, FAMILIES, type Family } from './catalog';
import { PAGE_CSS } from './styles';
import { DENSITIES, TOKEN_CSS, TOKEN_TABLE, tokenValue, type Density } from './tokens';
import { DensityContext, Icon, Segmented } from './ui';

const famId = (f: Family) => `fam-${f.id}`;

function FamilyNav(props: { family: Family; activePage: string; onOpen: (id: string) => void }) {
  const [focus, setFocus] = useState(props.family.pages[0].id);
  const prefix = useId();
  const pages = props.family.pages;
  const i = pages.findIndex((p) => p.id === focus);
  return (
    <nav className="ip-nav ip-tokens" data-gui3-density="dense" aria-label={`${props.family.title} pages`}>
      <div className="ip-nav-blurb">{props.family.blurb}</div>
      <ul
        className="ip-list ip-scroll"
        role="listbox"
        aria-label={`${props.family.title} pages`}
        tabIndex={0}
        aria-activedescendant={`${prefix}-${focus}`}
        onKeyDown={(e) => {
          let n = i;
          if (e.key === 'ArrowDown') n = Math.min(pages.length - 1, i + 1);
          else if (e.key === 'ArrowUp') n = Math.max(0, i - 1);
          else if (e.key === 'Home') n = 0;
          else if (e.key === 'End') n = pages.length - 1;
          else if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            props.onOpen(focus);
            return;
          } else return;
          e.preventDefault();
          setFocus(pages[n].id);
        }}
      >
        {pages.map((p) => (
          <li
            key={p.id}
            id={`${prefix}-${p.id}`}
            role="option"
            aria-selected={p.id === props.activePage}
            className={p.id === focus ? 'ip-active' : undefined}
            onClick={() => {
              setFocus(p.id);
              props.onOpen(p.id);
            }}
          >
            <Icon name={p.icon} />
            <span className="ip-grow ip-ellipsis">{p.label}</span>
          </li>
        ))}
      </ul>
    </nav>
  );
}

interface Measured {
  toolbar?: number;
  row?: number;
  control?: number;
  action?: number;
  readout?: number;
  inspector?: number;
}

function measurePage(): Measured {
  const page = document.querySelector<HTMLElement>('.ip-page');
  if (!page) return {};
  const h = (sel: string) => {
    const el = page.querySelector<HTMLElement>(sel);
    return el ? Math.round(el.getBoundingClientRect().height) : undefined;
  };
  const insp = page.querySelector<HTMLElement>('.ip-inspector, aside');
  return {
    toolbar: h('.ip-toolbar'),
    row: h('.ip-table tbody td, .ip-list > li, .ip-treerow'),
    control: h('.ip-input, .ip-select, .ip-btn'),
    action: h('.ip-ibtn'),
    readout: h('.ip-readout'),
    inspector: insp ? Math.round(insp.getBoundingClientRect().width) : undefined,
  };
}

function PageNotes(props: { pageId: string; density: Density; onDensity: (d: Density) => void }) {
  const page = ALL_PAGES.find((p) => p.id === props.pageId);
  const [m, setM] = useState<Measured>({});
  useEffect(() => {
    let raf = 0;
    const run = () => {
      raf = requestAnimationFrame(() => setM(measurePage()));
    };
    run();
    const t = window.setInterval(run, 1000);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(t);
    };
  }, [props.pageId, props.density]);
  if (!page) return null;
  const rows: [string, number | undefined, string][] = [
    ['Toolbar', m.toolbar, '--ip-density-toolbar-height'],
    ['Row', m.row, '--ip-density-table-row-height'],
    ['Control', m.control, '--ip-density-control-height'],
    ['Icon action', m.action, '--ip-density-action-target-size'],
    ['Readout', m.readout, '--ip-layout-data-line-height'],
    ['Inspector', m.inspector, '--ip-layout-inspector-width'],
  ];
  return (
    <div className="ip-notes ip-tokens" data-gui3-density={props.density === 'default' ? undefined : props.density}>
      <h3>{page.label}</h3>
      <span className="ip-muted">{page.family.title}</span>
      <div className="ip-stack" style={{ gap: 4 }}>
        <span className="ip-muted" id="ip-density-label">Density</span>
        <Segmented label="Density" value={props.density} onChange={props.onDensity} options={DENSITIES.map((d) => ({ value: d, label: d[0].toUpperCase() + d.slice(1) }))} />
      </div>
      <ul>
        {page.rules.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      <div>
        <span className="ip-muted">Checklist</span>
        <div className="ip-stack" style={{ gap: 2, marginTop: 4 }}>
          {page.checks.map((c) => (
            <span key={c} className="ip-tag">{c}</span>
          ))}
        </div>
      </div>
      <table aria-label="Measured sizes on this page">
        <caption className="ip-muted" style={{ textAlign: 'left', paddingBottom: 4 }}>Measured on this page, px</caption>
        <tbody>
          {rows
            .filter((r) => r[1] !== undefined)
            .map(([k, v, token]) => (
              <tr key={k} title={`${token}: ${tokenValue(token, props.density)}`}>
                <td>{k}</td>
                <td>{v}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

function TokenTable(props: { density: Density }) {
  return (
    <table className="ip-table ip-tokens" aria-label="N03 tokens in use">
      <thead>
        <tr>
          <th scope="col">Token</th>
          <th scope="col" className="ip-num">{props.density}</th>
          <th scope="col" className="ip-num">default</th>
        </tr>
      </thead>
      <tbody>
        {TOKEN_TABLE.map((t) => (
          <tr key={t.name}>
            <td className="ip-mono">{t.name}</td>
            <td className="ip-num">{tokenValue(t.name, props.density)}</td>
            <td className="ip-num">{t.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function pageOf(id: string) {
  return ALL_PAGES.find((p) => p.id === id || id.startsWith(`${p.id}-clone-`));
}

const OPENABLE: AtlasEditorTab[] = ALL_PAGES.map((p) => ({ id: p.id, label: p.label, icon: p.icon }));

export default function App() {
  // activePage is the tab id (a split's copy is `<page>-clone-<n>`); pageId is the page it shows.
  const [activePage, setActivePage] = useState(ALL_PAGES[0].id);
  const pageId = pageOf(activePage)?.id ?? ALL_PAGES[0].id;
  const [openTick, setOpenTick] = useState(0);
  const [density, setDensity] = useState<Density>('dense');
  const [family, setFamily] = useState(famId(FAMILIES[0]));

  const openPage = useCallback((id: string) => {
    setActivePage(id);
    setOpenTick((t) => t + 1);
  }, []);

  // A split copies a tab as `<page>-clone-<n>`, so every tab id is mapped back to its page.
  const onActiveTab = useCallback((id: string | null) => {
    if (id && pageOf(id)) setActivePage(id);
  }, []);

  const sidebarContainers = FAMILIES.map((f) => ({
    id: famId(f),
    title: f.title,
    icon: f.icon,
    badge: f.pages.length,
    render: () => <FamilyNav family={f} activePage={pageId} onOpen={openPage} />,
  }));

  const quickOpenItems: AtlasQuickOpenItem[] = useMemo(
    () =>
      ALL_PAGES.map((p) => ({
        id: p.id,
        label: p.label,
        detail: p.family.title,
        icon: p.icon,
        category: 'Inside page',
        keywords: p.checks.join(' '),
        onSelect: () => openPage(p.id),
      })),
    [openPage]
  );

  const page = pageOf(activePage) ?? ALL_PAGES[0];

  return (
    <>
      <style>{TOKEN_CSS + PAGE_CSS}</style>
      <AtlasWorkbenchShell
        atlasId="atlas-19"
        atlasTitle="Atlas-Gui3-Inside-Pages · Desktop Inside-Page Conventions"
        atlasIcon="layout"
        packageBadge="Inside Pages"
        commandCenterPlaceholder="Atlas-Gui3-Inside-Pages — open any inside-page pattern"
        activityItems={FAMILIES.map((f) => ({ id: famId(f), title: f.title, icon: f.icon, badge: f.pages.length }))}
        activeActivityId={family}
        onSelectActivity={setFamily}
        sidebarTitle="INSIDE PAGES"
        treeGroups={[]}
        selectedTreeItemId={pageId}
        onSelectTreeItem={openPage}
        sidebarContainers={sidebarContainers}
        onSelectSidebarContainer={setFamily}
        editorTabs={[OPENABLE[0]]}
        openableTabs={OPENABLE}
        activeTabId={activePage}
        tabOpenRequest={openTick}
        onActiveTabChange={onActiveTab}
        onSelectTab={onActiveTab}
        fillEditor
        breadcrumbs={['inside-pages', page.family.title]}
        renderTabContent={(id) => {
          const entry = pageOf(id);
          if (!entry) return null;
          const C = entry.Component;
          return (
            <DensityContext.Provider value={density}>
              <C />
            </DensityContext.Provider>
          );
        }}
        inspectorTitle="Page notes"
        renderInspector={() => <PageNotes pageId={pageId} density={density} onDensity={setDensity} />}
        law009Summary={[`[Inside Pages Atlas] Six Activity Bar families, ${ALL_PAGES.length} working pages, sized from @gui3/tokens N03 geometry.`]}
        bottomTabs={[{ id: 'tokens', label: 'TOKENS', render: () => <TokenTable density={density} /> }]}
        quickOpenItems={quickOpenItems}
        statusLeftItems={[{ icon: 'layout', text: `${FAMILIES.length} families · ${ALL_PAGES.length} pages` }]}
        statusRightItems={[{ icon: 'symbol-ruler', text: `Density: ${density}` }]}
      />
    </>
  );
}

