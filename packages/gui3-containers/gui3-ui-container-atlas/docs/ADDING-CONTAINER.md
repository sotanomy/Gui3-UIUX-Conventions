# Adding a container and a state

Each container has its own independently editable metadata file under `src/catalog/apps/<application-id>/`, for example `src/catalog/apps/codeoss/activity-bar.ts`. Edit that page's seed to change its title, source evidence, child elements, states or local contract without touching sibling pages. Shared defaults belong to `src/catalog/helpers.ts`; each application’s React renderer owns its visible state changes.

To add a page, create a new seed file in the owning application's directory and import it in the matching facade, for example `src/catalog/apps/codeoss-containers.ts`. Add its seed to the facade's ordered `seeds` array. The facade preserves the public application export used by `src/catalog/index.ts`. Register a new application and facade in `src/catalog/index.ts` only when adding a new application. Use `src/catalog/types.ts` as the authoritative runtime schema and select a matching pattern for the catalog tree and bind the page to its owning React fixture under `src/components/specimens/`. Render a changed control, geometry or content for each meaningful visual state.

The catalog currently contains 85 page-owned seed modules plus seven small application facades. Layout allocation stays in the workbench shell; editing a container seed does not require shell changes.

## Runtime schema

| Record        | Fields                                                                                                                                                            |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Application   | `id`, `name`, `shortName`, `icon`, `color`, `description`, `source`                                                                                               |
| ContainerNode | `id`, `app`, `title`, `group`, `pattern`, `description`, `purpose`, `states`, `elements`, `sources`, `evidence`, `contract`, `tokens`; optional `related`, `code` |
| UIState       | `id`, `label`, `description`; optional `trigger`, `acceptance`, `next`                                                                                            |
| ElementSpec   | `id`, `name`, `role`, `description`, `placement`, `geometry`, `interaction`, `keyboard`, `accessibility`; optional `ownerId`, `icon`, `extension`, `tokens`       |
| Source        | `title`, `url`; optional `note`                                                                                                                                   |
| Contract      | `placement`, `sizing`, `overflow`, `keyboard`, `accessibility`, `implementation`                                                                                  |

Supported patterns: `activity`, `sidebar`, `toolbar`, `tabs`, `panel`, `status`, `menu`, `quickpick`, `editor`, `chat`, `composer`, `thread`, `tree`, `canvas`, `timeline`, `layers`, `dialog`, `notification`, `terminal`, `table`.

Page files currently export a `NodeSeed`; the facade passes each seed through `createNode`. Required seed fields are `id`, `app`, `title`, `group`, `pattern`, `description`, `purpose`, `states` (state ID strings), `elementNames` and `sources`. Optional seed fields are `evidence`, `placement`, `sizing`, `overflow`, `keyboard`, `accessibility`, `implementation`, `tokens`, `related`, `code` and `notes`. Shared helpers expand these into the runtime records above.

For a page such as `src/catalog/apps/codeoss/signal-view.ts`, use this seed shape and register its named export in the application facade:

```ts
import type { NodeSeed } from "../../helpers";
export const signalViewSeed: NodeSeed = {
  id: "codeoss.signal-view",
  app: "codeoss",
  title: "Signal View",
  group: "Views",
  pattern: "tree",
  evidence: "curated",
  description: "A hierarchical list of signals in the selected recording.",
  purpose: "Find signals and add them to the waveform editor.",
  states: ["default", "hover", "selected", "empty"],
  elementNames: ["Signals tree", "Signal row", "Row actions", "Overflow"],
  sources: [
    {
      title: "Tree View API",
      url: "https://code.visualstudio.com/api/extension-guides/tree-view",
    },
  ],
};
```

The following illustrates the expanded `ContainerNode` contract for a consumer or custom adapter; it is not the seed format consumed by the existing facades:

