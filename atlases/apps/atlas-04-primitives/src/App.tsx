import React, { useMemo, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe, Icon } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

interface PrimitiveSpec {
  readonly id: string;
  readonly exportName: string;
  readonly category: 'Actions & Buttons' | 'Inputs & Selection' | 'Feedback, Overlays & Display';
  readonly icon: string;
  readonly ariaRole: string;
  readonly keyboard: string;
  readonly subExports: readonly string[];
  readonly summary: string;
}

const PRIMITIVES_18: readonly PrimitiveSpec[] = [
  { id: 'Button', exportName: './Button', category: 'Actions & Buttons', icon: 'play', ariaRole: 'button', keyboard: 'Enter / Space', subExports: ['Button', 'ButtonProps', 'ButtonVariant'], summary: 'Primary, secondary, ghost & danger command button with busy spinner.' },
  { id: 'IconButton', exportName: './IconButton', category: 'Actions & Buttons', icon: 'gear', ariaRole: 'button[aria-label]', keyboard: 'Enter / Space', subExports: ['IconButton', 'IconButtonProps'], summary: '24px/28px square Codicon action button requiring accessible aria-label.' },
  { id: 'SplitButton', exportName: './SplitButton', category: 'Actions & Buttons', icon: 'chevron-down', ariaRole: 'group > button + button[aria-haspopup]', keyboard: 'Enter / Alt+ArrowDown', subExports: ['SplitButton', 'SplitButtonAction'], summary: '16px primary command paired with 12px compact disclosure trigger.' },
  { id: 'DropdownButton', exportName: './DropdownButton', category: 'Actions & Buttons', icon: 'list-flat', ariaRole: 'button[aria-expanded]', keyboard: 'Enter / ArrowDown / Esc', subExports: ['DropdownButton', 'DropdownItem'], summary: 'Single-trigger action menu button opening top-layer option list.' },
  { id: 'ToggleButton', exportName: './ToggleButton', category: 'Actions & Buttons', icon: 'check', ariaRole: 'button[aria-pressed]', keyboard: 'Enter / Space', subExports: ['ToggleButton', 'ToggleButtonProps'], summary: 'Stateful pressed/unpressed toolbar toggle (Regex, Match Case, Whole Word).' },
  { id: 'SegmentedButton', exportName: './SegmentedButton', category: 'Actions & Buttons', icon: 'symbol-enum', ariaRole: 'radiogroup > radio', keyboard: 'ArrowLeft / ArrowRight', subExports: ['SegmentedButton', 'SegmentOption'], summary: 'Mutually exclusive single-row mode switcher (NRZ / PAM4 / PAM6).' },
  { id: 'ButtonGroup', exportName: './ButtonGroup', category: 'Actions & Buttons', icon: 'symbol-array', ariaRole: 'toolbar', keyboard: 'Roving ArrowLeft/Right', subExports: ['ButtonGroup', 'ButtonGroupProps'], summary: 'Joined border-shared action cluster with roving tabindex.' },
  { id: 'CloseButton', exportName: './CloseButton', category: 'Actions & Buttons', icon: 'close', ariaRole: 'button', keyboard: 'Enter / Space', subExports: ['CloseButton'], summary: '12px compact tab, dialog, and notification toast close control.' },
  { id: 'CopyButton', exportName: './CopyButton', category: 'Actions & Buttons', icon: 'copy', ariaRole: 'button + status', keyboard: 'Enter / Space', subExports: ['CopyButton', 'useClipboardFeedback'], summary: 'Clipboard copy trigger with 2s check-icon & aria-live announcement.' },
  { id: 'Input', exportName: './Input', category: 'Inputs & Selection', icon: 'edit', ariaRole: 'textbox / searchbox', keyboard: 'Type / Esc clear', subExports: ['Input', 'InputProps', 'SearchInput'], summary: 'VS Code 1.150.0 input box with prefix/suffix glyphs & focus border.' },
  { id: 'Select', exportName: './Select', category: 'Inputs & Selection', icon: 'list-selection', ariaRole: 'combobox', keyboard: 'Space / ArrowUp/Down', subExports: ['Select', 'SelectOption'], summary: 'Themed compact dropdown select aligned to 26px/28px row grid.' },
  { id: 'Combobox', exportName: './Combobox', category: 'Inputs & Selection', icon: 'search', ariaRole: 'combobox + listbox', keyboard: 'Type / ArrowUp/Down / Enter', subExports: ['Combobox', 'ComboboxOption'], summary: 'IME-safe typeahead filterable picker for registers, signals & icons.' },
  { id: 'Badge', exportName: './Badge', category: 'Feedback, Overlays & Display', icon: 'tag', ariaRole: 'status', keyboard: '—', subExports: ['Badge', 'CounterBadge'], summary: 'Semantic pill/counter badge (neutral, accent, success, warning, error).' },
  { id: 'Kbd', exportName: './Kbd', category: 'Feedback, Overlays & Display', icon: 'record-keys', ariaRole: 'kbd', keyboard: '—', subExports: ['Kbd', 'Keychord'], summary: 'Platform-aware keycap chord badge (Ctrl+K / Cmd+K).' },
  { id: 'Popover', exportName: './Popover', category: 'Feedback, Overlays & Display', icon: 'window', ariaRole: 'dialog', keyboard: 'Esc light-dismiss', subExports: ['Popover', 'PopoverTrigger', 'PopoverContent'], summary: '0px-reflow anchored floating surface for table filters & inspectors.' },
  { id: 'Tooltip', exportName: './Tooltip', category: 'Feedback, Overlays & Display', icon: 'comment', ariaRole: 'tooltip', keyboard: 'Focus / Hover / Esc', subExports: ['Tooltip', 'TooltipProvider'], summary: 'WCAG 1.4.13 hoverable/dismissible shortcut & description tooltip.' },
  { id: 'HoverCard', exportName: './HoverCard', category: 'Feedback, Overlays & Display', icon: 'info', ariaRole: 'region', keyboard: 'Focus / Esc', subExports: ['HoverCard', 'HoverCardBody'], summary: 'Rich register/symbol preview card on delayed hover or focus.' },
  { id: 'Skeleton', exportName: './Skeleton', category: 'Feedback, Overlays & Display', icon: 'loading', ariaRole: 'progressbar[aria-busy]', keyboard: '—', subExports: ['Skeleton', 'SkeletonRow'], summary: 'Reduced-motion-safe shimmer placeholder for async panels & charts.' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'gallery' | 'states' | 'aria'>('gallery');
  const [selectedId, setSelectedId] = useState<string>('Button');
  const [variant, setVariant] = useState<'primary' | 'secondary' | 'ghost' | 'danger'>('primary');
  const [density, setDensity] = useState<'compact' | 'default' | 'comfortable'>('default');
  const [disabled, setDisabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pressed, setPressed] = useState(true);
  const [segMode, setSegMode] = useState<'NRZ' | 'PAM4' | 'PAM6'>('PAM6');
  const [inputVal, setInputVal] = useState('SERDES_448G_LANE0');
  const [selectVal, setSelectVal] = useState('PLL_SERDES_B');

  const selected = PRIMITIVES_18.find((p) => p.id === selectedId) ?? PRIMITIVES_18[0];
  const hPx = density === 'compact' ? 24 : density === 'comfortable' ? 32 : 28;

  const treeGroups: AtlasTreeGroup[] = useMemo(() => {
    const cats = ['Actions & Buttons', 'Inputs & Selection', 'Feedback, Overlays & Display'] as const;
    return cats.map((cat) => {
      const list = PRIMITIVES_18.filter((p) => p.category === cat);
      return {
        id: cat,
        label: cat,
        badge: String(list.length),
        items: list.map((p) => ({
          id: p.id,
          label: `<${p.id} />`,
          icon: p.icon,
          badge: `${p.subExports.length} exp`,
        })),
      };
    });
  }, []);

  const quickOpenItems: AtlasQuickOpenItem[] = useMemo(
    () =>
      PRIMITIVES_18.map((p) => ({
        id: p.id,
        label: `<${p.id} /> — @gui3/primitives/${p.id}`,
        detail: `${p.category} · ARIA ${p.ariaRole}`,
        icon: p.icon,
        onSelect: () => {
          setSelectedId(p.id);
          setActiveTab('gallery');
        },
      })),
    []
  );

  const btnBg =
    variant === 'primary'
      ? 'var(--gui3-wb-button-background, #0078d4)'
      : variant === 'danger'
      ? '#c72e0f'
      : variant === 'secondary'
      ? 'var(--gui3-wb-button-secondaryBackground, #313131)'
      : 'transparent';
  const btnFg =
    variant === 'ghost'
      ? 'var(--gui3-wb-foreground)'
      : variant === 'secondary'
      ? 'var(--gui3-wb-button-secondaryForeground, #cccccc)'
      : '#ffffff';

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-04"
      atlasTitle="Atlas-04 · @gui3/primitives (N06 · 18 Families · 37 Exports)"
      atlasIcon="symbol-class"
      packageBadge="@gui3/primitives@0.13.0"
      commandCenterPlaceholder="@gui3/primitives — Search 18 N06 families, 37 subpath exports & ARIA contracts"
      activityItems={[
        { id: 'gallery', label: '18 Primitive Families', icon: 'symbol-class', badge: '18' },
        { id: 'states', label: 'Interactive State Matrix', icon: 'sliders' },
        { id: 'aria', label: 'ARIA & 37 Exports Contract', icon: 'shield', badge: '37' },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as 'gallery' | 'states' | 'aria')}
      sidebarTitle="N06 PRIMITIVES EXPLORER"
      treeFilterPlaceholder="Filter 18 primitive families..."
      treeGroups={treeGroups}
      selectedTreeItemId={selected.id}
      onSelectTreeItem={(id) => setSelectedId(id)}
      editorTabs={[
        { id: 'gallery', label: '18 Primitives Gallery', icon: 'symbol-class', badge: '18' },
        { id: 'states', label: 'Variant & Density Lab', icon: 'sliders' },
        { id: 'aria', label: '37 Exports & ARIA Matrix', icon: 'shield', badge: '37' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as 'gallery' | 'states' | 'aria')}
      breadcrumbs={['packages', 'gui3-primitives', selected.category, selected.id]}
      renderTabContent={(tabId) => {
        if (tabId === 'aria') {
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>
                @gui3/primitives@0.13.0 — Complete 37-Export Subpath & WCAG 2.2 AA Keyboard Matrix
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--gui3-wb-surface-border)' }}>
                    <th style={{ padding: 6 }}>Component</th>
                    <th style={{ padding: 6 }}>Subpath</th>
                    <th style={{ padding: 6 }}>ARIA Role</th>
                    <th style={{ padding: 6 }}>Keyboard Contract</th>
                    <th style={{ padding: 6 }}>Exports</th>
                  </tr>
                </thead>
                <tbody>
                  {PRIMITIVES_18.map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => setSelectedId(p.id)}
                      style={{
                        cursor: 'pointer',
                        borderBottom: '1px solid rgba(128,128,128,0.14)',
                        background: p.id === selected.id ? 'var(--gui3-wb-list-activeSelectionBackground)' : 'transparent',
                      }}
                    >
                      <td style={{ padding: 6, fontWeight: 600 }}>{`<${p.id} />`}</td>
                      <td style={{ padding: 6 }} className="monaco-monospace">{p.exportName}</td>
                      <td style={{ padding: 6 }} className="monaco-monospace">{p.ariaRole}</td>
                      <td style={{ padding: 6 }}>{p.keyboard}</td>
                      <td style={{ padding: 6 }} className="monaco-monospace">{p.subExports.join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div
              style={{
                padding: 12,
                borderRadius: 6,
                border: '1px solid var(--gui3-wb-surface-border)',
                background: 'var(--gui3-wb-sideBar-background)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <strong style={{ fontSize: 12 }}>Live State Controls:</strong>
              {(['primary', 'secondary', 'ghost', 'danger'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVariant(v)}
                  style={{
                    height: 24,
                    padding: '0 8px',
                    borderRadius: 4,
                    border: '1px solid var(--gui3-wb-surface-border)',
                    background: variant === v ? '#0078d4' : 'transparent',
                    color: variant === v ? '#fff' : 'inherit',
                    fontSize: 11.5,
                    cursor: 'pointer',
                  }}
                >
                  {v}
                </button>
              ))}
              <select
                aria-label="Density mode"
                value={density}
                onChange={(e) => setDensity(e.target.value as 'compact' | 'default' | 'comfortable')}
                style={{
                  height: 24,
                  padding: '0 6px',
                  borderRadius: 4,
                  background: 'var(--gui3-wb-input-background)',
                  color: 'var(--gui3-wb-input-foreground)',
                  border: '1px solid var(--gui3-wb-surface-border)',
                  fontSize: 11.5,
                }}
              >
                <option value="compact">Compact (24px)</option>
                <option value="default">Default (28px)</option>
                <option value="comfortable">Comfortable (32px)</option>
              </select>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11.5 }}>
                <input type="checkbox" aria-label="Disabled state" checked={disabled} onChange={(e) => setDisabled(e.target.checked)} />
                Disabled
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11.5 }}>
                <input type="checkbox" aria-label="Loading state" checked={loading} onChange={(e) => setLoading(e.target.checked)} />
                Loading
              </label>
            </div>

            <div
              style={{
                padding: 14,
                borderRadius: 6,
                border: '1px solid var(--gui3-wb-focusBorder)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <button
                type="button"
                disabled={disabled}
                style={{
                  height: hPx,
                  padding: '0 12px',
                  borderRadius: 4,
                  border: variant === 'ghost' ? '1px solid var(--gui3-wb-surface-border)' : 'none',
                  background: btnBg,
                  color: btnFg,
                  opacity: disabled ? 0.45 : 1,
                  cursor: disabled ? 'not-allowed' : 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                <Icon name={loading ? 'loading' : 'play'} size={14} />
                <span>{loading ? 'Synthesizing...' : 'Run Synthesis'}</span>
              </button>

              <button
                type="button"
                aria-pressed={pressed}
                disabled={disabled}
                onClick={() => setPressed((p) => !p)}
                style={{
                  height: hPx,
                  padding: '0 10px',
                  borderRadius: 4,
                  border: '1px solid var(--gui3-wb-surface-border)',
                  background: pressed ? 'var(--gui3-wb-list-activeSelectionBackground)' : 'transparent',
                  color: pressed ? 'var(--gui3-wb-list-activeSelectionForeground)' : 'inherit',
                  fontSize: 12,
                  cursor: 'pointer',
                }}
              >
                Match Regex: {pressed ? 'ON' : 'OFF'}
              </button>

              <div role="radiogroup" aria-label="Modulation mode" style={{ display: 'inline-flex', border: '1px solid var(--gui3-wb-surface-border)', borderRadius: 4, overflow: 'hidden' }}>
                {(['NRZ', 'PAM4', 'PAM6'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={segMode === m}
                    onClick={() => setSegMode(m)}
                    style={{
                      height: hPx,
                      padding: '0 10px',
                      border: 0,
                      background: segMode === m ? '#0078d4' : 'transparent',
                      color: segMode === m ? '#fff' : 'inherit',
                      fontSize: 11.5,
                      cursor: 'pointer',
                    }}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <input
                type="text"
                aria-label="Signal identifier input"
                disabled={disabled}
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                style={{
                  height: hPx,
                  padding: '0 8px',
                  borderRadius: 4,
                  border: '1px solid var(--gui3-wb-surface-border)',
                  background: 'var(--gui3-wb-input-background)',
                  color: 'var(--gui3-wb-input-foreground)',
                  fontSize: 12,
                }}
              />

              <select
                aria-label="Clock domain selector"
                disabled={disabled}
                value={selectVal}
                onChange={(e) => setSelectVal(e.target.value)}
                style={{
                  height: hPx,
                  padding: '0 8px',
                  borderRadius: 4,
                  border: '1px solid var(--gui3-wb-surface-border)',
                  background: 'var(--gui3-wb-input-background)',
                  color: 'var(--gui3-wb-input-foreground)',
                  fontSize: 12,
                }}
              >
                <option value="PLL_CORE_A">PLL_CORE_A (2.4 GHz)</option>
                <option value="PLL_SERDES_B">PLL_SERDES_B (56 GHz)</option>
                <option value="PLL_NOC_C">PLL_NOC_C (1.8 GHz)</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 10 }}>
              {PRIMITIVES_18.map((p) => {
                const active = p.id === selected.id;
                return (
                  <div
                    key={p.id}
                    onClick={() => setSelectedId(p.id)}
                    style={{
                      padding: 10,
                      borderRadius: 6,
                      cursor: 'pointer',
                      border: active ? '1px solid var(--gui3-wb-focusBorder)' : '1px solid var(--gui3-wb-surface-border)',
                      background: 'var(--gui3-wb-sideBar-background)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 5,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <strong style={{ fontSize: 12.5, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Icon name={p.icon} size={14} />
                        <span>{`<${p.id} />`}</span>
                      </strong>
                      <code className="monaco-monospace" style={{ fontSize: 10.5, opacity: 0.8 }}>{p.exportName}</code>
                    </div>
                    <div style={{ fontSize: 11.5, opacity: 0.86 }}>{p.summary}</div>
                    <div className="monaco-monospace" style={{ fontSize: 10.5, opacity: 0.72 }}>
                      role={p.ariaRole} · {p.keyboard}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }}
      inspectorTitle="PRIMITIVE INSPECTOR"
      renderInspector={(notify) => {
        const snippet = `import { ${selected.id} } from '@gui3/primitives/${selected.id}';\n\n<${selected.id} variant="${variant}" size="${density}"${disabled ? ' disabled' : ''} />`;
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 13 }}>{`<${selected.id} />`}</div>
            <div style={{ fontSize: 11.5, opacity: 0.88 }}>{selected.summary}</div>
            <div className="monaco-monospace" style={{ fontSize: 11, padding: 8, borderRadius: 4, background: 'var(--gui3-wb-input-background)' }}>
              <div>Subpath: @gui3/primitives/{selected.id}</div>
              <div>ARIA: {selected.ariaRole}</div>
              <div>Keys: {selected.keyboard}</div>
              <div>Exports: {selected.subExports.join(', ')}</div>
            </div>
            <pre className="monaco-monospace" style={{ fontSize: 11, padding: 8, borderRadius: 4, background: 'var(--gui3-wb-input-background)', overflowX: 'auto', margin: 0 }}>
              {snippet}
            </pre>
            <button
              type="button"
              onClick={() => {
                copyTextSafe(snippet);
                notify(`Copied <${selected.id} /> JSX`);
              }}
              style={{
                height: 28,
                borderRadius: 4,
                border: '1px solid var(--gui3-wb-surface-border)',
                background: 'var(--gui3-wb-button-background, #0078d4)',
                color: '#fff',
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              Copy Import & JSX
            </button>
          </div>
        );
      }}
      law009Summary={[
        '[GUI3-LAW-004] Zero raw unstyled controls inside product panes; all 18 N06 families consume sovereign --gui3-wb-* tokens.',
      ]}
      bottomTabs={[
        {
          id: 'exports-37',
          label: '37 SUBPATH EXPORTS (@gui3/primitives@0.13.0)',
          render: () => (
            <div className="monaco-monospace" style={{ fontSize: 11.5 }}>
              {PRIMITIVES_18.flatMap((p) => p.subExports).join(' · ')}
            </div>
          ),
        },
      ]}
      quickOpenItems={quickOpenItems}
    />
  );
}
