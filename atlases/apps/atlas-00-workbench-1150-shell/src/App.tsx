import React, { useMemo, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import {
  atlasCatalogEntry,
  GUI3_V0130_ATLAS_ROUTES,
  readBootParams,
  resolveAtlasHref,
} from '../../../../packages/gui3-atlas-framework/core/atlasNavigation';
import { CoreIconStylesheet } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import { Button, Fact, INSIDE_PAGE_CSS, Page, Readout, Section, Segmented, Toolbar } from '../../../../packages/gui3-atlas-framework/core/inside-page';
import type { NativeTypeScriptSurfaceMount } from '../../../../packages/gui3-atlas-framework/core/richNativeShell';
import { useScrollableRegionFocus } from '../../../../packages/gui3-atlas-framework/core/scrollableRegions';
import { LayoutSettings, VSCODE_RICH_SEAM_LOCK, VscodeRichCommands } from '../../../../packages/gui3-atlas-framework/core/richCoreContract';
import { Workbench } from '../../../../packages/gui3-atlas-framework/workbench-1150/components/parts/Workbench';
import type { QuickPickEntry, ThemeId } from '../../../../packages/gui3-atlas-framework/workbench-1150/types';
import { IDE_VIEWS, ideHref, ideWorkbenchProps, readIdeParams } from './ideLayout';

const mountPureTypeScriptDemo: NativeTypeScriptSurfaceMount = (container, bridge) => {
  const wrap = document.createElement('div');
  wrap.className = 'ip-page';
  wrap.style.padding = 'var(--ip-layout-space-4)';
  wrap.style.gap = 'var(--ip-layout-space-3)';

  const heading = document.createElement('div');
  heading.style.fontWeight = '600';
  heading.textContent = `Original VS Code TypeScript Surface (Disposable + dom.ts · Core ${bridge.coreVersion})`;

  const desc = document.createElement('div');
  desc.className = 'ip-muted';
  desc.textContent =
    'Mounted imperatively into .rich-react-surface-body with zero React virtual DOM, reading 100% --vscode-* CSS tokens and dispatching official vscode-rich Action2 command IDs.';

  const btnRow = document.createElement('div');
  btnRow.className = 'ip-row';

  const makeNativeBtn = (label: string, onClick: () => void) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ip-btn';
    b.textContent = label;
    b.addEventListener('click', onClick);
    return b;
  };

  const b1 = makeNativeBtn('View: Toggle Activity Bar Labels', () => {
    void bridge.runCommand(VscodeRichCommands.TOGGLE_ACTIVITY_BAR_LABELS);
  });
  const b2 = makeNativeBtn('View: Toggle Rich Side Bar Title', () => {
    void bridge.runCommand(VscodeRichCommands.TOGGLE_SIDEBAR_RICH_TITLE);
  });
  const b3 = makeNativeBtn('Customize Layout...', () => {
    void bridge.runCommand(VscodeRichCommands.CUSTOMIZE_LAYOUT);
  });
  const b4 = makeNativeBtn('Command Palette (F1)', () => {
    bridge.openQuickPick();
  });
  btnRow.append(b1, b2, b3, b4);
  wrap.append(heading, desc, btnRow);
  container.appendChild(wrap);

  return () => wrap.remove();
};

