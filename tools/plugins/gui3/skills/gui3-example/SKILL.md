---
name: gui3-example
description: Give a working example HTML page that follows the GUI3 inside-page standard: a dense register table with toolbar, inspector, readout line and an export dialog, or a form. Use when someone asks for a GUI3 example, template or starting page.
argument-hint: "[what the page is for]"
---

# GUI3 example page

The page to start is: $ARGUMENTS

If that line is empty or still reads `$ARGUMENTS`, take the page to start from what the user wrote after the command or in their message.

## The GUI3 tools

The measured checks run from a checkout of the GUI3 repository (https://github.com/sotanomy/Gui3-UIUX-Conventions). They need Node 22.13 or newer and nothing installed. Check these two folders in order; the first that exists is called TOOLS below:

1. `tools/conventions` in the workspace, when you are in the GUI3 repository
2. `$GUI3_CONVENTIONS_HOME/tools/conventions`, when the user set that variable to a checkout

If neither exists, or you can't run commands, work from the rules in this skill and say under "Not checked" that the measured checks did not run. Don't clone or install anything unless the user asks. Tell them once that a checkout and `GUI3_CONVENTIONS_HOME` turn the measured checks on.

With TOOLS, run `node TOOLS/gui3-conventions.mjs example table --out <file>.html` (or `example form`; add `--density compact` or `--theme dark` when asked). It writes a standalone page with the token stylesheet inlined. Then change only the content to fit the request.

Without TOOLS, start from the page below; it is the table page, and its inspector rows are the pattern for a form. Change only the content (names, columns, fields); keep the structure, the classes and every `var(--gui3-*)` role. Do not add literal pixel sizes, hex colors, cards, a page heading, a centred column or a second primary button. The page links `tokens.css`: the user copies `packages/gui3-tokens/dist/tokens.css` from a checkout, or their own @gui3/tokens, beside it.

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Registers · GUI3 inside page example</title>
<!--
  GUI3 UIUX Conventions 0.16.1: example "table" inside page, density dense, theme light.
  Written by: node tools/conventions/gui3-conventions.mjs example table
  Rules it shows: page-density, page-anatomy, page-label-column, page-type-scale, page-states, command-emphasis, density-badges, access-focus, GUI3-LAW-004, GUI3-LAW-005
  Sizes and colors come only from --gui3-* roles of @gui3/tokens 0.13.0; glyphs are @gui3/icons paths.
  In React code use @gui3/primitives and the inside-page kit (packages/gui3-atlas-framework/core/inside-page)
  instead of these native elements.
-->
<!-- Inline packages/gui3-tokens/dist/tokens.css here (build it with: node packages/gui3-tokens/scripts/build.mjs) or link it from your own copy of @gui3/tokens. -->
<link rel="stylesheet" href="tokens.css">
<style>
html, body { height: 100%; margin: 0; }
.ex-page {
  display: flex; flex-direction: column; height: 100%; min-height: 0; overflow: hidden;
  font: var(--gui3-font-size) / var(--gui3-line-height) var(--gui3-font-ui);
  color: var(--gui3-editor-fg); background: var(--gui3-editor-bg);
}
.ex-page *, .ex-page *::before, .ex-page *::after { box-sizing: border-box; }
.ex-page :focus-visible { outline: var(--gui3-focus-width) solid var(--gui3-focus-ring); outline-offset: calc(-1 * var(--gui3-focus-width)); }
.ex-icon { width: var(--gui3-icon-size); height: var(--gui3-icon-size); flex: 0 0 auto; }
.ex-mono { font-family: var(--gui3-font-mono); font-variant-numeric: tabular-nums; }
.ex-muted { color: var(--gui3-muted-fg); }

/* Page toolbar: one line, icon actions first, then search and filter, More at the end. */
.ex-toolbar {
  display: flex; align-items: center; gap: var(--gui3-space-2); flex: 0 0 auto; min-width: 0; overflow: hidden;
  height: var(--gui3-toolbar-height); padding-inline: var(--gui3-space-4);
  border-block-end: var(--gui3-border-width) solid var(--gui3-border);
  font-size: var(--gui3-font-size-small);
}
.ex-sep { width: var(--gui3-border-width); height: var(--gui3-icon-size); margin-inline: var(--gui3-space-2); background: var(--gui3-border); flex: 0 0 auto; }
.ex-spacer { flex: 1 1 auto; }
.ex-ibtn {
  display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; padding: 0;
  width: var(--gui3-action-target-size); height: var(--gui3-action-target-size);
  border: var(--gui3-border-width) solid transparent; border-radius: var(--gui3-radius-control);
  background: transparent; color: var(--gui3-editor-fg); cursor: pointer;
}
.ex-ibtn:hover { background: var(--gui3-hover-bg); color: var(--gui3-hover-fg); }
.ex-ibtn[aria-pressed="true"], .ex-ibtn[aria-checked="true"] { border-color: var(--gui3-focus-ring); background: var(--gui3-selection-bg); }
.ex-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: var(--gui3-space-3); flex: 0 0 auto;
  height: var(--gui3-control-height); padding-inline: var(--gui3-space-3);
  border: var(--gui3-border-width) solid var(--gui3-input-border); border-radius: var(--gui3-radius-control);
  background: var(--gui3-widget-bg); color: var(--gui3-widget-fg); font: inherit; white-space: nowrap; cursor: pointer;
}
.ex-btn:hover { background: var(--gui3-hover-bg); }
.ex-btn.ex-primary { border-color: transparent; background: var(--gui3-button-bg); color: var(--gui3-button-fg); }
.ex-btn.ex-primary:hover { background: var(--gui3-button-hover-bg); }
.ex-field, .ex-select {
  height: var(--gui3-control-height); min-width: 0; padding-inline: var(--gui3-space-3);
  border: var(--gui3-border-width) solid var(--gui3-input-border); border-radius: var(--gui3-radius-control);
  background: var(--gui3-input-bg); color: var(--gui3-input-fg); font: inherit;
}
.ex-toolbar .ex-field { flex: 0 1 calc(2 * var(--gui3-label-column-width)); }
.ex-number { inline-size: calc(var(--gui3-label-column-width) - var(--gui3-space-8) - var(--gui3-space-4)); text-align: end; font-family: var(--gui3-font-mono); font-variant-numeric: tabular-nums; }
.ex-chip {
  display: inline-flex; align-items: center; padding-inline: var(--gui3-space-2);
  border: var(--gui3-border-width) solid currentColor; border-radius: var(--gui3-radius-control);
  color: var(--gui3-warning-fg); font-size: var(--gui3-font-size-small); line-height: var(--gui3-line-height);
}

