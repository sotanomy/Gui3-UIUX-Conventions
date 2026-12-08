// GUI3 contribution identifiers inside the Code-OSS 1.140.0 fork. Everything GUI3 adds lives under contrib/gui3/.
export const GUI3_VIEW_CONTAINER_ID = "workbench.view.gui3" as const;
export const GUI3_EXPLORER_VIEW_ID = "workbench.view.gui3.explorer" as const;
export const GUI3_EDITOR_ID = "workbench.editor.gui3" as const;
export const GUI3_COMMANDS = Object.freeze({
  openPackage: "gui3.openPackage",
  showMatrix: "gui3.showProfileMatrix",
  focusExplorer: "gui3.focusExplorer",
});
export const GUI3_FOCUS_CONTEXT_KEY = "gui3.focus" as const;
