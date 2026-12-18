// One stylesheet for every page. Sizes come from the N03 token variables
// written by tokens.ts; colors come from the active workbench theme.
export const PAGE_CSS = `
.ip-page, .ip-tokens {
  --ip-border: var(--vscode-panel-border, var(--vscode-surface-border));
  --ip-widget-border: var(--vscode-widget-border, var(--vscode-surface-border));
  --ip-muted: var(--vscode-descriptionForeground);
  --ip-focus: var(--vscode-focusBorder);
}
.ip-page {
  --ip-border: var(--vscode-panel-border, var(--vscode-surface-border));
  --ip-widget-border: var(--vscode-widget-border, var(--vscode-surface-border));
  --ip-muted: var(--vscode-descriptionForeground);
  --ip-focus: var(--vscode-focusBorder);
  --ip-label-col: var(--ip-layout-label-column-width);
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  min-width: 0;
  font-family: var(--ip-type-font-ui);
  font-size: var(--ip-type-font-size);
  line-height: var(--ip-type-line-height);
  color: var(--vscode-foreground);
  background: var(--vscode-editor-background);
  overflow: hidden;
}
.ip-page *, .ip-page *::before, .ip-page *::after { box-sizing: border-box; }
.ip-page :focus-visible { outline: var(--ip-layout-focus-width) solid var(--ip-focus); outline-offset: -1px; }
.ip-mono { font-family: var(--ip-type-font-mono); font-variant-numeric: tabular-nums; }
.ip-num { font-family: var(--ip-type-font-mono); font-variant-numeric: tabular-nums; text-align: right; }
.ip-muted { color: var(--ip-muted); }
.ip-small { font-size: var(--ip-type-font-size-small); }
.ip-grow { flex: 1 1 auto; min-width: 0; min-height: 0; }
.ip-row { display: flex; align-items: center; gap: var(--ip-layout-space-4); min-width: 0; }
.ip-col { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
.ip-scroll { overflow: auto; min-height: 0; }
.ip-ellipsis { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.ip-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

/* Toolbar: one row, groups split by a 1px separator, icon actions at the target size. */
.ip-toolbar {
  display: flex; align-items: center; gap: var(--ip-layout-space-2);
  height: var(--ip-density-toolbar-height); flex: 0 0 auto;
  padding: 0 var(--ip-layout-space-4);
  border-bottom: var(--ip-layout-border-width) solid var(--ip-border);
  min-width: 0;
}
.ip-titem { display: flex; align-items: center; gap: var(--ip-layout-space-2); flex: 0 0 auto; position: relative; }
.ip-tmore { right: 0; top: calc(100% + var(--ip-layout-space-2)); display: flex; flex-direction: column; align-items: flex-start; gap: var(--ip-layout-space-3); padding: var(--ip-layout-space-4); }
.ip-tmore .ip-tsep { display: none; }
.ip-section > .ip-row > .ip-section-head { min-width: 0; }
.ip-section-actions { display: flex; align-items: center; flex: 0 0 auto; padding-right: var(--ip-layout-space-2); }
.ip-tgroup { display: flex; align-items: center; gap: var(--ip-layout-space-2); flex: 0 0 auto; }
.ip-tsep { width: var(--ip-layout-border-width); align-self: center; height: var(--ip-icon-icon-size); background: var(--ip-border); margin: 0 calc(var(--ip-layout-space-4) / 2); flex: 0 0 auto; }

.ip-ibtn {
  display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto;
  width: var(--ip-density-action-target-size); height: var(--ip-density-action-target-size);
  padding: 0; border: var(--ip-layout-border-width) solid transparent; border-radius: var(--ip-layout-radius-control);
  background: transparent; color: var(--vscode-icon-foreground, var(--vscode-foreground)); cursor: pointer;
}
.ip-ibtn:hover:not(:disabled) { background: var(--vscode-toolbar-hoverBackground); }
.ip-ibtn[aria-pressed="true"], .ip-ibtn[aria-checked="true"] {
  background: var(--vscode-inputOption-activeBackground);
  border-color: var(--vscode-inputOption-activeBorder);
  color: var(--vscode-inputOption-activeForeground, var(--vscode-foreground));
}
.ip-ibtn:disabled { opacity: 0.4; cursor: default; }
.ip-ibtn i { font-size: var(--ip-icon-icon-size); }

.ip-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: var(--ip-layout-space-3);
  height: var(--ip-density-control-height); padding: 0 var(--ip-layout-space-3);
  border: var(--ip-layout-border-width) solid var(--vscode-button-border, transparent);
  border-radius: var(--ip-layout-radius-control);
  background: var(--vscode-button-secondaryBackground); color: var(--vscode-button-secondaryForeground);
  font: inherit; white-space: nowrap; cursor: pointer; flex: 0 0 auto;
}
.ip-btn.ip-primary { background: var(--vscode-button-background); color: var(--vscode-button-foreground); }
.ip-btn.ip-toggle[aria-pressed="true"] {
  background: var(--vscode-inputOption-activeBackground);
  border-color: var(--vscode-inputOption-activeBorder);
  color: var(--vscode-inputOption-activeForeground, var(--vscode-foreground));
}
.ip-btn:disabled { opacity: 0.5; cursor: default; }
.ip-btn.ip-dialog-btn { min-width: var(--ip-layout-dialog-button-min-width); }

.ip-input, .ip-select {
  height: var(--ip-density-control-height); min-width: 0;
  padding: 0 var(--ip-layout-space-3);
  border: var(--ip-layout-border-width) solid var(--vscode-input-border, var(--ip-widget-border));
  border-radius: var(--ip-layout-radius-control);
  background: var(--vscode-input-background); color: var(--vscode-input-foreground);
  font: inherit;
}
.ip-input:focus-visible, .ip-select:focus-visible { border-color: var(--ip-focus); }
.ip-input[aria-invalid="true"] { border-color: var(--vscode-errorForeground); }
.ip-input.ip-num { text-align: right; }
.ip-search { position: relative; display: inline-flex; align-items: center; min-width: 0; }
.ip-search > i { position: absolute; left: var(--ip-layout-space-3); pointer-events: none; color: var(--ip-muted); }
.ip-search > .ip-input { padding-left: calc(var(--ip-icon-icon-size) + var(--ip-layout-space-4)); width: 100%; }
.ip-check { display: inline-flex; align-items: center; gap: var(--ip-layout-space-3); min-height: var(--ip-density-control-height); cursor: pointer; }
.ip-check input { margin: 0; width: var(--ip-icon-icon-size); height: var(--ip-icon-icon-size); accent-color: var(--vscode-button-background); }
.ip-range { accent-color: var(--vscode-button-background); min-width: 0; }

/* Segmented control: a radiogroup of small icon or text options. */
.ip-seg { display: inline-flex; border: var(--ip-layout-border-width) solid var(--ip-widget-border); border-radius: var(--ip-layout-radius-control); overflow: hidden; flex: 0 0 auto; }
.ip-seg > button {
  height: calc(var(--ip-density-control-height) - 2px); min-width: var(--ip-density-action-target-size);
  padding: 0 var(--ip-layout-space-4); border: 0; border-right: var(--ip-layout-border-width) solid var(--ip-widget-border);
  background: transparent; color: var(--vscode-foreground); font: inherit; cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center; gap: var(--ip-layout-space-2);
}
.ip-seg > button:last-child { border-right: 0; }
.ip-seg > button[aria-checked="true"] { background: var(--vscode-inputOption-activeBackground); color: var(--vscode-inputOption-activeForeground, var(--vscode-foreground)); }

/* Sections and label column. */
.ip-section + .ip-section { border-top: var(--ip-layout-border-width) solid var(--ip-border); }
.ip-section-head {
  display: flex; align-items: center; gap: var(--ip-layout-space-2); width: 100%;
  height: var(--ip-layout-pane-header-height); padding: 0 var(--ip-layout-space-3);
  border: 0; background: transparent; color: var(--vscode-foreground);
  font: inherit; font-size: var(--ip-type-font-size); font-weight: 600; text-align: left; cursor: pointer;
}
.ip-section-body { padding: var(--ip-layout-space-4) var(--ip-layout-space-5) var(--ip-layout-space-5); display: flex; flex-direction: column; gap: var(--ip-layout-space-4); }
.ip-field { display: grid; grid-template-columns: var(--ip-label-col) minmax(0, 1fr); align-items: center; column-gap: var(--ip-layout-space-4); min-height: var(--ip-density-control-height); }
.ip-field > label, .ip-field > .ip-label { color: var(--ip-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ip-field.ip-right > label, .ip-field.ip-right > .ip-label { text-align: right; }
.ip-pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: var(--ip-layout-space-5); }
.ip-fact { font-family: var(--ip-type-font-mono); font-variant-numeric: tabular-nums; user-select: text; }
.ip-hint { font-size: var(--ip-type-font-size-small); color: var(--ip-muted); grid-column: 2; }
.ip-error { font-size: var(--ip-type-font-size-small); color: var(--vscode-errorForeground); grid-column: 2; display: flex; gap: var(--ip-layout-space-2); align-items: center; }

/* Data grid. */
.ip-table { width: 100%; border-collapse: separate; border-spacing: 0; table-layout: fixed; }
.ip-table th {
  position: sticky; top: 0; z-index: var(--ip-layer-z-sticky);
  height: var(--ip-density-table-header-height); padding: 0 var(--ip-layout-space-4); vertical-align: middle; line-height: 1;
  background: var(--vscode-editor-background); border-bottom: 0;
  box-shadow: inset 0 calc(-1 * var(--ip-layout-border-width)) 0 var(--ip-border);
  font-weight: 600; font-size: var(--ip-type-font-size-small); text-align: left; white-space: nowrap;
}
.ip-table th.ip-num { text-align: right; }
.ip-table th button { all: unset; display: inline-flex; gap: var(--ip-layout-space-2); align-items: center; vertical-align: middle; line-height: 1; cursor: pointer; }
.ip-table th button:focus-visible { outline: var(--ip-layout-focus-width) solid var(--ip-focus); }
.ip-table td { height: var(--ip-density-table-row-height); padding: 0 var(--ip-layout-space-4); vertical-align: middle; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ip-table tbody tr { cursor: default; }
.ip-table tbody tr:hover { background: var(--vscode-list-hoverBackground); }
.ip-table tbody tr[aria-selected="true"] { background: var(--vscode-list-inactiveSelectionBackground); }
.ip-table:focus-within tbody tr[aria-selected="true"], .ip-table:focus tbody tr[aria-selected="true"] { background: var(--vscode-list-activeSelectionBackground); color: var(--vscode-list-activeSelectionForeground); }
.ip-table tbody tr.ip-active { outline: var(--ip-layout-border-width) solid var(--vscode-list-focusOutline, var(--ip-focus)); outline-offset: -1px; }
.ip-table .ip-sticky-col { position: sticky; left: 0; z-index: var(--ip-layer-z-sticky); background: var(--vscode-editor-background); }
.ip-table thead .ip-sticky-col { z-index: calc(var(--ip-layer-z-sticky) + 1); }
.ip-table tbody tr:hover .ip-sticky-col { background: var(--vscode-list-hoverBackground); }
.ip-table tbody tr[aria-selected="true"] .ip-sticky-col { background: var(--vscode-list-inactiveSelectionBackground); }
.ip-table:focus-within tbody tr[aria-selected="true"] .ip-sticky-col, .ip-table:focus tbody tr[aria-selected="true"] .ip-sticky-col { background: var(--vscode-list-activeSelectionBackground); }
.ip-unit { color: var(--ip-muted); margin-left: var(--ip-layout-space-2); }
/* A link that is a row's action keeps the 24 px pointer target (WCAG 2.5.8), even when its column is narrow. */
.ip-table td > a { display: block; overflow: hidden; text-overflow: ellipsis; line-height: var(--ip-density-table-row-height); }
.ip-row > a { display: inline-flex; align-items: center; min-height: var(--ip-density-action-target-size); }
/* Secondary text on a selected row takes the row's own colour: description grey is under 4.5:1 on a selection background. */
:is(.ip-page, .ip-tokens) [aria-selected="true"] :is(.ip-count, .ip-muted, .ip-unit) { color: inherit; }

/* Fixed-cell hardware bit manipulation matrix (32 -> 2x16 -> 4x8 -> 8x4 binary wrap, never stretching cells). */
.ip-bitdock {
  flex: 0 0 auto; display: flex; flex-direction: column; min-width: 0; max-height: 45%;
  border-top: var(--ip-layout-border-width) solid var(--ip-border);
  background: var(--vscode-sideBar-background, var(--vscode-editor-background));
}
.ip-bitdock-head {
  display: flex; align-items: center; flex-wrap: wrap; gap: var(--ip-layout-space-2);
  min-height: var(--ip-density-control-height);
  padding: var(--ip-layout-space-2) var(--ip-layout-space-4);
  border-bottom: var(--ip-layout-border-width) solid var(--ip-border);
}
.ip-bitdock-body { padding: var(--ip-layout-space-3) var(--ip-layout-space-4); overflow: auto; min-height: 0; }
.ip-bitgrid { display: flex; flex-wrap: wrap; gap: var(--ip-layout-space-3); align-items: flex-start; min-width: 0; }
.ip-bithalf { display: flex; flex-wrap: wrap; gap: var(--ip-layout-space-3); align-items: flex-start; flex: 0 0 auto; max-width: 100%; min-width: 0; }
.ip-bitbyte {
  flex: 0 0 auto; max-width: 100%; min-width: 0;
  display: flex; flex-direction: column; gap: var(--ip-layout-space-2);
  padding: var(--ip-layout-space-2) var(--ip-layout-space-3);
  border: var(--ip-layout-border-width) solid var(--ip-widget-border);
  border-radius: var(--ip-layout-radius-control);
  background: var(--vscode-editor-background);
}
.ip-bitbyte-head {
  display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--ip-layout-space-2);
  font-size: var(--ip-type-font-size-small);
}
.ip-bitbyte-title { font-weight: 600; font-family: var(--ip-type-font-mono); white-space: nowrap; }
.ip-bitlanes { display: flex; flex-wrap: wrap; gap: var(--ip-layout-space-2); align-items: flex-end; min-width: 0; }
.ip-bitnibble { display: inline-flex; align-items: flex-end; gap: var(--ip-layout-space-1); flex: 0 0 auto; }
.ip-bitcell {
  display: flex; flex-direction: column; align-items: center; gap: var(--ip-layout-space-1);
  flex: 0 0 var(--ip-density-action-target-size); width: var(--ip-density-action-target-size);
}
.ip-bitidx {
  font-family: var(--ip-type-font-mono); font-size: var(--ip-type-font-size-small);
  line-height: 1; color: var(--ip-muted); font-variant-numeric: tabular-nums; user-select: none;
}
.ip-bitbtn {
  display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto;
  width: var(--ip-density-action-target-size); height: var(--ip-density-action-target-size);
  padding: 0; border: var(--ip-layout-border-width) solid var(--ip-widget-border);
  border-radius: var(--ip-layout-radius-control);
  background: transparent; color: var(--vscode-foreground);
  font-family: var(--ip-type-font-mono); font-size: var(--ip-type-font-size-small); font-weight: 400;
  font-variant-numeric: tabular-nums; cursor: pointer;
}
.ip-bitbtn:hover:not(:disabled) { background: var(--vscode-toolbar-hoverBackground); }
.ip-bitbtn[aria-pressed="true"] {
  background: var(--vscode-inputOption-activeBackground);
  border-color: var(--vscode-inputOption-activeBorder);
  color: var(--vscode-inputOption-activeForeground, var(--vscode-foreground));
  font-weight: 600;
}
.ip-bitbtn[data-dirty="true"] {
  box-shadow: inset 0 -2px 0 var(--vscode-notificationsWarningIcon-foreground);
}
.ip-bitbtn:disabled { opacity: 0.45; cursor: default; }
.ip-bitchip {
  display: inline-flex; align-items: center; justify-content: center; gap: var(--ip-layout-space-1); flex: 0 0 auto;
  min-width: var(--ip-density-action-target-size); height: var(--ip-density-action-target-size);
  padding: 0 var(--ip-layout-space-2);
  border: var(--ip-layout-border-width) solid var(--ip-widget-border);
  border-radius: var(--ip-layout-radius-control);
  background: transparent; color: var(--vscode-foreground);
  font-family: var(--ip-type-font-mono); font-size: var(--ip-type-font-size-small); font-weight: 400;
  cursor: pointer; white-space: nowrap;
}
.ip-bitchip:hover:not(:disabled) { background: var(--vscode-toolbar-hoverBackground); }
.ip-bitchip[aria-pressed="true"] {
  background: var(--vscode-inputOption-activeBackground);
  border-color: var(--vscode-inputOption-activeBorder);
  color: var(--vscode-inputOption-activeForeground, var(--vscode-foreground));
  font-weight: 600;
}
.ip-bitchip:disabled { opacity: 0.45; cursor: default; }

/* Lists and trees. */
.ip-list { list-style: none; margin: 0; padding: 0; outline: none; }
.ip-list > li, .ip-treeitem > .ip-treerow {
  display: flex; align-items: center; gap: var(--ip-layout-space-3);
  height: var(--ip-density-table-row-height); padding: 0 var(--ip-layout-space-4); white-space: nowrap; cursor: default;
}
.ip-list > li:hover, .ip-treerow:hover { background: var(--vscode-list-hoverBackground); }
.ip-list > li[aria-selected="true"], .ip-treeitem[aria-selected="true"] > .ip-treerow { background: var(--vscode-list-inactiveSelectionBackground); }
.ip-list:focus-visible > li[aria-selected="true"], .ip-tree:focus-visible .ip-treeitem[aria-selected="true"] > .ip-treerow { background: var(--vscode-list-activeSelectionBackground); color: var(--vscode-list-activeSelectionForeground); }
.ip-list:focus-visible > li.ip-active, .ip-tree:focus-visible .ip-treeitem.ip-active > .ip-treerow { outline: var(--ip-layout-border-width) solid var(--vscode-list-focusOutline, var(--ip-focus)); outline-offset: -1px; }
.ip-list:focus-visible, .ip-tree:focus-visible { outline: none; }
.ip-tree, .ip-tree ul { list-style: none; margin: 0; padding: 0; }
.ip-twisty { width: var(--ip-icon-icon-size); display: inline-flex; justify-content: center; flex: 0 0 auto; }

/* Splitter: a 1px line inside a wider hit area. */
.ip-splitter {
  flex: 0 0 var(--ip-layout-splitter-hit-size); position: relative; cursor: col-resize; background: transparent; border: 0; padding: 0;
}
.ip-splitter::after { content: ""; position: absolute; top: 0; bottom: 0; left: 50%; width: var(--ip-layout-border-width); background: var(--ip-border); }
.ip-eye { display: inline-flex; cursor: default; }
.ip-splitter:hover::after, .ip-splitter:focus-visible::after { width: 2px; background: var(--vscode-sash-hoverBorder, var(--ip-focus)); }
.ip-splitter.ip-h { cursor: row-resize; }
.ip-splitter.ip-h::after { top: 50%; bottom: auto; left: 0; right: 0; width: auto; height: var(--ip-layout-border-width); }

/* Readout line: the page's own status line, distinct from the workbench Status Bar. */
.ip-readout {
  display: flex; align-items: center; gap: var(--ip-layout-space-6); flex: 0 0 auto;
  height: var(--ip-layout-data-line-height); padding: 0 var(--ip-layout-space-4);
  border-top: var(--ip-layout-border-width) solid var(--ip-border);
  font-size: var(--ip-type-font-size-small); color: var(--ip-muted); white-space: nowrap; overflow: hidden;
}
.ip-readout b { font-weight: 400; color: var(--vscode-foreground); font-family: var(--ip-type-font-mono); font-variant-numeric: tabular-nums; }

/* Inspector column at the token width. */
.ip-inspector { flex: 0 0 var(--ip-layout-inspector-width); border-left: var(--ip-layout-border-width) solid var(--ip-border); }

/* Menus and popovers. */
.ip-pop {
  position: absolute; z-index: var(--ip-layer-z-popover);
  background: var(--vscode-editorWidget-background); color: var(--vscode-foreground);
  border: var(--ip-layout-border-width) solid var(--ip-widget-border); border-radius: var(--ip-layout-radius-widget);
  box-shadow: var(--ip-layer-elevation-popover);
}
.ip-menu { min-width: var(--ip-layout-menu-min-width); padding: var(--ip-layout-space-2) 0; list-style: none; margin: 0; }
.ip-menu [role="menuitem"], .ip-menu [role="menuitemcheckbox"] {
  display: grid; grid-template-columns: var(--ip-icon-icon-size) 1fr auto; align-items: center; column-gap: var(--ip-layout-space-4);
  height: var(--ip-density-control-height); padding: 0 var(--ip-layout-space-6) 0 var(--ip-layout-space-4); cursor: default; outline: none;
}
.ip-menu [role="menuitem"]:focus, .ip-menu [role="menuitemcheckbox"]:focus, .ip-menu [role="menuitem"]:hover, .ip-menu [role="menuitemcheckbox"]:hover { background: var(--vscode-list-activeSelectionBackground); color: var(--vscode-list-activeSelectionForeground); }
.ip-menu [aria-disabled="true"] { opacity: 0.5; }
.ip-menu .ip-kbd { color: inherit; opacity: 0.8; }
.ip-menu hr { border: 0; border-top: var(--ip-layout-border-width) solid var(--ip-widget-border); margin: var(--ip-layout-space-2) 0; }
.ip-kbd { font-family: var(--ip-type-font-mono); font-size: var(--ip-type-font-size-small); color: var(--vscode-keybindingLabel-foreground, var(--ip-muted)); white-space: nowrap; }

/* Dialogs sit over the page they belong to. */
.ip-scrim { position: absolute; inset: 0; z-index: var(--ip-layer-z-dialog); background: var(--vscode-widget-shadow); display: flex; align-items: flex-start; justify-content: center; padding-top: calc(var(--ip-layout-space-8) * 2); }
.ip-dialog {
  width: min(36em, calc(100% - var(--ip-layout-space-8))); max-height: calc(100% - var(--ip-layout-space-8) * 3); display: flex; flex-direction: column;
  background: var(--vscode-editorWidget-background); color: var(--vscode-foreground);
  border: var(--ip-layout-border-width) solid var(--ip-widget-border); border-radius: var(--ip-layout-radius-widget);
  box-shadow: var(--ip-layer-elevation-dialog);
}
.ip-dialog-head { display: flex; align-items: center; gap: var(--ip-layout-space-3); height: var(--ip-layout-view-title-height); padding: 0 var(--ip-layout-space-3) 0 var(--ip-layout-space-6); font-weight: 600; cursor: move; touch-action: none; user-select: none; }
.ip-dialog-body { padding: var(--ip-layout-space-4) var(--ip-layout-space-6); display: flex; flex-direction: column; gap: var(--ip-layout-space-3); overflow: auto; }
.ip-dialog-foot { display: flex; justify-content: flex-end; gap: var(--ip-layout-space-4); padding: var(--ip-layout-space-5) var(--ip-layout-space-6); }

.ip-tooltip {
  position: absolute; z-index: var(--ip-layer-z-tooltip); max-width: var(--ip-layout-tooltip-max-width); padding: var(--ip-layout-space-2) var(--ip-layout-space-4);
  background: var(--vscode-editorWidget-background); color: var(--vscode-foreground);
  border: var(--ip-layout-border-width) solid var(--ip-widget-border); border-radius: var(--ip-layout-radius-control);
  font-size: var(--ip-type-font-size-small); pointer-events: none; white-space: normal;
}

/* Message bar: inline, severity has a glyph and a word, never color alone. */
.ip-bar { display: flex; align-items: center; gap: var(--ip-layout-space-4); min-height: var(--ip-density-row-height); padding: var(--ip-layout-space-2) var(--ip-layout-space-4); border: var(--ip-layout-border-width) solid var(--ip-widget-border); border-left-width: 3px; border-radius: var(--ip-layout-radius-control); }
.ip-bar[data-sev="error"] { border-left-color: var(--vscode-errorForeground); }
.ip-bar[data-sev="warning"] { border-left-color: var(--vscode-notificationsWarningIcon-foreground); }
.ip-bar[data-sev="info"] { border-left-color: var(--vscode-textLink-foreground); }
.ip-sev-error { color: var(--vscode-errorForeground); }
.ip-sev-warning { color: var(--vscode-notificationsWarningIcon-foreground); }
.ip-sev-info { color: var(--vscode-textLink-foreground); }

.ip-progress-slot { height: 2px; flex: 0 0 auto; }
.ip-sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.ip-progress { height: 2px; background: var(--ip-border); position: relative; overflow: hidden; flex: 0 0 auto; }
.ip-progress > div { position: absolute; top: 0; bottom: 0; left: 0; background: var(--vscode-button-background); }
.ip-progress.ip-indeterminate > div { width: 30%; animation: ip-slide 1.2s linear infinite; }
@keyframes ip-slide { from { left: -30%; } to { left: 100%; } }
@media (prefers-reduced-motion: reduce) { .ip-progress.ip-indeterminate > div { animation: none; left: 0; width: 100%; opacity: 0.5; } }

.ip-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--ip-layout-space-4); padding: var(--ip-layout-space-8); text-align: center; color: var(--ip-muted); }
.ip-empty i { font-size: calc(var(--ip-icon-icon-size) * 2); opacity: 0.6; }
.ip-empty p { margin: 0; max-width: 48ch; }

.ip-canvas { position: relative; overflow: hidden; background: var(--vscode-editor-background); }
.ip-ruler { font-family: var(--ip-type-font-mono); font-size: var(--ip-type-font-size-small); color: var(--ip-muted); background: var(--vscode-sideBar-background, var(--vscode-editor-background)); }
.ip-palette { display: flex; flex-direction: column; gap: var(--ip-layout-space-1); padding: var(--ip-layout-space-2); border-right: var(--ip-layout-border-width) solid var(--ip-border); }

.ip-code { font-family: var(--ip-type-font-mono); font-size: var(--ip-type-font-size-small); white-space: pre; }
.ip-pane-head { display: flex; align-items: center; gap: var(--ip-layout-space-3); height: var(--ip-layout-pane-header-height); padding: 0 var(--ip-layout-space-4); font-size: var(--ip-type-font-size-small); font-weight: 600; border-bottom: var(--ip-layout-border-width) solid var(--ip-border); flex: 0 0 auto; }
.ip-pad { padding: var(--ip-layout-space-5); }
.ip-stack { display: flex; flex-direction: column; gap: var(--ip-layout-space-4); }

/* Family Side Bar: page list. */
.ip-nav { display: flex; flex-direction: column; height: 100%; min-height: 0; font-size: var(--ip-type-font-size); }
.ip-nav-blurb { padding: 0 var(--ip-layout-space-6) var(--ip-layout-space-4); color: var(--ip-muted); font-size: var(--ip-type-font-size-small); }
.ip-nav .ip-list > li { padding-left: var(--ip-layout-space-6); height: var(--ip-density-row-height); }
.ip-nav .ip-list > li .ip-kbd { margin-left: auto; }

/* Control widths in characters, so a page never writes literal pixel widths. */
.ip-w-num { width: 10ch; flex: 0 0 auto; }
.ip-w-short { width: 16ch; flex: 0 0 auto; }
.ip-w-field { width: 28ch; max-width: 100%; }
.ip-w-fill { flex: 1 1 auto; width: 100%; min-width: 0; }
/* A page body that keeps label-column forms readable on a wide editor. */
.ip-form { max-width: 72ch; }

/* Workbench Side Bar explorer, inspector and panel drawn by the atlas shell. Explorer rows are clickable, so they take the
   24 px list row (WCAG 2.5.8) instead of the 22 px compressed tree row; see workbench-standard.md, Theme, focus and input. */
.ip-side { --ip-label-col: var(--ip-layout-label-column-width); display: flex; flex-direction: column; min-height: 0; height: 100%; font-family: var(--ip-type-font-ui); font-size: var(--ip-type-font-size); line-height: var(--ip-type-line-height); color: var(--vscode-foreground); }
.ip-side .ip-pane-head { text-transform: uppercase; }
.ip-side-search { padding: var(--ip-layout-space-3) var(--ip-layout-space-4); flex: 0 0 auto; }
.ip-side-search .ip-search { width: 100%; }
.ip-xrow {
  display: flex; align-items: center; gap: var(--ip-layout-space-3); width: 100%;
  height: var(--ip-density-table-row-height); padding: 0 var(--ip-layout-space-4);
  border: 0; background: transparent; color: inherit; font: inherit; text-align: left; white-space: nowrap; cursor: default;
}
.ip-xrow.ip-xleaf { padding-left: calc(var(--ip-layout-space-4) + var(--ip-layout-indent-size)); }
.ip-xrow.ip-xgroup { font-weight: 600; }
.ip-xrow:hover { background: var(--vscode-list-hoverBackground); }
.ip-xrow[aria-selected="true"] { background: var(--vscode-list-activeSelectionBackground); color: var(--vscode-list-activeSelectionForeground); }
.ip-xrow:focus-visible { outline: var(--ip-layout-focus-width) solid var(--ip-focus); outline-offset: -1px; }
.ip-xtree { outline: none; }
.ip-xtree:focus-visible .ip-xrow.ip-active { outline: var(--ip-layout-border-width) solid var(--vscode-list-focusOutline, var(--ip-focus)); outline-offset: -1px; }
.ip-count { margin-left: auto; padding-left: var(--ip-layout-space-3); font-family: var(--ip-type-font-mono); font-size: var(--ip-type-font-size-small); color: var(--ip-muted); font-variant-numeric: tabular-nums; }
.ip-side-body { padding: var(--ip-layout-space-4); display: flex; flex-direction: column; gap: var(--ip-layout-space-4); overflow: auto; min-height: 0; }
.ip-notice { font-size: var(--ip-type-font-size-small); color: var(--vscode-textLink-foreground); }

/* Page notes in the secondary Side Bar. */
.ip-notes { display: flex; flex-direction: column; gap: var(--ip-layout-space-4); font-size: var(--ip-type-font-size-small); }
.ip-notes h3 { margin: 0; font-size: var(--ip-type-font-size); font-weight: 600; }
.ip-notes ul { margin: 0; padding-left: var(--ip-layout-space-6); display: flex; flex-direction: column; gap: var(--ip-layout-space-2); }
.ip-notes table { border-collapse: collapse; width: 100%; }
.ip-notes td { padding: 1px 0; }
.ip-notes td:last-child { text-align: right; font-family: var(--ip-type-font-mono); font-variant-numeric: tabular-nums; }
.ip-tag { font-family: var(--ip-type-font-mono); color: var(--vscode-textLink-foreground); }
`;
