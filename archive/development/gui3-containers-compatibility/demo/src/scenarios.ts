export interface Scenario {
  id: string;
  title: string;
  action: string;
  expected: string;
}

export const scenarios: readonly Scenario[] = [
  { id: "preview", title: "Pinned preview", action: "Preview CAP-A and pin it. Select CAP-B, expand the preview, then close it.", expected: "The preview keeps CAP-A. The editor keeps CAP-B. Focus returns to the preview trigger." },
  { id: "panes", title: "Pane resizing", action: "Focus the separator and use the arrow keys. Try a narrower workspace, then restore full width.", expected: "The explorer clamps to the available width. The selected capture and draft survive reflow." },
  { id: "tabs", title: "Tabs and sections", action: "Type a draft in Capture metadata. Collapse the section, switch to Activity, then return to Summary and reopen it.", expected: "The draft, selected capture and open section state are preserved. Arrow keys move tab focus; Enter selects." },
  { id: "commands", title: "Shared commands", action: "Use Next capture on the toolbar. Open the command palette, type “next”, and run the same command.", expected: "Both routes advance one capture. Activity records each command against its selected record." },
  { id: "layers", title: "Nested overlays", action: "Open Capture settings. From its drawer, open the command palette. Press Escape twice.", expected: "The first Escape returns to the drawer. The second closes it and restores focus to the settings trigger." },
  { id: "windows", title: "Window scope", action: "Open a companion window and change its selected capture. Open Capture settings there and dismiss it with Escape.", expected: "Selection and overlays belong to that browser window. Native Code-OSS verification is tracked separately." },
];

export function scenarioFromHash() {
  return scenarios.find(item => "#" + item.id === window.location.hash) ?? scenarios[0];
}