/* Data plane, splitter and inspector. */
.ex-body { display: flex; flex: 1 1 auto; min-height: 0; }
.ex-data { flex: 1 1 auto; min-width: 0; overflow: auto; }
.ex-splitter { flex: 0 0 var(--gui3-splitter-hit-size); cursor: col-resize; border-inline-start: var(--gui3-border-width) solid var(--gui3-border); }
.ex-inspector {
  flex: 0 0 var(--gui3-inspector-width); min-width: 0; overflow: auto;
  background: var(--gui3-sidebar-bg); color: var(--gui3-sidebar-fg); font-size: var(--gui3-font-size-small);
}

/* Table: one tab stop, arrow keys inside, sticky header, numbers in mono on the reading end. */
.ex-table { width: 100%; border-collapse: collapse; font-size: var(--gui3-font-size-small); }
.ex-table th {
  position: sticky; top: 0; z-index: var(--gui3-z-sticky); height: var(--gui3-table-header-height);
  padding-inline: var(--gui3-space-3); text-align: start; font-weight: 600; white-space: nowrap;
  background: var(--gui3-editor-bg); border-block-end: var(--gui3-border-width) solid var(--gui3-border);
}
.ex-table td { height: var(--gui3-table-row-height); padding-inline: var(--gui3-space-3); white-space: nowrap; }
.ex-table .ex-num { text-align: end; font-family: var(--gui3-font-mono); font-variant-numeric: tabular-nums; }
.ex-table tbody tr { cursor: default; }
.ex-table tbody tr:hover { background: var(--gui3-hover-bg); }
.ex-table tbody tr[aria-selected="true"] { background: var(--gui3-selection-bg); color: var(--gui3-selection-fg); }
.ex-table:not(:focus-within) tbody tr[aria-selected="true"] { background: var(--gui3-selection-inactive-bg); color: var(--gui3-selection-inactive-fg); }

