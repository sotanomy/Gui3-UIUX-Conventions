import React, { useMemo, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import { Button, Fact, IconButton, Page, Readout, Search, Sep, Toolbar } from '../../../../packages/gui3-atlas-framework/core/inside-page';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';
import { GUI3_PACKAGES_23, type Gui3PackageNode } from './packages23GraphPacked';

interface CatalogPkg {
  name: string;
  version: string;
  status: string;
  directory: string;
  packedSha256: string;
}

const CATALOG_PKGS: readonly CatalogPkg[] = [
  {"name":"@gui3/atlas-framework","version":"0.13.0","status":"Selected working alpha","directory":"packages/gui3-atlas-framework","packedSha256":"b538ea7eeb89b97ee7683896a8f6f1d32b48e0731bfee1272c5b1963183c4279"},
  {"name":"@gui3/charts","version":"0.13.0","status":"Mature pin","directory":"packages/gui3-charts","packedSha256":"0b994076f78bc8c2db192ee94b8c117142b5076f86801ae4b46a43789bc08668"},
  {"name":"@gui3/containers","version":"0.13.0","status":"Selected working alpha","directory":"packages/gui3-containers","packedSha256":"9f525b126699ac97d056c554a7b7ceca60260adb0dbde6e758802b3bdd57f89d"},
  {"name":"@gui3/echarts-offline-bridge","version":"5.6.2","status":"Scoped SVG acceptance","directory":"packages/gui3-echarts-offline-bridge","packedSha256":"9b863c660d3e3d1c33eee365613c7e6f0a5cfdc4a51ff44006a9c45265ad73c3"},
  {"name":"@gui3/forms","version":"0.13.0","status":"Selected working alpha","directory":"packages/gui3-forms","packedSha256":"1d6d79eb9c89186f6e39d42d7450ea92fd37c3174fa58bcf896c69132ec63e27"},
  {"name":"@gui3/lint","version":"0.13.0","status":"Mature pin","directory":"packages/gui3-lint","packedSha256":"e4165fcceeecc1a73c1bf3855dbb9b0fb6ba22f1c16d50182d8b07cd322fa4c7"},
  {"name":"@gui3/primitives","version":"0.13.0","status":"Selected working alpha","directory":"packages/gui3-primitives","packedSha256":"1c739f5b4df7e502b837c92c9a6ada801d2a7d306e762a16dd5abda735dc29a5"},
  {"name":"@gui3/qa","version":"0.13.0","status":"Selected working alpha","directory":"packages/gui3-qa","packedSha256":"3d4baf900118f22c4d7de056bb33ec541a3e6371bc20cc1a49634045ec2d0342"},
  {"name":"@gui3/standards","version":"0.5.0","status":"Mature pin","directory":"packages/gui3-standards","packedSha256":"31b459b9ae4158e92a0fa2fd5d7af608f342770a5998b706cf454f75912ab859"},
  {"name":"@gui3/table","version":"0.13.0","status":"Selected working alpha","directory":"packages/gui3-table","packedSha256":"76217d39e735d1d678fb843b2f473cf729e2f865f07a8c6a8b4456752fc02091"},
  {"name":"@gui3/tokens","version":"0.13.0","status":"Mature pin","directory":"packages/gui3-tokens","packedSha256":"023738334137ea651ebfb373107aa19c8100a8851b15a1e3ce05fed9cbf62612"},
  {"name":"@gui3/tree","version":"0.13.0","status":"Selected working alpha","directory":"packages/gui3-tree","packedSha256":"7ec37304aee80280e8fe30e6fde5dde97ac04c2b296104b846de1189e5e59cf2"},
  {"name":"@gui3/ux-core","version":"0.13.0","status":"Mature pin","directory":"packages/gui3-ux-core","packedSha256":"e86dca54278b8b83b6de69aba70c78e840933cb633e57f7006dabc0aa5bb7b43"},
  {"name":"@gui3/patterns","version":"0.13.0","status":"Selected working alpha","directory":"packages/gui3-patterns","packedSha256":"b8720dd72b3d5be9b9b2c51f882c16494048fcbeaf514dcf0d38b98655d65ad5"},
  {"name":"@gui3/graph","version":"1.1.0","status":"Developer candidate","directory":"packages/gui3-graph","packedSha256":"230b8db285e02501d780ac7e41ad39af2afe262632796659a6840db9885298f9"},
  {"name":"@gui3/icons","version":"6.6.0","status":"Developer candidate","directory":"packages/gui3-icons","packedSha256":"9fc551290b04e5ec7ae31ae375bc62fae4bc222994bf4f3045a1e692a297d708"},
  {"name":"@gui3/product-icons","version":"6.6.0","status":"Developer candidate","directory":"packages/gui3-product-icons","packedSha256":"831c9146232f263a84da7bba5ac1a73239435d5c6c5fccd7aa2b3522901cdd31"},
  {"name":"@gui3/gallery","version":"0.13.0","status":"Developer candidate","directory":"packages/gui3-gallery","packedSha256":"29723f479d10e339181b38d9530f3cb425faa5b5444da8ab240bdf859aee1dd2"},
  {"name":"@gui3/host-bridge","version":"0.13.0","status":"Developer candidate","directory":"packages/gui3-host-bridge","packedSha256":"feba738436c78b29b469d06ffd85e09d6445a38b3f941b2f0eeb1fdddee9bcc3"},
  {"name":"@gui3/workbench","version":"0.13.0","status":"Developer candidate","directory":"packages/gui3-workbench","packedSha256":"57f061c4f7bbd72d761618f2e3d9484a4ca506951a84355e18d8b8154bf3d8fa"},
  {"name":"@gui3/workbench-reviewer","version":"0.5.0","status":"Developer candidate","directory":"packages/gui3-workbench-reviewer","packedSha256":"9b61ec152bc82b5fbd66ecb193ec575a4945152c854ab7b0e74839753f79a888"},
  {"name":"@gui3/conventions-coverage","version":"0.13.0","status":"Developer candidate","directory":"packages/gui3-conventions-coverage","packedSha256":"8fe1c67ef0b8288ff44ab12ffde360fe9fcf9c24082545b8193d368d0041ae92"},
  {"name":"@gui3/design-governance","version":"0.13.0","status":"Developer candidate","directory":"packages/gui3-design-governance","packedSha256":"e4b6de6b82578ad491dec90e399e744d86d302ab7045ccb8b49db727e981f547"},
];

type Tab = 'dag' | 'digests';
const PKGS = GUI3_PACKAGES_23;
const BY_NAME = new Map(PKGS.map((p) => [p.name, p]));
const short = (name: string) => name.replace('@gui3/', '');
const verOf = (p: Gui3PackageNode) => CATALOG_PKGS.find((c) => c.name === p.name)?.version ?? p.targetV012;
const EDGES = PKGS.flatMap((p) => p.deps.filter((d) => BY_NAME.has(d)).map((d) => ({ from: d, to: p.name })));
const USED_BY = new Map(PKGS.map((p) => [p.name, PKGS.filter((q) => q.deps.includes(p.name)).map((q) => q.name)]));

// Longest-path layering: a package sits one column right of its deepest dependency, so every edge points right.
function layerGraph() {
  const layer = new Map<string, number>();
  const cycles: string[] = [];
  const visit = (name: string, path: string[]): number => {
    if (layer.has(name)) return layer.get(name)!;
    if (path.includes(name)) {
      cycles.push([...path, name].map(short).join(' > '));
      return 0;
    }
    const deps = (BY_NAME.get(name)?.deps ?? []).filter((d) => BY_NAME.has(d));
    const l = deps.length ? 1 + Math.max(...deps.map((d) => visit(d, [...path, name]))) : 0;
    layer.set(name, l);
    return l;
  };
  PKGS.forEach((p) => visit(p.name, []));
  const columns: string[][] = [];
  PKGS.forEach((p) => (columns[layer.get(p.name)!] ??= []).push(p.name));
  columns.forEach((c) => c.sort());
  return { layer, columns, cycles };
}
const { layer: LAYER, columns: COLUMNS, cycles: CYCLES } = layerGraph();

// Drawing units of the graph canvas (SVG user space).
const COL_W = 220;
const NODE_W = 180;
const NODE_H = 28;
const ROW_H = 40;
const PAD = 16;
const HEAD = 32;
const pos = (name: string) => {
  const l = LAYER.get(name)!;
  return { x: PAD + l * COL_W, y: HEAD + COLUMNS[l].indexOf(name) * ROW_H };
};
const SVG_W = PAD * 2 + (COLUMNS.length - 1) * COL_W + NODE_W;
const SVG_H = HEAD + Math.max(...COLUMNS.map((c) => c.length)) * ROW_H + PAD;

function step(name: string, key: string): string | null {
  const l = LAYER.get(name)!;
  const i = COLUMNS[l].indexOf(name);
  if (key === 'ArrowDown') return COLUMNS[l][i + 1] ?? null;
  if (key === 'ArrowUp') return COLUMNS[l][i - 1] ?? null;
  if (key === 'Home') return COLUMNS[0][0];
  if (key === 'End') return COLUMNS[COLUMNS.length - 1].at(-1) ?? null;
  const next = COLUMNS[l + (key === 'ArrowRight' ? 1 : key === 'ArrowLeft' ? -1 : 0)];
  if (!next || next === COLUMNS[l]) return null;
  return next[Math.min(i, next.length - 1)];
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dag');
  const [selectedName, setSelectedName] = useState<string>('@gui3/atlas-framework');
  const [find, setFind] = useState('');
  const [onlySelectionEdges, setOnlySelectionEdges] = useState(false);
  const [digestFilter, setDigestFilter] = useState('');

  const selected = BY_NAME.get(selectedName) ?? PKGS[0];
  const catalogRec = CATALOG_PKGS.find((p) => p.name === selected.name);
  const dependsOn = selected.deps.filter((d) => BY_NAME.has(d));
  const usedBy = USED_BY.get(selected.name) ?? [];
  const q = find.trim().toLowerCase();
  const matches = (name: string) => !q || name.toLowerCase().includes(q);

  const treeGroups: AtlasTreeGroup[] = useMemo(
    () =>
      [...new Set(PKGS.map((p) => p.wave))].sort().map((w) => {
        const list = PKGS.filter((p) => p.wave === w);
        return {
          id: `wave-${w}`,
          label: `Wave ${w}`,
          badge: list.length,
          items: list.map((p) => ({ id: p.name, label: short(p.name), icon: 'package' })),
        };
      }),
    []
  );

  const quickOpenItems: AtlasQuickOpenItem[] = PKGS.map((p) => ({
    id: p.name,
    label: p.name,
    detail: `Wave ${p.wave}, ${p.deps.length} dependencies`,
    icon: 'package',
    onSelect: () => setSelectedName(p.name),
  }));

  const edgeTone = (e: { from: string; to: string }) =>
    e.to === selected.name ? 'var(--gui3-wb-charts-blue)' : e.from === selected.name ? 'var(--gui3-wb-charts-orange)' : null;
  const shownEdges = EDGES.filter((e) => !onlySelectionEdges || edgeTone(e));

  const graphPage = (
    <Page label="Package graph">
      <Toolbar
        label="Graph actions"
        trailing={
          <span className="ip-small ip-muted" role="status">
            {CYCLES.length ? `${CYCLES.length} cycles` : 'No cycles'}
          </span>
        }
      >
        <Search label="Find package" value={find} onChange={setFind} />
        <Sep />
        <IconButton
          icon="references"
          label="Show only the edges of the selected package"
          pressed={onlySelectionEdges}
          onClick={() => setOnlySelectionEdges((v) => !v)}
        />
        <IconButton icon="copy" label="Copy edge list" onClick={() => copyTextSafe(EDGES.map((e) => `${e.to} -> ${e.from}`).join('\n'))} />
      </Toolbar>
      <div className="ip-canvas ip-grow">
        <div className="ip-scroll" style={{ height: '100%' }}>
          <svg
            width={SVG_W}
            height={SVG_H}
            role="listbox"
            tabIndex={0}
            aria-label="Packages by dependency layer"
            aria-activedescendant={`node-${short(selected.name)}`}
            onKeyDown={(e) => {
              const next = step(selected.name, e.key);
              if (next !== null || e.key.startsWith('Arrow')) e.preventDefault();
              if (next) setSelectedName(next);
            }}
          >
            {COLUMNS.map((_, l) => (
              <text key={l} x={PAD + l * COL_W} y={HEAD / 2 + 4} className="ip-small" fill="var(--gui3-wb-descriptionForeground)">
                Layer {l}
              </text>
            ))}
            {shownEdges.map((e) => {
              const a = pos(e.from);
              const b = pos(e.to);
              const x1 = a.x + NODE_W;
              const y1 = a.y + NODE_H / 2;
              const x2 = b.x;
              const y2 = b.y + NODE_H / 2;
              const mx = (x1 + x2) / 2;
              const tone = edgeTone(e);
              return (
                <path
                  key={`${e.from}>${e.to}`}
                  d={`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`}
                  fill="none"
                  stroke={tone ?? 'var(--gui3-wb-charts-lines)'}
                  strokeWidth={tone ? 2 : 1}
                  opacity={tone ? 1 : 0.5}
                />
              );
            })}
            {PKGS.map((p) => {
              const { x, y } = pos(p.name);
              const isSel = p.name === selected.name;
              const tone = dependsOn.includes(p.name)
                ? 'var(--gui3-wb-charts-blue)'
                : usedBy.includes(p.name)
                  ? 'var(--gui3-wb-charts-orange)'
                  : 'var(--gui3-wb-widget-border, var(--gui3-wb-surface-border))';
              return (
                <g
                  key={p.name}
                  id={`node-${short(p.name)}`}
                  role="option"
                  aria-selected={isSel}
                  aria-label={`${p.name}, layer ${LAYER.get(p.name)}, ${p.deps.length} dependencies`}
                  opacity={matches(p.name) ? 1 : 0.35}
                  onClick={() => setSelectedName(p.name)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x={x}
                    y={y}
                    width={NODE_W}
                    height={NODE_H}
                    rx={3}
                    fill={isSel ? 'var(--gui3-wb-list-activeSelectionBackground)' : 'var(--gui3-wb-editorWidget-background)'}
                    stroke={isSel ? 'var(--gui3-wb-focusBorder)' : tone}
                    strokeWidth={isSel ? 2 : 1}
                  />
                  <text
                    x={x + 8}
                    y={y + NODE_H / 2 + 4}
                    className="ip-small ip-mono"
                    fill={isSel ? 'var(--gui3-wb-list-activeSelectionForeground)' : 'var(--gui3-wb-foreground)'}
                  >
                    {short(p.name)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
      <Readout
        label="Graph readout"
        items={[
          ['Packages', PKGS.length],
          ['Edges', EDGES.length],
          ['Selected', short(selected.name)],
          ['Depends on', dependsOn.length],
          ['Used by', usedBy.length],
        ]}
      />
    </Page>
  );

  const df = digestFilter.trim().toLowerCase();
  const shownDigests = CATALOG_PKGS.filter((p) => !df || p.name.includes(df) || p.packedSha256.startsWith(df));
  const digestsPage = (
    <Page label="Package digests">
      <Toolbar label="Digest actions">
        <Search label="Filter by name or digest" value={digestFilter} onChange={setDigestFilter} />
        <Sep />
        <IconButton
          icon="copy"
          label="Copy shown digests"
          onClick={() => copyTextSafe(shownDigests.map((p) => `${p.packedSha256}  ${p.name}`).join('\n'))}
        />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label="Package digests">
          <thead>
            <tr>
              <th scope="col">Package</th>
              <th scope="col">Version</th>
              <th scope="col">Status</th>
              <th scope="col">Packed SHA-256</th>
            </tr>
          </thead>
          <tbody>
            {shownDigests.map((p) => (
              <tr key={p.name} aria-selected={p.name === selected.name} onClick={() => setSelectedName(p.name)}>
                <td className="ip-mono">{p.name}</td>
                <td className="ip-num">{p.version}</td>
                <td>{p.status}</td>
                <td className="ip-mono ip-ellipsis" title={p.packedSha256}>
                  {p.packedSha256}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout label="Digests readout" items={[['Shown', shownDigests.length], ['Total', CATALOG_PKGS.length]]} />
    </Page>
  );

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-11"
      atlasIcon="type-hierarchy-sub"
      commandCenterPlaceholder="Search packages"
      activityItems={[
        { id: 'dag', title: 'Graph', icon: 'type-hierarchy-sub' },
        { id: 'digests', title: 'Digests', icon: 'shield' },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as Tab)}
      sidebarTitle="Packages by wave"
      treeFilterPlaceholder="Filter packages"
      treeGroups={treeGroups}
      selectedTreeItemId={selected.name}
      onSelectTreeItem={setSelectedName}
      editorTabs={[
        { id: 'dag', label: 'Graph', icon: 'type-hierarchy-sub' },
        { id: 'digests', label: 'Digests', icon: 'shield' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as Tab)}
      breadcrumbs={['packages', `wave ${selected.wave}`, short(selected.name)]}
      fillEditor
      renderTabContent={(tabId) => (tabId === 'digests' ? digestsPage : graphPage)}
      inspectorTitle="Package"
      renderInspector={(notify) => (
        <>
          <Fact label="Name" value={selected.name} />
          <Fact label="Version" value={verOf(selected)} />
          <Fact label="Wave" value={selected.wave} />
          <Fact label="Layer" value={LAYER.get(selected.name)} />
          <Fact label="Group" value={selected.group} />
          <Fact label="Status" value={selected.status} />
          <Fact label="Depends on" value={dependsOn.map(short).join(', ') || 'none'} />
          <Fact label="Used by" value={usedBy.map(short).join(', ') || 'none'} />
          <Fact label="Exports" value={selected.publicExports.length} />
          {catalogRec && <Fact label="Packed SHA-256" value={<span className="ip-ellipsis" title={catalogRec.packedSha256}>{catalogRec.packedSha256}</span>} />}
          <span className="ip-row">
            <Button
              onClick={() => {
                copyTextSafe(JSON.stringify({ ...selected, ...catalogRec }, null, 2));
                notify(`Copied ${selected.name} as JSON`);
              }}
            >
              Copy JSON
            </Button>
          </span>
        </>
      )}
      law009Summary={['Package graph: each package sits one layer right of its deepest dependency, so every edge points right and a cycle would show.']}
      bottomTabs={[
        {
          id: 'edges',
          label: 'Edges of selection',
          render: () => (
            <ul className="ip-list ip-mono" aria-label="Edges of the selected package">
              {dependsOn.map((d) => (
                <li key={`d-${d}`}>{`${short(selected.name)} depends on ${short(d)}`}</li>
              ))}
              {usedBy.map((u) => (
                <li key={`u-${u}`}>{`${short(u)} depends on ${short(selected.name)}`}</li>
              ))}
            </ul>
          ),
        },
      ]}
      quickOpenItems={quickOpenItems}
    />
  );
}
