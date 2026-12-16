import React, { useMemo, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe, Icon } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import {
  Button,
  DENSITIES,
  Fact,
  Field,
  IconButton,
  Page,
  Readout,
  Search,
  Section,
  Segmented,
  Sep,
  Toolbar,
  tokenValue,
  type Density,
} from '../../../../packages/gui3-atlas-framework/core/inside-page';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

type Category = 'Actions' | 'Inputs' | 'Feedback and overlays';

interface PrimitiveSpec {
  readonly id: string;
  readonly exportName: string;
  readonly category: Category;
  readonly icon: string;
  readonly ariaRole: string;
  readonly keyboard: string;
  readonly subExports: readonly string[];
  readonly summary: string;
}

const PRIMITIVES: readonly PrimitiveSpec[] = [
  { id: 'Button', exportName: './Button', category: 'Actions', icon: 'play', ariaRole: 'button', keyboard: 'Enter / Space', subExports: ['Button', 'ButtonProps', 'ButtonVariant'], summary: 'Command button in primary, secondary, ghost and danger variants, with a busy state.' },
  { id: 'IconButton', exportName: './IconButton', category: 'Actions', icon: 'gear', ariaRole: 'button[aria-label]', keyboard: 'Enter / Space', subExports: ['IconButton', 'IconButtonProps'], summary: 'Square glyph button at the action target size; needs an accessible name.' },
  { id: 'SplitButton', exportName: './SplitButton', category: 'Actions', icon: 'chevron-down', ariaRole: 'group > button + button[aria-haspopup]', keyboard: 'Enter / Alt+ArrowDown', subExports: ['SplitButton', 'SplitButtonAction'], summary: 'Main command paired with a disclosure for related commands.' },
  { id: 'DropdownButton', exportName: './DropdownButton', category: 'Actions', icon: 'list-flat', ariaRole: 'button[aria-expanded]', keyboard: 'Enter / ArrowDown / Esc', subExports: ['DropdownButton', 'DropdownItem'], summary: 'One trigger that opens a menu of actions.' },
  { id: 'ToggleButton', exportName: './ToggleButton', category: 'Actions', icon: 'check', ariaRole: 'button[aria-pressed]', keyboard: 'Enter / Space', subExports: ['ToggleButton', 'ToggleButtonProps'], summary: 'Pressed or unpressed toolbar toggle, such as Regex or Match Case.' },
  { id: 'SegmentedButton', exportName: './SegmentedButton', category: 'Actions', icon: 'symbol-enum', ariaRole: 'radiogroup > radio', keyboard: 'ArrowLeft / ArrowRight', subExports: ['SegmentedButton', 'SegmentOption'], summary: 'One value out of two to five, such as NRZ, PAM4 or PAM6.' },
  { id: 'ButtonGroup', exportName: './ButtonGroup', category: 'Actions', icon: 'symbol-array', ariaRole: 'toolbar', keyboard: 'Roving ArrowLeft / ArrowRight', subExports: ['ButtonGroup', 'ButtonGroupProps'], summary: 'Joined group of actions with one Tab stop.' },
  { id: 'CloseButton', exportName: './CloseButton', category: 'Actions', icon: 'close', ariaRole: 'button', keyboard: 'Enter / Space', subExports: ['CloseButton'], summary: 'Close control for tabs, dialogs and notifications.' },
  { id: 'CopyButton', exportName: './CopyButton', category: 'Actions', icon: 'copy', ariaRole: 'button + status', keyboard: 'Enter / Space', subExports: ['CopyButton', 'useClipboardFeedback'], summary: 'Copies to the clipboard and announces the result.' },
  { id: 'Input', exportName: './Input', category: 'Inputs', icon: 'edit', ariaRole: 'textbox / searchbox', keyboard: 'Type / Esc clears', subExports: ['Input', 'InputProps', 'SearchInput'], summary: 'Text field with optional leading and trailing glyphs.' },
  { id: 'Select', exportName: './Select', category: 'Inputs', icon: 'list-selection', ariaRole: 'combobox', keyboard: 'Space / ArrowUp / ArrowDown', subExports: ['Select', 'SelectOption'], summary: 'Drop-down list that shows the picked entry.' },
  { id: 'Combobox', exportName: './Combobox', category: 'Inputs', icon: 'search', ariaRole: 'combobox + listbox', keyboard: 'Type / ArrowUp / ArrowDown / Enter', subExports: ['Combobox', 'ComboboxOption'], summary: 'Type-ahead picker for registers, signals and icons; IME safe.' },
  { id: 'Badge', exportName: './Badge', category: 'Feedback and overlays', icon: 'tag', ariaRole: 'status', keyboard: '—', subExports: ['Badge', 'CounterBadge'], summary: 'Counter or state badge: neutral, accent, success, warning or error.' },
  { id: 'Kbd', exportName: './Kbd', category: 'Feedback and overlays', icon: 'record-keys', ariaRole: 'kbd', keyboard: '—', subExports: ['Kbd', 'Keychord'], summary: 'Key chord shown for the current platform (Ctrl+K or Cmd+K).' },
  { id: 'Popover', exportName: './Popover', category: 'Feedback and overlays', icon: 'window', ariaRole: 'dialog', keyboard: 'Esc dismisses', subExports: ['Popover', 'PopoverTrigger', 'PopoverContent'], summary: 'Anchored floating surface for filters and quick edits.' },
  { id: 'Tooltip', exportName: './Tooltip', category: 'Feedback and overlays', icon: 'comment', ariaRole: 'tooltip', keyboard: 'Focus / Hover / Esc', subExports: ['Tooltip', 'TooltipProvider'], summary: 'Hoverable, dismissible description and shortcut tip.' },
  { id: 'HoverCard', exportName: './HoverCard', category: 'Feedback and overlays', icon: 'info', ariaRole: 'region', keyboard: 'Focus / Esc', subExports: ['HoverCard', 'HoverCardBody'], summary: 'Register or symbol preview after a delayed hover or on focus.' },
  { id: 'Skeleton', exportName: './Skeleton', category: 'Feedback and overlays', icon: 'loading', ariaRole: 'progressbar[aria-busy]', keyboard: '—', subExports: ['Skeleton', 'SkeletonRow'], summary: 'Placeholder for panels and charts that are loading; still under reduced motion.' },
];