/* Sections: chevron, semibold title, a rule above every section but the first, one label column. */
.ex-section + .ex-section { border-block-start: var(--gui3-border-width) solid var(--gui3-border); }
.ex-section > summary {
  display: flex; align-items: center; gap: var(--gui3-space-2); list-style: none; cursor: pointer;
  height: var(--gui3-control-height); padding-inline: var(--gui3-space-5); font-weight: 600;
}
.ex-section > summary::-webkit-details-marker { display: none; }
.ex-section > summary .ex-icon { transition: transform var(--gui3-motion-fast); }
.ex-section[open] > summary .ex-icon { transform: rotate(90deg); }
.ex-grid {
  display: grid; grid-template-columns: var(--gui3-label-column-width) minmax(0, 1fr); align-items: center;
  column-gap: var(--gui3-space-5); row-gap: var(--gui3-space-4);
  padding: 0 var(--gui3-space-5) var(--gui3-space-5); margin-block-start: var(--gui3-space-4);
}
.ex-grid > label, .ex-grid > .ex-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ex-grid .ex-field, .ex-grid .ex-select { width: 100%; }
.ex-pair { display: grid; grid-template-columns: 1fr 1fr; gap: var(--gui3-space-5); min-width: 0; }
.ex-inline { display: flex; align-items: center; gap: var(--gui3-space-4); min-width: 0; }
.ex-inline input[type="range"] { flex: 1 1 auto; min-width: 0; accent-color: var(--gui3-focus-ring); }
.ex-segmented { display: inline-flex; gap: var(--gui3-space-2); }
.ex-fact { user-select: text; }

/* Readout line: counts and the current value, short text only. */
.ex-readout {
  display: flex; align-items: center; gap: var(--gui3-space-5); flex: 0 0 auto;
  height: var(--gui3-data-line-height); padding-inline: var(--gui3-space-4);
  border-block-start: var(--gui3-border-width) solid var(--gui3-border);
  font-size: var(--gui3-font-size-small); color: var(--gui3-muted-fg);
}

/* Dialog: moves by its title, form scheme labels, equal footer buttons. */
.ex-dialog {
  padding: 0; border: var(--gui3-border-width) solid var(--gui3-widget-border); border-radius: var(--gui3-radius-widget);
  background: var(--gui3-widget-bg); color: var(--gui3-widget-fg); box-shadow: var(--gui3-elevation-dialog);
  min-inline-size: calc(2 * var(--gui3-menu-min-width)); font-size: var(--gui3-font-size-small);
}
.ex-dialog-title { display: flex; align-items: center; height: var(--gui3-view-title-height); padding-inline: var(--gui3-space-6); font-weight: 600; cursor: move; }
.ex-dialog-body { padding: 0 var(--gui3-space-6); }
.ex-dialog .ex-grid { padding: 0; margin: 0; }
.ex-dialog .ex-grid > label { text-align: end; }
.ex-footer { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; justify-content: end; gap: var(--gui3-space-4); padding: var(--gui3-space-6); }
.ex-footer .ex-btn { min-inline-size: var(--gui3-dialog-button-min-width); }

