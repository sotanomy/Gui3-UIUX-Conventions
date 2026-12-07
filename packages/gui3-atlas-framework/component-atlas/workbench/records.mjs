// GUI3 Iteration 0029 slot 02: Workbench cone records. Ids are compared with ===.
export const records = [
  {
    id: 'icon-button', title: 'IconButton', package: '@gui3/primitives', exportName: 'IconButton',
    source: 'packages/gui3-primitives/src/IconButton.tsx', region: 'codeoss.editor-actions',
    tsx: `import {IconButton} from "@gui3/primitives";\n\n<IconButton icon="save" aria-label="Save file" entityId={0} onCommand={command => run("codeoss.editor.save", command)} />`,
    states: [
      {id: 'ready', selector: '[data-part="icon-button"]', action: 'Enter', expected: 'Named button "Save file" emits codeoss.editor.save once', focusBefore: 'icon-button', focusAfter: 'icon-button'},
      {id: 'focused', selector: '[data-part="icon-button"]', action: 'Tab', expected: 'Button receives focus and exposes accessible name "Save file"; no command is emitted', focusBefore: 'body', focusAfter: 'icon-button'},
      {id: 'disabled', selector: '[data-part="icon-button"][disabled]', action: 'Enter', expected: 'Disabled button is skipped by Tab and suppresses the command (zero emitted)', focusBefore: 'body', focusAfter: 'body'},
    ],
  },
  {
    id: 'toggle-button', title: 'ToggleButton', package: '@gui3/primitives', exportName: 'ToggleButton',
    source: 'packages/gui3-primitives/src/ToggleButton.tsx', region: 'codeoss.view-actions',
    tsx: `import {ToggleButton} from "@gui3/primitives";\n\n<ToggleButton pressed={wordWrap} entityId={0} onCommand={() => setWordWrap(!wordWrap)}>Word wrap</ToggleButton>`,
    states: [
      {id: 'off', selector: '[data-part="toggle-button"][aria-pressed="false"]', action: 'Tab', expected: 'aria-pressed is false and the value is false; no command is emitted', focusBefore: 'body', focusAfter: 'toggle-button'},
      {id: 'on', selector: '[data-part="toggle-button"][aria-pressed="true"]', action: 'Space', expected: 'aria-pressed becomes true, the value is true and one command is emitted', focusBefore: 'toggle-button', focusAfter: 'toggle-button'},
      {id: 'restored', selector: '[data-part="toggle-button"][aria-pressed="false"]', action: 'Space', expected: 'aria-pressed and the value return to false; two commands total', focusBefore: 'toggle-button', focusAfter: 'toggle-button'},
    ],
  },
  {
    id: 'split-button', title: 'SplitButton', package: '@gui3/primitives', exportName: 'SplitButton',
    source: 'packages/gui3-primitives/src/SplitButton.tsx', region: 'codeoss.title-bar',
    tsx: `import {SplitButton} from "@gui3/primitives";\n\n<SplitButton label="Run" menuLabel="Run options" entityId={0}\n  items={[{id: 0, label: "Run active file"}, {id: 1, label: "Run without debugging"}]}\n  onCommand={command => run(command.type === "press" ? "codeoss.titlebar.run" : menuIds[command.itemId], command)} />`,
    states: [
      {id: 'ready', selector: '[data-part="split-primary"]', action: 'Enter', expected: 'Primary "Run" emits codeoss.titlebar.run once as a press command; the menu stays closed', focusBefore: 'split-primary', focusAfter: 'split-primary'},
      {id: 'menu-open', selector: '[data-part="split-menu-trigger"][aria-expanded="true"]', action: 'ArrowDown', expected: 'Trigger "Run options" (aria-haspopup=menu) expands and role=menu shows; no command is emitted', focusBefore: 'split-menu-trigger', focusAfter: 'split-menuitem-0'},
      {id: 'chosen', selector: '[data-part="split-menuitem-1"]', action: 'ArrowDown then Enter', expected: 'Menu item 1 emits codeoss.titlebar.runWithoutDebugging as a menu command, distinct from the primary id; menu closes', focusBefore: 'split-menuitem-0', focusAfter: 'split-menu-trigger'},
    ],
  },
  {
    id: 'combobox', title: 'Combobox', package: '@gui3/primitives', exportName: 'Combobox',
    source: 'packages/gui3-primitives/src/Combobox.tsx', region: 'codeoss.quick-pick',
    tsx: `import {Combobox} from "@gui3/primitives";\n\n<Combobox aria-label="Select language" entityId={0} options={languages} emptyText="No matches"\n  onCommand={command => run("codeoss.quickpick.accept", command)} />`,
    states: [
      {id: 'closed', selector: '[data-part="combobox-input"][aria-expanded="false"]', action: 'Tab', expected: 'Input role=combobox is focused, collapsed, no listbox and no command', focusBefore: 'body', focusAfter: 'combobox-input'},
      {id: 'filtered', selector: '[data-part="combobox-input"][aria-expanded="true"]', action: 'type "j"', expected: 'Listbox shows only matching options; the first match is the active descendant; nothing is committed', focusBefore: 'combobox-input', focusAfter: 'combobox-input'},
      {id: 'empty', selector: '[data-part="combobox-list"] [role="option"][aria-disabled="true"]', action: 'type "zzz"', expected: 'Listbox shows a disabled "No matches" row; Enter commits nothing', focusBefore: 'combobox-input', focusAfter: 'combobox-input'},
      {id: 'committed', selector: '[data-part="combobox-input"][aria-expanded="false"]', action: 'type "j", ArrowDown, Enter', expected: 'Only the accepted option commits: one change command, value updates, list closes', focusBefore: 'combobox-input', focusAfter: 'combobox-input'},
    ],
  },
  {
    id: 'tooltip', title: 'Tooltip', package: '@gui3/primitives', exportName: 'Tooltip',
    source: 'packages/gui3-primitives/src/Tooltip.tsx', region: 'codeoss.status-bar',
    tsx: `import {Tooltip} from "@gui3/primitives";\n\n<Tooltip triggerLabel="Problems" entityId={0} onCommand={command => run("codeoss.statusbar.showProblems", command)}>Show the Problems panel</Tooltip>`,
    states: [
      {id: 'hidden', selector: '[data-part="status-action"][aria-describedby]', action: 'none', expected: 'No role=tooltip is shown; the description stays in a hidden span referenced by aria-describedby', focusBefore: 'body', focusAfter: 'body'},
      {id: 'focused-visible', selector: '[role="tooltip"]', action: 'Tab', expected: 'Trigger "Problems" is focused and role=tooltip shows the description; the tooltip is not focusable', focusBefore: 'body', focusAfter: 'status-action'},
      {id: 'dismissed', selector: '[data-part="status-action"]', action: 'Escape', expected: 'Tooltip is removed, focus stays on the status action and Enter still emits its command once', focusBefore: 'status-action', focusAfter: 'status-action'},
    ],
  },
  {
    id: 'popover', title: 'Popover', package: '@gui3/primitives', exportName: 'Popover',
    source: 'packages/gui3-primitives/src/Popover.tsx', region: 'codeoss.context-view',
    tsx: `import {Popover} from "@gui3/primitives";\n\n<Popover triggerLabel="Editor settings" label="Editor settings"><Input aria-label="Font size" value={size} onCommand={({value}) => setSize(value)} /></Popover>`,
    states: [
      {id: 'closed', selector: '[data-part="popover-trigger"][aria-expanded="false"]', action: 'Tab', expected: 'Trigger "Editor settings" (aria-haspopup=dialog) is focused and collapsed; no dialog', focusBefore: 'body', focusAfter: 'popover-trigger'},
      {id: 'open', selector: '[data-part="popover-panel"][role="dialog"]', action: 'Enter', expected: 'Dialog "Editor settings" opens and aria-expanded is true; focus moves to the first control inside', focusBefore: 'popover-trigger', focusAfter: 'popover-field'},
      {id: 'returned', selector: '[data-part="popover-trigger"][aria-expanded="false"]', action: 'Escape', expected: 'Escape dismisses the dialog, the edited value is kept and focus returns to the trigger', focusBefore: 'popover-field', focusAfter: 'popover-trigger'},
    ],
  },
  {
    id: 'tabs', title: 'Tabs', package: '@gui3/containers', exportName: 'Tabs',
    source: 'packages/gui3-containers/src/Tabs.tsx', region: 'codeoss.editor-tabs',
    tsx: `import {Tabs} from "@gui3/containers";\n\n<Tabs label="Open editors" items={editors} value={active} onValueChange={id => run("codeoss.editor.activateTab", id)} />`,
    states: [
      {id: 'first-active', selector: '[role="tab"][data-tab-id="main"][aria-selected="true"]', action: 'Tab', expected: 'First tab is selected with tabindex 0 and its tabpanel is visible; focus enters on the selected tab', focusBefore: 'body', focusAfter: 'tab-main'},
      {id: 'second-focused', selector: '[role="tab"][data-tab-id="util"]', action: 'ArrowRight', expected: 'Roving focus moves to the second tab; manual activation keeps the first tab selected and its panel visible', focusBefore: 'tab-main', focusAfter: 'tab-util'},
      {id: 'second-active', selector: '[role="tab"][data-tab-id="util"][aria-selected="true"]', action: 'Enter', expected: 'Second tab becomes selected, its panel is shown and onValueChange fires once', focusBefore: 'tab-util', focusAfter: 'tab-util'},
    ],
  },
  {
    id: 'command-palette', title: 'CommandPalette', package: '@gui3/containers', exportName: 'CommandPalette',
    source: 'packages/gui3-containers/src/CommandPalette.tsx', region: 'codeoss.command-palette',
    tsx: `import {CommandPalette} from "@gui3/containers";\n\n<CommandPalette open={open} triggerRef={invoker} returnFocusRef={invoker} onClose={() => setOpen(false)} commands={commands} />`,
    states: [
      {id: 'open', selector: '[data-surface="palette"] [aria-label="Search commands"]', action: 'Enter', expected: 'Palette opens with the "Search commands" combobox expanded and every command listed', focusBefore: 'palette-invoker', focusAfter: 'palette-input'},
      {id: 'filtered', selector: '[data-surface="palette"] [role="option"]', action: 'type "side"', expected: 'Only matching commands are listed; the first enabled one is selected; nothing runs', focusBefore: 'palette-input', focusAfter: 'palette-input'},
      {id: 'invoked', selector: '[data-surface="palette"] [role="option"][aria-selected="true"]', action: 'Enter', expected: 'Palette closes and the chosen command runs once; the invoker regains focus', focusBefore: 'palette-input', focusAfter: 'palette-invoker'},
      {id: 'cancelled', selector: '[data-surface="palette"]', action: 'Escape', expected: 'Reopened palette closes without running a command and the invoker regains focus', focusBefore: 'palette-input', focusAfter: 'palette-invoker'},
    ],
  },
];