const CATEGORIES: readonly Category[] = ['Actions', 'Inputs', 'Feedback and overlays'];
const EXPORT_COUNT = PRIMITIVES.reduce((n, p) => n + p.subExports.length, 0);

type Tab = 'families' | 'states' | 'aria';
type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

const VARIANT_OPTIONS: readonly { value: Variant; label: string }[] = [
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'ghost', label: 'Ghost' },
  { value: 'danger', label: 'Danger' },
];
const DENSITY_OPTIONS = DENSITIES.map((d) => ({ value: d, label: d[0].toUpperCase() + d.slice(1) }));
const MODULATIONS = [
  { value: 'NRZ', label: 'NRZ' },
  { value: 'PAM4', label: 'PAM4' },
  { value: 'PAM6', label: 'PAM6' },
] as const;

// Ghost and danger have no kit class; they take theme variables only.
const VARIANT_STYLE: Partial<Record<Variant, React.CSSProperties>> = {
  ghost: { background: 'transparent', color: 'var(--gui3-wb-foreground)', borderColor: 'var(--ip-widget-border)' },
  danger: { background: 'var(--gui3-wb-errorForeground)', color: 'var(--gui3-wb-button-foreground)' },
};

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('families');
  const [selectedId, setSelectedId] = useState<string>('Button');
  const [filter, setFilter] = useState('');
  const [variant, setVariant] = useState<Variant>('primary');
  const [density, setDensity] = useState<Density>('dense');
  const [disabled, setDisabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pressed, setPressed] = useState(true);
  const [segMode, setSegMode] = useState<'NRZ' | 'PAM4' | 'PAM6'>('PAM6');
  const [inputVal, setInputVal] = useState('SERDES_448G_LANE0');
  const [selectVal, setSelectVal] = useState('PLL_SERDES_B');

  const selected = PRIMITIVES.find((p) => p.id === selectedId) ?? PRIMITIVES[0];
  const shown = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return PRIMITIVES;
    return PRIMITIVES.filter((p) => [p.id, p.category, p.ariaRole, p.summary, ...p.subExports].some((v) => v.toLowerCase().includes(q)));
  }, [filter]);

  const select = (id: string) => setSelectedId(id);

  const treeGroups: AtlasTreeGroup[] = CATEGORIES.map((cat) => {
    const list = PRIMITIVES.filter((p) => p.category === cat);
    return {
      id: cat,
      label: cat,
      badge: list.length,
      items: list.map((p) => ({ id: p.id, label: p.id, icon: p.icon, badge: p.subExports.length })),
    };
  });

  const quickOpenItems: AtlasQuickOpenItem[] = PRIMITIVES.map((p) => ({
    id: p.id,
    label: p.id,
    detail: `${p.category} · ${p.ariaRole}`,
    icon: p.icon,
    onSelect: () => {
      setSelectedId(p.id);
      setActiveTab('families');
    },
  }));

  const familyTable = (columns: 'families' | 'aria') => (
    <table className="ip-table" aria-label={columns === 'aria' ? 'Roles, keys and exports' : 'Primitive families'}>
      {columns === 'families' ? (
        <colgroup>
          <col style={{ width: '20ch' }} />
          <col style={{ width: '22ch' }} />
          <col />
        </colgroup>
      ) : (
        <colgroup>
          <col style={{ width: '20ch' }} />
          <col style={{ width: '20%' }} />
          <col style={{ width: '22%' }} />
          <col style={{ width: '8ch' }} />
          <col />
        </colgroup>
      )}
      <thead>
        {columns === 'families' ? (
          <tr>
            <th scope="col">Component</th>
            <th scope="col">Category</th>
            <th scope="col">Description</th>
          </tr>
        ) : (
          <tr>
            <th scope="col">Component</th>
            <th scope="col">Role</th>
            <th scope="col">Keys</th>
            <th scope="col" className="ip-num">Exports</th>
            <th scope="col">Names</th>
          </tr>
        )}
      </thead>
      <tbody>
        {shown.map((p) => (
          <tr key={p.id} aria-selected={p.id === selected.id} onClick={() => select(p.id)}>
            <td>
              <span className="ip-row">
                <Icon name={p.icon} />
                <span className="ip-mono ip-ellipsis">{p.id}</span>
              </span>
            </td>
            {columns === 'families' ? (
              <>
                <td>{p.category}</td>
                <td title={p.summary}>{p.summary}</td>
              </>
            ) : (
              <>
                <td className="ip-mono" title={p.ariaRole}>{p.ariaRole}</td>
                <td title={p.keyboard}>{p.keyboard}</td>
                <td className="ip-num">{p.subExports.length}</td>
                <td className="ip-mono" title={p.subExports.join(', ')}>{p.subExports.join(', ')}</td>
              </>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );

  const listToolbar = (label: string) => (
    <Toolbar label={label}>
      <Search label="Filter primitives" value={filter} onChange={setFilter} />
      <Sep />
      <IconButton icon="copy" label={`Copy the import for ${selected.id}`} onClick={() => copyTextSafe(`import { ${selected.id} } from '@gui3/primitives/${selected.id}';`)} />
    </Toolbar>
  );

  const familiesPage = (
    <Page label="Primitive families">
      {listToolbar('Family actions')}
      <div className="ip-scroll ip-grow">
        {familyTable('families')}
        {shown.length === 0 && <div className="ip-empty">No primitive matches the filter.</div>}
      </div>
      <Readout
        label="Families readout"
        items={[
          ['Shown', shown.length],
          ['Families', PRIMITIVES.length],
          ['Exports', EXPORT_COUNT],
          ['Selected', selected.id],
        ]}
      />
    </Page>
  );

  const ariaPage = (
    <Page label="Roles, keys and exports">
      {listToolbar('Contract actions')}
      <div className="ip-scroll ip-grow">
        {familyTable('aria')}
        {shown.length === 0 && <div className="ip-empty">No primitive matches the filter.</div>}
      </div>
      <Readout label="Contract readout" items={[['Shown', shown.length], ['Exports', EXPORT_COUNT]]} />
    </Page>
  );

  const busyLabel = loading ? 'Running synthesis' : 'Run synthesis';
  const statesPage = (
    <Page label="Variant and density">
      <Toolbar label="State controls">
        <Segmented label="Button variant" value={variant} options={VARIANT_OPTIONS} onChange={setVariant} />
        <Sep />
        <Segmented label="Density" value={density} options={DENSITY_OPTIONS} onChange={setDensity} />
        <Sep />
        <label className="ip-check">
          <input type="checkbox" checked={disabled} onChange={(e) => setDisabled(e.target.checked)} />
          Disabled
        </label>
        <label className="ip-check">
          <input type="checkbox" checked={loading} onChange={(e) => setLoading(e.target.checked)} />
          Busy
        </label>
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <div className="ip-tokens ip-form" data-gui3-density={density === 'default' ? undefined : density}>
          <Section title="Actions">
            <Field label="Button">
              {(id) => (
                <span className="ip-row">
                  {variant === 'primary' || variant === 'secondary' ? (
                    <Button id={id} primary={variant === 'primary'} disabled={disabled || loading}>
                      <Icon name={loading ? 'loading' : 'play'} />
                      {busyLabel}
                    </Button>
                  ) : (
                    <button id={id} type="button" className="ip-btn" style={VARIANT_STYLE[variant]} disabled={disabled || loading}>
                      <Icon name={loading ? 'loading' : 'play'} />
                      {busyLabel}
                    </button>
                  )}
                </span>
              )}
            </Field>
            <Field label="Toggle">
              {(id) => (
                <span className="ip-row">
                  <IconButton id={id} icon="regex" label="Use regular expression" pressed={pressed} disabled={disabled} onClick={() => setPressed((p) => !p)} />
                  <span className="ip-small ip-muted">{pressed ? 'On' : 'Off'}</span>
                </span>
              )}
            </Field>
            <Field label="Segmented">
              {() => <Segmented label="Modulation" value={segMode} options={MODULATIONS} onChange={setSegMode} />}
            </Field>
          </Section>
          <Section title="Inputs">
            <Field label="Signal">
              {(id) => (
                <input id={id} className="ip-input ip-mono ip-w-field" disabled={disabled} value={inputVal} onChange={(e) => setInputVal(e.target.value)} />
              )}
            </Field>
            <Field label="Clock domain">
              {(id) => (
                <select id={id} className="ip-select ip-w-field" disabled={disabled} value={selectVal} onChange={(e) => setSelectVal(e.target.value)}>
                  <option value="PLL_CORE_A">PLL_CORE_A, 2.4 GHz</option>
                  <option value="PLL_SERDES_B">PLL_SERDES_B, 56 GHz</option>
                  <option value="PLL_NOC_C">PLL_NOC_C, 1.8 GHz</option>
                </select>
              )}
            </Field>
          </Section>
        </div>
      </div>
      <Readout
        label="State readout"
        items={[
          ['Variant', variant],
          ['Density', density],
          ['Control height', tokenValue('--ip-density-control-height', density)],
          ['Modulation', segMode],
        ]}
      />
    </Page>
  );

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-04"
      atlasIcon="symbol-class"
      commandCenterPlaceholder="Search primitive families"
      activityItems={[
        { id: 'families', title: 'Families', icon: 'symbol-class', badge: PRIMITIVES.length },
        { id: 'states', title: 'Variant and density', railLabel: 'Variant', icon: 'sliders' },
        { id: 'aria', title: 'Roles, keys and exports', railLabel: 'Roles', icon: 'shield', badge: EXPORT_COUNT },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as Tab)}
      sidebarTitle="Primitives"
      treeFilterPlaceholder="Filter primitives"
      treeGroups={treeGroups}
      selectedTreeItemId={selected.id}
      onSelectTreeItem={select}
      editorTabs={[
        { id: 'families', label: 'Families', icon: 'symbol-class', badge: shown.length },
        { id: 'states', label: 'Variant and density', icon: 'sliders' },
        { id: 'aria', label: 'Roles, keys and exports', icon: 'shield' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as Tab)}
      breadcrumbs={['primitives', selected.category, selected.id]}
      fillEditor
      renderTabContent={(tabId) => (tabId === 'aria' ? ariaPage : tabId === 'states' ? statesPage : familiesPage)}
      inspectorTitle="Primitive"
      renderInspector={(notify) => {
        const snippet = `import { ${selected.id} } from '@gui3/primitives/${selected.id}';\n\n<${selected.id} variant="${variant}" size="${density}"${disabled ? ' disabled' : ''} />`;
        return (
          <>
            <Fact label="Component" value={selected.id} />
            <Fact label="Subpath" value={selected.exportName} />
            <Fact label="Role" value={selected.ariaRole} />
            <Fact label="Keys" value={selected.keyboard} />
            <Fact label="Exports" value={selected.subExports.length} />
            <span className="ip-small ip-muted">{selected.summary}</span>
            <pre className="ip-code ip-scroll">{snippet}</pre>
            <span className="ip-row">
              <Button
                onClick={() => {
                  copyTextSafe(snippet);
                  notify(`Copied the ${selected.id} import`);
                }}
              >
                Copy import
              </Button>
            </span>
          </>
        );
      }}
      law009Summary={['Primitives atlas: every control family reads the workbench theme and the inside-page tokens.']}
      bottomTabs={[
        {
          id: 'exports',
          label: 'Exports',
          render: () => (
            <ul className="ip-list ip-mono" aria-label="Exports">
              {PRIMITIVES.map((p) => (
                <li key={p.id}>
                  <span>{p.exportName}</span>
                  <span className="ip-muted ip-ellipsis">{p.subExports.join(', ')}</span>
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