export default function App() {
  useScrollableRegionFocus();
  const entry = atlasCatalogEntry('atlas-00-shell');
  const boot = useMemo(() => readBootParams('dark-2026'), []);
  const ide = useMemo(() => readIdeParams(), []);
  const [surfaceMode, setSurfaceMode] = useState<'react' | 'native-ts'>('react');
  const [activeActivity, setActiveActivity] = useState('explorer');
  const [selectedItem, setSelectedItem] = useState('dual-mode');

  // Preserve full `?layout=ide` views (`panel-split`, `groups`, `collapsed`, `nested` N07 NestedActivityBar)
  if (ide.ide) {
    const ideProps = ideWorkbenchProps(ide.view, boot.themeId, boot.activityLabels);
    const suiteEntries: QuickPickEntry[] = GUI3_V0130_ATLAS_ROUTES.filter((r) => r.id !== 'atlas-00-shell').map((r) => ({
      id: `switch-atlas-${r.id}`,
      label: `Open ${r.title}`,
      description: r.pagesRoute,
      groupLabel: 'Atlases',
      icon: 'window' as any,
      action: `open-atlas:${resolveAtlasHref(r.id, boot.themeId)}`,
    }));
    return (
      <>
        <CoreIconStylesheet />
        <style id="gui3-inside-page">{INSIDE_PAGE_CSS}</style>
        <Workbench
          atlasTitle={entry?.title ?? 'Workbench Base'}
          initialTheme={boot.themeId as ThemeId}
          initialQuickOpen={boot.quickOpen}
          initialQuickQuery={boot.quickQuery}
          initialActivityBarLabels={boot.activityLabels ?? false}
          {...ideProps}
          extraQuickPickEntries={[...suiteEntries, ...(ideProps.extraQuickPickEntries ?? [])]}
        />
      </>
    );
  }

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-00-shell"
      atlasIcon="window"
      commandCenterPlaceholder="Dual React 19 & Original TypeScript Core"
      activityLabels
      fillEditor
      activityItems={[
        {
          id: 'explorer',
          label: 'Explorer',
          railLabel: 'Files',
          icon: 'files',
          badge: 2,
          treeGroups: [
            {
              id: 'modes',
              label: 'Dual UI/UX Conventions',
              badge: 2,
              items: [
                { id: 'dual-mode', label: 'React 19 Demo Page (.tsx)', icon: 'code', badge: 'React' },
                { id: 'native-dom', label: 'Original TypeScript (dom.ts)', icon: 'vm', badge: 'Native' },
              ],
            },
          ],
        },
        {
          id: 'tokens',
          label: 'VS Code Tokens',
          railLabel: 'Tokens',
          icon: 'symbol-color',
          badge: VSCODE_RICH_SEAM_LOCK.coreTokensCount,
          treeGroups: [
            {
              id: 'core-vars',
              label: 'Core --vscode-* Variables',
              badge: VSCODE_RICH_SEAM_LOCK.coreTokensCount,
              items: [
                { id: 'dual-mode', label: '--vscode-editor-* & --vscode-sideBar-*', icon: 'symbol-color', badge: '100%' },
              ],
            },
          ],
        },
        {
          id: 'extensions',
          label: 'Surfaces',
          railLabel: 'Surfaces',
          icon: 'extensions',
          badge: 21,
          treeGroups: [
            {
              id: 'atlas-list',
              label: 'GUI3 React Atlases on vscode-rich',
              badge: 21,
              items: [
                { id: 'dual-mode', label: '21 Separated React Atlases', icon: 'extensions', badge: 'v0.18.2' },
              ],
            },
          ],
        },
      ]}
      activeActivityId={activeActivity}
      onSelectActivity={setActiveActivity}
      sidebarTitle="VSCODE-RICH CORE"
      treeGroups={[
        {
          id: 'modes',
          label: 'Dual UI/UX Conventions',
          badge: 2,
          items: [
            { id: 'dual-mode', label: 'React 19 Demo Page (.tsx)', icon: 'code', badge: 'React' },
            { id: 'native-dom', label: 'Original TypeScript (dom.ts)', icon: 'vm', badge: 'Native' },
          ],
        },
      ]}
      selectedTreeItemId={selectedItem}
      onSelectTreeItem={(id) => {
        setSelectedItem(id);
        setSurfaceMode(id === 'native-dom' ? 'native-ts' : 'react');
      }}
      editorTabs={[
        { id: 'react', label: 'ReactEditorPage.tsx', icon: 'code' },
        { id: 'native-ts', label: 'NativeTypeScriptPane.ts', icon: 'vm' },
      ]}
      activeTabId={surfaceMode}
      onSelectTab={(id) => setSurfaceMode(id === 'native-ts' ? 'native-ts' : 'react')}
      breadcrumbs={['vscode-rich', 'src/vs/workbench']}
      nativeEditorMount={surfaceMode === 'native-ts' ? mountPureTypeScriptDemo : undefined}
      renderTabContent={() => (
        <Page>
          <Toolbar label="Surface convention switcher">
            <Segmented
              label="Page UI/UX Convention"
              value={surfaceMode}
              onChange={(v) => setSurfaceMode(v as 'react' | 'native-ts')}
              options={[
                { value: 'react', label: 'React 19 Inside-Page' },
                { value: 'native-ts', label: 'Original VS Code TypeScript' },
              ]}
            />
            <Button primary onClick={() => setSurfaceMode('native-ts')}>
              Switch to Native TS Surface
            </Button>
          </Toolbar>
          <div className="ip-scroll ip-grow" style={{ padding: 'var(--ip-layout-space-4)' }}>
            <Readout
              label="vscode-rich Core Telemetry"
              items={[
                ['Core Engine', 'vscode-rich 1.152.0'],
                ['Outer Shell', 'Native TS DOM (0 Titlebar Edits)'],
                ['Active Page', 'React 19 Portal'],
                ['Core Tokens', `${VSCODE_RICH_SEAM_LOCK.coreTokensCount} --vscode-*`],
              ]}
            />
            <Section title="Standard VS Code & vscode-rich Conventions">
              <Fact
                label="Toggle Activity Bar Labels"
                value={`Right-click Activity Bar -> Show Activity Bar Labels · Menu (≡) -> View -> Appearance -> Show Activity Bar Labels · Customize Layout (top-right) · F1 -> View: Toggle Activity Bar Labels (${LayoutSettings.ACTIVITY_BAR_SHOW_LABELS})`}
              />
              <Fact
                label="Toggle Rich Side Bar Title"
                value={`Click <Workspace> ⌄ in Side Bar header -> Rich Sidebar Title · Menu (≡) -> View -> Appearance -> Rich Primary Side Bar Title · F1 (${LayoutSettings.SIDE_BAR_RICH_TITLE})`}
              />
              <Fact
                label="Inside Views & Pages"
                value="Supports both React 19 (used across all 21 GUI3 Atlases) and original VS Code TypeScript Disposable widgets via IHostBridge"
              />
            </Section>
          </div>
        </Page>
      )}
      renderInspector={() => (
        <div style={{ padding: 'var(--ip-layout-space-3)' }}>
          <Fact label="Core Baseline" value="sotanomy/vscode-rich (1.152.0)" />
          <Fact label="Seam 0001" value={VSCODE_RICH_SEAM_LOCK.chromeSeamId} />
          <Fact label="Seam 0002" value={VSCODE_RICH_SEAM_LOCK.reactSurfacesSeamId} />
          <Fact label="Active Mode" value={surfaceMode === 'react' ? 'React 19' : 'Original VS Code TS'} />
        </div>
      )}
      law009Summary={['Uses 100% core --vscode-* tokens', 'Outer chrome is native vscode-rich DOM']}
      bottomTabs={[
        {
          id: 'output',
          label: 'Output',
          render: () => <div style={{ padding: 'var(--ip-layout-space-3)' }}>[vscodeRich] Mounted {surfaceMode} surface with 0 leaked IDisposables.</div>,
        },
      ]}
      quickOpenItems={[
        { id: 'mode-react', label: 'Switch Editor to React 19 Surface', detail: 'RichReactEditorPane', onSelect: () => setSurfaceMode('react') },
        { id: 'mode-ts', label: 'Switch Editor to Original VS Code TypeScript Surface', detail: 'Disposable + dom.ts', onSelect: () => setSurfaceMode('native-ts') },
        {
          id: 'ide-view-open',
          label: 'Show IDE Layout (?layout=ide)',
          detail: ideHref(IDE_VIEWS[0].view, boot.themeId),
          onSelect: () => window.location.assign(ideHref(IDE_VIEWS[0].view, boot.themeId)),
        },
      ]}
    />
  );
}
