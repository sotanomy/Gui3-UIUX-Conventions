// Behavior models for SplitButton, Combobox, Tooltip, Popover, Tabs and CommandPalette.
// Focus targets are data-part names, or 'body' when nothing is focused.
import {createAdapter, pressCommand, menuCommand, changeCommand} from './commands.mjs';

// packages/gui3-primitives/src/SplitButton.tsx + CommandMenuTrigger.tsx + CommandMenuItems.tsx
export function splitButtonModel({label, menuLabel, items, primaryCommandId, menuCommandIds, entityId = 0}) {
  if (!menuLabel || !menuLabel.trim()) throw new TypeError('A split menu requires a nonblank label.');
  const adapter = createAdapter();
  const enabled = () => items.filter(item => !item.disabled);
  const m = {
    adapter, focus: 'body', open: false, activeItem: null,
    get group() { return {role: 'group', name: label}; },
    get primary() { return {role: 'button', name: label}; },
    get trigger() { return {role: 'button', name: menuLabel, haspopup: 'menu', expanded: m.open}; },
    get menu() { return m.open ? {role: 'menu', name: menuLabel, items: items.map(i => i.label)} : null; },
    press(key) {
      if (m.open) {
        const list = enabled();
        const at = list.findIndex(item => item.id === m.activeItem);
        if (key === 'ArrowDown' || key === 'ArrowUp') {
          const next = (at + (key === 'ArrowDown' ? 1 : -1) + list.length) % list.length; // roving focus loops
          m.activeItem = list[next].id; m.focus = 'split-menuitem-' + m.activeItem;
        } else if (key === 'Enter' || key === ' ') {
          const chosen = m.activeItem;
          m.open = false; m.activeItem = null; m.focus = 'split-menu-trigger'; // leave() restores the trigger
          adapter.emit(menuCommandIds[chosen], menuCommand(chosen, entityId));
        } else if (key === 'Escape') { m.open = false; m.activeItem = null; m.focus = 'split-menu-trigger'; }
        return m;
      }
      if (key === 'Tab') { m.focus = m.focus === 'split-primary' ? 'split-menu-trigger' : 'split-primary'; return m; }
      if ((key === 'Enter' || key === ' ') && m.focus === 'split-primary') adapter.emit(primaryCommandId, pressCommand(entityId));
      else if (m.focus === 'split-menu-trigger' && (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Enter' || key === ' ')) {
        const list = enabled();
        if (!list.length) return m; // menu disabled when no item is enabled
        const item = key === 'ArrowUp' ? list.at(-1) : list[0];
        m.open = true; m.activeItem = item.id; m.focus = 'split-menuitem-' + item.id;
      }
      return m;
    },
  };
  return m;
}

// packages/gui3-primitives/src/Combobox.tsx
export function comboboxModel({options, label, commandId, emptyText = 'No matches', entityId = 0, defaultValue}) {
  const adapter = createAdapter();
  const match = (option, query) => option.label.toLowerCase().includes(query.toLowerCase());
  const m = {
    adapter, focus: 'body', value: defaultValue, query: null, candidate: null, open: false,
    get role() { return 'combobox'; }, get name() { return label; },
    get displayed() { return m.query === null ? options : options.filter(o => match(o, m.query)); },
    get enabled() { return m.displayed.filter(o => !o.disabled); },
    get active() { return m.enabled.find(o => o.value === m.candidate); },
    get ariaExpanded() { return m.open; },
    get activeDescendant() { return m.open && m.active ? m.active.value : undefined; },
    get inputValue() { return m.open && m.query !== null ? m.query : (options.find(o => o.value === m.value)?.label ?? ''); },
    get listbox() {
      if (!m.open) return null;
      const rows = m.displayed.map(o => ({label: o.label, selected: o.value === m.value}));
      return {role: 'listbox', name: label, rows: rows.length ? rows : [{label: emptyText, selected: false, disabled: true}]};
    },
    close() { m.open = false; m.query = null; m.candidate = null; },
    type(text) {
      m.focus = 'combobox-input'; m.query = text;
      m.candidate = options.find(o => !o.disabled && match(o, text))?.value ?? null; m.open = true;
      return m;
    },
    press(key) {
      if (key === 'Tab') {
        if (m.focus === 'combobox-input') { if (m.open) m.close(); m.focus = 'body'; } else m.focus = 'combobox-input';
        return m;
      }
      if (m.focus !== 'combobox-input') return m;
      if (key === 'Click' && !m.open) { m.candidate = options.find(o => o.value === m.value)?.value ?? null; m.open = true; }
      else if (key === 'ArrowDown' || key === 'ArrowUp') {
        const dir = key === 'ArrowDown' ? 1 : -1, list = m.enabled;
        const cur = list.findIndex(o => o.value === m.active?.value);
        const next = cur < 0 ? (dir > 0 ? 0 : list.length - 1) : Math.min(list.length - 1, Math.max(0, cur + dir));
        m.candidate = list[next]?.value ?? null; m.open = true;
      } else if (key === 'Escape') m.close();
      else if (key === 'Enter' && m.open && m.active) {
        m.value = m.active.value;
        adapter.emit(commandId, changeCommand(m.value, entityId));
        m.close();
      }
      return m;
    },
  };
  return m;
}

// packages/gui3-primitives/src/Tooltip.tsx
export function tooltipModel({triggerLabel, description, commandId, entityId = 0}) {
  const adapter = createAdapter();
  const m = {
    adapter, focus: 'body', dismissed: false, focused: false,
    get trigger() { return {role: 'button', name: triggerLabel, describedBy: 'tooltip'}; },
    get visible() { return m.focused && !m.dismissed; },
    // Visible: role=tooltip panel. Otherwise a hidden span keeps the description reachable.
    get description() { return description; },
    get panel() { return m.visible ? {role: 'tooltip', text: description, focusable: false} : null; },
    press(key) {
      if (key === 'Tab') {
        if (m.focused) { m.focused = false; m.focus = 'body'; } else { m.focused = true; m.dismissed = false; m.focus = 'status-action'; }
      } else if (key === 'Escape' && m.visible) m.dismissed = true; // focus is not moved
      else if ((key === 'Enter' || key === ' ') && m.focus === 'status-action') adapter.emit(commandId, pressCommand(entityId));
      return m;
    },
  };
  return m;
}

// packages/gui3-primitives/src/Popover.tsx -> DisclosureSurface.tsx
export function popoverModel({triggerLabel, label, commandId, value = ''}) {
  if (!label || !label.trim()) throw new TypeError('An overlay dialog requires a nonblank label.');
  const adapter = createAdapter();
  const m = {
    adapter, focus: 'body', open: false, value,
    get trigger() { return {role: 'button', name: triggerLabel, haspopup: 'dialog', expanded: m.open}; },
    get panel() { return m.open ? {role: 'dialog', name: label} : null; },
    type(text) {
      if (!m.open || m.focus !== 'popover-field') return m;
      m.value = text; adapter.emit(commandId, changeCommand(text));
      return m;
    },
    press(key) {
      const activate = key === 'Click' || ((key === 'Enter' || key === ' ') && m.focus === 'popover-trigger');
      if (key === 'Tab' && !m.open) m.focus = 'popover-trigger';
      else if (activate) {
        if (m.open) { m.open = false; m.focus = 'popover-trigger'; } else { m.open = true; m.focus = 'popover-field'; } // focusFirst
      } else if (key === 'Escape' && m.open) { m.open = false; m.focus = 'popover-trigger'; } // overlay stack dismiss, trigger regains focus
      return m;
    },
  };
  return m;
}

// packages/gui3-containers/src/Tabs.tsx (roving focus from packages/gui3-ux-core/src/dom/roving-focus.js, loop = true)
export function tabsModel({label, items, activation = 'manual', commandId, defaultValue}) {
  const adapter = createAdapter();
  const enabled = () => items.filter(i => !i.disabled);
  const m = {
    adapter, focus: 'body', selected: items.find(i => i.id === defaultValue && !i.disabled)?.id ?? enabled()[0]?.id,
    get list() { return {role: 'tablist', name: label}; },
    get tabs() { return items.map(i => ({id: i.id, name: i.label, selected: i.id === m.selected, tabIndex: i.id === m.selected ? 0 : -1, disabled: !!i.disabled})); },
    get panel() { const i = items.find(x => x.id === m.selected); return {role: 'tabpanel', labelledBy: 'tab-' + i.id, content: i.content}; },
    focused() { return m.focus.startsWith('tab-') ? m.focus.slice(4) : null; },
    select(id) { if (id === m.selected) return; m.selected = id; adapter.emit(commandId, {value: id}); },
    press(key) {
      const current = m.focused();
      if (key === 'Tab') { m.focus = m.focus === 'body' ? 'tab-' + m.selected : 'body'; return m; }
      if (current === null) return m;
      const list = enabled(), at = list.findIndex(i => i.id === current);
      let next = null;
      if (key === 'ArrowRight') next = list[(at + 1) % list.length];
      else if (key === 'ArrowLeft') next = list[(at - 1 + list.length) % list.length];
      else if (key === 'Home') next = list[0];
      else if (key === 'End') next = list.at(-1);
      if (next) { m.focus = 'tab-' + next.id; if (activation === 'automatic') m.select(next.id); }
      else if (key === 'Enter' || key === ' ') m.select(current);
      return m;
    },
  };
  return m;
}

// packages/gui3-containers/src/CommandPalette.tsx + DialogSurface.tsx
export function commandPaletteModel({commands, invoker = 'palette-invoker'}) {
  const adapter = createAdapter();
  const m = {
    adapter, focus: invoker, open: false, query: '', activeId: null,
    get input() { return m.open ? {role: 'combobox', name: 'Search commands', expanded: true} : null; },
    get results() {
      const terms = m.query.trim().toLocaleLowerCase().split(/\s+/);
      return commands.filter(c => terms.every(t => [c.label, ...(c.keywords ?? [])].join(' ').toLocaleLowerCase().includes(t)));
    },
    get enabled() { return m.results.filter(c => !c.disabled); },
    get active() { return m.enabled.find(c => c.id === m.activeId) ?? m.enabled[0]; },
    get status() { return m.open && !m.results.length ? 'No matching commands' : null; },
    type(text) { if (m.open) { m.query = text; m.activeId = null; } return m; },
    close() { m.open = false; m.query = ''; m.activeId = null; m.focus = invoker; }, // returnFocusRef is the invoker
    press(key) {
      if (!m.open) { if (key === 'Enter' || key === ' ' || key === 'Click') { m.open = true; m.focus = 'palette-input'; } return m; }
      if (key === 'Escape') m.close();
      else if (key === 'Enter') { const c = m.active; if (c && !c.disabled) { m.close(); c.run(); adapter.emit(c.id); } }
      else if (m.active && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) {
        const list = m.enabled, prev = list.indexOf(m.active), last = list.length - 1;
        const next = key === 'Home' ? 0 : key === 'End' ? last : (prev + (key === 'ArrowDown' ? 1 : -1) + list.length) % list.length;
        m.activeId = list[next].id;
      }
      return m;
    },
  };
  return m;
}
