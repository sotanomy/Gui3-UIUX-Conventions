# GridCraft · Task pane

**Card** `gridcraft/task-pane` · Wave 2 · [Card Issue #83](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/83) · Evidence type: source inspection only.

## Identity and boundary

| Field | Value |
| --- | --- |
| App and revision | GridCraft, `storytold/gridcraft` at [`a4d025e7789e636f4cbe2f21ae02f5d20751c9ae`](https://github.com/storytold/gridcraft/tree/a4d025e7789e636f4cbe2f21ae02f5d20751c9ae) (workspace version `0.20.0`), egui front end in `crates/ui-egui` |
| Upstream name | `panes::show` in `crates/ui-egui/src/panes.rs`, which draws one right-hand `egui::Panel` with the ID `task_pane`. |
| Parent container | The worksheet view below the ribbon, notice bar, formula bar, status bar and sheet tabs. `SheetApp` draws the PivotTable Fields pane, then the task pane, then the central grid panel. The File (Backstage) view replaces all of these. |
| Child content | One task at a time, chosen by ID: **Comments** (`comments`), **Watch Window** (`watch`), **Selection** (`selection`) and **Format Chart Area** (`formatChart`). Each has a title row with a Close button, a separator and a vertical scroll area that holds the task's own controls. |
| Aliases | Task pane. UI state `grid.pane: Option<String>` for Watch, Selection and Format Chart. Comments visibility is engine state, `session.comments_pane`, set by the `review.showComments` command. |
| Nearest excluded surfaces | The controls inside each task: comment replies and resolve, watch rows, object ordering and deletion, and the chart format sections. The PivotTable Fields pane (`pivot_pane`), which is drawn separately, and the worksheet grid. |

The pane opens 300 px wide, can be resized, and can never be wider than half the available width (at least 300 px). It is filled with the ribbon background token and has a 10 px inner margin. [`panes::show` L11-L53](https://github.com/storytold/gridcraft/blob/a4d025e7789e636f4cbe2f21ae02f5d20751c9ae/crates/ui-egui/src/panes.rs#L11-L53) · [Draw order L229-L254](https://github.com/storytold/gridcraft/blob/a4d025e7789e636f4cbe2f21ae02f5d20751c9ae/crates/ui-egui/src/app.rs#L229-L254) · [`pane` field L362-L363](https://github.com/storytold/gridcraft/blob/a4d025e7789e636f4cbe2f21ae02f5d20751c9ae/crates/ui-egui/src/grid.rs#L362-L363)

## Behavior

All rows below were read from source. None was exercised in a running build.

| User action | Before → after | Focus and selection | Source |
| --- | --- | --- | --- |
| Click Watch Window (Formulas tab) or Format Pane (chart contextual tab) | `grid.pane` becomes `watch` or `formatChart`. On the next pass, if Comments was showing, `review.showComments` with `on: false` closes it, so only the new task shows. | Not changed. Format Chart shows "Select a chart to format it." without a selected chart. | [Watch Window button L211-L213](https://github.com/storytold/gridcraft/blob/a4d025e7789e636f4cbe2f21ae02f5d20751c9ae/crates/ui-egui/src/ribbon/formulas.rs#L211-L213) · [Format Pane button L172-L174](https://github.com/storytold/gridcraft/blob/a4d025e7789e636f4cbe2f21ae02f5d20751c9ae/crates/ui-egui/src/ribbon/contextual.rs#L172-L174) · [One pane at a time L12-L20](https://github.com/storytold/gridcraft/blob/a4d025e7789e636f4cbe2f21ae02f5d20751c9ae/crates/ui-egui/src/panes.rs#L12-L20) · [Format Chart guard L171-L179](https://github.com/storytold/gridcraft/blob/a4d025e7789e636f4cbe2f21ae02f5d20751c9ae/crates/ui-egui/src/panes.rs#L171-L179) |
| Click Show Comments (Review tab) | The button toggles `review.showComments` and draws an accent outline while Comments is shown. Showing Comments clears `grid.pane`, replacing any other task. If something sets `grid.pane` to `comments`, the pane converts it to the engine command. | Not changed. A cell link in a comment selects that cell and scrolls it into view. | [Show Comments button L41-L51](https://github.com/storytold/gridcraft/blob/a4d025e7789e636f4cbe2f21ae02f5d20751c9ae/crates/ui-egui/src/ribbon/review.rs#L41-L51) · [Comments routing L12-L20](https://github.com/storytold/gridcraft/blob/a4d025e7789e636f4cbe2f21ae02f5d20751c9ae/crates/ui-egui/src/panes.rs#L12-L20) · [Comment cell link L73-L76](https://github.com/storytold/gridcraft/blob/a4d025e7789e636f4cbe2f21ae02f5d20751c9ae/crates/ui-egui/src/panes.rs#L73-L76) |
| Click Close in the title row | Any task → no pane. Comments also runs `review.showComments` with `on: false`, and every task clears `grid.pane`. The grid takes the freed width. | Not traced. | [Title row and Close L26-L43](https://github.com/storytold/gridcraft/blob/a4d025e7789e636f4cbe2f21ae02f5d20751c9ae/crates/ui-egui/src/panes.rs#L26-L43) |
| Drag the pane's left edge | Width changes within the cap of half the available width (at least 300 px). The Comments reply field is sized from the width left by its buttons, so its contents do not push the pane wider each frame. | Not changed. | [Size and resize L22-L25](https://github.com/storytold/gridcraft/blob/a4d025e7789e636f4cbe2f21ae02f5d20751c9ae/crates/ui-egui/src/panes.rs#L22-L25) · [Reply field sizing L88-L105](https://github.com/storytold/gridcraft/blob/a4d025e7789e636f4cbe2f21ae02f5d20751c9ae/crates/ui-egui/src/panes.rs#L88-L105) |
| Pick an object in the Selection task | The selectable row sets `selected_object`. The row buttons run Bring Forward, Send Backward or Delete commands on that object. | The sheet object selection follows the row. | [`selection` L141-L168](https://github.com/storytold/gridcraft/blob/a4d025e7789e636f4cbe2f21ae02f5d20751c9ae/crates/ui-egui/src/panes.rs#L141-L168) |

## Evidence

`panes::show`, `crates/ui-egui/src/panes.rs`, lines 14–25 at `a4d025e`:

```rust
if app.grid.pane.as_deref() == Some("comments") {
    app.grid.pane = None;
    app.run_or_alert("review.showComments", json!({"on": true}));
} else if app.grid.pane.is_some() && app.session.comments_pane {
    app.run_or_alert("review.showComments", json!({"on": false}));
}
let Some(pane) = app.grid.pane.clone().or_else(|| app.session.comments_pane.then(|| "comments".to_string())) else { return };
let t = Tokens::get(ui.ctx());
// Capped at half the window so a pane can never cover the sheet, whatever its content asks for.
let max = (ui.available_width() / 2.0).max(300.0);
let panel = egui::Panel::right("task_pane").default_size(300.0).max_size(max).resizable(true);
panel.frame(egui::Frame::NONE.fill(t.ribbon).inner_margin(10)).show(ui, |ui| {
```

Source excerpt (outer indentation removed). Copyright (c) 2026 ArtCraft Team and the GridCraft contributors, dual-licensed MIT or Apache-2.0. [Excerpt](https://github.com/storytold/gridcraft/blob/a4d025e7789e636f4cbe2f21ae02f5d20751c9ae/crates/ui-egui/src/panes.rs#L14-L25) · [LICENSE-MIT](https://github.com/storytold/gridcraft/blob/a4d025e7789e636f4cbe2f21ae02f5d20751c9ae/LICENSE-MIT) · [LICENSE-APACHE](https://github.com/storytold/gridcraft/blob/a4d025e7789e636f4cbe2f21ae02f5d20751c9ae/LICENSE-APACHE)

The task pane resolves two sources of truth, the engine's Comments flag and the UI's pane ID, into one visible task. The frame, title, Close and scroll area are shared, and each task function fills the scroll area and runs its own commands.

**Evidence limits.** This card is source inspection of one pinned revision. No GridCraft build was compiled or launched, so no rendered width, resize handle, scroll behavior or screenshot was recorded. The ribbon control that opens the Selection task was not found in the files read (Home, Insert, Formulas, Review, Page Layout, View and the contextual tabs), so only its body was traced. Whether the pane keeps a dragged width after closing and reopening depends on egui panel state and was not checked. Keyboard focus on opening or closing was not traced. A runtime follow-up should open each task in turn and confirm that Comments closes when another task opens, drag the pane to its half-width cap, close it from the title row, and capture the pane under the master catalog naming convention.

## Interpretation

**GUI3 takeaway.** A single right-hand task pane can host several mutually exclusive tasks behind one shared frame. It reconciles a task that agents drive through engine state with tasks held in UI state, so exactly one shows. Its width is capped relative to the window so it never covers the document.

**Candidate family.** Exclusive, resizable side task pane with a titled frame, Close and a scrolling task body. Peers: the LightCraft and PhotoCraft side panels from other Storytold apps, and the Code-OSS Secondary Side Bar, which are candidates to compare. This card is a prerequisite of `comparison/docked-and-detached-tools` alongside `soundcraft/separate-mix-window`.

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#83](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/83) |
| Canonical path | `ideas/refs/apps/47-workbench--gridcraft--resizable-worksheet-task-pane-screenshots/containers/task-pane/README.md` |
| Claim | Slot 02 · session `aa777599625442bd87294177102da8f9` · [queue commit `2d7aa9a`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/2d7aa9a8d91b292f5f783d81b3303e870f02eedd) |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 02 output](../../../../../../control/iterations/0024/outputs/02.md). |
| Curator receipt | Pending Slot 03 review. |
