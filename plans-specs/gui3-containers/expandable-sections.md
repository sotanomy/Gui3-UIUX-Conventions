# N07 · Expandable sections in a sidebar or inspector

A reviewer folds the capture results in the explorer or the metadata in the inspector, reopens it, and continues with the same filter, selected capture and review note. This convention covers an in-place section embedded in a sidebar view or an inspector, built from the public `CollapsibleSection` or from an Atlas template. Tree-row disclosure, tab selection, split resizing and pinned-preview promotion keep their own N07 or feature contracts. A folded section stays inside its allocated pane. It neither overlays nor resizes the pane. [N07 node plan](N07-containers-implementation-plan.md) · [Design](../../plans/container-consistency/design.md) · [Iteration 0027](../../control/iterations/0027/plan.md)

Source links point to the planning merge [`ae4d289`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/tree/ae4d2890fd5956e56d636c8aee290bd4d77d690e).

## Who owns each value

| Value | Owner | Source |
| --- | --- | --- |
| Filter text | Feature. The explorer keeps its own query. | [CaptureExplorer L8](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/ae4d2890fd5956e56d636c8aee290bd4d77d690e/development/gui3-containers/demo/src/CaptureExplorer.tsx#L8-L9) |
| Selected capture | Feature. The workbench passes it to the explorer and the inspector. A capture stays selected when the filter hides its row. | [Workbench L21](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/ae4d2890fd5956e56d636c8aee290bd4d77d690e/development/gui3-containers/demo/src/Workbench.tsx#L21) · [L93–97](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/ae4d2890fd5956e56d636c8aee290bd4d77d690e/development/gui3-containers/demo/src/Workbench.tsx#L93-L97) |
| Review-note draft | Feature. The inspector keys drafts by capture ID. | [CaptureInspector L22, L31–33](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/ae4d2890fd5956e56d636c8aee290bd4d77d690e/development/gui3-containers/demo/src/CaptureInspector.tsx#L22-L33) |
| Open state | N07 for a local section (`defaultOpen`). The caller for a controlled section (`open` with `onOpenChange`). One value per section instance, not per subject. | [CollapsibleSection L16–20, L36–39](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/ae4d2890fd5956e56d636c8aee290bd4d77d690e/packages/gui3-containers/src/CollapsibleSection.tsx#L16-L39) |
| Trigger, body visibility and focus restoration | N07, inside the trigger's own document. | [CollapsibleSection L25–34, L41–52](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/ae4d2890fd5956e56d636c8aee290bd4d77d690e/packages/gui3-containers/src/CollapsibleSection.tsx#L25-L52) |
| Heading actions | Feature. N07 places them beside the heading. | [CollapsibleSection L42–45](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/ae4d2890fd5956e56d636c8aee290bd4d77d690e/packages/gui3-containers/src/CollapsibleSection.tsx#L42-L45) |
| Atlas specimen state | The template's local state, initialized from the selected state ID. The host remounts the specimen when the state or mode changes. | [Starter L9](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/ae4d2890fd5956e56d636c8aee290bd4d77d690e/packages/gui3-containers/gui3-ui-container-atlas/scripts/new-template/Specimen.tsx.template#L9) · [Authoring guide L38](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/ae4d2890fd5956e56d636c8aee290bd4d77d690e/packages/gui3-containers/gui3-ui-container-atlas/docs/AUTHORING-TEMPLATES.md#L38) |

## State table

| Initiating action | Owner of the change | Visible state | Focus destination | Retained feature data |
| --- | --- | --- | --- | --- |
| Click the trigger, or press Enter or Space on it | N07 for a local section. The caller for a controlled one. | `aria-expanded` and the body flip together. The chevron turns. | The trigger keeps focus. | Filter, selection, draft and the body's own DOM values |
| A controlled caller declines the request | Caller | Nothing changes. `onOpenChange` received exactly one call with the requested value. | The trigger keeps focus. | All |
| The parent closes the section while focus is inside its body | Caller | Closed | That section's trigger | All, including the focused field's value |
| The parent closes the section while focus is elsewhere | Caller | Closed | Focus stays where it was. | All |
| The parent closes the section after a pointer press outside it moved focus to the document | Caller | Closed | Focus stays on the document. Nothing inside the section takes focus. | All |
| Activate a heading action | Feature | The open state does not change. | Determined by the action | The feature runs its own command once. |
| Switch the inspector tab and return | Feature via `Tabs` | The section keeps its open state. Tab panels stay mounted and `hidden`. | The tab | All ([Tabs L104–111](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/ae4d2890fd5956e56d636c8aee290bd4d77d690e/packages/gui3-containers/src/Tabs.tsx#L104-L111)) |
| Select another capture | Feature | Each section keeps its open state. The inspector shows that capture's own draft. | The selected row | Drafts of other captures |
| Type in the filter while Results is folded | Feature | The filter stays outside the folded body and the count label updates. | The filter | Selection and the other section's state |
| Atlas: choose a state frame, or switch between Try controls and Inspect parts | Atlas host | The specimen remounts in the chosen state. Fixed frames render that state on their own. | Host-managed | A live draft persists while sections fold in Try controls. A remount starts from the fixture. |

## Rules

- **R1 · Semantics.** The trigger is a native button inside the section heading (`h3` in the runtime), named by the visible title. `aria-expanded` matches the body's visibility. `aria-controls` resolves to exactly one element in the document. Use generated IDs (`useId`), never literal IDs, so repeated instances and repeated titles stay distinct. Naming the body is optional. If it is named, use `aria-labelledby` pointing at the trigger.
- **R2 · Mounted body.** The body stays mounted and is hidden with `hidden` (`display: none`). Its descendants leave the tab sequence and the accessibility tree, and keep their values.
- **R3 · Local and controlled operation.** A local section starts from `defaultOpen` and toggles itself. A controlled section renders `open` and asks for one change per activation through `onOpenChange`. Declining the request leaves the section unchanged.
- **R4 · Focus.** Opening or closing from the trigger keeps focus on the trigger. Focus moves to the trigger only when an external close hides a body that holds focus, or that lost it to the document in the same close. Otherwise focus stays where it was.
- **R5 · Heading actions.** Actions sit beside the heading, never inside the trigger. Each has its own accessible name. Activating one never toggles the section.
- **R6 · Direction.** Collapsed, the chevron points toward the inline end: right in LTR, left in RTL. Expanded, it points down in both. Derive the direction from the computed direction (`:dir(rtl)`), not a separate prop. Use logical properties such as `text-align: start` and `padding-inline` ([runtime chevron](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/ae4d2890fd5956e56d636c8aee290bd4d77d690e/packages/gui3-containers/src/structural.css#L36-L46)).
- **R7 · Geometry.** At an allocated inline size of 320 CSS px, a section header with a long title and an action does not overflow horizontally. The trigger keeps its full accessible name and the action stays inside the header. The runtime wraps the label and keeps the trigger at least `max(--gui3-pane-header-height, --gui3-row-height)` tall.
- **R8 · Appearance.** The runtime uses N03 tokens and the N06 button. The focus ring is `--gui3-focus-ring` at `--gui3-focus-width`, and the chevron uses `currentColor`. The Atlas uses mapped Code-OSS roles (`focusBorder`, `sideBar.background`, `list.hoverBackground`). Both show a visible focus indicator in the light, dark, high-contrast light and high-contrast dark profiles.

## Existing evidence

| Evidence | What it establishes | Where |
| --- | --- | --- |
| Packed-consumer Labels case | Space closes a local section and hides its field. Enter reopens it and the field keeps its draft. It runs in Chromium and Firefox against the alpha.5 tarball. | [checks.mjs L30–34](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/ae4d2890fd5956e56d636c8aee290bd4d77d690e/development/gui3-containers/qa/checks.mjs#L30-L34) · [verify.mjs](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/ae4d2890fd5956e56d636c8aee290bd4d77d690e/development/gui3-containers/qa/verify.mjs#L40-L61) |
| Built N07 Atlas `tabs` scenario | The review note survives a metadata fold and a tab switch in `n07-container-atlas.html`. | [verify-atlas.mjs L35–41](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/ae4d2890fd5956e56d636c8aee290bd4d77d690e/development/gui3-containers/qa/verify-atlas.mjs#L35-L41) |
| Axe across the four profiles | The fixture shell, including the Labels section, is checked for WCAG 2.2 AA rule violations in each profile. | [verify.mjs L49–61](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/ae4d2890fd5956e56d636c8aee290bd4d77d690e/development/gui3-containers/qa/verify.mjs#L49-L61) |
| Selection-inspector census | OpenReel keeps visited panels mounted and hidden, so open sections and drafts survive a switch. Neither record traced focus. | [Comparison](../../ideas/refs/comparisons/selection-inspectors/README.md#comparison) · [Left open](../../ideas/refs/comparisons/selection-inspectors/README.md#left-open-by-the-sources) |
| Docked and detached tools census | An exclusive task pane unmounts on close and returns its width. An in-place section is the other case: it stays mounted inside its pane. | [Comparison](../../ideas/refs/comparisons/docked-and-detached-tools/README.md#comparison) · [Family index](../../ideas/refs/container-families.md) |
| Slot 01 source probe | Chromium 158, with `CollapsibleSection` at `ae4d289` compiled together with the source Button and token CSS. Observed: Space closed and Enter reopened with the field value kept. A heading action ran once without toggling. Three sections had unique `aria-controls` targets. A declined controlled request produced one `onOpenChange(false)` and no change. An external close moved focus from a body field to the trigger and left an outside field focused. The chevron turned −45° collapsed and 45° expanded in LTR, and the reverse in RTL. A 320 px header with a 79-character title fit, wrapped to 56 px and kept its action inside. | [Slot 01 output](../../control/iterations/0027/outputs/01.md#evidence) |

**Gaps found at `ae4d289`.**

- **G1 · runtime focus.** After a pointer press on non-focusable content outside the section leaves focus on the document, an external close still moves focus to the trigger. The cause is `hadContentFocus`, which stays set when a blur has no related target ([L48–50](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/ae4d2890fd5956e56d636c8aee290bd4d77d690e/packages/gui3-containers/src/CollapsibleSection.tsx#L48-L50)). R4 requires focus to stay on the document. Slot 02 owns the fix.
- **G2 · Atlas starter direction.** The starter draws a fixed `chevron-right` and uses `text-align: left`, so neither mirrors in RTL ([Specimen L21](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/ae4d2890fd5956e56d636c8aee290bd4d77d690e/packages/gui3-containers/gui3-ui-container-atlas/scripts/new-template/Specimen.tsx.template#L21) · [styles L22](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/ae4d2890fd5956e56d636c8aee290bd4d77d690e/packages/gui3-containers/gui3-ui-container-atlas/scripts/new-template/styles.css.template#L22)). Slot 03 owns the fix in the starter and its template.
- **G3 · no direction control.** Neither surface has a direction control, so checks set `dir="rtl"` on the root element.

## Checks the build slots deliver

Slot 02 runs the C-checks marked *Consumer* in the packed fixture or the capture workbench. Slot 03 runs those marked *Atlas* on the Capture Properties template. Slot 04 replays every check from disk with network disabled.

| ID | Rule | Check and expected observation | Consumer (02) | Atlas (03) |
| --- | --- | --- | --- | --- |
| C1 | R3 | Fold Results, then metadata, then reopen one. Each section changes only its own `aria-expanded`. | Explorer Results and inspector metadata | Source properties and review notes |
| C2 | R2, R3 | Type filter `cap-b`, select CAP-B and type a note. Fold both and reopen one. Filter, selection and note are unchanged, and the other section stays folded. | Workbench | Note in Try controls |
| C3 | R1 | Click, Enter and Space each request one toggle. `aria-expanded` agrees with `hidden` on the body. | Both sections | Both disclosures |
| C4 | R3 | A controlled section that declines receives one `onOpenChange(false)` and stays open with its body visible. | New controlled case in `qa/fixture.tsx` | — |
| C5 | R4 | With focus in the note, the parent closes the section. Focus lands on that section's trigger and the note keeps its value. | New controlled case in the fixture | — |
| C6 | R4 | With focus in an outside field, the parent closes the section and focus stays there. After a pointer press on non-focusable text outside the section, focus stays on the document (G1). | Fixture | — |
| C7 | R1 | Render two instances with the same title. Each `aria-controls` resolves to one element and the document has no duplicate IDs. | Fixture | Workbench preview and compact thumbnail on one page |
| C8 | R5 | A heading action runs its command once, does not toggle, and has its own accessible name. | Results heading action | Any heading action the template adds |
| C9 | R2 | Tab from a folded trigger moves to the next control after the section, not into the hidden body. | Both sections | Both disclosures |
| C10 | R7 | At 320 CSS px with a title of 60+ characters and an action, the header has `scrollWidth ≤ clientWidth`, the action is inside the header, and the focus ring is not clipped. | Workspace width 320 and a 320 px fixture container | Narrow viewport |
| C11 | R6 | With `dir="rtl"` on the root, the collapsed chevron points left and the expanded one points down. In LTR, collapsed points right. | Both sections | Both disclosures, after the G2 fix in the starter and template |
| C12 | R8 | In light, dark, high-contrast light and high-contrast dark, the focused trigger and action show a visible indicator. Axe WCAG 2.2 AA reports no violation in the section. | Fixture profiles | Atlas themes |
| C13 | — | Capture Properties resolves from the registry, a direct `#container=atlas-templates.capture-properties&state=…` link and the offline export. A second slug from `template:new` appears through its local files and registry entries only. | — | Registry, workbench and `dist/html` |
| C14 | R2 | In Try controls, folding keeps the note. Each fixed frame renders its named state. In Inspect parts, each part can be focused. | — | Named states and parts |
