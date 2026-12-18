import React, { useMemo, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import { WB_THEMES } from '../../../../packages/gui3-atlas-framework/core/sovereignThemeTokens';
import { WB_BASE_SIZE_TOKENS } from '../../../../packages/gui3-atlas-framework/core/sizeTokens';
import { Button, Fact, IconButton, Page, Readout, Search, Sep, Toolbar } from '../../../../packages/gui3-atlas-framework/core/inside-page';
import type { AtlasQuickOpenItem, AtlasTreeGroup, ThemeId } from '../../../../packages/gui3-atlas-framework/core/types';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').slice(0, 6);
  const n = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function relLum([r, g, b]: [number, number, number]): number {
  const f = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function contrastRatio(a: string, b: string): number {
  const l1 = relLum(hexToRgb(a));
  const l2 = relLum(hexToRgb(b));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const CONTRAST_PAIRS = [
  ['Editor', '--gui3-wb-editor-foreground', '--gui3-wb-editor-background'],
  ['Side bar', '--gui3-wb-sideBar-foreground', '--gui3-wb-sideBar-background'],
  ['Title bar', '--gui3-wb-titleBar-activeForeground', '--gui3-wb-titleBar-activeBackground'],
  ['Status bar', '--gui3-wb-statusBar-foreground', '--gui3-wb-statusBar-background'],
] as const;

// Each swatch is painted from the token's own value, read from the theme data.
const swatchStyle = (value: string): React.CSSProperties => ({
  display: 'inline-block',
  width: 'var(--ip-icon-icon-size)',
  height: 'var(--ip-icon-icon-size)',
  borderRadius: 'var(--ip-layout-radius-control)',
  border: 'var(--ip-layout-border-width) solid var(--ip-widget-border)',
  background: value,
  verticalAlign: 'middle',
});

type Tab = 'themes' | 'contrast' | 'sizes';

export default function App() {
  const themeKeys = Object.keys(WB_THEMES) as ThemeId[];
  const [selectedTheme, setSelectedTheme] = useState<ThemeId>('dark-2026');
  const [activeTab, setActiveTab] = useState<Tab>('themes');
  const [tokenFilter, setTokenFilter] = useState('');
  const [sizeFilter, setSizeFilter] = useState('');

  const themeObj = WB_THEMES[selectedTheme] ?? WB_THEMES['dark-2026'];
  const allTokens = themeObj.tokens;
  const tokenEntries = useMemo(() => {
    const q = tokenFilter.trim().toLowerCase();
    return Object.entries(allTokens).map(([k, v]) => [k.replace(/^--gui3-wb-/, '--vscode-'), v] as const).filter(([k, v]) => !q || k.toLowerCase().includes(q) || v.toLowerCase().includes(q));
  }, [allTokens, tokenFilter]);

  const sizeEntries = useMemo(() => {
    const q = sizeFilter.trim().toLowerCase();
    return Object.entries(WB_BASE_SIZE_TOKENS).filter(([k, v]) => !q || k.toLowerCase().includes(q) || v.toLowerCase().includes(q));
  }, [sizeFilter]);

  const contrastPairs = useMemo(
    () =>
      CONTRAST_PAIRS.map(([label, fgKey, bgKey]) => {
        const fg = allTokens[fgKey] ?? allTokens['--gui3-wb-foreground'] ?? '';
        const bg = allTokens[bgKey] ?? allTokens['--gui3-wb-editor-background'] ?? '';
        const ratio = contrastRatio(fg, bg);
        return { label, fg, bg, ratio, grade: ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'Below AA' };
      }),
    [allTokens]
  );
  const belowAA = contrastPairs.filter((p) => p.ratio < 4.5).length;

  const themeCss = () =>
    `:root[data-gui3-theme="${selectedTheme}"] {\n${Object.entries(allTokens)
      .map(([k, v]) => `  ${k.replace(/^--gui3-wb-/, '--vscode-')}: ${v};`)
      .join('\n')}\n}`;

  const pickTheme = (id: string) => setSelectedTheme(id as ThemeId);

  const treeGroups: AtlasTreeGroup[] = [
    {
      id: 'themes',
      label: 'Color themes',
      badge: themeKeys.length,
      items: themeKeys.map((k) => ({ id: k, label: WB_THEMES[k].label, icon: 'symbol-color', badge: WB_THEMES[k].isLight ? 'light' : 'dark' })),
    },
  ];

  const quickOpenItems: AtlasQuickOpenItem[] = themeKeys.map((k) => ({
    id: k,
    label: WB_THEMES[k].label,
    detail: `${Object.keys(WB_THEMES[k].tokens).length} color tokens`,
    icon: 'symbol-color',
    onSelect: () => {
      setSelectedTheme(k);
      setActiveTab('themes');
    },
  }));

  const themesPage = (
    <Page label="Color tokens">
      <Toolbar label="Color token actions" trailing={<span className="ip-small ip-muted">{themeObj.label}</span>}>
        <Search label="Filter tokens" value={tokenFilter} onChange={setTokenFilter} width="32ch" />
        <Sep />
        <IconButton icon="copy" label="Copy theme as CSS" onClick={() => copyTextSafe(themeCss())} />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label={`${themeObj.label} color tokens`}>
          <colgroup>
            <col style={{ width: '5ch' }} />
            <col />
            <col style={{ width: '14ch' }} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">
                <span className="ip-sr-only">Swatch</span>
              </th>
              <th scope="col">Token</th>
              <th scope="col">Value</th>
            </tr>
          </thead>
          <tbody>
            {tokenEntries.map(([k, v]) => (
              <tr key={k}>
                <td>{v.startsWith('#') || v.startsWith('rgb') ? <span aria-hidden="true" style={swatchStyle(v)} /> : null}</td>
                <td className="ip-mono" title={k}>
                  {k}
                </td>
                <td className="ip-mono">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {tokenEntries.length === 0 && (
          <div className="ip-empty">
            <p>No token matches “{tokenFilter}”.</p>
            <Button onClick={() => setTokenFilter('')}>Clear filter</Button>
          </div>
        )}
      </div>
      <Readout
        label="Color token readout"
        items={[
          ['Theme', selectedTheme],
          ['Shown', tokenEntries.length],
          ['Total', Object.keys(allTokens).length],
        ]}
      />
    </Page>
  );

  const contrastPage = (
    <Page label="Contrast">
      <Toolbar label="Contrast actions" trailing={<span className="ip-small ip-muted">{themeObj.label}</span>}>
        <span className="ip-small ip-muted">WCAG 2.2: AA needs 4.5:1, AAA needs 7:1.</span>
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label="Contrast pairs">
          <colgroup>
            <col style={{ width: '14ch' }} />
            <col style={{ width: '16ch' }} />
            <col style={{ width: '12ch' }} />
            <col style={{ width: '12ch' }} />
            <col style={{ width: '10ch' }} />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Surface</th>
              <th scope="col">Sample</th>
              <th scope="col">Text</th>
              <th scope="col">Background</th>
              <th scope="col" className="ip-num">
                Ratio
              </th>
              <th scope="col">Grade</th>
            </tr>
          </thead>
          <tbody>
            {contrastPairs.map((cp) => (
              <tr key={cp.label}>
                <td>{cp.label}</td>
                <td>
                  <span className="ip-mono" style={{ background: cp.bg, color: cp.fg, padding: '0 var(--ip-layout-space-3)' }}>
                    Aa 0x4002
                  </span>
                </td>
                <td className="ip-mono">{cp.fg}</td>
                <td className="ip-mono">{cp.bg}</td>
                <td className="ip-mono ip-num">{cp.ratio.toFixed(2)}:1</td>
                <td>{cp.grade}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout
        label="Contrast readout"
        items={[
          ['Pairs', contrastPairs.length],
          ['Below AA', belowAA],
        ]}
      />
    </Page>
  );

  const sizesPage = (
    <Page label="Size tokens">
      <Toolbar label="Size token actions">
        <Search label="Filter size tokens" value={sizeFilter} onChange={setSizeFilter} width="32ch" />
        <Sep />
        <IconButton
          icon="copy"
          label="Copy size tokens as CSS"
          onClick={() => copyTextSafe(`:root {\n${Object.entries(WB_BASE_SIZE_TOKENS).map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}`)}
        />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label="Size and corner tokens">
          <colgroup>
            <col />
            <col style={{ width: '14ch' }} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Token</th>
              <th scope="col" className="ip-num">
                Value
              </th>
            </tr>
          </thead>
          <tbody>
            {sizeEntries.map(([k, v]) => (
              <tr key={k}>
                <td className="ip-mono" title={k}>
                  {k}
                </td>
                <td className="ip-mono ip-num">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout
        label="Size token readout"
        items={[
          ['Shown', sizeEntries.length],
          ['Total', Object.keys(WB_BASE_SIZE_TOKENS).length],
        ]}
      />
    </Page>
  );

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-09"
      atlasIcon="symbol-color"
      commandCenterPlaceholder="Search color themes"
      activityItems={[
        { id: 'themes', title: 'Color tokens', railLabel: 'Color', icon: 'symbol-color' },
        { id: 'contrast', title: 'Contrast', railLabel: 'Ratios', icon: 'eye' },
        { id: 'sizes', title: 'Size tokens', railLabel: 'Size', icon: 'symbol-ruler' },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as Tab)}
      sidebarTitle="Color themes"
      treeFilterPlaceholder="Filter themes"
      treeGroups={treeGroups}
      selectedTreeItemId={selectedTheme}
      onSelectTreeItem={pickTheme}
      editorTabs={[
        { id: 'themes', label: 'Color tokens', icon: 'symbol-color', badge: tokenEntries.length },
        { id: 'contrast', label: 'Contrast', icon: 'eye', badge: belowAA || undefined },
        { id: 'sizes', label: 'Size tokens', icon: 'symbol-ruler' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as Tab)}
      breadcrumbs={['tokens', selectedTheme, activeTab]}
      fillEditor
      renderTabContent={(tabId) => (tabId === 'sizes' ? sizesPage : tabId === 'contrast' ? contrastPage : themesPage)}
      inspectorTitle="Theme"
      renderInspector={(notify) => (
        <>
          <Fact label="Theme" value={themeObj.label} />
          <Fact label="Id" value={selectedTheme} />
          <Fact label="Kind" value={themeObj.isHighContrast ? 'High contrast' : themeObj.isLight ? 'Light' : 'Dark'} />
          <Fact label="Color tokens" value={Object.keys(allTokens).length} />
          <Fact label="Namespace" value="--vscode-*" />
          <span className="ip-row">
            <Button
              onClick={() => {
                copyTextSafe(themeCss());
                notify(`Copied ${themeObj.label} as CSS`);
              }}
            >
              Copy CSS
            </Button>
          </span>
        </>
      )}
      law009Summary={['Tokens atlas: every color and size token is named under --gui3-wb-*.']}
      bottomTabs={[
        {
          id: 'summary',
          label: 'Token counts',
          render: () => (
            <ul className="ip-list" aria-label="Token counts">
              <li>
                Themes <span className="ip-mono ip-num">{themeKeys.length}</span>
              </li>
              <li>
                Color tokens <span className="ip-mono ip-num">{Object.keys(allTokens).length}</span>
              </li>
              <li>
                Size tokens <span className="ip-mono ip-num">{Object.keys(WB_BASE_SIZE_TOKENS).length}</span>
              </li>
            </ul>
          ),
        },
      ]}
      quickOpenItems={quickOpenItems}
    />
  );
}