/* The inspector collapses before the data plane gets too narrow: the 530 px pane breakpoint of GUI3-LAW-004
   (media queries cannot read custom properties). */
@media (max-width: 530px) { .ex-splitter, .ex-inspector { display: none; } }
</style>
</head>
<body>
  <main class="gui3-root ex-page" data-gui3-density="dense" data-gui3-theme="light" aria-label="Registers">
    <div class="ex-toolbar" role="toolbar" aria-label="Registers">
      <button class="ex-ibtn" type="button" aria-label="Refresh registers" title="Refresh registers (F5)"><svg class="ex-icon" viewBox="0 0 1200 1200" aria-hidden="true" focusable="false"><path fill="currentColor" d="M352 224H152V148H412L452 188V448H376V300Q272 376 238.0 502.0Q204 628 256.0 748.0Q308 868 422.0 930.0Q536 992 664.0 970.0Q792 948 878.0 852.0Q964 756 974.0 626.0Q984 496 912.0 390.0Q840 284 716 244L736 172Q836 204 910.0 274.0Q984 344 1020.0 440.0Q1056 536 1048.0 638.0Q1040 740 988.0 828.0Q936 916 850.0 974.0Q764 1032 662.0 1046.0Q560 1060 462.0 1028.0Q364 996 290.0 926.0Q216 856 180.0 760.0Q144 664 152.0 562.0Q160 460 212.0 372.0Q264 284 352 224Z"/></svg></button>
      <button class="ex-ibtn" type="button" aria-label="Add register" title="Add register (Ctrl+N)"><svg class="ex-icon" viewBox="0 0 1200 1200" aria-hidden="true" focusable="false"><path fill="currentColor" d="M1052 524V600H600V1048H524V600H76V524H524V76H600V524Z"/></svg></button>
      <button class="ex-ibtn" type="button" aria-label="Show reset values" title="Show reset values" aria-pressed="true"><svg class="ex-icon" viewBox="0 0 1200 1200" aria-hidden="true" focusable="false"><path fill="currentColor" d="M1084 336 708 148H640L116 412L76 480V816L116 884L492 1072H560L1084 808L1124 740V404ZM484 984 148 816V536L484 688ZM520 624 172 468 672 216 1020 392ZM1048 740 560 984V692L1048 464Z"/></svg></button>
      <span class="ex-sep" role="separator" aria-orientation="vertical"></span>
      <input class="ex-field" type="search" placeholder="Find register" aria-label="Find register">
      <button class="ex-ibtn" type="button" aria-label="Filter" title="Filter (Ctrl+Shift+F)"><svg class="ex-icon" viewBox="0 0 1200 1200" aria-hidden="true" focusable="false"><path fill="currentColor" d="M1124 148V276L752 632V1048H452V632L76 276V148ZM524 600V976H676V600L1052 244V224H152V244Z"/></svg></button>
      <span class="ex-spacer"></span>
      <button class="ex-btn" type="button" id="ex-export">Export…</button>
      <button class="ex-ibtn" type="button" aria-label="More actions" title="More actions" aria-haspopup="menu"><svg class="ex-icon" viewBox="0 0 1200 1200" aria-hidden="true" focusable="false"><path fill="currentColor" d="M300 600Q300 632 278.0 654.0Q256 676 224.0 676.0Q192 676 172.0 654.0Q152 632 152.0 600.0Q152 568 172.0 546.0Q192 524 224.0 524.0Q256 524 278.0 546.0Q300 568 300 600ZM676 600Q676 632 654.0 654.0Q632 676 600.0 676.0Q568 676 546.0 654.0Q524 632 524.0 600.0Q524 568 546.0 546.0Q568 524 600.0 524.0Q632 524 654.0 546.0Q676 568 676 600ZM1052 600Q1052 632 1030.0 654.0Q1008 676 976.0 676.0Q944 676 922.0 654.0Q900 632 900.0 600.0Q900 568 922.0 546.0Q944 524 976.0 524.0Q1008 524 1030.0 546.0Q1052 568 1052 600Z"/></svg></button>
    </div>
    <div class="ex-body">
      <div class="ex-data">
        <table class="ex-table" aria-label="Registers of SERDES channel 0">
          <thead><tr><th scope="col">Name</th><th scope="col" class="ex-num">Address</th><th scope="col">Access</th><th scope="col" class="ex-num">Reset</th><th scope="col">State</th><th scope="col">Description</th></tr></thead>
          <tbody>
          <tr tabindex="-1" aria-selected="false" data-id="0" data-name="CTRL" data-address="0x0000" data-access="RW" data-reset="0x00000001" data-note="Enables the channel"><td class="ex-mono">CTRL</td><td class="ex-num">0x0000</td><td>RW</td><td class="ex-num">0x00000001</td><td></td><td class="ex-muted">Enables the channel</td></tr>
          <tr tabindex="-1" aria-selected="false" data-id="1" data-name="STATUS" data-address="0x0004" data-access="RO" data-reset="0x00000000" data-note="Link and lock flags"><td class="ex-mono">STATUS</td><td class="ex-num">0x0004</td><td>RO</td><td class="ex-num">0x00000000</td><td></td><td class="ex-muted">Link and lock flags</td></tr>
          <tr tabindex="-1" aria-selected="false" data-id="2" data-name="IRQ_MASK" data-address="0x0008" data-access="RW" data-reset="0x0000FFFF" data-note="Masks interrupt sources"><td class="ex-mono">IRQ_MASK</td><td class="ex-num">0x0008</td><td>RW</td><td class="ex-num">0x0000FFFF</td><td></td><td class="ex-muted">Masks interrupt sources</td></tr>
          <tr tabindex="-1" aria-selected="false" data-id="3" data-name="IRQ_STAT" data-address="0x000C" data-access="W1C" data-reset="0x00000000" data-note="Pending interrupts"><td class="ex-mono">IRQ_STAT</td><td class="ex-num">0x000C</td><td>W1C</td><td class="ex-num">0x00000000</td><td></td><td class="ex-muted">Pending interrupts</td></tr>
          <tr tabindex="-1" aria-selected="false" data-id="4" data-name="TX_CFG" data-address="0x0010" data-access="RW" data-reset="0x00000420" data-note="Transmit lane setup"><td class="ex-mono">TX_CFG</td><td class="ex-num">0x0010</td><td>RW</td><td class="ex-num">0x00000420</td><td></td><td class="ex-muted">Transmit lane setup</td></tr>
          <tr tabindex="-1" aria-selected="false" data-id="5" data-name="RX_CFG" data-address="0x0014" data-access="RW" data-reset="0x00000420" data-note="Receive lane setup"><td class="ex-mono">RX_CFG</td><td class="ex-num">0x0014</td><td>RW</td><td class="ex-num">0x00000420</td><td></td><td class="ex-muted">Receive lane setup</td></tr>
          <tr tabindex="-1" aria-selected="false" data-id="6" data-name="EQ_CTLE" data-address="0x0018" data-access="RW" data-reset="0x00000007" data-note="Equalizer boost"><td class="ex-mono">EQ_CTLE</td><td class="ex-num">0x0018</td><td>RW</td><td class="ex-num">0x00000007</td><td><span class="ex-chip">Modified</span></td><td class="ex-muted">Equalizer boost</td></tr>
          <tr tabindex="-1" aria-selected="false" data-id="7" data-name="PRBS_SEL" data-address="0x001C" data-access="RW" data-reset="0x00000002" data-note="Pattern generator"><td class="ex-mono">PRBS_SEL</td><td class="ex-num">0x001C</td><td>RW</td><td class="ex-num">0x00000002</td><td></td><td class="ex-muted">Pattern generator</td></tr>
          <tr tabindex="-1" aria-selected="false" data-id="8" data-name="ERR_CNT" data-address="0x0020" data-access="RO" data-reset="0x00000000" data-note="Bit error count"><td class="ex-mono">ERR_CNT</td><td class="ex-num">0x0020</td><td>RO</td><td class="ex-num">0x00000000</td><td></td><td class="ex-muted">Bit error count</td></tr>
          <tr tabindex="-1" aria-selected="false" data-id="9" data-name="VERSION" data-address="0x00FC" data-access="RO" data-reset="0x00010F00" data-note="Block revision"><td class="ex-mono">VERSION</td><td class="ex-num">0x00FC</td><td>RO</td><td class="ex-num">0x00010F00</td><td></td><td class="ex-muted">Block revision</td></tr>
          </tbody>
        </table>
      </div>
      <div class="ex-splitter" role="separator" aria-orientation="vertical" aria-label="Resize inspector" aria-controls="ex-inspector" tabindex="0"></div>
      <aside class="ex-inspector" id="ex-inspector" aria-label="Inspector">
        <details class="ex-section" open>
          <summary><svg class="ex-icon" viewBox="0 0 1200 1200" aria-hidden="true" focusable="false"><path fill="currentColor" d="M756 600 428 276 476 228 824 580V624L476 976L428 928Z"/></svg>Register</summary>
          <div class="ex-grid">
            <span class="ex-label">ID</span><span id="ex-insp-id" class="ex-mono ex-fact"></span>
            <label for="ex-insp-name">Name</label><input class="ex-field ex-mono" id="ex-insp-name">
            <label for="ex-insp-address">Address</label><input class="ex-field ex-mono" id="ex-insp-address">
            <label for="ex-insp-access">Access</label>
            <select class="ex-select" id="ex-insp-access"><option>RW</option><option>RO</option><option>W1C</option></select>
          </div>
        </details>
        <details class="ex-section" open>
          <summary><svg class="ex-icon" viewBox="0 0 1200 1200" aria-hidden="true" focusable="false"><path fill="currentColor" d="M756 600 428 276 476 228 824 580V624L476 976L428 928Z"/></svg>Reset and notes</summary>
          <div class="ex-grid">
            <label for="ex-insp-reset">Reset</label><input class="ex-field ex-mono" id="ex-insp-reset">
            <label for="ex-insp-note">Note</label><input class="ex-field" id="ex-insp-note">
          </div>
        </details>
      </aside>
    </div>
    <div class="ex-readout" role="status">
      <span class="ex-mono">10 registers</span><span>1 modified</span><span id="ex-selection"></span>
    </div>
    <dialog class="ex-dialog" id="ex-export-dialog" aria-labelledby="ex-export-title">
      <form method="dialog">
        <div class="ex-dialog-title" id="ex-export-title">Export registers</div>
        <div class="ex-dialog-body">
          <div class="ex-grid">
            <label for="ex-export-format">Format:</label>
            <select class="ex-select" id="ex-export-format"><option>SystemRDL</option><option>IP-XACT</option><option>CSV</option></select>
            <label for="ex-export-scope">Registers:</label>
            <select class="ex-select" id="ex-export-scope"><option>All 10</option><option>Selected 1</option><option>Modified 1</option></select>
          </div>
        </div>
        <div class="ex-footer">
          <button class="ex-btn" value="cancel" formnovalidate>Cancel</button>
          <button class="ex-btn ex-primary" value="export">Export</button>
        </div>
      </form>
    </dialog>
  </main>