```ts
import type { ContainerNode } from "../../types";

export const example: ContainerNode = {
  id: "codeoss.signal-view",
  app: "codeoss", // Use an existing registered application ID.
  title: "Signal View",
  group: "Views",
  pattern: "tree",
  description: "A hierarchical list of signals in the selected recording.",
  purpose: "Find signals and add them to the waveform editor.",
  evidence: "curated",
  states: [
    {
      id: "default",
      label: "Resting",
      description: "Rows are visible; no row action menu is open.",
      trigger: "Pointer leaves the row or Escape dismisses its menu.",
      acceptance: "Show the same row without an action group.",
      next: "hover",
    },
    {
      id: "hover",
      label: "Row actions",
      description: "The eligible row reveals its contextual actions.",
      trigger:
        "An eligible pointer enters the row, or the user activates More actions.",
      acceptance:
        "Show the action group without moving pointer-initiated keyboard focus.",
      next: "default",
    },
  ],
  elements: [
    {
      id: "signal-row",
      name: "Signal row",
      role: "treeitem",
      description: "A named signal and its local contextual actions.",
      placement: "Inside the Signals View beneath its title.",
      geometry:
        "Fill the allocated row width; keep disclosure and actions distinct.",
      interaction:
        "Selection identifies the signal; disclosure expands child values.",
      keyboard:
        "Arrow keys navigate; keyboard users can reach the same actions.",
      accessibility:
        "Expose selected and expanded state with a stable accessible name.",
      icon: "symbol-variable",
      tokens: ["list.activeSelectionBackground"],
    },
  ],
  sources: [
    {
      title: "VS Code Tree View API",
      url: "https://code.visualstudio.com/api/extension-guides/tree-view",
      note: "Supports the host surface; this signal example is curated.",
    },
  ],
  contract: {
    placement: "The parent view allocates the tree region.",
    sizing: "Fill available width and height; do not resize the workbench.",
    overflow: "Scroll within the view and preserve selected row identity.",
    keyboard: "Keep navigation distinct from disclosure and commands.",
    accessibility: "Visible focus and meaningful tree-item names.",
    implementation:
      "Native TreeDataProvider in Code OSS; authored DOM specimen here.",
  },
  tokens: ["sideBar.background", "list.hoverBackground", "focusBorder"],
};
```

An added state needs a real visible frame in the shared renderer. Merely appending a label is insufficient. State IDs such as `hover` above must match a treatment the renderer supports, or the same change must add the treatment in the renderer. Render representative values directly in DOM/CSS. Keep specimen controls inert; the atlas's state selector and inspector are the interactive review controls.

Use `trigger` to name the event or action that produces the specimen, `acceptance` for its visible result and `next` for an optional destination state ID in the same container. These are design metadata for the review UI, not live remote-product event handlers. State ownership, detailed guards and full focus projections belong in the sidecar below until they become runtime schema fields.

For a new pattern, add its type and renderer together, then update the validator's supported pattern set. Test another existing page using the same renderer before claiming the change is scoped.

## Ownership and acceptance template

The following is a design sidecar template, not a runtime-supported extension to `ContainerNode`. Save it beside a feature's specification when more detailed behavioral review is required. It preserves the fields from the supplied state-based guidance without implying that the atlas currently parses them.

```yaml
requirement: REQ-SIGNAL-ACTIONS
container: codeoss.signal-view
regions:
  - id: SignalView
    parent: PrimarySidebar
    owner: SignalViewController
  - id: SignalRow
    parent: SignalView
    owner: SignalViewController
stateLane:
  id: row-actions
  component: SignalRow
  owner: SignalViewController
  source: Project the controller's openRowId.
  initial: closed
  states:
    closed:
      condition: No action group is open.
      presentation: Show the row and a collapsed More actions trigger.
      actions: { more-actions: enabled, copy-path: hidden }
      feedback: Mark the trigger aria-expanded=false.
      focus: Return focus to the trigger if the closing menu held focus.
      frame: state-visuals/row-actions-closed.html
    open:
      condition: The eligible row owns the open action group.
      presentation: Show Copy path beside the same row.
      actions: { more-actions: enabled, copy-path: enabled }
      feedback: Mark the trigger aria-expanded=true.
      focus: Pointer entry preserves keyboard focus.
      frame: state-visuals/row-actions-open.html
  transitions:
    - trigger: eligible-pointer-enters-row
      from: closed
      to: open
      conditions: Hover-capable pointer; Escape suppression is clear.
      effect: Reveal the group without moving keyboard focus.
    - trigger: escape
      from: open
      to: closed
      conditions: The row action group is open.
      effect: Dismiss and wait for a fresh pointer entry.
acceptance:
  - id: S-SIGNAL-ACTIONS-POINTER
    given: A signal row is visible in the resting state.
    when: An eligible pointer enters it, then moves into its action group.
    then: The action group remains reachable; keyboard focus does not move.
  - id: S-SIGNAL-ACTIONS-KEYBOARD
    given: More actions has keyboard focus.
    when: The user activates it, then presses Escape.
    then: The same actions are available and closing returns focus to the trigger.
```

Write each referenced HTML frame as a self-contained UTF-8 DOM/CSS document with `<main inert>`, fixed fixture data and an illustrated focus class. Do not use generated mockup images or screenshots as a substitute for the authored frame. Compare closed/open states at the same width and theme. Explicitly distinguish hidden content, retained instances and unmounted content when draft preservation matters.

## Review and refresh

Run `npm run check`, `npm run validate` and `npm run build`. Review the affected page's resting, hover/focus and relevant failure states at normal and narrow allocations. Record which behaviors were observed, inferred or chosen for this project. Use `curated` when a primary source does not support product-exact presentation; document assumptions in the source note or sidecar.
