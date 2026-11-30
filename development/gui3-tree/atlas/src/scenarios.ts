export const scenarios = [
  {id: 'explore', title: 'Explore the hierarchy', task: 'Move through a bank with the arrow keys. Press Space to select the focused row.', expect: 'The inspector follows selection. Arrow keys can move focus independently.'},
  {id: 'scale', title: 'Scroll 50,000 rows', task: 'Use End and Home, drag the tree scrollbar, or focus the last register.', expect: 'Only the viewport and its overscan rows are mounted. The final register is reachable.'},
  {id: 'collapse', title: 'Collapse and restore', task: 'Select CONTROL, collapse its branch, then expand it and choose Focus selection.', expect: 'Focus can move to a visible ancestor. Register ID 0 stays selected and returns to view.'},
  {id: 'selection', title: 'Select a range', task: 'Select CONTROL, Shift-click CLOCK_DIV, then Ctrl-click or Cmd-click STATUS.', expect: 'The range follows visible row order. A modifier click changes one item.'},
  {id: 'filter', title: 'Filter and type ahead', task: 'Filter by IRQ. Clear the filter, focus the tree and type STATUS.', expect: 'Matching text is highlighted with its ancestors retained. Typeahead moves keyboard focus.'},
  {id: 'context', title: 'Open node actions', task: 'Right-click a row or focus it and press Shift+F10. Choose Inspect node.', expect: 'The action uses the invoked stable ID. Escape closes the menu and restores tree focus.'},
  {id: 'pane', title: 'Hide and restore the pane', task: 'Focus the last register, hide and show the explorer, then change its density.', expect: 'The active register returns to view at the new row pitch.'},
  {id: 'handoff', title: 'Inspect a stable ID', task: 'Select CONTROL. Move focus to another row, then collapse the selected branch.', expect: 'The read-only inspector retains the selected identity. The N09 form can consume that same ID.'},
] as const;
export type ScenarioId = typeof scenarios[number]['id'];
export function currentScenario(): ScenarioId {
  const key = location.hash.slice(1);
  return scenarios.find(s => s.id === key)?.id ?? 'explore';
}