<script>
// ID 0 is a real register ID: compare with === undefined, never test an ID for truthiness (GUI3-LAW-005).
(function () {
  var table = document.querySelector(".ex-table");
  if (table === null) return;
  var rows = Array.prototype.slice.call(table.querySelectorAll("tbody tr"));
  var readout = document.getElementById("ex-selection");
  var active = 0;
  function show(row) {
    var id = Number(row.dataset.id);
    rows.forEach(function (r) { r.setAttribute("aria-selected", String(r === row)); r.tabIndex = r === row ? 0 : -1; });
    active = rows.indexOf(row);
    ["name", "address", "access", "reset", "note"].forEach(function (k) {
      var field = document.getElementById("ex-insp-" + k);
      if (field !== null) field.value = row.dataset[k];
    });
    document.getElementById("ex-insp-id").textContent = String(id);
    readout.textContent = "Register " + row.dataset.name + " (ID " + id + ")";
  }
  function move(to) {
    var next = rows[Math.max(0, Math.min(rows.length - 1, to))];
    if (next === undefined) return;
    show(next);
    next.focus();
  }
  table.addEventListener("click", function (e) {
    var row = e.target.closest("tbody tr");
    if (row !== null) { show(row); row.focus(); }
  });
  table.addEventListener("keydown", function (e) {
    var page = 8;
    var keys = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: rows.length - 1, PageDown: active + page, PageUp: active - page };
    if (e.key in keys) { e.preventDefault(); move(keys[e.key]); }
    if (e.key === "Enter" || e.key === "F2") { e.preventDefault(); document.getElementById("ex-insp-name").focus(); }
  });
  document.querySelector(".ex-inspector").addEventListener("keydown", function (e) {
    if (e.key === "Escape") { e.preventDefault(); rows[active].focus(); }
  });
  show(rows[0]);
})();
(function () {
  // The splitter: drag it, or Tab to it and use the arrow keys (one --gui3-space-4 step, Shift for five).
  var splitter = document.querySelector(".ex-splitter");
  var inspector = document.getElementById("ex-inspector");
  if (splitter === null || inspector === null) return;
  var css = getComputedStyle(inspector);
  var step = parseFloat(css.getPropertyValue("--gui3-space-4"));
  var min = parseFloat(css.getPropertyValue("--gui3-sidebar-min-width"));
  function max() { return Math.max(min, splitter.parentElement.clientWidth / 2); }
  function size(w) {
    var v = Math.round(Math.max(min, Math.min(max(), w)));
    inspector.style.flexBasis = v + "px";
    splitter.setAttribute("aria-valuemin", String(Math.round(min)));
    splitter.setAttribute("aria-valuemax", String(Math.round(max())));
    splitter.setAttribute("aria-valuenow", String(v));
  }
  size(inspector.getBoundingClientRect().width);
  splitter.addEventListener("keydown", function (e) {
    var d = (e.shiftKey ? 5 : 1) * step;
    var now = Number(splitter.getAttribute("aria-valuenow"));
    if (e.key === "ArrowLeft") { e.preventDefault(); size(now + d); }
    if (e.key === "ArrowRight") { e.preventDefault(); size(now - d); }
  });
  splitter.addEventListener("pointerdown", function (e) {
    var startX = e.clientX;
    var startW = inspector.getBoundingClientRect().width;
    splitter.setPointerCapture(e.pointerId);
    function moveTo(ev) { size(startW + startX - ev.clientX); }
    function stop() { splitter.removeEventListener("pointermove", moveTo); splitter.removeEventListener("pointerup", stop); }
    splitter.addEventListener("pointermove", moveTo);
    splitter.addEventListener("pointerup", stop);
  });
})();
(function () {
  var opener = document.getElementById("ex-export");
  var dialog = document.getElementById("ex-export-dialog");
  if (opener === null || dialog === null) return;
  // The accepting button is first on Windows and last on macOS and Linux.
  var footer = dialog.querySelector(".ex-footer");
  if (/Win/.test(navigator.platform)) footer.insertBefore(footer.querySelector(".ex-primary"), footer.firstChild);
  opener.addEventListener("click", function () { dialog.showModal(); });
  dialog.addEventListener("close", function () { opener.focus(); });
})();</script>
</body>
</html>
```
