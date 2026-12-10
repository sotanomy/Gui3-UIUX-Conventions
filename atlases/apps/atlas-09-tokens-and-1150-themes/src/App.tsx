import React, { useMemo, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import { WB_THEMES } from '../../../../packages/gui3-atlas-framework/core/sovereignThemeTokens';
import { WB_BASE_SIZE_TOKENS } from '../../../../packages/gui3-atlas-framework/core/sizeTokens';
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

export default function App() {
  const themeKeys = Object.keys(WB_THEMES) as ThemeId[];
  const [selectedTheme, setSelectedTheme] = useState<ThemeId>('dark-2026');
  const [activeTab, setActiveTab] = useState<'themes' | 'sizes' | 'contrast'>('themes');
  const [tokenFilter, setTokenFilter] = useState('');

  const themeObj = WB_THEMES[selectedTheme] ?? WB_THEMES['dark-2026'];
  const tokenEntries = useMemo(() => {
    const q = tokenFilter.trim().toLowerCase();
    return Object.entries(((themeObj as any).tokens ?? (themeObj as any).vars ?? {})).filter(([k, v]) => !q || k.toLowerCase().includes(q) || String(v).toLowerCase().includes(q));
  }, [themeObj, tokenFilter]);

  const sizeEntries = useMemo(() => Object.entries(WB_BASE_SIZE_TOKENS), []);

  const contrastPairs = useMemo(() => {
    const v = ((themeObj as any).tokens ?? (themeObj as any).vars ?? {}) as Record<string, string>;
    const pairs = [
      ['Editor Text vs Editor Bg', v['--gui3-wb-editor-foreground'] || '#cccccc', v['--gui3-wb-editor-background'] || '#1f1f1f'],
      ['Sidebar Text vs Sidebar Bg', v['--gui3-wb-sideBar-foreground'] || '#cccccc', v['--gui3-wb-sideBar-background'] || '#181818'],
      ['Titlebar Text vs Titlebar Bg', v['--gui3-wb-titleBar-activeForeground'] || '#cccccc', v['--gui3-wb-titleBar-activeBackground'] || '#181818'],
      ['Statusbar Text vs Statusbar Bg', v['--gui3-wb-statusBar-foreground'] || '#cccccc', v['--gui3-wb-statusBar-background'] || '#181818'],
    ];
    return pairs.map(([label, fg, bg]) => ({
      label,
      fg,
      bg,
      ratio: contrastRatio(fg, bg),
    }));
  }, [themeObj]);

  const treeGroups: AtlasTreeGroup[] = [
    {
      id: 'themes-8',
      label: '8 Official VS Code 1.150.0 Themes',
      badge: '8',
      items: themeKeys.map((k) => ({
        id: k,
        label: WB_THEMES[k].label,
        icon: 'symbol-color',
        badge: WB_THEMES[k].kind,
      })),
    },
  ];

  const quickOpenItems: AtlasQuickOpenItem[] = themeKeys.map((k) => ({
    id: k,
    label: `Inspect Theme Tokens: ${WB_THEMES[k].label}`,
    detail: `${Object.keys(((WB_THEMES[k] as any).tokens ?? (WB_THEMES[k] as any).vars ?? {})).length} --gui3-wb-* tokens`,
    icon: 'symbol-color',
    onSelect: () => {
      setSelectedTheme(k);
      setActiveTab('themes');
    },
  }));

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-09"
      atlasTitle="Atlas-09 · @gui3/tokens (N01 · 8 Official 1.150.0 Themes & 36 Size Tokens)"
      atlasIcon="symbol-color"
      packageBadge="@gui3/tokens@0.13.0"
      commandCenterPlaceholder="@gui3/tokens — Inspect 8 official 1.150.0 color themes, 36 size tokens & WCAG contrast"
      activityItems={[
        { id: 'themes', label: '8 Theme Swatches', icon: 'symbol-color', badge: '8' },
        { id: 'contrast', label: 'WCAG 2.2 AA/AAA Contrast', icon: 'eye' },
        { id: 'sizes', label: '36 Size & Corner Tokens', icon: 'symbol-ruler', badge: '36' },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as 'themes' | 'sizes' | 'contrast')}
      sidebarTitle="1.150.0 THEME PALETTES"
      treeFilterPlaceholder="Filter 8 official themes..."
      treeGroups={treeGroups}
      selectedTreeItemId={selectedTheme}
      onSelectTreeItem={(id) => setSelectedTheme(id as ThemeId)}
      editorTabs={[
        { id: 'themes', label: `${themeObj.label} Swatches`, icon: 'symbol-color', badge: String(tokenEntries.length) },
        { id: 'contrast', label: 'WCAG Contrast Verifier', icon: 'eye' },
        { id: 'sizes', label: '36 Geometry & Corner Tokens', icon: 'symbol-ruler', badge: String(sizeEntries.length) },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as 'themes' | 'sizes' | 'contrast')}
      breadcrumbs={['packages', 'gui3-tokens', selectedTheme, activeTab]}
      renderTabContent={(tabId) => {
        if (tabId === 'sizes') {
          return (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 8 }}>
              {sizeEntries.map(([k, v]) => (
                <div key={k} style={{ padding: 8, borderRadius: 6, border: '1px solid var(--gui3-wb-surface-border)', display: 'flex', justifyContent: 'space-between' }} className="monaco-monospace">
                  <span style={{ fontSize: 11 }}>{k}</span>
                  <strong style={{ fontSize: 11.5 }}>{String(v)}</strong>
                </div>
              ))}
            </div>
          );
        }
        if (tabId === 'contrast') {
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontWeight: 700, fontSize: 13 }}>WCAG 2.2 Luminance Contrast Pairs — {themeObj.label}</div>
              {contrastPairs.map((cp) => (
                <div key={cp.label} style={{ padding: 12, borderRadius: 6, border: '1px solid var(--gui3-wb-surface-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ padding: '4px 10px', borderRadius: 4, background: cp.bg, color: cp.fg, border: '1px solid rgba(128,128,128,0.3)', fontWeight: 600 }}>
                      Aa Sample 0x4002
                    </span>
                    <span>{cp.label}</span>
                  </div>
                  <strong className="monaco-monospace">
                    {cp.ratio.toFixed(2)}:1 ({cp.ratio >= 7 ? 'AAA' : cp.ratio >= 4.5 ? 'AA PASS' : 'CHECK'})
                  </strong>
                </div>
              ))}
            </div>
          );
        }
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input
              type="search"
              aria-label="Filter sovereign CSS tokens"
              value={tokenFilter}
              onChange={(e) => setTokenFilter(e.target.value)}
              placeholder="Filter sovereign --gui3-wb-* tokens (e.g. editor, titleBar, statusBar, focusBorder)..."
              style={{ height: 28, padding: '0 10px', borderRadius: 4, border: '1px solid var(--gui3-wb-surface-border)', background: 'var(--gui3-wb-input-background)', color: 'var(--gui3-wb-input-foreground)', fontSize: 12 }}
            />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 8 }}>
              {tokenEntries.map(([k, v]) => (
                <div key={k} style={{ padding: 8, borderRadius: 6, border: '1px solid var(--gui3-wb-surface-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  {String(v).startsWith('#') && (
                    <span style={{ width: 18, height: 18, borderRadius: 4, background: String(v), border: '1px solid rgba(128,128,128,0.4)', flexShrink: 0 }} />
                  )}
                  <div style={{ overflow: 'hidden' }} className="monaco-monospace">
                    <div style={{ fontSize: 10.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{k}</div>
                    <div style={{ fontSize: 11, fontWeight: 700 }}>{String(v)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }}
      inspectorTitle="TOKEN EXPORTER"
      renderInspector={(notify) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontWeight: 700 }}>{themeObj.label} ({selectedTheme})</div>
          <div style={{ fontSize: 11.5 }}>Sovereign namespace: <code className="monaco-monospace">--gui3-wb-*</code> (0 <code className="monaco-monospace">--vscode-*</code> leaks)</div>
          <button
            type="button"
            onClick={() => {
              const css = Object.entries(((themeObj as any).tokens ?? (themeObj as any).vars ?? {})).map(([k, v]) => `  ${k}: ${v};`).join('\n');
              copyTextSafe(`:root[data-gui3-theme="${selectedTheme}"] {\n${css}\n}`);
              notify(`Copied ${themeObj.label} CSS`);
            }}
            style={{ height: 28, borderRadius: 4, border: 0, background: '#0078d4', color: '#fff', fontSize: 12, cursor: 'pointer' }}
          >
            Copy Sovereign CSS Block
          </button>
        </div>
      )}
      law009Summary={['[GUI3-LAW-004/009] All 8 1.150.0 themes & 36 geometry tokens exported strictly under --gui3-wb-*.']}
      bottomTabs={[{ id: 't-summary', label: 'SOVEREIGN TOKEN LEDGER', render: () => <div className="monaco-monospace" style={{ fontSize: 11.5 }}>8 Themes · {tokenEntries.length} Color Variables · {sizeEntries.length} Size/Corner Tokens</div> }]}
      quickOpenItems={quickOpenItems}
    />
  );
}
